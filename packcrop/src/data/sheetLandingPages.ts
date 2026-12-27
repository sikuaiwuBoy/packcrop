export interface SheetLandingPage {
  slug: string;
  templateId: string;
  name: string;
  shortName: string;
  paperLabel: string;
  layoutLabel: string;
  labelSizeImperial: string;
  labelSizeMetric: string;
  h1: string;
  title: string;
  metaDescription: string;
  intro: string;
  alignmentTips: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
}

export const SHEET_LANDING_PAGES: SheetLandingPage[] = [
  {
    slug: 'avery-5160',
    templateId: 'avery-5160',
    name: 'Avery 5160 (30-Up US Letter)',
    shortName: 'Avery 5160',
    paperLabel: 'US Letter (8.5 × 11 in)',
    layoutLabel: '3 cols × 10 rows (30 labels)',
    labelSizeImperial: '2.625 × 1 in',
    labelSizeMetric: '66.7 × 25.4 mm',
    h1: 'Avery 5160 Partial Sheet Printer (Skip Used Labels)',
    title: 'Free Avery 5160 Partial Sheet Maker — Reuse 30-Up Labels | PackCrop',
    metaDescription:
      'Reuse half-used Avery 5160 30-up label sheets. Click peeled slots to skip them on Sheet 1, print overflow labels cleanly on Sheet 2. Zero upload.',
    intro:
      'Stop throwing away Avery 5160 sheets with 10 or 15 stickers left. Click every slot you already peeled off on Sheet 1 and PackCrop generates a pixel-exact US Letter PDF using exact Avery 5160 margins.',
    alignmentTips: [
      'Avery 5160 margins are exact: 0.1875 in (13.5 pt) left, 0.5 in (36 pt) top, 0.125 in (9 pt) column gap.',
      'In Chrome/Adobe print dialog, always pick Scale: 100% (Actual Size) — never "Fit to Printable Area".',
      'Feed the partial sheet carefully so the printer grabs the top intact edge first.',
    ],
    faqs: [
      {
        question: 'Does this match Avery 5160, 8160, and 5260 sheets?',
        answer:
          'Yes — Avery 5160, 8160, 5260, and Amazon FBA 30-up US Letter FNSKU sheets all share identical 2.625 × 1 in (3×10) dimensions.',
      },
      {
        question: 'What happens if I need to print 40 labels and 10 slots are already used?',
        answer:
          'Sheet 1 prints 20 labels into the remaining empty slots, and Sheet 2 automatically starts fresh from slot #1 with the remaining 20 labels.',
      },
      {
        question: 'Do I have to upload customer addresses to print?',
        answer:
          'No. PackCrop builds the imposed PDF strictly inside your browser memory.',
      },
    ],
    relatedSlugs: ['letter-40up', 'a4-24up', 'a4-21up', 'letter-4up'],
  },
  {
    slug: 'letter-4up',
    templateId: 'letter-4up',
    name: 'US Letter 4-Up (Quadrant Shipping Labels)',
    shortName: 'Letter 4-Up',
    paperLabel: 'US Letter (8.5 × 11 in)',
    layoutLabel: '2 cols × 2 rows (4 labels)',
    labelSizeImperial: '3.875 × 5.125 in',
    labelSizeMetric: '98.4 × 130.2 mm',
    h1: 'US Letter 4-Up Shipping Label Sheet Imposer',
    title: 'Free 4-Up US Letter Sticker Sheet Saver — Skip Used Quadrants | PackCrop',
    metaDescription:
      'Arrange up to 4 shipping labels on one US Letter 4-up adhesive sheet and skip already-peeled quadrants on Sheet 1. 100% local, zero upload.',
    intro:
      'Printing just 1 or 2 orders on a 4-up shipping sticker sheet? Click the quadrants you already peeled off so you use every last adhesive label without printer jams or waste.',
    alignmentTips: [
      'Works cleanly after cropping eBay, Etsy, or USPS PDFs with our 4×6 Label Cropper.',
      'Enable "Dashed cut guides" if printing on plain paper to slice cleanly with a guillotine trimmer.',
      'Verify "Actual Size / 100%" scale before hitting print.',
    ],
    faqs: [
      {
        question: 'Can I upload a multi-page PDF with 4 different orders?',
        answer:
          'Yes! Leave "Copies per page" at 1 and PackCrop automatically places each order PDF page into the next available quadrant.',
      },
      {
        question: 'Does skipping quadrants affect Sheet 2?',
        answer:
          'No — skipped slots apply only to Sheet 1 (your partially used sheet). Overflow pages use all 4 slots.',
      },
      {
        question: 'Will barcodes stay sharp enough for USPS/UPS?',
        answer:
          'Yes — vector embedding preserves infinite barcode clarity.',
      },
    ],
    relatedSlugs: ['a4-4up', 'letter-2up', 'avery-5160', 'a4-2up'],
  },
  {
    slug: 'a4-4up',
    templateId: 'a4-4up',
    name: 'A4 4-Up (Quadrant Shipping Labels)',
    shortName: 'A4 4-Up',
    paperLabel: 'A4 (210 × 297 mm)',
    layoutLabel: '2 cols × 2 rows (4 labels)',
    labelSizeImperial: '3.86 × 5.47 in',
    labelSizeMetric: '98 × 139 mm',
    h1: 'A4 4-Up Shipping Label Imposer (Skip Used Slots)',
    title: 'Free A4 4-Up Sticker Sheet Saver — Royal Mail, Vinted & DPD | PackCrop',
    metaDescription:
      'Print 4 shipping labels per A4 sheet and skip already-used quadrants. Ideal for Royal Mail, Evri, Vinted, and DPD sellers without a thermal printer.',
    intro:
      'Save A4 integrated label paper and 4-up sticker sheets. Upload cropped A6/4×6 courier labels, click any empty peeled corner on Sheet 1, and print cleanly with zero wasted sheets.',
    alignmentTips: [
      'Confirm your printer paper tray is set to A4 (210 × 297 mm), NOT US Letter.',
      'Disable "Fit to page" so quadrant spacing matches 4-up adhesive templates accurately.',
      'Need to split an existing A4 4-up sheet into A6 thermal pages instead? Use our FBA/Grid Splitter.',
    ],
    faqs: [
      {
        question: 'Is A4 4-up the right size for Royal Mail and Vinted labels?',
        answer:
          'Yes — each slot is ~98 × 139 mm, matching standard A6 / 4×6 UK & EU parcel labels cleanly.',
      },
      {
        question: 'Can I print multiple copies of the same return label?',
        answer:
          'Yes, increase "Copies per page" to duplicate the same label across open quadrants.',
      },
      {
        question: 'Does this keep buyer addresses GDPR safe?',
        answer:
          'Completely — all PDF generation stays 100% inside your local browser.',
      },
    ],
    relatedSlugs: ['a4-2up', 'a4-24up', 'a4-21up', 'letter-4up'],
  },
  {
    slug: 'a4-2up',
    templateId: 'a4-2up',
    name: 'A4 2-Up (Half-Sheet Shipping Labels)',
    shortName: 'A4 2-Up',
    paperLabel: 'A4 (210 × 297 mm)',
    layoutLabel: '1 col × 2 rows (2 labels)',
    labelSizeImperial: '7.77 × 5.49 in',
    labelSizeMetric: '197.3 × 139.3 mm',
    h1: 'A4 2-Up Half-Sheet Shipping Label Printer',
    title: 'Free A4 2-Up Label Sheet Saver — Half-Sheet Printer Layout | PackCrop',
    metaDescription:
      'Put 2 shipping labels on one A4 sheet and skip the top or bottom half if you already peeled one off. 100% local, zero server upload.',
    intro:
      'Only have the bottom half left on an A4 2-up shipping label sheet? Click slot #1 to skip it and print your next parcel label cleanly on slot #2.',
    alignmentTips: [
      'Great for DHL, DPD, Royal Mail, and eBay UK sellers using laser/inkjet half-sheet labels.',
      'Select A4 paper size and 100% scaling in your OS print preview.',
      'Toggle dashed cut guides off when printing onto pre-slit adhesive sheets.',
    ],
    faqs: [
      {
        question: 'Can I skip the top half and only print on the bottom half?',
        answer:
          'Yes! Click slot #1 to mark it USED and PackCrop prints your label exclusively on slot #2.',
      },
      {
        question: 'Can I feed a batch of 10 orders onto 5 A4 sheets?',
        answer:
          'Yes — drop a 10-page cropped PDF and PackCrop outputs 5 paired 2-up A4 sheets automatically.',
      },
      {
        question: 'Are there any daily limits?',
        answer:
          'Zero limits and zero watermarks.',
      },
    ],
    relatedSlugs: ['a4-4up', 'letter-2up', 'a4-24up', 'a4-21up'],
  },
  {
    slug: 'letter-2up',
    templateId: 'letter-2up',
    name: 'US Letter 2-Up (Avery 5126 / 8126 Half-Sheet)',
    shortName: 'Letter 2-Up',
    paperLabel: 'US Letter (8.5 × 11 in)',
    layoutLabel: '1 col × 2 rows (2 labels)',
    labelSizeImperial: '7.83 × 5 in',
    labelSizeMetric: '199 × 127 mm',
    h1: 'US Letter 2-Up Half-Sheet Label Imposer (Avery 5126)',
    title: 'Free Half-Sheet 2-Up Label Maker (Avery 5126 / 8126) | PackCrop',
    metaDescription:
      'Reuse half-used Avery 5126 / 8126 2-up shipping label sheets. Skip the used top or bottom label and print vector-sharp USPS, UPS, or FedEx labels.',
    intro:
      'Using an inkjet or laser printer with Avery 5126 / 8126 half-sheet adhesive labels? Pair two labels per page or print onto the single remaining half with zero waste.',
    alignmentTips: [
      'Works seamlessly with USPS Click-N-Ship, Pirate Ship, eBay, and Poshmark labels after cropping.',
      'Use 100% scale on US Letter paper so the horizontal gap centers over the sheet perforation.',
      'When feeding a sheet with the top sticker already peeled, make sure the remaining label sits on the bottom half.',
    ],
    faqs: [
      {
        question: 'Does this fit Avery 5126 and 8126 half-sheet labels?',
        answer:
          'Yes — 2 labels per US Letter sheet (1×2) with generous margins that clear standard peel borders.',
      },
      {
        question: 'Can I batch-pair 20 labels onto 10 sheets?',
        answer:
          'Yes, drop your merged 20-page PDF and PackCrop outputs 10 balanced 2-up Letter pages.',
      },
      {
        question: 'Are customer addresses ever uploaded?',
        answer:
          'Never. Processing stays strictly inside your browser.',
      },
    ],
    relatedSlugs: ['letter-4up', 'a4-2up', 'avery-5160', 'letter-40up'],
  },
  {
    slug: 'a4-24up',
    templateId: 'a4-24up',
    name: 'A4 24-Up (EU Amazon FBA 3×8)',
    shortName: 'A4 24-Up',
    paperLabel: 'A4 (210 × 297 mm)',
    layoutLabel: '3 cols × 8 rows (24 labels)',
    labelSizeImperial: '2.76 × 1.42 in',
    labelSizeMetric: '70 × 36 mm',
    h1: 'A4 24-Up FBA Sticker Sheet Saver (70 × 36 mm)',
    title: 'Free A4 24-Up Partial Sheet Maker — EU Amazon FBA | PackCrop',
    metaDescription:
      'Reuse partial A4 24-up (70×36 mm) EU Amazon FBA FNSKU sticker sheets. Click used slots to skip them on Sheet 1. 100% local and free.',
    intro:
      'Standard European Amazon FBA 24-up sheets are expensive to waste after small replenishment runs. Mark already-peeled slots on Sheet 1 and fill every remaining 70 × 36 mm sticker cleanly.',
    alignmentTips: [
      'Select A4 paper in your printer driver and disable auto-scaling ("Actual Size").',
      'Always test-print once on plain paper and hold it behind your adhesive sheet against a window.',
      'Need to convert a 24-up sheet onto a 2.25×1.25" thermal roll instead? Use our EU 24-Up Splitter.',
    ],
    faqs: [
      {
        question: 'Does this match standard 70 × 36 mm EU FBA sheets?',
        answer:
          'Yes — 3 columns × 8 rows on A4 with balanced top/bottom margins matching Amazon Seller Central EU 24-up exports.',
      },
      {
        question: 'Can I set how many copies of one FNSKU to print?',
        answer:
          'Yes, enter your exact unit count in "Copies per page" and PackCrop handles Sheet 2 overflow automatically.',
      },
      {
        question: 'Will barcodes scan properly at Amazon EU FCs?',
        answer:
          'Yes — vector embedding keeps bar lines mathematically crisp.',
      },
    ],
    relatedSlugs: ['a4-21up', 'avery-5160', 'a4-4up', 'letter-40up'],
  },
  {
    slug: 'a4-21up',
    templateId: 'a4-21up',
    name: 'A4 21-Up (Avery L7160 / 3×7)',
    shortName: 'A4 21-Up',
    paperLabel: 'A4 (210 × 297 mm)',
    layoutLabel: '3 cols × 7 rows (21 labels)',
    labelSizeImperial: '2.5 × 1.5 in',
    labelSizeMetric: '63.5 × 38.1 mm',
    h1: 'A4 21-Up Label Sheet Saver (Avery L7160)',
    title: 'Free Avery L7160 / A4 21-Up Partial Sheet Maker | PackCrop',
    metaDescription:
      'Skip used slots on partially peeled Avery L7160 / A4 21-up (63.5 × 38.1 mm) label sheets and print clean PDFs in your browser.',
    intro:
      'Print SKU stickers, return addresses, and small FNSKU labels onto half-used Avery L7160 / A4 21-up sheets without wasting fresh adhesive paper.',
    alignmentTips: [
      'Avery L7160 uses 3 × 7 labels measuring 63.5 × 38.1 mm (180 × 108 pt).',
      'Turn off "Dashed cut guides" for clean edges on pre-cut L7160 sheets.',
      'Ensure paper size is locked to A4 with 100% scale.',
    ],
    faqs: [
      {
        question: 'Does this match Avery L7160 and J8160 sheets?',
        answer:
          'Yes — L7160, J8160, and standard UK 21-per-sheet A4 address labels share this 3×7 geometry.',
      },
      {
        question: 'Can I skip random middle slots instead of only the top row?',
        answer:
          'Yes! Click any individual slot on the interactive grid to toggle it USED or READY.',
      },
      {
        question: 'Is there any signup or watermark?',
        answer:
          'No — 100% free and processed locally.',
      },
    ],
    relatedSlugs: ['a4-24up', 'avery-5160', 'a4-4up', 'a4-2up'],
  },
  {
    slug: 'letter-40up',
    templateId: 'letter-40up',
    name: 'US Letter 40-Up (Compact FBA 4×10)',
    shortName: 'Letter 40-Up',
    paperLabel: 'US Letter (8.5 × 11 in)',
    layoutLabel: '4 cols × 10 rows (40 labels)',
    labelSizeImperial: '2 × 1 in',
    labelSizeMetric: '50.8 × 25.4 mm',
    h1: 'US Letter 40-Up Label Sheet Saver (4×10 Grid)',
    title: 'Free 40-Up FBA Sticker Sheet Saver — Skip Used Labels | PackCrop',
    metaDescription:
      'Save expensive 40-up Amazon FBA barcode sheets. Click used slots to skip them on Sheet 1 and fill the rest cleanly at 100% scale.',
    intro:
      'Got 22 empty labels left on a 40-up US Letter FNSKU sheet? Toggle the 18 peeled positions and print your next batch straight onto the open stickers.',
    alignmentTips: [
      'Print at 100% / Actual Size on laser printers for sharpest small barcode edges.',
      'Use 300 DPI or higher quality mode for compact 2 × 1 in barcodes.',
      'Prefer using a thermal roll? Try our FBA 40-Up → 2×1" Splitter.',
    ],
    faqs: [
      {
        question: 'How many slots are on a 40-up sheet?',
        answer:
          '4 columns × 10 rows = 40 compact 2 × 1 in (144 × 72 pt) labels per US Letter sheet.',
      },
      {
        question: 'Can I use the slider to skip the first 18 slots fast?',
        answer:
          'Yes! Drag the "Quick skip first" slider or click individual slots for irregular patterns.',
      },
      {
        question: 'Does PackCrop upload my SKU labels?',
        answer:
          'Never. Everything runs offline inside your browser.',
      },
    ],
    relatedSlugs: ['avery-5160', 'a4-24up', 'a4-21up', 'letter-4up'],
  },
];

export function getSheetLandingBySlug(slug: string): SheetLandingPage | undefined {
  return SHEET_LANDING_PAGES.find((p) => p.slug === slug);
}
