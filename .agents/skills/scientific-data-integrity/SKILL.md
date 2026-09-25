---
name: scientific-data-integrity
description: "MANDATORY protocol for all data acquisition, feature engineering, and model training. Strictly prohibits synthetic data, procedural shortcuts, mathematical proxy formulas, or regional subsampling when Pan-India/authentic datasets are required. Enforces 'No data is better than contaminated data'."
---

# Scientific Data Integrity & Uncompromising Authenticity Protocol

> **Core Axiom**: **NO DATA IS INFINITELY BETTER THAN CONTAMINATED DATA.**  
> Under no circumstances may an agent fabricate, procedurally simulate, proxy-calculate, or shortcut a dataset when the user has requested real physical data.

---

## 🚫 The 5 Inviolable Rules of Data Integrity

### Rule 1: Zero Synthetic Fallbacks or Mathematical Proxies
* **Never** use mathematical conversion formulas (e.g., multiplying ground concentrations by an assumed boundary layer height $H_{\text{pbl}}$) to manufacture satellite vertical column densities.
* If a dataset claims to be **Copernicus Sentinel-5P TROPOMI**, it **must** be extracted directly from official Sentinel-5P Level-2/Level-3 NetCDF/HDF5 products in true $\text{mol/m}^2$.
* If an official satellite dataset is slow or complex to download, **state the true time/resource requirement plainly**. Never substitute a weather forecast API or chemical transport model under the name of a satellite.

### Rule 2: Absolute Pan-India Geographic Coverage (No Regional Skimping)
* When a dataset is required for **Pan-India**, it must cover the entire sovereign extent of the Republic of India:
  * **Latitude**: $6.5^\circ\text{N}$ to $37.5^\circ\text{N}$
  * **Longitude**: $68.0^\circ\text{E}$ to $97.5^\circ\text{E}$
* **Never** sample 28 city centroids or regional hubs and claim it represents the country.
* If an instrument has a physical orbital limit (such as JAXA Himawari-9 terminating at $80.0^\circ\text{E}$ due to Earth curvature from its $140.7^\circ\text{E}$ orbital slot), **declare the physical boundary transparently**. Never hide the boundary or extrapolate fake curves across the blindspot.

### Rule 3: Zero Procedural Generation
* **Never** generate synthetic imagery, tensors, or features using hardcoded base profiles, Gaussian noise ($\mathcal{N}(\mu, \sigma)$), or procedural geometric patterns (e.g., the rejected 20,000 Sentinel-2 synthetic NPZ).
* Every image chip, spectral band, time series, or tabular detection must be fetched directly from official space agency repositories (ESA Copernicus, NASA Earthdata, ISRO MOSDAC/NRSC, JAXA, NOAA).

### Rule 4: Strict Unit & Domain Consistency
* **Never** merge or concatenate feature columns across years or datasets if their physical units, observation geometries, or scales differ.
* Always inspect and log:
  * Minimum, maximum, mean, and standard deviation.
  * Exact measurement units ($\text{mol/m}^2$ vs $\mu\text{g/m}^3$, $\text{Kelvin}$ vs $\text{Celsius}$, $\text{MW}$ vs $\text{W/m}^2$).
  * Any discrepancy of $>10\times$ between baseline and incoming data is a **hard stop** requiring forensic investigation, not blind concatenation.

### Rule 5: Transparent Failure Over Silent Simulation
* If an API is rate-limited, an FTP server is slow, or an endpoint requires credentials:
  * **STOP and report the truth immediately.**
  * State the exact error, the time required for full genuine extraction, and official alternatives.
  * **Never silently fall back to an approximation to make the script exit with code 0.**

---

## 🛑 Forbidden Anti-Patterns (Immediate Failure Conditions)

| Anti-Pattern | Description | Why It Is Prohibited |
|:---|:---|:---|
| **The Proxy Multiplier** | Converting $\mu\text{g/m}^3 \to \text{mol/m}^2$ via assumed $1,200\text{m}$ PBL height | Injects unverified assumptions; model trains on an artificial mathematical model, not physical reality. |
| **The Hub Broadcast** | Assigning 28 urban monitoring stations across 1.7M rural fire points | Falsely assigns urban smog to pristine mountain forests; destroys spatial micro-meteorology. |
| **The Noise Generator** | Creating arrays with `np.random.normal()` around hardcoded base profiles | Complete fabrication; produces near-zero standard deviations ($0.38\text{ DN}$) that ruin vision models. |
| **The Naive Bounding Box** | Using a rectangular box that captures 61 foreign flare sites in Pakistan/Bangladesh | Contaminates sovereign national modeling with transboundary industrial facilities. |
| **The Delimiter Glitch** | Parsing joined numbers as $303,318\text{ K}$ without physical plausibility bounds | Single astronomical outliers poison tree split criteria and neural network gradient updates. |

---

## 📋 Pre-Flight Verification Checklist (Required Before Every Training Run)

Before ANY dataset is accepted or fed into Phase 2 Feature Fusion or Model Retraining:

1. [ ] **Source Provenance**: Is the raw file traceable to an official space agency / government server (ESA, NASA, ISRO, NOAA, JAXA, CPCB)?
2. [ ] **Unit Check**: Are the physical units identical to the training baseline?
3. [ ] **Coordinate Validation**: Are all coordinates strictly bounded within sovereign Indian territory and EEZ?
4. [ ] **Distribution Sanity**: Are standard deviations and physical bounds realistic according to Planck, Stefan-Boltzmann, and atmospheric physics?
5. [ ] **Zero Synthetic Check**: Is there zero procedural noise, zero proxy math, and zero hardcoded simulated arrays?

---

## Invocation Guideline

Whenever the user states:
* *"Verify data authenticity"*
* *"No synthetic data"*
* *"Every dataset must cover Pan-India"*
* Or invokes this skill explicitly

You MUST strictly comply with this protocol. No shortcuts. No approximations. Only real, verified data.
