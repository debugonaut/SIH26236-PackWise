"""Unit and integration tests for the /recommend endpoint in backend/main.py.

Validates:
1. Clean recommendation (Biscuit scenario reproducing 0.51 g/m²/day WVTR, eliminating plain films).
2. Fat-resistance filter triggered (> 15% fat/oil eliminating poor fat-resistance films like LDPE, HDPE, BOPP).
3. Refusal triggered (R-02 missing product parameter with no safe default, or R-04 no candidate meets requirement).
4. MAP gas composition and produce respiration handling.
"""

import unittest
from fastapi.testclient import TestClient

from backend.app.main import app


class TestRecommendEndpoint(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_1_clean_recommendation_biscuit_scenario(self):
        """Scenario 1: Clean recommendation for dry biscuit pack.
        
        Inputs: 2% initial moisture, 4% critical, 5% fat (<15%), 180 days shelf life.
        Expects:
        - Required WVTR = 0.51 g/(m²·day).
        - Status = 'R-01_OK'.
        - Plain polymers (LDPE, PVC, BOPP, PLA) eliminated due to high WVTR with margins.
        - Survivors include Metalized BOPP, Metalized PET, or Aluminum Foil Laminate.
        - Top recommendation returned with common_name, example_products, and reasoning.
        """
        payload = {
            "commodity_name": "Dry Biscuit Pack",
            "moisture_pct": 2.0,
            "critical_moisture_pct": 4.0,
            "fat_oil_pct": 5.0,
            "ph": 6.8,
            "respiration_rate": 0.0,
            "desired_shelf_life_days": 180,
            "storage_temp_c": 25.0,
            "relative_humidity_pct": 65.0,
            "storage_type": "ambient",
            "transport_duration_hrs": 24,
            "package_mass_g": 200.0,
            "package_area_m2": 0.0437,
        }
        response = self.client.post("/recommend", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()

        # Assert status
        self.assertEqual(data["status"], "R-01_OK")
        self.assertIsNone(data["refusal"])

        # Assert requirement math matches PHYSICS_SPEC.md §2.2
        self.assertEqual(data["requirement"]["wvtr_required"]["value"], 0.51)
        self.assertEqual(data["requirement"]["wvtr_required"]["unit"], "g/(m2.day)")

        # Assert top recommendation exists and has required metadata
        rec = data["recommendation"]
        self.assertIsNotNone(rec)
        self.assertIn("name", rec)
        self.assertIn("common_name", rec)
        self.assertIn("example_products", rec)
        self.assertIn("cost_per_sqm_inr_approx", rec)
        self.assertIn("sustainability_tag", rec)
        self.assertIn("reasoning", rec)
        self.assertGreater(rec["match_score"], 0)

        # Assert alternatives are provided (up to 2)
        self.assertLessEqual(len(data["alternatives"]), 2)
        self.assertGreater(len(data["alternatives"]), 0)

        # Assert eliminated materials contain failure reasons and margins
        eliminated = data["eliminated_materials"]
        self.assertGreater(len(eliminated), 0)
        elim_names = [e["name"] for e in eliminated]
        self.assertIn("LDPE", elim_names)
        self.assertIn("PVC", elim_names)

        # Verify margin is reported (e.g. "19.6x too permeable")
        ldpe_elim = next(e for e in eliminated if e["name"] == "LDPE")
        self.assertIn("too permeable", ldpe_elim["margin"])
        self.assertIn("HC-01_WVTR_CEILING", ldpe_elim["failed_constraint"])

    def test_2_fat_resistance_filter_triggered(self):
        """Scenario 2: High-fat snack (> 15% fat) triggers fat-resistance filter.
        
        Inputs: 28% fat/oil (> 15%), moisture = 2.0%, shelf_life = 90 days.
        Expects:
        - Materials with fat_resistance = 'poor' (LDPE, HDPE, BOPP) are eliminated under HC-11.
        - Eliminated materials explicitly state poor fat resistance.
        - Survivors have fat_resistance = 'good'.
        """
        payload = {
            "commodity_name": "Fried Potato Chips / Namkeen",
            "moisture_pct": 2.0,
            "critical_moisture_pct": 5.0,
            "fat_oil_pct": 28.0,
            "ph": 6.0,
            "respiration_rate": 0.0,
            "desired_shelf_life_days": 90,
            "storage_temp_c": 25.0,
            "relative_humidity_pct": 65.0,
            "storage_type": "ambient",
            "transport_duration_hrs": 48,
        }
        response = self.client.post("/recommend", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()

        self.assertEqual(data["status"], "R-01_OK")
        eliminated = data["eliminated_materials"]

        # Find materials eliminated for fat resistance
        fat_eliminations = [e for e in eliminated if e["failed_constraint"] == "HC-11_FAT_RESISTANCE"]
        self.assertGreater(len(fat_eliminations), 0)

        fat_elim_names = [e["name"] for e in fat_eliminations]
        self.assertIn("LDPE", fat_elim_names)
        self.assertIn("HDPE", fat_elim_names)
        self.assertIn("BOPP", fat_elim_names)

        # Check reason text explains lipid failure
        ldpe_fat = next(e for e in fat_eliminations if e["name"] == "LDPE")
        self.assertIn("28.0% fat/oil > 15% threshold", ldpe_fat["reason"])

        # Check that top recommendation has good fat resistance
        rec = data["recommendation"]
        self.assertEqual(rec["fat_resistance"], "good")

    def test_3_refusal_missing_product_parameter(self):
        """Scenario 3: Refusal R-02 when required parameter is missing with no safe default.
        
        High moisture product (90% moisture) with critical_moisture_pct omitted.
        Safe storage aw=0.6 threshold cannot be safely defaulted for fresh produce/high-moisture goods.
        Expects:
        - status = 'R-02_MISSING_PRODUCT_PARAMETER'
        - refusal payload naming missing 'critical_moisture_pct', why needed, how to supply.
        - recommendation is None.
        """
        payload = {
            "commodity_name": "Fresh Strawberries",
            "moisture_pct": 90.0,
            "critical_moisture_pct": None,  # genuinely missing, no safe aw=0.6 default
            "fat_oil_pct": 0.3,
            "ph": 3.5,
            "respiration_rate": 15.0,
            "desired_shelf_life_days": 14,
            "storage_temp_c": 4.0,
            "relative_humidity_pct": 95.0,
            "storage_type": "chilled",
            "transport_duration_hrs": 12,
        }
        response = self.client.post("/recommend", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()

        self.assertEqual(data["status"], "R-02_MISSING_PRODUCT_PARAMETER")
        self.assertIsNone(data["recommendation"])
        self.assertIsNotNone(data["refusal"])

        refusal = data["refusal"]
        missing_names = [m["parameter"] for m in refusal["missing"]]
        self.assertIn("critical_moisture_pct", missing_names)
        self.assertIn("Supply critical_moisture_pct", refusal["next_best_action"])

    def test_4_map_respiration_gas_composition(self):
        """Scenario 4: Respiring commodity computes MAP gas composition and OTR."""
        payload = {
            "commodity_name": "Fresh Guava",
            "moisture_pct": 82.0,
            "critical_moisture_pct": 75.0,
            "fat_oil_pct": 0.5,
            "ph": 4.2,
            "respiration_rate": 7.54,
            "desired_shelf_life_days": 21,
            "storage_temp_c": 10.0,
            "relative_humidity_pct": 90.0,
            "storage_type": "chilled",
            "transport_duration_hrs": 24,
            "package_mass_g": 900.0,
            "package_area_m2": 0.0722,
            "package_volume_cm3": 618.0,
        }
        response = self.client.post("/recommend", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()

        self.assertEqual(data["status"], "R-01_OK")
        req = data["requirement"]
        self.assertEqual(req["binding_constraint"], "RESPIRATION_EQUILIBRIUM")
        self.assertIsNotNone(req["map_gas_composition"])
        self.assertAlmostEqual(
            req["map_gas_composition"]["o2_pct"] + req["map_gas_composition"]["co2_pct"] + req["map_gas_composition"]["n2_pct"],
            100.0,
            places=2,
        )
        self.assertEqual(req["otr_required"]["direction"], "target")

    def test_5_ghee_low_moisture_high_fat(self):
        """Scenario 5: Ghee (0.3% moisture, 99.5% fat) handles <1% moisture accurately."""
        payload = {
            "commodity_name": "Ghee (clarified butter)",
            "moisture_pct": 0.3,
            "critical_moisture_pct": 1.0,
            "fat_oil_pct": 99.5,
            "desired_shelf_life_days": 180,
            "storage_temp_c": 25.0,
            "relative_humidity_pct": 65.0,
            "storage_type": "ambient",
            "package_mass_g": 500.0,
            "package_area_m2": 0.0437,
        }
        response = self.client.post("/recommend", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "R-01_OK")
        self.assertEqual(data["requirement"]["wvtr_required"]["value"], 0.44)
        self.assertEqual(data["recommendation"]["name"], "PVC/Aluminum Foil Laminate")

    def test_6_frozen_peas_eliminates_bopp_and_preserves_zero_c(self):
        """Scenario 6: Frozen storage eliminates BOPP/Metalized BOPP and preserves 0.0°C."""
        payload = {
            "commodity_name": "Green Peas (frozen)",
            "moisture_pct": 72.0,
            "critical_moisture_pct": 70.0,
            "fat_oil_pct": 0.4,
            "desired_shelf_life_days": 180,
            "storage_temp_c": -18.0,
            "relative_humidity_pct": 85.0,
            "storage_type": "frozen",
            "package_mass_g": 500.0,
            "package_area_m2": 0.06,
        }
        response = self.client.post("/recommend", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "R-01_OK")
        cold_elims = [e["name"] for e in data["eliminated_materials"] if e["failed_constraint"] == "HC-09_STORAGE_BAND_COMPATIBILITY"]
        self.assertIn("BOPP", cold_elims)
        self.assertIn("Metalized BOPP", cold_elims)
        self.assertIn("cold embrittlement", data["summary_reasoning"].lower())

        # Also verify 0.0°C is not replaced by 25.0°C
        zero_c_resp = self.client.post("/recommend", json={**payload, "storage_temp_c": 0.0, "storage_type": "chilled"})
        self.assertEqual(zero_c_resp.json()["requirement"]["conditions"]["storage_temp_c"], 0.0)

    def test_7_refusals_r06_r07_r08_and_r04_nearest(self):
        """Scenario 7: Contradictory moisture -> R-06; out of range -> R-07; <=0 geometry -> R-08; R-04 closest."""
        # R-06 equal moistures
        r6 = self.client.post("/recommend", json={
            "commodity_name": "Biscuit", "moisture_pct": 2.0, "critical_moisture_pct": 2.0, "desired_shelf_life_days": 180,
        }).json()
        self.assertEqual(r6["status"], "R-06_CONTRADICTORY_CONSTRAINTS")

        # R-07 pH=22
        r7 = self.client.post("/recommend", json={
            "commodity_name": "Biscuit", "moisture_pct": 2.0, "critical_moisture_pct": 4.0, "ph": 22.0, "desired_shelf_life_days": 180,
        }).json()
        self.assertEqual(r7["status"], "R-07_INPUT_OUT_OF_RANGE")

        # R-08 package_volume_cm3=0
        r8 = self.client.post("/recommend", json={
            "commodity_name": "Guava", "moisture_pct": 82.0, "critical_moisture_pct": 77.0,
            "respiration_rate": 14.5, "desired_shelf_life_days": 21, "package_volume_cm3": 0,
        }).json()
        self.assertEqual(r8["status"], "R-08_INPUT_MALFORMED")

        # R-04 impossible barrier picks Foil (5.8x), not LDPE (58400x)
        r4 = self.client.post("/recommend", json={
            "commodity_name": "Ultra-dry powder", "moisture_pct": 1.5, "critical_moisture_pct": 1.55,
            "desired_shelf_life_days": 730, "package_mass_g": 50.0, "package_area_m2": 0.2,
        }).json()
        self.assertEqual(r4["status"], "R-04_NO_CANDIDATE_MEETS_REQUIREMENT")
        self.assertGreater(r4["requirement"]["wvtr_required"]["value"], 0.0)
        self.assertEqual(r4["refusal"]["nearest_candidate"]["name"], "PVC/Aluminum Foil Laminate")

    def test_8_nested_contract_units_and_priority_and_perforation(self):
        """Scenario 8: Nested API contract units, priority re-ranking, and perforation toggle."""
        nested = {
            "commodity": {
                "id": "spice_sachet",
                "or_overrides": {
                    "moisture_initial": {"value": 6.0, "unit": "%wb"},
                    "moisture_critical": {"value": 9.0, "unit": "%wb"},
                    "fat_pct": {"value": 4.0, "unit": "%"},
                },
            },
            "requirement": {
                "shelf_life": {"value": 180, "unit": "day"},
                "storage_temperature": {"value": 25, "unit": "degC"},
                "relative_humidity": {"value": 75, "unit": "%"},
                "storage_type": "ambient",
            },
            "package": {
                "fill_weight": {"value": 5.0, "unit": "g"},
                "permeable_area": {"value": 100.0, "unit": "cm2"},
            },
        }
        r_nested = self.client.post("/recommend", json=nested).json()
        self.assertEqual(r_nested["status"], "R-01_OK")
        # 5 * (0.09 - 0.06) / (0.01 * 180) = 0.0833 -> 0.08
        self.assertEqual(r_nested["requirement"]["wvtr_required"]["value"], 0.08)

        # Priority shift: short 5-day dry snack where PLA survives (wvtr_req ~ 200)
        base_snack = {
            "commodity_name": "Fresh Snack", "moisture_pct": 2.0, "critical_moisture_pct": 12.0,
            "fat_oil_pct": 2.0, "desired_shelf_life_days": 5, "package_mass_g": 500.0, "package_area_m2": 0.05,
        }
        r_cost = self.client.post("/recommend", json={**base_snack, "prioritise": "cost"}).json()
        r_sust = self.client.post("/recommend", json={**base_snack, "prioritise": "sustainability"}).json()
        self.assertIn(r_cost["recommendation"]["name"], ("HDPE", "LDPE", "BOPP"))
        self.assertEqual(r_sust["recommendation"]["name"], "Biodegradable/PLA")

        # Perforation disabled for high-respiring produce -> R-04
        r_noperf = self.client.post("/recommend", json={
            "commodity_name": "Guava", "moisture_pct": 82.0, "critical_moisture_pct": 77.0,
            "respiration_rate": 14.5, "desired_shelf_life_days": 21,
            "package_mass_g": 1000.0, "package_area_m2": 0.0722, "allow_perforation": False,
        }).json()
        self.assertEqual(r_noperf["status"], "R-04_NO_CANDIDATE_MEETS_REQUIREMENT")

    def test_9_high_fat_strict_otr_flat_commodity_and_nested_malformed(self):
        """Strict OTR ceiling on >15% fat, flat 'commodity' string preserved, malformed nested -> R-08."""
        # Coconut oil: 100% fat, 90d, 250g, 0.05m2 -> otr_req = 13.96 < Metalized BOPP otr_min (20.0)
        oil = self.client.post("/recommend", json={
            "commodity": "Coconut oil",
            "moisture_pct": 0.2,
            "fat_oil_pct": 100.0,
            "desired_shelf_life_days": 90,
            "package_mass_g": 250.0,
            "package_area_m2": 0.05,
        }).json()
        self.assertEqual(oil["status"], "R-01_OK")
        self.assertEqual(oil["commodity"], "Coconut oil")
        self.assertEqual(oil["recommendation"]["name"], "Metalized PET")
        elim_by_name = {e["name"]: e["failed_constraint"] for e in oil["eliminated_materials"]}
        self.assertEqual(elim_by_name.get("Metalized BOPP"), "HC-03_OTR_CEILING")

        # Malformed nested unit value returns R-08 instead of HTTP 500
        bad_nested = self.client.post("/recommend", json={
            "commodity": {"id": "PICKLE", "name": "Pickle", "or_overrides": {"moisture_initial": {"value": 10.0}}},
            "requirement": {"shelf_life": {"value": 6, "unit": "month"}},
            "package": {"fill_weight": {"value": "not-a-number", "unit": "kg"}},
        })
        self.assertEqual(bad_nested.status_code, 200)
        self.assertEqual(bad_nested.json()["status"], "R-08_INPUT_MALFORMED")


if __name__ == "__main__":
    unittest.main()
