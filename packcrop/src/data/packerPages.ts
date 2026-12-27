import type { UnitSystem } from '../lib/dimWeight';

export interface PackerLandingPage {
  slug: string;
  category: 'carrier' | 'container';
  name: string;
  shortName: string;
  initialUnitSystem: UnitSystem;
  initialContainerId: string;
  initialBox: { l: number; w: number; h: number; weight: number };
  highlightedCarrierId?: string;
  h1: string;
  title: string;
  metaDescription: string;
  intro: string;
  keyFacts: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
}

export const PACKER_PAGES: PackerLandingPage[] = [
  {
    slug: 'ups-dimensional-weight-calculator',
    category: 'carrier',
    name: 'UPS Dimensional Weight Calculator',
    shortName: 'UPS Dim Weight',
    initialUnitSystem: 'imperial',
    initialContainerId: 'us-pallet',
    initialBox: { l: 18, w: 14, h: 12, weight: 8 },
    highlightedCarrierId: 'ups',
    h1: 'UPS Dimensional Weight Calculator (139 Divisor • 2026)',
    title: 'Free UPS Dimensional Weight Calculator (L×W×H ÷ 139) | PackCrop',
    metaDescription:
      'Calculate exact 2026 UPS billable weight (139 in³/lb or 5,000 cm³/kg), compare against FedEx/USPS/DHL, and preview pallet fit in 3D.',
    intro:
      'UPS bills every Ground and Air package on whichever is higher: actual scale weight or dimensional weight (L × W × H ÷ 139 in³/lb). Check your exact bracket instantly and avoid surprise billing adjustments.',
    keyFacts: [
      'US domestic UPS daily divisor: 139 in³/lb (rounded up to the next whole pound).',
      'Metric / international UPS divisor: 5,000 cm³/kg (0.5 kg increments).',
      'Rounding box dimensions down even 1 inch (e.g., 18×14×12 vs 17×13×11) can cut billable weight by 3–5 lb.',
    ],
    faqs: [
      {
        question: 'Does UPS measure the outer bulge of stuffed cartons?',
        answer:
          'Yes — UPS optical dimensioners measure the widest outer point of each side, rounding fractions up. Keep boxes taped flat.',
      },
      {
        question: 'When is USPS cheaper than UPS for light boxes?',
        answer:
          'If your parcel is under 1,728 in³ (1 cubic foot), USPS skips dimensional weight completely — compare both rows in the table above.',
      },
      {
        question: 'Can I switch between inches/pounds and cm/kg?',
        answer:
          'Yes, toggle Imperial / Metric at the top right for instant conversion.',
      },
    ],
    relatedSlugs: [
      'fedex-dimensional-weight-calculator',
      'usps-dimensional-weight-calculator',
      'dhl-express-volumetric-weight-calculator',
    ],
  },
  {
    slug: 'fedex-dimensional-weight-calculator',
    category: 'carrier',
    name: 'FedEx Dimensional Weight Calculator',
    shortName: 'FedEx Dim Weight',
    initialUnitSystem: 'imperial',
    initialContainerId: 'us-pallet',
    initialBox: { l: 20, w: 14, h: 10, weight: 7 },
    highlightedCarrierId: 'fedex',
    h1: 'FedEx Dimensional Weight Calculator (Ground & Express)',
    title: 'Free FedEx Dimensional Weight Calculator (139 Divisor) | PackCrop',
    metaDescription:
      'Instantly calculate FedEx Ground, Home Delivery, and Express dimensional weight using the 2026 139 in³/lb (5,000 cm³/kg) divisor plus 3D pallet math.',
    intro:
      'FedEx applies a 139 in³/lb dimensional divisor across Ground, Home Delivery, and Express shipments. Check whether your box triggers a dim-weight surcharge and compare cheaper carrier alternatives.',
    keyFacts: [
      'FedEx US standard divisor: 139 in³/lb; international metric divisor: 5,000 cm³/kg.',
      'Lightweight oversized boxes often cost double when shipped via FedEx instead of sub-1 ft³ USPS.',
      'Switching to a slightly shallower mailer or poly bag often eliminates dim-weight penalties.',
    ],
    faqs: [
      {
        question: 'Does FedEx One Rate use dimensional weight?',
        answer:
          'No — FedEx One Rate uses flat pricing by box tier and weight cap (up to 50 lb). Standard Ground/Express always uses dim weight.',
      },
      {
        question: 'Why did FedEx charge more than my postage estimate?',
        answer:
          'Carrier lasers scan actual outer dimensions in transit and auto-bill any dimensional weight difference.',
      },
      {
        question: 'How does FedEx compare with UPS?',
        answer:
          'Both share the standard 139 divisor, though negotiated commercial discounts may vary.',
      },
    ],
    relatedSlugs: [
      'ups-dimensional-weight-calculator',
      'usps-dimensional-weight-calculator',
      'amazon-fba-box-size-weight-calculator',
    ],
  },
  {
    slug: 'usps-dimensional-weight-calculator',
    category: 'carrier',
    name: 'USPS Dimensional Weight Calculator',
    shortName: 'USPS Dim Weight',
    initialUnitSystem: 'imperial',
    initialContainerId: 'us-pallet',
    initialBox: { l: 14, w: 12, h: 11, weight: 4 },
    highlightedCarrierId: 'usps',
    h1: 'USPS Dimensional Weight Calculator (166 Divisor & 1 ft³ Rule)',
    title: 'Free USPS Dimensional Weight Calculator (> 1,728 in³ Check) | PackCrop',
    metaDescription:
      'Check if your box exceeds the USPS 1,728 in³ (1 cubic foot) threshold and calculate Priority Mail / Ground Advantage dimensional weight using the 166 divisor.',
    intro:
      'Unlike UPS and FedEx, USPS only charges dimensional weight when your box exceeds 1,728 in³ (1 cubic foot), and uses the more forgiving 166 in³/lb divisor. Verify instantly before buying postage.',
    keyFacts: [
      'Volume ≤ 1,728 in³ (e.g., 12×12×12"): **Exempt** from USPS dim-weight surcharges.',
      'Volume > 1,728 in³: Dim weight = ceil((L × W × H) ÷ 166) lb.',
      'Compare USPS directly against UPS/FedEx (139 divisor) on every quote.',
    ],
    faqs: [
      {
        question: 'What is the maximum box size before USPS dim weight kicks in?',
        answer:
          'Exactly 1,728 cubic inches (1 cubic foot) — for example, a 12 × 12 × 12 in or 16 × 12 × 9 in carton.',
      },
      {
        question: 'Does Ground Advantage also use the 166 divisor?',
        answer:
          'Yes, parcels larger than 1 cubic foot on both Priority Mail and Ground Advantage are evaluated with the 166 divisor.',
      },
      {
        question: 'Why does a 1-inch trim save so much with USPS?',
        answer:
          'Shrinking a 13×12×12 box (1,872 in³) down to 12×12×12 (1,728 in³) removes dim pricing altogether!',
      },
    ],
    relatedSlugs: [
      'ups-dimensional-weight-calculator',
      'fedex-dimensional-weight-calculator',
      'amazon-fba-box-size-weight-calculator',
    ],
  },
  {
    slug: 'dhl-express-volumetric-weight-calculator',
    category: 'carrier',
    name: 'DHL Express Volumetric Weight Calculator',
    shortName: 'DHL Volumetric',
    initialUnitSystem: 'metric',
    initialContainerId: 'eur-pallet',
    initialBox: { l: 50, w: 40, h: 30, weight: 8 },
    highlightedCarrierId: 'dhl',
    h1: 'DHL Express Volumetric Weight Calculator (cm³/5,000)',
    title: 'Free DHL Express Volumetric Weight Calculator (5,000 Divisor) | PackCrop',
    metaDescription:
      'Calculate international DHL Express volumetric weight in kg (L×W×H cm ÷ 5,000) or lb (÷ 139) with EUR pallet stacking preview.',
    intro:
      'International air freight bills aggressively on space. Calculate DHL Express volumetric weight in metric centimeters (÷ 5,000, rounded to 0.5 kg) and optimize export carton dimensions before booking.',
    keyFacts: [
      'Standard DHL Express divisor: 5,000 cm³/kg (metric) or 139 in³/lb (imperial).',
      'Multi-piece shipments calculate volumetric weight per piece and sum up.',
      'Use custom snug cartons or vacuum-seal soft apparel to slash air freight invoices.',
    ],
    faqs: [
      {
        question: 'How do you calculate volumetric weight in kg?',
        answer:
          'Multiply Length × Width × Height in centimeters, divide by 5,000, and round up to the next 0.5 kg billing increment.',
      },
      {
        question: 'Does this also apply to FedEx International and UPS Worldwide?',
        answer:
          'Yes — all three major air express couriers use the 5,000 cm³/kg volumetric divisor.',
      },
      {
        question: 'Can I preview how many cartons fit on a EUR pallet?',
        answer:
          'Yes! EUR Pallet (120×80×150 cm) is pre-loaded in the 3D visualizer above.',
      },
    ],
    relatedSlugs: [
      'eur-pallet-load-calculator',
      'ups-dimensional-weight-calculator',
      '20ft-container-load-calculator',
    ],
  },
  {
    slug: 'amazon-fba-box-size-weight-calculator',
    category: 'container',
    name: 'Amazon FBA Master Carton Limit Checker',
    shortName: 'FBA Carton (25"/50lb)',
    initialUnitSystem: 'imperial',
    initialContainerId: 'fba-box',
    initialBox: { l: 8, w: 6, h: 5, weight: 2.2 },
    highlightedCarrierId: 'fba',
    h1: 'Amazon FBA Box Size & 50 lb Weight Limit Calculator',
    title: 'Free Amazon FBA Master Carton Packer (25×25×25 in / 50 lb Max) | PackCrop',
    metaDescription:
      'Test how many product units fit inside an Amazon FBA standard master carton (max 25×25×25 in and 50 lb / 22.68 kg) with 3D stacking preview.',
    intro:
      'Avoid inbound defect fees at Amazon fulfillment centers. Pack your individual retail boxes against the 25 × 25 × 25 in and 50 lb (22.68 kg) FBA carton limits with an interactive 3D preview.',
    keyFacts: [
      'Standard-size FBA shipping boxes must not exceed 25 inches on any side.',
      'Standard FBA box weight limit: 50 lb (22.68 kg) unless containing one single oversized item.',
      'Heavy cartons over 25 lb require "Team Lift" labels; over 50 lb single-item boxes require "Mech Lift".',
    ],
    faqs: [
      {
        question: 'What happens if my FBA carton is 51 lb?',
        answer:
          'Amazon may assess inbound defect fees, delay receiving, or block your shipment plan. PackCrop automatically caps unit count at 50 lb.',
      },
      {
        question: 'Can I rotate inner boxes on their side to pack more?',
        answer:
          'Yes — check "Allow tilting on side" to test all 6 orthogonal orientations.',
      },
      {
        question: 'Do I also need FNSKU labels for units inside the box?',
        answer:
          'Yes — use our FBA 30-Up Splitter to turn Avery 5160 sheets into thermal stickers.',
      },
    ],
    relatedSlugs: [
      'us-pallet-load-calculator',
      '20ft-container-load-calculator',
      'ups-dimensional-weight-calculator',
    ],
  },
  {
    slug: 'us-pallet-load-calculator',
    category: 'container',
    name: 'US Standard Pallet Load Calculator (48×40 in)',
    shortName: 'US Pallet (48×40")',
    initialUnitSystem: 'imperial',
    initialContainerId: 'us-pallet',
    initialBox: { l: 16, w: 12, h: 10, weight: 14 },
    h1: 'US Standard Pallet Load Calculator (48 × 40 in • 3D Preview)',
    title: 'Free 3D US Pallet Calculator (48×40×60 in) — Box Stacking Optimizer | PackCrop',
    metaDescription:
      'Calculate how many cartons fit on a standard 48×40 in US GMA pallet with interactive 3D layer preview, residual strip rotation, and weight caps.',
    intro:
      'Plan LTL freight and Amazon FBA pallet shipments in seconds. Visualize optimal carton stacking patterns across a standard 48 × 40 in GMA pallet with rotatable 3D layer inspection.',
    keyFacts: [
      'Standard US GMA pallet footprint: 48 × 40 in (121.92 × 101.6 cm).',
      'Default usable load height: 60 in (152.4 cm); max weight: 1,000 kg (2,204 lb).',
      'Sky-blue boxes indicate rotated residual strips squeezing extra cartons per layer.',
    ],
    faqs: [
      {
        question: 'Does this include the wooden pallet base height?',
        answer:
          'No — 60 in represents usable stacked cargo height above the deck boards (total truck height is ~65–66 in).',
      },
      {
        question: 'Why does the optimizer rotate boxes along one edge?',
        answer:
          'Mixed-orientation pinwheel / strip packing often fits 1–4 extra cartons per layer, boosting total LTL cube utilization.',
      },
      {
        question: 'Can I inspect layer by layer?',
        answer:
          'Yes! Drag the "Layers shown" slider below the 3D canvas.',
      },
    ],
    relatedSlugs: [
      'eur-pallet-load-calculator',
      'amazon-fba-box-size-weight-calculator',
      '40ft-high-cube-container-calculator',
    ],
  },
  {
    slug: 'eur-pallet-load-calculator',
    category: 'container',
    name: 'EUR / EPAL Pallet Load Calculator (120×80 cm)',
    shortName: 'EUR Pallet (120×80)',
    initialUnitSystem: 'metric',
    initialContainerId: 'eur-pallet',
    initialBox: { l: 40, w: 30, h: 25, weight: 8 },
    h1: 'EUR / EPAL Pallet Load Calculator (120 × 80 cm • 3D)',
    title: 'Free 3D EUR Pallet Calculator (120×80×150 cm EPAL) | PackCrop',
    metaDescription:
      'Optimize carton stacking on a European EPAL / EUR pallet (120×80×150 cm) with live 3D rotation, layer slider, and weight limits.',
    intro:
      'Check exact cartons per layer, total stacked layers, and cube efficiency on a standard European EPAL 120 × 80 cm pallet — zero signup, 100% browser-local.',
    keyFacts: [
      'Standard EUR / EPAL 1 footprint: 120 × 80 cm (modular 40×30 cm or 60×40 cm boxes achieve ~100% fit).',
      'Default usable load height: 150 cm; max cargo weight: 1,000 kg.',
      'Drag the 3D preview to inspect overhangs and strip-rotated extra boxes.',
    ],
    faqs: [
      {
        question: 'What carton sizes pack best on a EUR pallet?',
        answer:
          'Cartons that evenly divide 120 × 80 cm (such as 60×40, 40×30, or 40×20 cm) achieve near-100% deck efficiency.',
      },
      {
        question: 'Can I switch to US Pallet (48×40 in)?',
        answer:
          'Yes — pick "US Pallet" from the Target Load Space dropdown.',
      },
      {
        question: 'Are freight calculations sent anywhere?',
        answer:
          'No — all geometry runs locally inside your browser.',
      },
    ],
    relatedSlugs: [
      'us-pallet-load-calculator',
      'dhl-express-volumetric-weight-calculator',
      '20ft-container-load-calculator',
    ],
  },
  {
    slug: '20ft-container-load-calculator',
    category: 'container',
    name: '20ft Shipping Container Load Calculator (20GP)',
    shortName: '20ft Container (20GP)',
    initialUnitSystem: 'metric',
    initialContainerId: '20ft-container',
    initialBox: { l: 58, w: 38, h: 38, weight: 16 },
    h1: '20ft Container Load Calculator (20GP • 3D Stacking)',
    title: 'Free 3D 20ft Shipping Container Load Calculator (20GP) | PackCrop',
    metaDescription:
      'Estimate how many master cartons fit inside a 20ft standard ocean container (589×235×239 cm, 28,000 kg max) with rotatable 3D visualization.',
    intro:
      'Planning an FCL sea freight order? Enter your supplier’s master carton dimensions and weight to see exact 20ft GP container capacity, weight utilization, and 3D layout instantly.',
    keyFacts: [
      'Internal usable dimensions: 589 × 235 × 239 cm (~33.1 CBM).',
      'Typical practical load capacity: 26–28 CBM after door clearance & minor carton bulge.',
      'Max payload cap: 28,000 kg (heavy cargo often hits weight limit before filling the roof).',
    ],
    faqs: [
      {
        question: 'Why does the 3D view stop drawing at 1,800 boxes?',
        answer:
          'To keep dragging at a smooth 60fps on every laptop. The KPI card on the right always displays your exact total carton count.',
      },
      {
        question: 'Should I leave real-world clearance for ocean cartons?',
        answer:
          'Yes — add 1–1.5 cm per carton to account for cardboard bulge and door swing clearance when ordering full containers.',
      },
      {
        question: 'Should I compare 20GP vs 40HQ?',
        answer:
          'If your shipment exceeds ~26 CBM, upgrading to a 40ft or 40ft High Cube often lowers cost per carton dramatically.',
      },
    ],
    relatedSlugs: [
      '40ft-container-load-calculator',
      '40ft-high-cube-container-calculator',
      'eur-pallet-load-calculator',
    ],
  },
  {
    slug: '40ft-container-load-calculator',
    category: 'container',
    name: '40ft Shipping Container Load Calculator (40GP)',
    shortName: '40ft Container (40GP)',
    initialUnitSystem: 'metric',
    initialContainerId: '40ft-container',
    initialBox: { l: 60, w: 40, h: 40, weight: 18 },
    h1: '40ft Standard Container Load Calculator (40GP • 3D)',
    title: 'Free 3D 40ft Container Load Calculator (40GP) | PackCrop',
    metaDescription:
      'Calculate exact master carton fit inside a 40ft standard shipping container (1,203×235×239 cm, 26,500 kg max) with interactive 3D preview.',
    intro:
      'Model FCL loading for a 40ft standard ocean container (40GP) using your exact carton specs — complete with cube efficiency %, weight limit alerts, and layer-by-layer 3D preview.',
    keyFacts: [
      'Internal usable dimensions: 1,203 × 235 × 239 cm (~67.6 CBM theoretical).',
      'Typical practical loadable volume: 56–59 CBM for floor-loaded cartons.',
      'Max payload cap: 26,500 kg.',
    ],
    faqs: [
      {
        question: 'What is the difference between 40GP and 40HQ?',
        answer:
          'A 40HQ High Cube is 30 cm taller internally (269 cm vs 239 cm), adding roughly 9 CBM for almost the same ocean freight rate.',
      },
      {
        question: 'Does this check weight limits automatically?',
        answer:
          'Yes — an amber alert highlights immediately if total cargo weight exceeds 26,500 kg.',
      },
      {
        question: 'Can I switch to inches/lb?',
        answer:
          'Yes, click Imperial (in / lb) above the dimensions bar.',
      },
    ],
    relatedSlugs: [
      '40ft-high-cube-container-calculator',
      '20ft-container-load-calculator',
      'us-pallet-load-calculator',
    ],
  },
  {
    slug: '40ft-high-cube-container-calculator',
    category: 'container',
    name: '40ft High Cube Container Calculator (40HQ)',
    shortName: '40ft High Cube (40HQ)',
    initialUnitSystem: 'metric',
    initialContainerId: '40ft-hc',
    initialBox: { l: 60, w: 40, h: 42, weight: 15 },
    h1: '40ft High Cube Container Load Calculator (40HQ • 3D)',
    title: 'Free 3D 40ft High Cube (40HQ) Container Load Calculator | PackCrop',
    metaDescription:
      'Maximize cartons in a 40ft High Cube (40HQ) shipping container (1,203×235×269 cm, 26,500 kg max) with rotatable 3D stacking visualization.',
    intro:
      'The 40ft High Cube (40HQ) is the workhorse of global e-commerce imports. Test carton height changes against the 269 cm ceiling to unlock an entire extra layer of cargo per voyage.',
    keyFacts: [
      'Internal usable dimensions: 1,203 × 235 × 269 cm (~76 CBM theoretical).',
      'Typical practical loadable volume: 65–68 CBM floor-loaded.',
      'Even a 3 cm shorter master carton can gain one extra vertical layer = +15% more inventory per container!',
    ],
    faqs: [
      {
        question: 'Why does carton height matter so much in a 40HQ?',
        answer:
          'At 269 cm internal height, six layers of 44 cm cartons fit cleanly (264 cm), while 46 cm cartons only allow five layers (230 cm) — wasting 39 cm of ceiling height!',
      },
      {
        question: 'Can I allow cartons to be tilted on their side?',
        answer:
          'Toggle "Allow tilting on side" to test whether sideways stacking unlocks extra units.',
      },
      {
        question: 'Is this tool completely free?',
        answer:
          'Yes — zero signup, zero upload, unlimited calculations.',
      },
    ],
    relatedSlugs: [
      '40ft-container-load-calculator',
      '20ft-container-load-calculator',
      'us-pallet-load-calculator',
    ],
  },
];

export function getPackerPageBySlug(slug: string): PackerLandingPage | undefined {
  return PACKER_PAGES.find((p) => p.slug === slug);
}
