# Traceability Specification (SIH26236)

Optional feature F-04 from the problem statement: *"QR-based traceability."*

**Scope decision, stated up front:** this specification makes a recommendation **reproducible from a
scan**, offline, by anyone holding the code and this document. It is not a supply-chain provenance
system, and it does not claim to be one.

---

## 1. What the payload is for

Three uses, in order of value:

| # | Use | Who benefits |
|---|---|---|
| 1 | **Recompute the recommendation later** without the application, from the inputs and the database-state hash | Researcher, auditor |
| 2 | **Carry the specification onto the package** so a converter or a buyer can read the requirement without a login | Converter, buyer, cooperative |
| 3 | **Attach the recommendation to a physical lot** for a producer's own records | Small manufacturer |

Use 1 is the one that matters for this project's evidence discipline: a QR code that makes an answer
independently checkable is the physical analogue of the rationale object.

## 2. Payload schema

The payload is a compact JSON document, optionally deflate-compressed and base64url-encoded. Target
size: **under 1 000 bytes before compression**, so it fits a QR version 20 or lower and stays scannable
with a phone camera at a reasonable distance.

```json
{
  "v": 1,
  "id": "rec_20260925_130411_7f3a",
  "at": "2026-09-25T13:04:11+05:30",
  "db": "sha256:3c1f…",
  "u": "SIH26236/UNITS_AND_CONVENTIONS.md@2026-09-25",
  "in": {
    "commodity": "guava",
    "shelf_life": [21, "day"],
    "temp": [10, "degC"],
    "rh": [90, "%"],
    "storage": "chilled",
    "fill": [1.00, "kg"],
    "area": [0.0722, "m2"],
    "free_volume": [618, "cm3"]
  },
  "req": {
    "binding": "MAP_RESPIRATION",
    "wvtr": [0.51, "g/(m2.day)", "ceiling"],
    "otr": [0.96, "cm3/(m2.day)", "100PCT_O2", "ceiling"],
    "tr": [3.85, "-"]
  },
  "rec": {
    "structure": "BOPP45/PVC25",
    "thickness_um": [45, 25],
    "controlling_layer": 1,
    "perforated": false,
    "removed_area_m2": 0.0
  },
  "sens": { "mcc": "WVPR", "deg_pct": 14.1, "survives": false },
  "src": ["P02", "P03", "P06", "R03"],
  "w": ["W-CROSS-CONDITION-COMPARISON"],
  "sig": "sha256:9b7d…"
}
```

### 2.1 Field rules

| Field | Meaning | Required |
|---|---|---|
| `v` | Payload schema version | yes |
| `id` | Recommendation identifier assigned by the server | yes |
| `at` | Evaluation timestamp with offset | yes |
| `db` | Database-state hash — the same value returned by `/health` | yes |
| `u` | Units policy version | yes |
| `in` | Complete input set, each numeric as `[value, unit]` | yes |
| `req` | The computed requirement, including the binding constraint | yes |
| `rec` | The recommended structure, per-layer thickness, and perforation | yes |
| `sens` | Most critical criterion, its criticality degree, whether the pick survives re-weighting | yes |
| `src` | Source identifiers used | yes |
| `w` | Warning codes raised | when any |
| `sig` | Hash over the canonical serialization of all preceding fields | yes |

**Every numeric value is an array of value and unit.** A payload with a bare number is invalid, in the
same way and for the same reason as a request (`API_CONTRACT.md` §4).

### 2.2 Canonical serialization

For `sig` to be checkable, serialization must be deterministic:

| Rule | Detail |
|---|---|
| Key order | Lexicographic, ASCII |
| Number format | Shortest representation that round-trips, no exponent for the ranges used |
| Whitespace | None |
| Unicode | NFC-normalized; ASCII-only field names |
| Compression | Optional, and indicated by a leading `z:` marker on the encoded string |

## 3. Encoding

| Step | Detail |
|---|---|
| 1 | Build the JSON object in §2 |
| 2 | Serialize canonically (§2.2) |
| 3 | Compute `sig` over the bytes of step 2 |
| 4 | Optionally deflate |
| 5 | Base64url-encode (no padding) |
| 6 | If the result exceeds 800 characters, apply the lossy projection in §4 |

## 4. Lossy projection

If the full payload does not fit the target QR capacity, fields are dropped in a fixed order, and the
payload's `v` field is incremented with a `lvl` marker so a reader knows what is missing. Silent
truncation is prohibited.

| Drop order | Field | Consequence of its absence |
|---|---|---|
| 1 | `sens` | The recommendation is no longer self-qualifying |
| 2 | `w` | Conditions caveats lost |
| 3 | `src` | Provenance must be looked up by source id elsewhere |
| 4 | `db` | **The payload becomes non-reproducible** — the code must be marked `lvl:4` and the reader must be told it is informational only |
| — | `in`, `req`, `rec`, `sig` | **Never dropped.** Without the inputs and the requirement the code carries nothing worth printing. |

**Rule:** if the payload cannot fit even at `lvl:3`, the system emits a short reference code instead of a
QR payload, and the reference resolves through `GET /trace/{id}` when online. It does not print a code
that appears complete but is not.

## 5. Decoding without the application

The payload is designed to be read by eye from a QR scan plus this document. For use 1
(recomputation), a reader needs:

1. The inputs in `in`.
2. The formulas in `PHYSICS_SPEC.md`.
3. The property values from `src`, at the conditions recorded there.

Because `u` pins the units policy version and `db` pins the database state, a recomputation either
reproduces the original numbers or reveals that the data changed. That is the property that makes this
worth carrying.

## 6. What this is not

| Not claimed | Reason |
|---|---|
| Supply-chain provenance — where a physical package has been | Requires custody events the system never sees |
| Anti-counterfeiting | No secret, no signature authority, no key management |
| A food-safety record | It carries a recommendation, not a measurement |
| A claim that the packaged product met the specification | It records what was recommended, not what was bought or used |

The last row is the one most likely to be misread. A QR code printed from this system states what the
system recommended for those inputs — nothing about the material actually used.

## 7. Storage and retrieval

| Aspect | Rule |
|---|---|
| Server-side retention | Recommendation records may be stored to serve `GET /trace/{id}` **if** the deployment requires it; storing them is not required for the QR path, which is self-contained |
| If stored | Store the request, the response hash and the database-state hash — never a denormalised copy of property values, which would become a competing source of truth |
| Expiry | A trace record older than the property data it used is marked `STALE_DATA`; the payload still decodes, but the reader is told the data has moved |
| Reconciliation | Because `db` is embedded, a mismatch between a stored record and the current database detects that a property changed after the recommendation — the event an auditor most wants to find |
