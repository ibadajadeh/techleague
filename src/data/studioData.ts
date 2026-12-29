export type CaseCategory = "ALL" | "IDENTITY" | "DIGITAL" | "CAMPAIGN" | "MOTION";

export interface CaseMetric {
  label: string;
  value: string;
}

export interface CaseStudy {
  id: string;
  index: string;
  title: string;
  client: string;
  year: string;
  category: Exclude<CaseCategory, "ALL">;
  accent: "lime" | "red" | "paper" | "ink";
  featured: boolean;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  metrics: CaseMetric[];
  image: string;
  imageAlt: string;
  liveTag: string;
  posterPattern?: "grid" | "stripes";
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  code: string;
  city: string;
  backdrop: "paper" | "lime" | "concrete" | "red";
  disciplines: string[];
  bio: string;
  obsession: string;
  handle: string;
  image: string;
  imageAlt: string;
  tilt: string;
}

export interface Capability {
  num: string;
  title: string;
  tagline: string;
  description: string;
  outputs: string[];
  accent: "lime" | "red" | "paper";
}

export const STUDIO_STATS = [
  { value: 148, suffix: "+", label: "LAUNCHES SHIPPED", note: "2020–2026" },
  { value: 14, suffix: "", label: "GLOBAL AWARDS", note: "D&AD / AWWWARDS" },
  { value: 38, suffix: "×", label: "AVG. ENGAGEMENT LIFT", note: "MEASURED 90 DAYS", decimal: true },
  { value: 0, suffix: "", label: "TEMPLATES USED", note: "STRICTLY ZERO" },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "volt-audio",
    index: "01",
    title: "VOLT FIELD UNIT",
    client: "Volt Acoustics Berlin",
    year: "2026",
    category: "DIGITAL",
    accent: "lime",
    featured: true,
    summary:
      "A kinetic launch platform and industrial identity for a modular brutalist synthesizer built for street producers.",
    challenge:
      "Volt needed to break out of clinical audiophile clichés and speak directly to underground electronic artists ahead of a 5,000-unit drop.",
    solution:
      "We paired a high-voltage acid-lime visual system with a scroll-reactive hardware explorer, aggressive monospace spec sheets, and zero-latency checkout choreography.",
    deliverables: [
      "Flagship Launch Site",
      "Industrial Art Direction",
      "Interactive Spec Ledger",
      "Motion System",
    ],
    metrics: [
      { label: "SELL-OUT TIME", value: "14 MIN" },
      { label: "AVG. SESSION", value: "4m 32s" },
      { label: "DROP REVENUE", value: "$1.8M" },
    ],
    image: "/studio/case-volt.png",
    imageAlt:
      "Matte black brutalist portable synthesizer angled on concrete plinth with acid lime rim lighting",
    liveTag: "SOLD OUT DROP",
  },
  {
    id: "kinetik-run",
    index: "02",
    title: "STRIDE // NOCTURNE",
    client: "Kinetik Lab Tokyo",
    year: "2026",
    category: "CAMPAIGN",
    accent: "red",
    featured: true,
    summary:
      "Global outdoor and interactive film campaign turning late-night urban marathons into architectural spectacle.",
    challenge:
      "Athletic launches drown in glossy slow-motion sweat. Kinetik wanted a raw, sculptural point of view that commanded subway walls and social feeds alike.",
    solution:
      "We treated footwear like brutalist sculpture under harsh noon shadows, pairing stark signal-red geometry with high-tempo strobe typography across 11 cities.",
    deliverables: [
      "Global OOH Campaign",
      "3D Motion Toolkit",
      "Pop-Up Exhibition",
      "Interactive Microsite",
    ],
    metrics: [
      { label: "IMPRESSIONS", value: "42M+" },
      { label: "DIRECT TRAFFIC", value: "+310%" },
      { label: "RETAIL LIFT", value: "2.7×" },
    ],
    image: "/studio/case-kinetik.png",
    imageAlt:
      "Sculptural avant-garde running shoe suspended over travertine and signal red geometric ramp",
    liveTag: "11-CITY ROLLOUT",
  },
  {
    id: "mono-extract",
    index: "03",
    title: "CONCRETE NO. 09",
    client: "Atelier Mono Paris",
    year: "2025",
    category: "IDENTITY",
    accent: "paper",
    featured: true,
    summary:
      "Cast-concrete packaging, sharp editorial type system, and tactile unboxing ritual for a unisex brutalist fragrance house.",
    challenge:
      "Luxury perfume aisles look identical—gold foil, cursive serifs, misty meadows. Atelier Mono asked for pure architectural discomfort.",
    solution:
      "We engineered raw concrete sleeves around smoked obsidian glass, stamped batch numbers like archival specimens, and anchored the brand with stark paper textures.",
    deliverables: [
      "Brand Identity",
      "Structural Packaging",
      "Typography System",
      "Lookbook Direction",
    ],
    metrics: [
      { label: "STOCKISTS", value: "68 GLOBAL" },
      { label: "REORDER RATE", value: "64%" },
      { label: "DESIGN PRIZE", value: "D&AD PENCIL" },
    ],
    image: "/studio/case-mono.png",
    imageAlt:
      "Cast-concrete and smoked obsidian glass fragrance bottle resting on stacked uncoated paper blocks",
    liveTag: "D&AD SHORTLIST",
  },
  {
    id: "pulse-festival",
    index: "04",
    title: "MONOLITH STAGE",
    client: "Pulse Sonic Arts Jakarta",
    year: "2025",
    category: "MOTION",
    accent: "ink",
    featured: true,
    summary:
      "Generative audio-reactive LED architecture and kinetic festival branding for 30,000 attendees across three warehouse nights.",
    challenge:
      "Standard festival LED walls feel like chaotic screensavers. Pulse wanted a single unmistakable visual language tying stage, tickets, and city posters together.",
    solution:
      "We built a real-time monolith grid of razor-thin signal-red and pure white light slabs triggered by live BPM, translating directly into printed posters and social teasers.",
    deliverables: [
      "Stage Light Direction",
      "Audio-Reactive System",
      "Festival Identity",
      "Ticketing Experience",
    ],
    metrics: [
      { label: "ATTENDANCE", value: "30,000" },
      { label: "EARLY-BIRD", value: "38 MIN" },
      { label: "PRESS REACH", value: "19M" },
    ],
    image: "/studio/case-pulse.png",
    imageAlt:
      "Monolithic signal red and white LED light bars slicing through hazy dark brutalist warehouse space",
    liveTag: "LIVE ARCHITECTURE",
  },
  {
    id: "koma-press",
    index: "05",
    title: "KOMA ARCHIVE",
    client: "Koma Independent Press",
    year: "2025",
    category: "DIGITAL",
    accent: "paper",
    featured: false,
    summary:
      "Editorial reading room and brutalist bookstore built around instant keyboard navigation and tactile print indexes.",
    challenge:
      "Digital bookstores flatten physical art monographs into sterile thumbnails.",
    solution:
      "We crafted a high-contrast ledger catalog where every book feels thick, heavy, and numbered—boosting multi-book cart additions dramatically.",
    deliverables: [
      "Commerce Platform",
      "Editorial Design System",
      "Keyboard Navigation",
    ],
    metrics: [
      { label: "AOV GROWTH", value: "+54%" },
      { label: "BOUNCE DROP", value: "-41%" },
      { label: "PAGES / VISIT", value: "7.2" },
    ],
    image: "/studio/hero-sculpture.png",
    imageAlt: "Chrome and matte black geometric monoliths with acid lime acrylic slabs",
    liveTag: "ARCHIVE INDEX",
    posterPattern: "grid",
  },
  {
    id: "raw-radio",
    index: "06",
    title: "SIGNAL 99.4 FM",
    client: "Raw Radio Network",
    year: "2024",
    category: "IDENTITY",
    accent: "lime",
    featured: false,
    summary:
      "A living visual broadcast identity with aggressive typographic tickers and DIY sticker packs for a 24/7 independent radio collective.",
    challenge:
      "Unify 40+ resident DJs with wildly different sounds under one unmistakable graphic signature.",
    solution:
      "A strict modular frame system where show titles slam across stark grid lines—allowing residents to remix colors without breaking the identity.",
    deliverables: [
      "Modular Identity Kit",
      "Broadcast Graphics",
      "Merchandise Capsule",
    ],
    metrics: [
      { label: "LIVE LISTENERS", value: "3.4×" },
      { label: "MERCH DROP", value: "SOLD OUT" },
      { label: "RESIDENT KITS", value: "48" },
    ],
    image: "/studio/case-volt.png",
    imageAlt: "Brutalist audio hardware under dramatic lime studio light",
    liveTag: "ON AIR 24/7",
    posterPattern: "stripes",
  },
];

export const CAPABILITIES: Capability[] = [
  {
    num: "01",
    title: "BRAND ANARCHY",
    tagline: "Identities engineered to survive screenshots and billboards.",
    description:
      "We dismantle polite category norms to build razor-sharp visual worlds, bespoke typographic hierarchies, packaging architectures, and living brand manuals people actually want to break.",
    outputs: ["Visual Identity", "Custom Type Pairing", "Art Direction", "Packaging", "Brand Playbooks"],
    accent: "lime",
  },
  {
    num: "02",
    title: "KINETIC WEB",
    tagline: "Zero-template websites that feel physically alive.",
    description:
      "High-speed editorial sites, flagship product launches, and interactive archives coded with obsessional scroll choreography, sharp accessibility, and uncompromising frame rates.",
    outputs: ["Creative Development", "Interactive Launches", "Design Systems", "Headless Commerce", "Performance Audits"],
    accent: "paper",
  },
  {
    num: "03",
    title: "MOTION SYSTEMS",
    tagline: "Choreography that gives brands rhythm and weight.",
    description:
      "From crisp UI micro-physics to 30-foot stage visuals, we design motion languages—curves, staggers, sound cues, and transitions—that make every interaction unmistakably yours.",
    outputs: ["Motion Language", "3D Stills & Loops", "Stage Visuals", "Launch Films", "Social Cutdowns"],
    accent: "red",
  },
  {
    num: "04",
    title: "CAMPAIGN LAB",
    tagline: "Cultural stunts and loud rollouts that stop thumbs cold.",
    description:
      "Concept-to-execution campaigns built for physical streets and volatile feeds—pairing provocative copywriting with raw photography, pop-ups, and earned-media hooks.",
    outputs: ["Campaign Strategy", "OOH & Print", "Lookbook Shoots", "Pop-Up Direction", "Copywriting"],
    accent: "lime",
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "raya",
    name: "RAYA KUSUMA",
    role: "FOUNDER / CREATIVE DIR.",
    code: "KRK-01",
    city: "JAKARTA",
    backdrop: "paper",
    disciplines: ["DIRECTION", "IDENTITY"],
    bio: "Twelve years turning cautious category challengers into loud cultural icons. Obsessed with Swiss grids, brutal concrete, and breaking rules on purpose.",
    obsession: "Riso ink smells & 1970s Japanese transit posters",
    handle: "@raya.krake",
    image: "/studio/team-raya.png",
    imageAlt:
      "Editorial portrait of Raya Kusuma in a matte black architectural blazer against a warm off-white studio backdrop",
    tilt: "-rotate-1",
  },
  {
    id: "milo",
    name: "MILO VANDEN",
    role: "HEAD OF MOTION & 3D",
    code: "KRK-02",
    city: "BERLIN",
    backdrop: "lime",
    disciplines: ["MOTION", "3D"],
    bio: "Crafts kinetic typography systems and tactile physics that hit harder than a snare drum. Believes easing curves should have actual personality.",
    obsession: "Modular synths & brutalist stairwell acoustics",
    handle: "@milo.moves",
    image: "/studio/team-milo.png",
    imageAlt:
      "Editorial portrait of Milo Vanden wearing black mock-neck and chunky glasses against a vivid acid lime backdrop",
    tilt: "rotate-1",
  },
  {
    id: "toma",
    name: "TOMA SATO",
    role: "CREATIVE TECHNOLOGIST",
    code: "KRK-03",
    city: "TOKYO",
    backdrop: "concrete",
    disciplines: ["ENGINEERING", "WEB"],
    bio: "Turns reckless art direction into blazing 60fps interfaces with zero bloat. Writes shaders before breakfast and trims milliseconds for sport.",
    obsession: "CRT oscilloscopes & ultra-fast keyboard workflows",
    handle: "@toma.builds",
    image: "/studio/team-toma.png",
    imageAlt:
      "Editorial portrait of Toma Sato in a charcoal utility jacket against a raw warm grey concrete backdrop",
    tilt: "-rotate-1",
  },
  {
    id: "nina",
    name: "NINA OKAFOR",
    role: "BRAND STRATEGIST",
    code: "KRK-04",
    city: "BERLIN",
    backdrop: "red",
    disciplines: ["STRATEGY", "COPY"],
    bio: "Sharpens positioning down to a single unforgettable sentence. allergic to corporate jargon, lukewarm adjectives, and safe focus groups.",
    obsession: "Independent zines & loud street typography",
    handle: "@nina.writes",
    image: "/studio/team-nina.png",
    imageAlt:
      "Editorial portrait of Nina Okafor in a sculptural cream shirt against a punchy signal red studio backdrop",
    tilt: "rotate-1",
  },
];

export const BUDGET_OPTIONS = [
  "$15K – $30K",
  "$30K – $60K",
  "$60K – $120K",
  "$120K+",
];

export const SERVICE_OPTIONS = [
  "Brand Identity",
  "Kinetic Website",
  "Motion / 3D System",
  "Launch Campaign",
];

export const MARQUEE_ITEMS = [
  "BRAND ANARCHY",
  "KINETIC WEB",
  "3D & MOTION",
  "ANTI-TEMPLATE UI",
  "LOUD CAMPAIGNS",
  "ZERO BORING WORK",
];
