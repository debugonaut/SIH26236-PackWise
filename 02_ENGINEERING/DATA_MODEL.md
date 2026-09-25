# Data Model (SIH26236)

Three stores. The provenance requirement is why the schema looks the way it does: **"no value without
a source and a method" is a database constraint here, not a coding convention.**

---

## 1. Entity overview

```
source ──┬──< material_property >── material ──< material_layer >── structure
         ├──< commodity_property >── commodity
         └──< physical_parameter
estimate_model ──< estimate >── (commodity | material_property)
```

Cardinality note: `material_property` and `commodity_property` both carry a `source_id` foreign key, and
that key is `NOT NULL`. A value that cannot name its source cannot be inserted.

## 2. Material store

### `material`

| Column | Type | Constraint | Notes |
|---|---|---|---|
| `material_id` | text | PK | e.g. `BOPP`, `LDPE`, `PET`, `AL_FOIL_LAMINATE` |
| `family` | text | NOT NULL | One of the seven families named in the PS, or `OTHER` |
| `display_name` | text | NOT NULL | |
| `contact_eligible` | bool | NOT NULL | Drives HC-08 flag; **a flag, not an approval** |
| `service_temp_min_c` | real | nullable | Absent for most rows — see `OPEN_QUESTIONS.md` Q-04 |
| `service_temp_max_c` | real | nullable | |
| `recyclability_class` | text | nullable | Family-level, graded (limit L-7) |
| `biodegradability_rating` | int | 1–5 nullable | Excellent = 5 … Poor = 1, per `P01_Sanyang_Sapuan_2015` |
| `notes` | text | nullable | Free text, never numeric |

### `material_property`

The central table. One row per (material, property, condition set).

| Column | Type | Constraint | Notes |
|---|---|---|---|
| `property_id` | int | PK | |
| `material_id` | text | FK → `material`, NOT NULL | |
| `property` | text | NOT NULL, enumerated | `OTR`, `WVTR`, `CTR`, `THICKNESS_UM`, `SEAL_TEMP_MIN_C`, `SEAL_TEMP_MAX_C`, `TENSILE_YIELD_MD_MPA`, `TENSILE_YIELD_TD_MPA`, `TENSILE_BREAK_MD_MPA`, `TENSILE_BREAK_TD_MPA`, `ELONGATION_BREAK_MD_PCT`, `ELONGATION_BREAK_TD_PCT`, `TEAR_MD`, `TEAR_TD`, `HAZE_PCT`, `DART_IMPACT`, `COST_PER_KG` |
| `value` | real | NOT NULL | |
| `unit` | text | NOT NULL | Canonical unit per `UNITS_AND_CONVENTIONS.md` §2 |
| `std_dev` | real | nullable | Where the source reports replicates |
| `replicates` | int | nullable | |
| `temp_c` | real | **NOT NULL for transmission properties** | Condition |
| `rh_pct` | real | **NOT NULL for transmission properties** | Condition |
| `driving_force_basis` | text | **NOT NULL for transmission properties** | `100PCT_O2`, `AIR`, `PER_DELTA_C`, `SATURATED`, `90PCT_RH`, … |
| `method` | text | **NOT NULL** | `ASTM D3985`, `ASTM E96`, `ASTM F1249`, `ASTM F88`, `ASTM D1003`, `ASTM D2457`, `ISO 15105`, `VENDOR_DATASHEET` |
| `source_id` | int | FK → `source`, **NOT NULL** | |
| `grade` | text | NOT NULL | Evidence grade A–D from `PROVENANCE_POLICY.md` §3 |
| `completeness` | text | NOT NULL | `FULL` \| `PARTIAL` \| `CROSS_CHECK_ONLY` |
| `entered_by` | text | NOT NULL | NFR-12 |
| `entered_at` | timestamp | NOT NULL | NFR-12 |
| `notes` | text | nullable | |

**Check constraints (enforced in the schema):**

```sql
CHECK (property NOT IN ('OTR','WVTR','CTR')
       OR (temp_c IS NOT NULL AND rh_pct IS NOT NULL
           AND driving_force_basis IS NOT NULL))
CHECK (grade = 'A' OR grade = 'B' OR grade = 'C' OR grade = 'D')
CHECK (completeness IN ('FULL','PARTIAL','CROSS_CHECK_ONLY'))
```

### `material_layer`

| Column | Type | Notes |
|---|---|---|
| `layer_id` | int PK | |
| `structure_id` | FK → `structure` | |
| `position` | int | 1 = outer |
| `material_id` | FK → `material` | |
| `thickness_um` | real NOT NULL | |
| `role` | text | `OUTER` \| `BARRIER` \| `SEAL` \| `BULK` |

### `structure`

| Column | Type | Notes |
|---|---|---|
| `structure_id` | int PK | e.g. `LFR-3` = BOPP 45 µm + PVC 25 µm |
| `name` | text | |
| `is_laminate` | bool | |
| `perforated` | bool | |
| `removed_area_m2` | real nullable | From `PHYSICS_SPEC.md` §3.4 |

## 3. Commodity store

### `commodity`

| Column | Type | Notes |
|---|---|---|
| `commodity_id` | text PK | |
| `name`, `name_local` | text | |
| `category` | text | cereal, pulse, oilseed, fruit, vegetable, dairy, snack, spice… |
| `respires` | bool | Routes to the MAP path |
| `respiration_class` | text nullable | `LOW` \| `MEDIUM` \| `HIGH` \| `VERY_HIGH` — **null when unsourced**; never defaulted |
| `is_fresh_produce` | bool | |
| `completeness` | text | Per-commodity completeness score (NFR-13) |

### `commodity_property`

| Column | Type | Notes |
|---|---|---|
| `property` | text | `MOISTURE_INITIAL`, `MOISTURE_CRITICAL`, `WATER_ACTIVITY_CRITICAL`, `FAT_PCT`, `OIL_PCT`, `PH`, `RESPIRATION_RATE_O2`, `RESPIRATION_RATE_CO2`, `MICHAELIS_VM`, `MICHAELIS_KM`, `MICHAELIS_KI`, `ISOTHERM_SLOPE`, `O2_TOLERANCE_MG_PER_KG` |
| `value`, `unit` | real, text | |
| `basis` | text NOT NULL | `MEASURED` \| `LITERATURE` \| `USER_SUPPLIED` \| `ESTIMATED` |
| `estimate_model_id` | FK nullable | **Required when `basis = 'ESTIMATED'`** |
| `temp_c` | real nullable | Required for respiration properties |
| `source_id` | FK NOT NULL | Required unless `basis = 'USER_SUPPLIED'` |
| `entered_by`, `entered_at` | | |

**The `basis` field is the load-bearing one.** An estimated critical moisture content and a measured one
must never look alike in a response. `ARCHITECTURE.md` §3; `API_CONTRACT.md` §6.

## 4. Validation ranges (FR-03, `INPUT_RANGE` refusals)

| Input | Range | Basis | Out-of-range response |
|---|---|---|---|
| moisture content | 0.5–95 % wb | grain/milling practice at the low end, produce at the high end | `R-07 INPUT_OUT_OF_RANGE` |
| oil/fat content | 0–80 % | no food exceeds this except extracted oil | R-07 |
| pH | 1–14 | definition | R-07 |
| respiration rate | 0–100 `cm³·kg⁻¹·h⁻¹` | highest reported respiration of any produce is well below this | R-07 |
| desired shelf life | 1 day – 1 825 days (5 years) | below 1 day the package is not the limiting factor; above 5 years the isotherm linearity assumption fails | R-07 |
| storage temperature | −40 – 60 °C | cold-chain to hot-climate ambient; outside this, no stored property applies | R-07 |
| relative humidity | 1–99 % | 0 % and 100 % are not real storage conditions | R-07 |
| free volume | > 0 | physical | R-08 |
| fill weight | > 0 | physical | R-08 |
| package area | > 0 | physical | R-08 |

**Note on the shelf-life upper bound:** the Heiss–Eichner linear-isotherm assumption degrades over long
horizons. Rather than silently producing a long number, the system warns when the computed time exceeds
the range over which the source validated the model.

## 5. Parameter store

### `physical_parameter`

| Column | Type | Notes |
|---|---|---|
| `parameter_id` | text PK | `R_UNIVERSAL_GAS`, `MOLAR_VOLUME_STP`, `M_O2`, `Y_O2_AIR`, `Z_CO2_AIR`, `EA_OTR_<POLYMER>`, `EA_CTR_<POLYMER>`, `EA_RESPIRATION`, `SVP_WATER_MMHG` |
| `value`, `unit` | real, text | |
| `validity_min`, `validity_max` | real nullable | **Applied as a guard** — using a parameter outside its range raises `R-09` |
| `source_id` | FK NOT NULL | |
| `notes` | text | e.g. the source's own unit string when it disagrees with the value |

## 6. Source store

### `source`

| Column | Type | Notes |
|---|---|---|
| `source_id` | text PK | `P02`, `R04`, … |
| `citation` | text NOT NULL | Full citation |
| `locator` | text nullable | Table / equation / page |
| `grade` | text NOT NULL | A–D |
| `retrieved_at` | date nullable | |
| `sha256` | text nullable | Present only when the file is archived in this folder |
| `archive_path` | text nullable | `05_REFERENCES/papers/…` |
| `access_status` | text | `ARCHIVED` \| `LOCATED_NOT_ARCHIVED` \| `NOT_OBTAINED` |
| `limitations` | text | What this source cannot establish |

Populated from `05_REFERENCES/MANIFEST.json` and rendered in `04_RESEARCH/SOURCE_LIBRARY.md`.

## 7. Estimation store

| Table | Purpose |
|---|---|
| `estimate_model` | Model kind, hyperparameters, training-data hash, artifact hash, created_at |
| `estimate` | Links a predicted value to its model; carries a prediction interval |

Any value with `basis = 'ESTIMATED'` or produced by an estimate model must carry its model reference and
its interval. `ADR/0007`.

## 8. Derived views

| View | Definition | Used by |
|---|---|---|
| `v_transmission_canonical` | All transmission properties converted to canonical units with their basis retained | Requirement engine |
| `v_property_completeness` | Per material × property, whether a value exists at the required condition | Refusal R-05 |
| `v_commodity_readiness` | Per commodity, which required parameters exist and their basis | Refusal R-02, NFR-13 |

## 9. What is deliberately not stored

| Not stored | Reason |
|---|---|
| A recommended material on a commodity row | The recommendation is computed, not remembered. Storing it would create a path by which a stale answer could be served as a fresh one. |
| User requests and their results | Reproducibility means recomputation, not recall; also removes a second unreviewed data source |
| Live prices | Unverifiable and unstable; cost is entered with a date and a source |
| Normalization constants or criteria weights in code | Configuration rows, because the archived study shows they change the ranking |
| Any value without a `source_id` | The central rule |
