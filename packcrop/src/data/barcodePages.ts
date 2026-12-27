import type { BarcodeLabelFormat, BarcodeSymbology } from '../lib/barcodeGen';

export interface BarcodeLandingPage {
  slug: string;
  shortName: string;
  badge: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  symbology: BarcodeSymbology;
  format: BarcodeLabelFormat;
  preset: 'fnsku' | 'warehouse' | 'retail';
  tips: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
}

export const BARCODE_PAGES: BarcodeLandingPage[] = [
  {
    slug: 'amazon-fnsku-barcode-generator',
    shortName: 'Amazon FNSKU Generator',
    badge: 'Amazon FBA',
    title: 'Free Bulk Amazon FNSKU Barcode Generator (2.25×1.25″ & 30-Up PDF) | PackCrop',
    metaDescription:
      'Generate crisp vector Code 128B Amazon FNSKU labels individually or from CSV. Export to 2.25×1.25″ thermal rolls or Avery 5160 30-up sheets with skip-used-slots.',
    h1: 'Free Bulk Amazon FNSKU Barcode Generator',
    intro:
      'Create scannable vector Code 128B FNSKU stickers (`X00...`) with product titles and condition lines ("New", "Like New") straight from your browser — ready for 2.25×1.25″ thermal rolls, 2×1″ compact stickers, or half-used Avery 5160 30-up sheets.',
    symbology: 'code128',
    format: 'thermal-2.25x1.25',
    preset: 'fnsku',
    tips: [
      'Amazon recommends keeping FNSKU sticker margins crisp and placing labels flat away from carton edges or polybag seams.',
      'Printing on an Avery 5160 sheet? Select "Avery 5160 (30-Up US Letter)" and click any previously peeled stickers on Sheet 1 to skip them automatically.',
      'Always print at 100% / Actual Size so bar widths match exact laser-scanner tolerances.',
    ],
    faqs: [
      {
        question: 'Which barcode type does Amazon FNSKU use?',
        answer:
          'Amazon FNSKU stickers use Code 128B encoding (typically starting with "X00"). PackCrop implements ISO/IEC 15417 Code 128B with exact check-digit calculation and quiet zones.',
      },
      {
        question: 'Can I paste a list of SKUs and quantities from Excel or Google Sheets?',
        answer:
          'Yes. Switch to Batch CSV mode and paste `Code, Title, Note, Qty` rows directly (comma- or tab-separated) to build a multi-label vector PDF of up to 1,000 labels in one click.',
      },
    ],
    relatedSlugs: ['warehouse-bin-location-labels', 'upc-ean-retail-barcode-sheet'],
  },
  {
    slug: 'warehouse-bin-location-labels',
    shortName: 'Warehouse Bin Labels',
    badge: 'WMS / Racking',
    title: 'Free Warehouse Bin & Shelf Location Barcode Generator (Code 39 / 128) | PackCrop',
    metaDescription:
      'Batch-generate 4×2″ thermal or 30-up sheet rack and bin location barcode labels from CSV. 100% local vector PDF output for warehouses, 3PLs, and fulfillment rooms.',
    h1: 'Warehouse Bin & Shelf Location Barcode Generator',
    intro:
      'Label aisles, bays, pallet racks, and pick bins in minutes. Paste `BIN-A01-S1` codes from your spreadsheet, choose durable 4×2″ thermal stock or Avery 5160 sheets, and print high-contrast vector Code 39 or Code 128B tags with zero signup.',
    symbology: 'code39',
    format: 'thermal-4x2',
    preset: 'warehouse',
    tips: [
      'Use standardized short bin codes like A01-B2-S3 (Aisle-Bay-Shelf) so handheld scanners read quickly from arm’s length.',
      'Code 39 supports uppercase letters, numbers, and hyphens (`-`) universally across legacy WMS and ERP scanners.',
      'For dusty or humid storage rooms, print on polypropylene/synthetic thermal labels instead of standard paper stock.',
    ],
    faqs: [
      {
        question: 'Should I use Code 39 or Code 128 for warehouse bin tags?',
        answer:
          'Code 128 produces narrower, more compact bars for longer identifiers, while Code 39 works with virtually every older industrial scanner and requires no special character encoding.',
      },
      {
        question: 'Can I print multiple copies of each shelf tag in one PDF?',
        answer:
          'Yes — add a 4th quantity column in Batch CSV mode (for example `BIN-A01-S1, Aisle A, Shelf 1, 2`) to print front-and-back bin tags together.',
      },
    ],
    relatedSlugs: ['amazon-fnsku-barcode-generator', 'upc-ean-retail-barcode-sheet'],
  },
  {
    slug: 'upc-ean-retail-barcode-sheet',
    shortName: 'UPC-A / EAN-13 Sheets',
    badge: 'GS1 Retail',
    title: 'Free UPC-A & EAN-13 Retail Barcode Label PDF Generator | PackCrop',
    metaDescription:
      'Create print-ready GS1 UPC-A (12-digit) and EAN-13 (13-digit) retail product barcode labels with automatic check-digit math. Export vector thermal rolls or Avery 5160 sheets.',
    h1: 'Free UPC-A & EAN-13 Retail Barcode Sheet Generator',
    intro:
      'Enter an 11-digit UPC-A or 12-digit EAN-13 prefix and let PackCrop calculate and verify the GS1 Mod-10 check digit automatically. Export crisp retail stickers onto 3×1″ thermal rolls, 2×1″ hang-tags, or A4 24-up sheets.',
    symbology: 'upca',
    format: 'avery-5160-30up',
    preset: 'retail',
    tips: [
      'PackCrop verifies existing 12-digit UPC / 13-digit EAN check digits and alerts you immediately if a typo breaks GS1 validation.',
      'Keep retail barcodes on a pure white flat surface with full left/right quiet zones so grocery and boutique POS scanners beep reliably.',
      'Remember to purchase official GS1 prefixes if selling through major national retailers or Amazon Brand Registry.',
    ],
    faqs: [
      {
        question: 'Does PackCrop calculate the UPC-A or EAN-13 check digit automatically?',
        answer:
          'Yes. Enter 11 digits for UPC-A (or 12 digits for EAN-13) and the correct Mod-10 check digit is appended automatically; if you enter the full code, it validates the last digit for typos.',
      },
      {
        question: 'Can I reuse a half-empty Avery 5160 or A4 24-up sticker sheet?',
        answer:
          'Yes — click the slots already used on Sheet 1 inside the Partial Sheet Saver grid and remaining labels flow cleanly onto Sheet 2.',
      },
    ],
    relatedSlugs: ['amazon-fnsku-barcode-generator', 'warehouse-bin-location-labels'],
  },
];

export function getBarcodePageBySlug(slug: string): BarcodeLandingPage | undefined {
  return BARCODE_PAGES.find((p) => p.slug === slug);
}
