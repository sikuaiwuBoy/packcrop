import type { TargetLabelSize } from '../lib/pdfCrop';

export interface SplitterPage {
  slug: string;
  templateId: string;
  defaultTargetSize: TargetLabelSize;
  defaultMaxLabels: string;
  name: string;
  shortName: string;
  h1: string;
  title: string;
  metaDescription: string;
  intro: string;
  tips: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
}

export const SPLITTER_PAGES: SplitterPage[] = [
  {
    slug: 'avery-5160-to-thermal',
    templateId: 'avery-5160',
    defaultTargetSize: '2.25x1.25',
    defaultMaxLabels: '14',
    name: 'Amazon FBA 30-Up (Avery 5160) to Thermal Roll',
    shortName: '30-Up → 2.25×1.25"',
    h1: 'Convert Amazon FBA 30-Up PDF to 2.25×1.25 Thermal Labels',
    title: 'Free FBA 30-Up to Thermal Label Converter (Avery 5160 → 2.25×1.25) | PackCrop',
    metaDescription:
      'Split Amazon Seller Central 30-up Avery 5160 FNSKU sheets into crisp 2.25×1.25 in thermal barcode pages. Skip blank slots, zero upload.',
    intro:
      'Downloaded a 30-up US Letter FNSKU PDF by mistake instead of thermal format? Slice every filled slot into an exact 2.25 × 1.25 in vector page ready for Rollo, Munbyn, Zebra, or Nelko printers.',
    tips: [
      'Type the exact number of printed labels into "Max Labels" so trailing blank cells are skipped.',
      'Print at 100% scale on 2.25 × 1.25 in (57 × 32 mm) direct thermal stock.',
      'Keep 3 pt padding enabled so barcode quiet zones remain intact for fulfillment scanners.',
    ],
    faqs: [
      {
        question: 'Can I switch output to 2 × 1 in or 4 × 6 in instead?',
        answer:
          'Yes — choose any target size from the Output Thermal Label Size dropdown before splitting.',
      },
      {
        question: 'Will my FNSKU barcodes stay sharp?',
        answer:
          'Yes. PackCrop slices vector PDF geometry directly with zero screenshot rasterization.',
      },
      {
        question: 'Does this upload my Amazon inventory PDFs?',
        answer:
          'No. Everything runs 100% inside your local browser.',
      },
    ],
    relatedSlugs: ['eu-24up-a4-to-thermal', 'fba-40up-to-2x1-thermal', 'royal-mail-4up-a4-to-a6'],
  },
  {
    slug: 'eu-24up-a4-to-thermal',
    templateId: 'a4-24up',
    defaultTargetSize: '2.25x1.25',
    defaultMaxLabels: '12',
    name: 'EU Amazon FBA 24-Up A4 to Thermal Roll',
    shortName: 'EU 24-Up → Thermal',
    h1: 'Split EU Amazon FBA 24-Up A4 PDF to Thermal Labels',
    title: 'Free EU FBA 24-Up A4 to Thermal Label Splitter (70×36 mm) | PackCrop',
    metaDescription:
      'Convert European Amazon FBA 24-up A4 FNSKU PDF sheets into individual vector thermal labels (2.25×1.25 or 2×1 in). 100% local, zero upload.',
    intro:
      'Turn Amazon UK/DE/FR/IT/ES 24-up A4 barcode sheets into single-sticker thermal pages without blurry screenshots or wasted laser sheets.',
    tips: [
      'Confirm Input Sheet Layout is set to "A4 24-Up (EU FBA)".',
      'Enter your exact SKU count in Max Labels to avoid blank stickers.',
      'For denser EU FNSKU text, 300 DPI thermal printers produce the cleanest readability.',
    ],
    faqs: [
      {
        question: 'Does this work for multi-page 24-up PDFs with 50+ labels?',
        answer:
          'Yes — PackCrop walks across every page in the PDF in reading order (left-to-right, top-to-bottom).',
      },
      {
        question: 'Is there any limit on labels or pages?',
        answer:
          'Zero limits and zero watermarks.',
      },
      {
        question: 'Are European Seller Central files kept GDPR safe?',
        answer:
          '100% local processing — zero bytes leave your computer.',
      },
    ],
    relatedSlugs: ['avery-5160-to-thermal', 'royal-mail-4up-a4-to-a6', 'fba-40up-to-2x1-thermal'],
  },
  {
    slug: 'royal-mail-4up-a4-to-a6',
    templateId: 'a4-4up',
    defaultTargetSize: 'a6',
    defaultMaxLabels: '4',
    name: 'Royal Mail / DPD A4 4-Up to A6 Thermal',
    shortName: 'A4 4-Up → A6 / 4×6',
    h1: 'Split Royal Mail & Courier A4 4-Up PDFs to A6 / 4×6 Thermal',
    title: 'Free A4 4-Up to A6 Thermal Splitter — Royal Mail Click & Drop | PackCrop',
    metaDescription:
      'Split 4-up A4 Royal Mail Click & Drop, DPD, or AusPost shipping PDFs into individual A6 or 4×6 thermal stickers locally in seconds.',
    intro:
      'Downloaded 4 shipping labels on one A4 PDF? Slice all four quadrants into separate A6 (105 × 148 mm) or 4×6 in thermal pages with razor-sharp QR codes and barcodes.',
    tips: [
      'Leave Max Labels blank if your final A4 sheet is full, or enter 2/3 if the last page has blanks.',
      'Switch Output Size between A6 (UK/EU/AU rolls) and 4×6" (standard US rolls).',
      'Print at 100% scale with no border enlargement.',
    ],
    faqs: [
      {
        question: 'Does this work for Australia Post MyPost 4-up A4 sheets too?',
        answer:
          'Yes — MyPost Business, Royal Mail Click & Drop, and DPD 4-up A4 exports all split cleanly.',
      },
      {
        question: 'Will Royal Mail 2D QR postage codes stay scannable?',
        answer:
          'Yes. Vector page embedding keeps every dot razor sharp.',
      },
      {
        question: 'Are customer addresses sent to any server?',
        answer:
          'Never. Runs entirely in your browser memory.',
      },
    ],
    relatedSlugs: ['eu-24up-a4-to-thermal', 'avery-5160-to-thermal', 'fba-40up-to-2x1-thermal'],
  },
  {
    slug: 'fba-40up-to-2x1-thermal',
    templateId: 'letter-40up',
    defaultTargetSize: '2x1',
    defaultMaxLabels: '20',
    name: 'Amazon FBA 40-Up (US Letter) to 2×1 Thermal',
    shortName: '40-Up → 2×1"',
    h1: 'Split Amazon FBA 40-Up PDF to 2×1 Thermal Barcode Labels',
    title: 'Free FBA 40-Up to 2×1 Thermal Label Splitter | PackCrop',
    metaDescription:
      'Slice compact 4×10 (40-up) Amazon FBA barcode PDFs into individual 2×1 in or 2.25×1.25 in thermal stickers. Zero upload, free forever.',
    intro:
      'Convert high-density 40-up US Letter FNSKU sheets into crisp single-label 2 × 1 in thermal pages for fast high-volume prep labeling.',
    tips: [
      'Set Max Labels to the number of units in your shipment so empty tail cells are skipped.',
      'Verify thermal darkness isn’t too high, which can thicken thin barcode bars on 2×1" rolls.',
      'Clean your thermal printhead periodically with alcohol wipes for consistent scans.',
    ],
    faqs: [
      {
        question: 'Can I output 2.25 × 1.25 in instead of 2 × 1 in?',
        answer:
          'Yes — pick 2.25×1.25" from the Output Thermal Label Size selector.',
      },
      {
        question: 'How fast does splitting 40 labels take?',
        answer:
          'Under one second inside a modern desktop browser.',
      },
      {
        question: 'Is there any account or credit card required?',
        answer:
          'Never. PackCrop is completely free and local.',
      },
    ],
    relatedSlugs: ['avery-5160-to-thermal', 'eu-24up-a4-to-thermal', 'royal-mail-4up-a4-to-a6'],
  },
];

export function getSplitterPageBySlug(slug: string): SplitterPage | undefined {
  return SPLITTER_PAGES.find((p) => p.slug === slug);
}
