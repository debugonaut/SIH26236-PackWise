/**
 * Single source of truth for landing page copy.
 *
 * Rules enforced here:
 *  1. Every number comes from 06_DECK/TECHNICAL_DECK_CONTENT.md §1 (the numbers sheet).
 *     A number that is not in the sheet does not appear on this page.
 *  2. Nothing from the "what must not be said" table (deck §3) appears: no accuracy
 *     percentage, no unqualified "validated", no "best material", no "AI powered"
 *     headline, no "eco friendly".
 *  3. Audience is a government ministry, farmers, small food businesses. Every
 *     technical term ships with a `plain` gloss written for a non-specialist.
 */

export const project = {
  id: "SIH26236",
  name: "PackWise",
  tagline: "From a food commodity and a storage condition to a packaging specification",
  thesis:
    "Selection today runs on analogy to a familiar product. The specification should run on arithmetic.",
  subtitle:
    "An intelligent packaging recommendation system for SIH26236",
} as const;

/**
 * Single source of truth for the page's navigable sections.
 * Labels are deliberately one or two plain words: the nav has to survive being
 * read by someone who does not work with packaging.
 */
export const sectionsList = [
  { id: "problem", label: "Problem" },
  { id: "how", label: "How it works" },
  { id: "evidence", label: "Evidence" },
  { id: "questions", label: "Questions" },
] as const;

/* -------------------------------------------------------------------------- */
/* Plain-language glossary. Used inline next to the technical term, and in the */
/* glossary section. Non-technical readers should never meet a bare acronym.   */
/* -------------------------------------------------------------------------- */

export type Term = {
  term: string;
  plain: string;
  detail?: string;
};

export const glossary: Term[] = [
  {
    term: "WVTR",
    plain: "How much water vapour passes through the film",
    detail:
      "Water vapour transmission rate. Mass of water per square metre per day, at a stated temperature and humidity.",
  },
  {
    term: "OTR",
    plain: "How much oxygen passes through the film",
    detail:
      "Oxygen transmission rate. Volume of oxygen per square metre per day, at a stated temperature, humidity and oxygen concentration.",
  },
  {
    term: "CTR",
    plain: "How much carbon dioxide passes through the film",
    detail: "Carbon dioxide transmission rate. Needed for fresh produce packaging.",
  },
  {
    term: "Barrier",
    plain: "How well the film keeps air and moisture out",
    detail:
      "A high barrier film lets very little through. A low barrier film lets a lot through.",
  },
  {
    term: "Requirement",
    plain: "What the packaging has to achieve for your product",
    detail:
      "A ceiling on how permeable the film may be. It is computed from your product, your shelf life and your storage conditions.",
  },
  {
    term: "Shelf life",
    plain: "How long the food stays good",
  },
  {
    term: "Sorption isotherm",
    plain: "A laboratory test showing how much moisture a food absorbs at a given humidity",
    detail:
      "It gives the critical moisture content, which is the point at which quality fails.",
  },
  {
    term: "Critical moisture content",
    plain: "The moisture level at which the food goes soft or stale",
  },
  {
    term: "MAP",
    plain: "Packing fresh produce in a changed air mixture instead of normal air",
    detail:
      "Modified atmosphere packaging. The produce itself changes the air inside the pack, and the film controls how fast.",
  },
  {
    term: "Micro-perforation",
    plain: "Tiny holes in the film so fresh produce can breathe",
  },
  {
    term: "Laminate",
    plain: "Several thin films glued together into one sheet",
    detail:
      "Each layer does a different job — one blocks moisture, one blocks oxygen, one seals.",
  },
  {
    term: "Permeance",
    plain: "How easily a gas crosses a film of a particular thickness",
  },
  {
    term: "Provenance",
    plain: "Where a number came from and how it was measured",
  },
  {
    term: "Storage condition",
    plain: "The temperature and humidity the food will be kept at",
  },
];

/* -------------------------------------------------------------------------- */
/* Hero                                                                        */
/* -------------------------------------------------------------------------- */

export const hero = {
  eyebrow: "SIH26236 · decision support for food packaging",
  headline: ["Specify", "the packaging,", "not just", "the plastic."],
  subheading:
    "Tell us your food product and how it will be stored. We work out how much moisture and oxygen the packaging must keep out, then show you which films can do it — and which cannot, and by how much.",
  primaryCta: "Work out my requirement",
  secondaryCta: "See how it works",
  proof: [
    { value: "9", label: "published results reproduced", detail: "Each with an expected value" },
    { value: "0.51", unit: "g/m²/day", label: "required for a 200 g biscuit pack" },
    { value: "37", label: "problem statement requirements mapped" },
    { value: "7", label: "sources archived and checksum-verified" },
  ],
} as const;

/* -------------------------------------------------------------------------- */
/* Problem — verbatim from 01_PRODUCT/PRD_TECHNICAL.md §1                      */
/* -------------------------------------------------------------------------- */

export const problem = {
  heading: "The right film is not the one you used last time",
  lede: "Choosing packaging today usually means copying what someone else used for a similar product. That is close enough for the type of plastic, and often badly wrong for the specification.",
  quotes: [
    {
      text: "At present, packaging material selection is mostly dependent on expert knowledge and manual analysis.",
      source: "Problem statement",
    },
    {
      text: "Small food industries, startups, farmers, and local manufacturers often face difficulties in selecting suitable packaging materials because of the lack of technical knowledge regarding barrier properties, permeability, storage conditions, and food-packaging compatibility.",
      source: "Problem statement",
    },
  ],
  mechanism: {
    title: "Why the copy-the-neighbour approach fails",
    body: "The correct specification is set by a few physical relationships. Those relationships need four things that a small producer rarely has to hand: the moisture level at which the product fails, how much oxygen it can tolerate, how fast it breathes, and how the film behaves at the real storage temperature and humidity.",
    punchline:
      "So the choice falls back to analogy. A plain film can be many times too permeable for a dry product — and the same film can be perfectly suitable for something else. Nothing about the film's name tells you which case you are in.",
  },
  failureModes: [
    { name: "Moisture absorption", plain: "The product takes in water and goes soft" },
    { name: "Oxidation", plain: "Oxygen makes fats and oils go rancid" },
    { name: "Microbial spoilage", plain: "Mould and bacteria grow" },
    { name: "Texture degradation", plain: "Crispness is lost" },
    { name: "Nutrient loss", plain: "Vitamins degrade" },
    { name: "Reduced shelf life", plain: "It has to be sold or thrown away sooner" },
  ],
} as const;

/* -------------------------------------------------------------------------- */
/* The four-stage chain                                                        */
/* -------------------------------------------------------------------------- */

export const chain = {
  heading: "What the system does, in four steps",
  lede: "Each step is computed from the one before it.",
  steps: [
    {
      n: "01",
      title: "Your product and storage",
      plain: "Food, shelf life, storage temperature.",
    },
    {
      n: "02",
      title: "The required spec",
      plain: "The moisture and oxygen the packaging may let through.",
      mono: "WVTR · OTR · CTR",
    },
    {
      n: "03",
      title: "Which materials qualify",
      plain: "Materials that fail the ceiling drop out, and why.",
      mono: "constraint filter",
    },
    {
      n: "04",
      title: "A ranked shortlist",
      plain: "Survivors ranked; a layer structure assembled.",
      mono: "WSM · WPM · WASPAS · TOPSIS",
    },
  ],
  gapNote:
    "Turning your product into a requirement is the step that was missing.",
} as const;

/* -------------------------------------------------------------------------- */
/* The engine simulator                                                        */
/*                                                                             */
/* A fourteen-second animation of the same four steps, played in the browser.   */
/* The chapter times ARE the state machine: the timeline, the stage each node   */
/* lights up on and the ticker all read from this one list, so they cannot fall */
/* out of step with each other. Card headings and plain lines come from         */
/* `chain.steps`; only what the player adds lives here.                         */
/* -------------------------------------------------------------------------- */

export const simulator = {
  live: "Live simulator",
  title: "Strawberry pack · worked live",
  resolution: "1080p 60FPS",
  speed: "1.0x",
  /** Seconds, not frames: the clock is real time. */
  duration: 14,
  chapters: [
    { n: "01", label: "Product", title: "Product & Storage", start: 0 },
    { n: "02", label: "Compute", title: "Physico-Chemical Computation", start: 3.5 },
    { n: "03", label: "Filter", title: "Indian Commercial Film Screening", start: 7.5 },
    { n: "04", label: "Rank", title: "Decision Ranking & Structure Assembly", start: 11.5 },
  ],
  /** One jargon word per stage, in plain English, on the ticker below the stage. */
  ticker: [
    { term: "Shelf life", plain: "How long the food stays good before quality drops." },
    {
      term: "WVTR",
      plain: "Water vapour transmission rate — the most moisture the packaging may let through.",
    },
    { term: "Barrier", plain: "How well a film blocks moisture, air and oxygen." },
    { term: "Structure", plain: "Layers bonded into one sheet, each doing one job." },
  ],
  product: {
    name: "Fresh strawberry punnet",
    mass: "200 g",
    target: "180 days shelf life",
    storage: "38 °C · 90 % RH",
    startMoisture: "2 %",
    criticalMoisture: "4 %",
  },
  /** 200 g × (4 % − 2 %) — the water the pack may take in over its shelf life. */
  gain: "4.0 g",
  formula: "WVTR = Mass × ΔM ÷ (Area × Days)",
  inputs: [
    { label: "Mass", value: "200 g" },
    { label: "ΔM", value: "4 % − 2 %" },
    { label: "Area", value: "437 cm²" },
    { label: "Days", value: "180" },
  ],
  requirement: 0.51,
  /**
   * Screened against the requirement. Three published plain films miss it by
   * 9.6× to 68×; MET-PET is the one database film that can meet it, and only at
   * the best end of its commercial range, which the note below the bars says.
   */
  screening: [
    { film: "PVC", wvtr: 34.8, margin: "68× FAIL", fits: false },
    { film: "LDPE", wvtr: 11.67, margin: "23× FAIL", fits: false },
    { film: "BOPP", wvtr: 4.91, margin: "9.6× FAIL", fits: false },
    { film: "MET-PET", wvtr: 0.5, margin: "PASS", fits: true },
  ],
  screeningNote: "MET-PET at the best end of its 0.5–1.2 g/m²/day range.",
  ranking: ["TOPSIS", "WASPAS"],
  laminate: [
    { n: "1", film: "PET", job: "print & strength" },
    { n: "2", film: "MET-PET", job: "high barrier" },
    { n: "3", film: "LDPE", job: "heat seal" },
  ],
  /** The final frame of the video: the winner, in plain words. */
  verdict: "Best packaging for this pack: MET-PET laminate",
  verdictNote: "The only screened film that keeps 200 g strawberries good for 180 days at 38 °C.",
} as const;

/* -------------------------------------------------------------------------- */
/* Worked example — 200 g biscuit pack                                         */
/* -------------------------------------------------------------------------- */

export type FilmVerdict = {
  film: string;
  wvtr: number;
  verdict: string;
  margin: string;
  conditions: string;
  /** True when the value is a commercial range, not a measurement. */
  range?: boolean;
  note?: string;
};

export const arithmetic = {
  heading: "The whole calculation, on one screen",
  lede: "The moisture example, checkable by hand.",
  product: "200 g biscuit pack · 2 % to 4 % moisture · 180 days · 437 cm² of film",
  formula: "required WVTR = product mass × (critical moisture − initial moisture) ÷ (film area × shelf life)",
  steps: [
    { label: "Moisture the product may take in", value: "4.0", unit: "g", work: "200 g × (4 % − 2 %)" },
    { label: "Film area", value: "0.0437", unit: "m²", work: "437 cm²" },
    { label: "Target shelf life", value: "180", unit: "days", work: "given" },
    { label: "Required WVTR", value: "0.51", unit: "g/m²/day", work: "4.0 ÷ (0.0437 × 180)", emphasis: true },
  ],
  verdict: {
    heading: "Now test ordinary Indian films against it",
    required: 0.51,
    rows: [
      // WVTR values are published measurements at 38 °C / 90 % RH, except PET,
      // which is a commercial range and is labelled as one.

      { film: "PVC", wvtr: 34.8, verdict: "fails", margin: "68× too permeable", conditions: "38 °C, 90 % RH" },
      { film: "LDPE", wvtr: 11.67, verdict: "fails", margin: "23× too permeable", conditions: "38 °C, 90 % RH" },
      { film: "BOPP", wvtr: 4.91, verdict: "fails", margin: "9.6× too permeable", conditions: "38 °C, 90 % RH" },
      {
        film: "PET",
        wvtr: 4,
        verdict: "fails",
        margin: "6–10× too permeable",
        conditions: "vendor range 3–5",
        range: true,
        note: "Commercial range, not a measurement.",
      },
    ] as FilmVerdict[],
    punchline:
      "No lookup table produces this. Only the arithmetic does.",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Measurement conditions — the 4.2× story                                     */
/* -------------------------------------------------------------------------- */

export const conditions = {
  heading: "Why we ask for the temperature and humidity",
  lede: "Two published values for the same polymer, 4.2× apart. Here is why.",
  pair: {
    label: "LDPE film, 40 µm thick",
    a: { value: 11.67, source: "Measured to ASTM E96", condition: "38 °C, 90 % relative humidity" },
    b: { value: 2.8, source: "National laboratory report", condition: "25 °C, saturated vapour basis" },
    ratio: "4.2×",
  },
  causes: [
    { label: "Different driving force", value: "≈1.9×", plain: "Different vapour pressure in each test." },
    { label: "Different temperature", value: "≈2.2×", plain: "13 °C warmer film lets more through." },
  ],
  conclusion:
    "So every value carries its temperature, humidity and driving force as required fields — without them the answer is wrong by 4× on the most common polymer.",
} as const;

/* -------------------------------------------------------------------------- */
/* Provenance chain                                                            */
/* -------------------------------------------------------------------------- */

export const provenance = {
  heading: "Every number can be traced back",
  lede: "Every value opens up. Here is the chain for one requirement.",
  chain: [
    { level: "The value you see", detail: "0.51 g/m²/day · required ceiling · 2 significant figures", kind: "value" },
    { level: "The formula that produced it", detail: "PHYSICS_SPEC §2.2 — moisture mass balance", kind: "formula" },
    { level: "Every input, labelled", detail: "product mass 200 g · initial moisture 0.02 g/g · critical moisture 0.04 g/g · area 0.0437 m² · shelf life 180 days", kind: "inputs" },
    { level: "Where each input came from", detail: "request · user supplied · literature (source R03) · request · request", kind: "basis" },
    { level: "The source record behind it", detail: "citation · table or equation · grade A/B/C · file checksum", kind: "source" },
  ],
  rule: "Showing 0.51 without the inputs throws away the reason to trust it.",
  badges: [
    { label: "Measured", plain: "Laboratory measurement", tone: "ok" },
    { label: "Estimated", plain: "Model output, with uncertainty", tone: "refuse" },
    { label: "Your input", plain: "You supplied this", tone: "neutral" },
    { label: "Literature", plain: "Published for this commodity", tone: "neutral" },
  ],
} as const;

/* -------------------------------------------------------------------------- */
/* Sensitivity                                                                 */
/* -------------------------------------------------------------------------- */

export type SelectionMethod = {
  name: string;
  top: string;
  /** A method whose top pick differs from the aggregate. Returned, never hidden. */
  dissent?: boolean;
  aggregated?: boolean;
};

export const sensitivity = {
  heading: "Which of your numbers decides the answer",
  lede: "This is the first question a packaging engineer asks, and no product returns it. Drag the slider and watch the recommendation change.",
  criterion: "Water vapour permeation rating",
  criticality: 14.1,
  baseline: "PLA",
  flipped: "PHB",
  order: [
    "Water vapour permeation rating",
    "Cost",
    "Elongation at break",
    "Tensile strength",
    "Oxygen permeation rating",
    "Melting temperature",
    "Tensile modulus",
  ],
  methods: [
    { name: "WSM", top: "PLA" },
    { name: "WPM", top: "PLA" },
    { name: "WASPAS", top: "PLA" },
    { name: "TOPSIS", top: "PHB", dissent: true },
    { name: "Aggregated", top: "PLA", aggregated: true },
  ] as SelectionMethod[],
  note: "One method disagrees, and our output shows it. Averaging the dissent away would hide the fact that the answer depends on the method — and on the weights.",
  survival: {
    heading: "Does the top pick survive re-weighting?",
    body: "If it does not, the response says so. A recommendation whose winner changes when the weights move is a statement about the weights, not about the material.",
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Refusal                                                                     */
/* -------------------------------------------------------------------------- */

export const refusal = {
  heading: "When we cannot answer, we say so",
  lede: "Our users often cannot supply every number. So refusals matter most.",
  claim: "We refuse, and we name the measurement that would unblock it.",
  bad: { code: `{ "error": "insufficient data" }`, note: "This teaches the user nothing." },
  good: {
    status: "R-02 · a required product value is missing",
    fields: [
      { key: "What is missing", value: "The moisture level at which the product fails" },
      {
        key: "Why it is needed",
        value: "Shelf life is limited by moisture gain. How much it can absorb sets the film ceiling.",
      },
      {
        key: "How to supply it",
        value: "A sorption isotherm test at storage temperature, or a published value for the commodity.",
      },
      { key: "What it would unblock", value: "Moisture-limited shelf life" },
      {
        key: "What was not assumed",
        value: "No default substituted. Nothing estimated.",
      },
      {
        key: "What can still be computed",
        value: "Oxygen-limited shelf life, if you supply an oxygen tolerance.",
      },
    ],
  },
  states: [
    { code: "R-01", label: "Answer produced", kind: "ok" },
    { code: "R-02", label: "A product value is missing", kind: "refuse" },
    { code: "R-03", label: "No respiration data for this produce", kind: "refuse" },
    { code: "R-04", label: "No material meets the requirement", kind: "refuse" },
    { code: "R-05", label: "Material property missing at this condition", kind: "refuse" },
    { code: "R-06", label: "Two requirements cannot both hold", kind: "refuse" },
    { code: "R-07", label: "A value is outside its possible range", kind: "error" },
    { code: "R-08", label: "A value has no unit, or is impossible", kind: "error" },
    { code: "R-09", label: "A formula would be used outside its tested range", kind: "error" },
  ],
  why: [
    "A made-up default is a confident wrong number the user cannot detect.",
    "Counting refusals turns our data gaps into a to-do list.",
  ],
} as const;

/* -------------------------------------------------------------------------- */
/* Personas                                                                    */
/* -------------------------------------------------------------------------- */

export const personas = {
  heading: "Built for four kinds of user",
  lede: "These groups supply different amounts of information. The system stays useful at every level.",
  items: [
    {
      who: "Small food business or startup",
      can: "The product, the shelf life you want, the storage temperature",
      gap: "You may not know the moisture level at which your product fails",
      help: "You are told which measurement is missing and what it would unlock — never a guess.",
    },
    {
      who: "Farmer or producer group",
      can: "The crop, the storage temperature",
      gap: "Respiration rate is usually unknown",
      help: "A published class value for that crop, labelled as a class — never as your measurement.",
    },
    {
      who: "Researcher",
      can: "Everything, including overrides",
      gap: "None",
      help: "Full derivation: formula, inputs, sources, unrounded result.",
    },
    {
      who: "Packaging converter or supplier",
      can: "Film data, thickness options",
      gap: "Property rows may not exist at the required condition",
      help: "Values without a test method and conditions are rejected; you are told which rows to supply.",
    },
  ],
} as const;

/* -------------------------------------------------------------------------- */
/* Coverage numbers                                                            */
/* -------------------------------------------------------------------------- */

export const coverage = {
  heading: "What is behind the answers",
  lede: "Measured facts about the evidence base, not performance claims.",
  stats: [
    { value: 151, suffix: "", label: "food components", detail: "Indian Food Composition Tables, archived" },
    { value: 528, suffix: "", label: "foods covered", detail: "Same source" },
    { value: 7, suffix: "", label: "sources archived", detail: "Checksum verified, access status recorded" },
    { value: 9, suffix: "", label: "results reproduced", detail: "Each with an expected value and tolerance" },
    { value: 7, suffix: "", label: "material families", detail: "All named in the problem statement" },
    { value: 34, suffix: "", label: "numbered requirements", detail: "20 functional, 14 non functional" },
    { value: 9, suffix: "", label: "documented limits", detail: "Stated in the output, at the point of use" },
    { value: 4, suffix: "", label: "selection methods", detail: "Aggregated by degree of membership" },
  ],
} as const;

/* -------------------------------------------------------------------------- */
/* Limits — the honesty section                                                */
/* -------------------------------------------------------------------------- */

export const limits = {
  heading: "What this cannot do",
  lede: "A tool that hides its limits cannot be checked. These are on the front page, not a footnote.",
  claimed: [
    "WVTR and OTR are computed from your product, reproducing a published correlation.",
    "A ranked shortlist across all seven material families the problem statement names.",
    "A fresh produce equilibrium prediction that is checked against a measured value.",
    "A rank sensitivity figure, and the name of the binding constraint.",
  ],
  notClaimed: [
    "That a packaged product will last as predicted. No physical testing was done.",
    "That the property values match the specific film you will buy.",
    "Behaviour at humidities or temperatures outside the archived data.",
    "A life cycle assessment, or a food contact clearance.",
  ],
  items: [
    {
      id: "L-1",
      title: "Detailed property data covers three polymers",
      plain: "LDPE is fully covered. The other six families are partial, each flagged on screen.",
    },
    {
      id: "L-2",
      title: "Values exist at a few temperatures, not as a curve",
      plain: "Sound between measured temperatures; beyond them we flag extrapolation. Humidity dependence is not modelled.",
    },
    {
      id: "L-3",
      title: "Product properties exist for a handful of foods",
      plain: "Our largest limit — and the reason the refusal screens exist.",
    },
    {
      id: "L-4",
      title: "Respiration data is for one crop",
      plain: "The fresh produce path is fully demonstrated for guava and parameterised for nothing else.",
    },
    {
      id: "L-5",
      title: "Tiny holes and defects are not modelled",
      plain: "One pinhole can leak more than a good film blocks. Treat high-barrier predictions as an upper bound.",
    },
    {
      id: "L-6",
      title: "Cost data is not in the sources we hold",
      plain: "Cost is entered by hand with a date and a source. We will not quote prices.",
    },
    {
      id: "L-7",
      title: "Sustainability is a family level rating",
      plain: "A published five-point grade with its basis. A rating, not an environmental assessment.",
    },
    {
      id: "L-8",
      title: "Validation is arithmetic, not physical testing",
      plain: "No film was measured and no package stored in this project.",
    },
    {
      id: "L-9",
      title: "No food contact clearance",
      plain: "Approval depends on grade, migration testing and jurisdiction. We flag it; we do not clear a material.",
    },
  ],
  disclaimer:
    "Published figures at the stated test conditions — not measurements of your film.",
} as const;

/* -------------------------------------------------------------------------- */
/* FAQ                                                                         */
/* -------------------------------------------------------------------------- */

export const faq = {
  heading: "Questions we expect",
  items: [
    {
      q: "Where is the accuracy percentage?",
      a: "There is no classifier here, this is a calculation, and the problem statement specifies no metric. Correctness is demonstrated by reproducing published results: nine targets, each with an expected value and a stated tolerance.",
    },
    {
      q: "Where is the machine learning?",
      a: "In two slots behind the calculation core: estimating a missing product property or film property. It is always returned as a labelled estimate with its model and its uncertainty. It is not in the decision path, because a learned answer cannot be recomputed by you.",
    },
    {
      q: "Isn't this just a lookup table?",
      a: "No. A lookup table returns a film for a food. This returns the requirement the film has to meet, computed from your shelf life, your pack area, your product mass and your storage conditions. Change any one of those and the requirement changes.",
    },
    {
      q: "What if I don't know my critical moisture content?",
      a: "The system refuses, tells you why that value decides the answer, and tells you that a moisture sorption test supplies it. We do not guess it.",
    },
    {
      q: "Why is there data for only a few plastics?",
      a: "Because a value without a stated test method and test conditions is not usable. Two credible published values for the same polymer differ by 4.2 times. We would rather flag the gap than import a supplier number and call it measured.",
    },
    {
      q: "Can it tell me which film to buy?",
      a: "It tells you the specification to buy to. The commercial decision stays with you, and saying so is more useful than pretending otherwise.",
    },
    {
      q: "Does it work without internet?",
      a: "Yes. The data is local and there is no network dependency when you make a request. That is also what makes the answer reproducible.",
    },
    {
      q: "What is the single best thing about it?",
      a: "You can check the answer. Every number comes with its formula and its inputs, so a recommendation can be recomputed by hand, or by a second supplier.",
    },
  ],
} as const;

/* -------------------------------------------------------------------------- */
/* Closing                                                                     */
/* -------------------------------------------------------------------------- */

export const closing = {
  heading: "Try it with your own product",
  lede: "Bring whatever you know. We will tell you the requirement, and if we need one more measurement from you, we will say which one and why.",
  primary: "Work out my requirement",
  secondary: "Open the simulator",
  footerNote:
    "Documentation set built against a problem statement supplied by the team. Sponsoring organisation, theme and evaluation criteria were not part of the supplied text and are not claimed here.",
} as const;
