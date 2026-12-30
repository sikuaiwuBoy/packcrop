import type { BoxStyleId } from '../lib/dieline';

export interface DielineLandingPage {
  slug: string;
  style: BoxStyleId;
  fefco: string;
  name: string;
  shortName: string;
  defaultDims: { l: number; w: number; h: number; t: number };
  h1: string;
  title: string;
  metaDescription: string;
  intro: string;
  tips: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
}

export const DIELINE_PAGES: DielineLandingPage[] = [
  {
    slug: 'tuck-end-box',
    style: 'tuck-end-box',
    fefco: 'STE Carton',
    name: 'Straight Tuck End (STE) Folding Carton',
    shortName: 'Tuck End Box',
    defaultDims: { l: 90, w: 60, h: 140, t: 0.5 },
    h1: 'Free Tuck End Box Dieline Generator (SVG & PDF • 1:1 Scale)',
    title: 'Free Tuck End Box Dieline Generator — Export Print-Ready SVG & PDF | PackCrop',
    metaDescription:
      'Generate custom Straight Tuck End retail folding carton dielines with live 3D fold preview. Download free 1:1 scale vector SVG & PDF with cut/crease layers.',
    intro:
      'Design retail cosmetic, candle, soap, and supplement cartons with zero subscription walls. Preview the box folding in 3D, then download exact millimeter-scale cut (red) and crease (blue) vector artwork.',
    tips: [
      'Typical retail folding cartons use 300–350 GSM SBS cardstock (~0.4–0.55 mm thick).',
      'Extend background artwork out to the green bleed line (+3 mm) to prevent white trim edges.',
      'Open the exported SVG directly in Adobe Illustrator, Affinity Designer, or Inkscape.',
    ],
    faqs: [
      {
        question: 'Is this dieline download completely free with no watermark?',
        answer:
          'Yes — PackCrop exports full 1:1 scale vector SVG files (Illustrator, Inkscape, Affinity) 100% free inside your browser with zero watermark. Optional one-time Pro ($15) unlocks custom Press-Ready PDF and AutoCAD R12 DXF.',
      },
      {
        question: 'What do the red, blue, and green lines mean?',
        answer:
          'Red solid lines are through-cut paths, blue dashed lines are fold/crease lines, and the green dotted box indicates recommended print bleed.',
      },
      {
        question: 'Are my custom packaging dimensions uploaded?',
        answer:
          'Never. Every vector path is calculated 100% locally in your browser memory.',
      },
    ],
    relatedSlugs: ['mailer-box', 'rsc-shipping-box', 'rigid-lid-box'],
  },
  {
    slug: 'mailer-box',
    style: 'mailer-box',
    fefco: 'FEFCO 0427',
    name: 'E-Commerce Mailer Box (Roll-End Tuck-Top)',
    shortName: 'Mailer Box',
    defaultDims: { l: 220, w: 160, h: 75, t: 1.5 },
    h1: 'Free Mailer Box Dieline Generator (FEFCO 0427 • SVG & PDF)',
    title: 'Free E-Commerce Mailer Box Dieline Generator (FEFCO 0427) | PackCrop',
    metaDescription:
      'Create custom FEFCO 0427 subscription mailer box dielines with 3D folding animation. Export free 1:1 millimeter vector SVG & PDF locally.',
    intro:
      'Build sturdy self-locking e-commerce subscription boxes and D2C gift mailers (FEFCO 0427) in seconds. Adjust internal dimensions for E-flute corrugated board and export printer-ready vector dielines free.',
    tips: [
      'Most custom branded mailers use E-flute corrugated board (~1.5 mm thick) or B-flute (~3 mm) for heavier goods.',
      'Keep key logos at least 6–8 mm away from blue crease lines so folds never split your text.',
      'Pair with our 2026 Dim-Weight Calculator to confirm your mailer stays below USPS/UPS surcharges.',
    ],
    faqs: [
      {
        question: 'Does a FEFCO 0427 mailer require packing tape?',
        answer:
          'No — roll-end side walls and front lock flaps assemble securely without tape, though brands often add a tamper-evident seal.',
      },
      {
        question: 'Can I send this SVG straight to a box manufacturer or laser cutter?',
        answer:
          'Yes — dimensions are exported in real millimeter units (`width="...mm"`) separated into `cut`, `crease`, and `bleed` layers.',
      },
      {
        question: 'How does this compare to paid 3D dieline generators?',
        answer:
          'PackCrop runs 100% locally in your browser with free 1:1 SVG exports and optional one-time $15 Pro CAD PDF/DXF exports — zero $29/mo subscription lock-in.',
      },
    ],
    relatedSlugs: ['tuck-end-box', 'rsc-shipping-box', 'rigid-lid-box'],
  },
  {
    slug: 'rsc-shipping-box',
    style: 'rsc-shipping-box',
    fefco: 'FEFCO 0201',
    name: 'Standard Slotted Shipping Carton (RSC)',
    shortName: 'RSC Shipping Box',
    defaultDims: { l: 300, w: 200, h: 180, t: 3.0 },
    h1: 'Free RSC Shipping Box Dieline Generator (FEFCO 0201)',
    title: 'Free Slotted Shipping Box Dieline Generator (FEFCO 0201 SVG/PDF) | PackCrop',
    metaDescription:
      'Generate custom FEFCO 0201 Regular Slotted Container (RSC) corrugated box dielines. Free 1:1 scale vector SVG & PDF download with 3D fold preview.',
    intro:
      'Plan master shipping cartons and industrial corrugated boxes (FEFCO 0201) with exact half-width flaps (W/2), flute slot gaps, and glue tab allowances — exported free at 1:1 physical scale.',
    tips: [
      'Use 3.0 mm for single-wall B-flute, 4.0 mm for C-flute, or 6.5 mm for heavy double-wall cartons.',
      'Check how many RSC cartons fit per pallet or 40HQ container using our 3D Box Packer.',
      'Keep outer shipping labels off taped flap seams for reliable courier scans.',
    ],
    faqs: [
      {
        question: 'Why are RSC flaps half of the box width (W/2)?',
        answer:
          'Standard FEFCO 0201 flaps meet cleanly at the center of the box length when closed, minimizing corrugated waste.',
      },
      {
        question: 'What glue flap size should I use for shipping cartons?',
        answer:
          'PackCrop auto-calculates a balanced glue flap (typically 25–30 mm for medium shipping boxes).',
      },
      {
        question: 'Can I import the PDF directly into CAD or Illustrator?',
        answer:
          'Yes — 1 mm equals exactly 72 / 25.4 PDF points with crisp vector lines.',
      },
    ],
    relatedSlugs: ['mailer-box', 'tuck-end-box', 'rigid-lid-box'],
  },
  {
    slug: 'rigid-lid-box',
    style: 'rigid-lid-box',
    fefco: 'Two-Piece Telescope',
    name: 'Two-Piece Lid & Base Gift Box',
    shortName: 'Lid & Base Box',
    defaultDims: { l: 180, w: 120, h: 65, t: 2.0 },
    h1: 'Free Two-Piece Lid & Base Box Dieline Generator (SVG & PDF)',
    title: 'Free Rigid / Telescope Lid & Base Box Dieline Maker | PackCrop',
    metaDescription:
      'Generate matched base tray and telescope lid box dielines with automatic lid clearance. Live 3D preview and free 1:1 scale SVG/PDF export.',
    intro:
      'Design apparel, jewelry, electronics, and luxury gift boxes with automatically calculated lid clearance so the top slides smoothly over the base tray on the first prototype.',
    tips: [
      'PackCrop automatically adds `thickness × 2 + 1.5 mm` clearance to both length and width of the lid.',
      'Adjust board thickness to match your greyboard/chipboard or cardstock.',
      'Export SVG to cut prototypes cleanly on Cricut, Silhouette, or CO2 laser cutters.',
    ],
    faqs: [
      {
        question: 'Will the lid actually fit over the base tray?',
        answer:
          'Yes — the lid dimensions automatically expand by `2 × thickness + 1.5 mm` to compensate for wall thickness and wrap paper.',
      },
      {
        question: 'Are both base and lid included in one SVG/PDF download?',
        answer:
          'Yes, both trays are arranged side-by-side cleanly on a single millimeter-accurate sheet.',
      },
      {
        question: 'Is this free for commercial packaging design?',
        answer:
          'Yes — use exported dielines freely for client work, manufacturing quotes, or prototyping.',
      },
    ],
    relatedSlugs: ['mailer-box', 'tuck-end-box', 'rsc-shipping-box'],
  },
];

export function getDielinePageBySlug(slug: string): DielineLandingPage | undefined {
  return DIELINE_PAGES.find((p) => p.slug === slug);
}
