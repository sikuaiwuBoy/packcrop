export interface ZplLandingPage {
  slug: string;
  shortName: string;
  badge: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  sampleId: string;
  widthIn: number;
  heightIn: number;
  tips: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
}

export const ZPL_PAGES: ZplLandingPage[] = [
  {
    slug: 'ups-zpl-to-pdf',
    shortName: 'UPS ZPL → 4×6 PDF',
    badge: 'UPS Thermal',
    title: 'Private UPS ZPL to 4×6 PDF Converter (100% Local) | PackCrop',
    metaDescription:
      'Convert UPS thermal ZPL shipping labels to exact 4×6 vector PDFs directly in your browser. Zero server upload — keep customer addresses completely private.',
    h1: 'Convert UPS ZPL Labels to 4×6 PDF Locally',
    intro:
      'UPS WorldShip, ShipStation, and ERP feeds often output raw `.zpl` code at 203 DPI (8 dpmm). Paste or drop your UPS ZPL batch here to inspect every tracking barcode and export exact 4×6 vector PDFs without uploading customer addresses to a third-party server.',
    sampleId: 'ups-4x6',
    widthIn: 4,
    heightIn: 6,
    tips: [
      'Most UPS thermal feeds default to 203 DPI (812 × 1218 dots for 4×6 inches). Switch to 300 DPI if your Zebra or Rollo feed specifies 1200 × 1800 dots.',
      'Print the exported PDF at 100% Actual Size with "Fit to Page" disabled so the 1Z tracking barcode preserves exact quiet zones.',
      'Multi-label `.zpl` batches containing multiple ^XA...^XZ blocks automatically export as a multi-page PDF ready for one-click printing.',
    ],
    faqs: [
      {
        question: 'Is my UPS customer address uploaded anywhere when converting ZPL?',
        answer:
          'Never. Unlike remote ZPL rendering APIs, PackCrop parses ZPL commands and writes vector PDFs 100% inside your own browser memory. Disconnect from the internet and it still works.',
      },
      {
        question: 'Does it decode Code 128 tracking barcodes inside UPS ZPL?',
        answer:
          'Yes. PackCrop renders ^BC (Code 128) and ^B3 (Code 39) commands into true vector bars using ISO/IEC 15417 encoding — crisp at any thermal printer DPI.',
      },
      {
        question: 'What if my UPS ZPL file contains a :Z64: compressed graphic?',
        answer:
          'ASCII hex ^GFA bitmaps render directly; if a proprietary :Z64: compressed MaxiCode or logo is encountered, PackCrop flags it with a non-fatal warning while rendering all text and linear barcodes accurately.',
      },
    ],
    relatedSlugs: ['amazon-fba-zpl-to-pdf', 'shopify-fedex-zpl-to-pdf'],
  },
  {
    slug: 'amazon-fba-zpl-to-pdf',
    shortName: 'Amazon FBA ZPL → PDF',
    badge: 'Amazon FBA',
    title: 'Amazon FBA ZPL to PDF Viewer & Converter (Private & Free) | PackCrop',
    metaDescription:
      'Preview and convert Amazon Seller Central ZPL box labels and FNSKU thermal stickers to print-ready PDFs offline in your browser. Zero upload, zero API limits.',
    h1: 'Amazon FBA ZPL Box & FNSKU Label Converter',
    intro:
      'Verify Amazon FBA carton IDs (`FBA...`), warehouse destination codes, and 2.25×1.25″ FNSKU thermal stickers straight from raw `.zpl` files — ideal for prep centers, 3PL warehouses, and sellers using non-Zebra printers like Rollo, Munbyn, or Brother.',
    sampleId: 'fba-box-4x6',
    widthIn: 4,
    heightIn: 6,
    tips: [
      'Use 4×6″ output for Amazon FBA outer carton shipping labels, or switch to 2.25×1.25″ for single-SKU FNSKU product stickers.',
      'Check the rendered barcode visually before sending a large batch to the warehouse floor — never tape over the main FBA barcode seam.',
      'Need to print FNSKU labels from an Amazon 30-up A4/Letter PDF instead of ZPL? Jump to the FBA 30-Up → Thermal Splitter.',
    ],
    faqs: [
      {
        question: 'Can I convert Amazon Seller Central ZPL files to print on a Rollo or Munbyn?',
        answer:
          'Yes. Converting raw ZPL into an exact 4×6 vector PDF lets any macOS or Windows thermal printer driver print Amazon labels reliably without installing Zebra raw drivers.',
      },
      {
        question: 'Is there a daily rate limit like server-based ZPL viewers?',
        answer:
          'No. Because rendering runs entirely inside your local browser, there are zero API keys, zero hourly request caps, and zero paywalls.',
      },
    ],
    relatedSlugs: ['ups-zpl-to-pdf', 'shopify-fedex-zpl-to-pdf'],
  },
  {
    slug: 'shopify-fedex-zpl-to-pdf',
    shortName: 'FedEx & ERP ZPL → PDF',
    badge: 'FedEx / ERP',
    title: 'FedEx, DHL & ERP ZPL to 4×6 PDF Converter (Zero Upload) | PackCrop',
    metaDescription:
      'Inspect raw ZPL II label batches from Shopify apps, Shippo, EasyPost, FedEx, or WMS feeds and convert them to vector 4×6 PDFs privately in your browser.',
    h1: 'FedEx, Shopify & WMS ZPL Batch to PDF Tool',
    intro:
      'When your shipping API, Shopify fulfillment app, or EasyPost integration returns raw ZPL II text instead of a PDF, debug your layout, check `^PW`/`^LL` dimensions, and export crisp multi-page PDFs locally in seconds.',
    sampleId: 'ups-4x6',
    widthIn: 4,
    heightIn: 6,
    tips: [
      'Check the parsed label dimensions header above the preview to catch 203 DPI vs 300 DPI scaling mismatches before printing 100 labels.',
      'Use "Download Current PNG" when pasting a single label screenshot into a carrier support ticket or WMS bug report.',
      'Avoid storing real customer ZPL payloads in public bug trackers — test layout changes locally here first.',
    ],
    faqs: [
      {
        question: 'Which ZPL commands are supported?',
        answer:
          'PackCrop supports ^XA/^XZ multi-label batches, ^PW, ^LL, ^LH, ^CF, ^BY, ^FO/^FT, ^A0/^A, ^FB, ^FH, ^FR reverse text, ^GB boxes/lines, ^GC circles, ^BC Code 128, ^B3 Code 39, and ^GFA ASCII hex bitmaps.',
      },
      {
        question: 'Does this work for developers debugging shipping APIs?',
        answer:
          'Yes — paste API response strings directly from terminal logs or drop `.zpl` / `.prn` / `.txt` files onto the editor to verify coordinates offline.',
      },
    ],
    relatedSlugs: ['ups-zpl-to-pdf', 'amazon-fba-zpl-to-pdf'],
  },
];

export function getZplPageBySlug(slug: string): ZplLandingPage | undefined {
  return ZPL_PAGES.find((p) => p.slug === slug);
}
