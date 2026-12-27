import type { NormalizedRect, TargetLabelSize } from '../lib/pdfCrop';

export interface PresetFaq {
  question: string;
  answer: string;
}

export interface LabelPreset {
  slug: string;
  name: string;
  shortName: string;
  category: 'marketplace' | 'carrier';
  region: 'US' | 'UK/EU' | 'CA' | 'AU' | 'IN' | 'SEA' | 'Global';
  paperSource: string;
  defaultCrop: NormalizedRect;
  targetSize: TargetLabelSize;
  autoRotate: boolean;
  marginPt: number;
  pageMode: 'all' | 'odd' | 'even';
  h1: string;
  title: string;
  metaDescription: string;
  intro: string;
  printerTips: string[];
  faqs: PresetFaq[];
  relatedSlugs: string[];
}

export const LABEL_PRESETS: LabelPreset[] = [
  {
    slug: 'amazon-fba-4x6',
    name: 'Amazon FBA Box Label to 4×6',
    shortName: 'Amazon FBA',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter (2 labels per page or top half)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.47 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Amazon FBA Shipping Label Cropper (4×6 Thermal)',
    title: 'Free Amazon FBA Label Cropper — Convert Letter PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop Amazon Seller Central FBA box and FBM shipping labels from US Letter/A4 PDF to crisp 4×6 thermal labels. 100% browser-local, zero upload.',
    intro:
      'Convert Amazon Seller Central shipment PDFs into razor-sharp 4×6 inch vector thermal labels without uploading customer addresses or shipment IDs to any cloud server.',
    printerTips: [
      'Select your Seller Central PDF — adjust the orange crop box around the carrier + FBA box label.',
      'Enable Auto-Rotate so horizontal half-sheet labels fill your 4×6 thermal roll cleanly.',
      'Print at 100% / Actual Size (disable "Fit to Page") at 203 or 300 DPI for scannable barcodes.',
      'Need to split 30-up FNSKU sticker sheets instead? Open our FBA 30-Up Splitter tool.',
    ],
    faqs: [
      {
        question: 'Does PackCrop upload my Amazon buyer addresses?',
        answer:
          'No. Every PDF is parsed and cropped completely inside your browser memory using pdf-lib. You can disconnect your Wi-Fi after the page loads and it still works.',
      },
      {
        question: 'Will FBA barcodes stay sharp enough for fulfillment center scanners?',
        answer:
          'Yes. PackCrop embeds your original vector PDF page into a brand-new 4×6 MediaBox instead of rasterizing to a blurry screenshot.',
      },
      {
        question: 'Can I convert 30-up FNSKU sheets to thermal labels?',
        answer:
          'Yes. Use the dedicated FBA 30-Up Splitter tool to slice Avery 5160, 24-up EU, or 40-up sheets directly into individual 2.25×1.25 or 2×1 thermal pages.',
      },
    ],
    relatedSlugs: ['shopify-4x6', 'tiktok-shop-4x6', 'ups-label-crop', 'fedex-label-crop'],
  },
  {
    slug: 'ebay-usps-4x6',
    name: 'eBay USPS Label to 4×6',
    shortName: 'eBay USPS',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter (label + receipt)',
    defaultCrop: { x: 0.12, y: 0.03, width: 0.76, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'eBay Shipping Label Cropper (Letter to 4×6)',
    title: 'eBay Label Cropper — Strip Receipt & Resize PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Remove the eBay packing slip and convert standard 8.5×11 PDF shipping labels to 4×6 thermal format locally in your browser.',
    intro:
      'Strip the bottom instruction receipt from eBay USPS, UPS, and FedEx PDFs and output print-ready 4×6 thermal labels for Rollo, Munbyn, Zebra, or Nelko printers.',
    printerTips: [
      'Merge multiple eBay order PDFs in one drop to print your whole batch sequentially.',
      'Check the preview crop frame — eBay usually places the label in the top half of US Letter.',
      'Keep margin at 4 pt so outer tracking borders are never clipped on thermal stock.',
    ],
    faqs: [
      {
        question: 'Why does my Rollo printer print tiny eBay labels?',
        answer:
          'Your original PDF has an 8.5×11 MediaBox with blank space underneath. PackCrop replaces the MediaBox with true 4×6 inches (288×432 pt) so the label fills the sticker edge-to-edge.',
      },
      {
        question: 'Can I batch-crop multiple eBay labels at once?',
        answer:
          'Yes. Drag and drop multiple PDFs together and PackCrop outputs a single merged multi-page 4×6 PDF.',
      },
      {
        question: 'Is there any daily label limit or watermark?',
        answer:
          'No limits, no sign-up, and zero watermarks because processing uses your own browser CPU.',
      },
    ],
    relatedSlugs: ['usps-click-n-ship-4x6', 'pirate-ship-4x6', 'poshmark-4x6', 'mercari-4x6'],
  },
  {
    slug: 'etsy-shipping-label',
    name: 'Etsy Shipping Label to 4×6',
    shortName: 'Etsy',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter or A4 (label + receipt)',
    defaultCrop: { x: 0.06, y: 0.03, width: 0.88, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Etsy Shipping Label Cropper for 4×6 Thermal Printers',
    title: 'Free Etsy Label Cropper — Resize Etsy PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop Etsy shipping label PDFs, remove seller receipts, and resize cleanly for 4×6 thermal printers. Fast, private, zero server upload.',
    intro:
      'Downloaded a batch of Etsy labels formatted for half-sheet inkjet paper? Crop out the receipt and export clean 4×6 vector labels in seconds.',
    printerTips: [
      'For UK/EU Etsy sellers printing Royal Mail or Evri PDFs, switch the target size to A6.',
      'Use Page Filter → Odd Pages if your Etsy export alternates label page and packing slip page.',
      'Save a favorite 4×6 fanfold stack to avoid curling labels after printing.',
    ],
    faqs: [
      {
        question: 'What if Etsy puts the packing slip on page 2 instead of the bottom half?',
        answer:
          'Switch Page Filter to "Odd pages only" to strip every second receipt page automatically before cropping.',
      },
      {
        question: 'Does this work for Etsy international customs forms?',
        answer:
          'Yes. Adjust the crop box manually over the customs label area and choose Exact Crop or 4×6 output.',
      },
      {
        question: 'Is my Etsy customer data safe?',
        answer:
          'Completely private. Zero bytes of your PDF leave your device.',
      },
    ],
    relatedSlugs: ['ebay-usps-4x6', 'depop-4x6', 'vinted-4x6', 'shopify-4x6'],
  },
  {
    slug: 'poshmark-4x6',
    name: 'Poshmark USPS Priority Label to 4×6',
    shortName: 'Poshmark',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter (4×6 label with top instructions)',
    defaultCrop: { x: 0.14, y: 0.04, width: 0.72, height: 0.49 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Poshmark Label Cropper (USPS PDF to 4×6 Thermal)',
    title: 'Free Poshmark Label Cropper — Convert Email PDF to 4×6 | PackCrop',
    metaDescription:
      'Convert Poshmark emailed USPS Priority Mail shipping labels from 8.5×11 PDF to exact 4×6 thermal sticker format with zero upload.',
    intro:
      'Poshmark emails full US Letter PDFs filled with folding instructions. Strip the noise and print crisp 4×6 Priority Mail labels directly on your thermal printer.',
    printerTips: [
      'Confirm the crop box excludes the Poshmark folding text above/below the black border.',
      'Print directly at 100% scale so the USPS tracking barcode stays crisp and unstretched.',
      'Batch multiple emailed PDFs into one merged print job during busy closet clear-outs.',
    ],
    faqs: [
      {
        question: 'Can I set Poshmark directly to 4×6 in settings too?',
        answer:
          'Poshmark supports a 4×6 setting for new orders, but previously emailed labels and downloads stay 8.5×11. PackCrop fixes those instantly.',
      },
      {
        question: 'Does it preserve the QR code and tracking barcode?',
        answer:
          'Yes. Because PackCrop uses vector PDF embedding, barcodes remain razor sharp.',
      },
      {
        question: 'Do I need to install software on Windows or Mac?',
        answer:
          'No. PackCrop works right inside Chrome, Edge, Safari, or Firefox.',
      },
    ],
    relatedSlugs: ['mercari-4x6', 'depop-4x6', 'grailed-4x6', 'ebay-usps-4x6'],
  },
  {
    slug: 'vinted-4x6',
    name: 'Vinted Label (A4 to 4×6 / A6)',
    shortName: 'Vinted',
    category: 'marketplace',
    region: 'UK/EU',
    paperSource: 'A4 PDF (Evri / InPost / Yodel / DPD / Mondial Relay)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.48, height: 0.48 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Vinted Shipping Label Cropper (A4 to 4×6 / A6)',
    title: 'Free Vinted Label Cropper — Resize Evri, InPost & Yodel to 4×6/A6 | PackCrop',
    metaDescription:
      'Crop Vinted A4 shipping label PDFs (Evri, Yodel, InPost, Royal Mail, Mondial Relay) to 4×6 or A6 thermal printer size. 100% private.',
    intro:
      'Vinted often places labels in the top-left corner of an A4 page. Crop the exact label quadrant and export clean A6 or 4×6 thermal stickers in one click.',
    printerTips: [
      'If your Vinted courier puts the label horizontally across the top half, drag the right handle wider — Auto-Rotate handles the rest.',
      'Switch Output Size between A6 (UK/EU thermal rolls) and 4×6" depending on your label stock.',
      'Check carrier barcodes after printing; avoid "Draft" thermal darkness settings.',
    ],
    faqs: [
      {
        question: 'Why does my Vinted PDF print tiny in the corner of my thermal printer?',
        answer:
          'Many Vinted couriers generate an A4 canvas with one quarter occupied by the label. Cropping and resetting the MediaBox to 4×6 or A6 fixes scaling completely.',
      },
      {
        question: 'Which Vinted couriers does this support?',
        answer:
          'Evri (Hermes), InPost, Yodel, Royal Mail, DPD, Mondial Relay, UPS, and USPS — simply drag the crop frame over any carrier layout.',
      },
      {
        question: 'Can I save paper with 4-up A4 sticker sheets instead of a thermal printer?',
        answer:
          'Yes. After cropping your labels, drop them into our Sticker Sheet Imposer to arrange 4 labels per A4 sheet and skip already-used slots.',
      },
    ],
    relatedSlugs: ['evri-hermes-4x6', 'royal-mail-4x6', 'dpd-4x6', 'depop-4x6'],
  },
  {
    slug: 'mercari-4x6',
    name: 'Mercari Shipping Label to 4×6',
    shortName: 'Mercari',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter (label + return instructions)',
    defaultCrop: { x: 0.14, y: 0.05, width: 0.72, height: 0.45 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Mercari Label Cropper (US Letter to 4×6 Thermal)',
    title: 'Free Mercari Label Cropper — Convert PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop Mercari USPS, UPS, and FedEx PDF shipping labels to true 4×6 thermal printer format instantly in your browser.',
    intro:
      'Convert Mercari PDF labels into full-bleed 4×6 thermal stickers while removing the unused white space and folding instructions.',
    printerTips: [
      'Works for both USPS Ground Advantage and UPS SurePost Mercari PDFs.',
      'Enable Auto-Rotate so landscape UPS labels rotate cleanly to vertical 4×6 rolls.',
      'Keep your thermal printhead clean with isopropyl alcohol wipes every 500 labels.',
    ],
    faqs: [
      {
        question: 'Can I crop multiple Mercari sales into one PDF?',
        answer:
          'Yes. Drop all PDFs together and download a single merged 4×6 PDF for fast one-click printing.',
      },
      {
        question: 'Is Mercari label data sent to any server?',
        answer:
          'Never. Processing is strictly local inside your web browser.',
      },
      {
        question: 'What target size should I use for Rollo or Munbyn?',
        answer:
          'Choose 4×6" Portrait (288×432 pt) — the default preset here.',
      },
    ],
    relatedSlugs: ['poshmark-4x6', 'depop-4x6', 'ebay-usps-4x6', 'whatnot-4x6'],
  },
  {
    slug: 'depop-4x6',
    name: 'Depop Shipping Label to 4×6',
    shortName: 'Depop',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter or A4 PDF',
    defaultCrop: { x: 0.12, y: 0.04, width: 0.76, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Depop Shipping Label Cropper (4×6 Thermal)',
    title: 'Free Depop Label Cropper — Convert USPS & Evri PDF to 4×6 | PackCrop',
    metaDescription:
      'Strip blank margins from Depop USPS or Evri shipping PDFs and resize to crisp 4×6 or A6 thermal stickers locally.',
    intro:
      'Stop screenshotting Depop labels and getting blurry barcodes. Crop your original vector PDF directly into a razor-sharp 4×6 thermal label.',
    printerTips: [
      'Avoid screenshots — uploading the PDF preserves crisp vector barcode edges.',
      'UK sellers using Evri can pick A6 output for 105×148 mm rolls.',
      'Check the preview before downloading to make sure the bottom barcode is completely inside the frame.',
    ],
    faqs: [
      {
        question: 'Why are screenshot labels sometimes rejected at the post office?',
        answer:
          'Low-DPI screenshots blur thin barcode lines so handheld scanners struggle. Cropping the original PDF keeps infinite vector sharpness.',
      },
      {
        question: 'Does this work on iPhone, iPad, or Chromebook?',
        answer:
          'Yes. Any modern browser can run PackCrop offline without installing apps.',
      },
      {
        question: 'Can I batch multiple Depop orders?',
        answer:
          'Yes. Upload multiple PDFs to merge them into one thermal print job.',
      },
    ],
    relatedSlugs: ['vinted-4x6', 'poshmark-4x6', 'grailed-4x6', 'mercari-4x6'],
  },
  {
    slug: 'tiktok-shop-4x6',
    name: 'TikTok Shop Label to 4×6',
    shortName: 'TikTok Shop',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter / A4 bulk shipping PDF',
    defaultCrop: { x: 0.04, y: 0.02, width: 0.92, height: 0.49 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 3,
    pageMode: 'all',
    h1: 'TikTok Shop Bulk Shipping Label Cropper (4×6)',
    title: 'Free TikTok Shop Label Cropper — Strip Pick List & Print 4×6 | PackCrop',
    metaDescription:
      'Batch crop TikTok Shop shipping label PDFs, strip attached packing lists, and export crisp 4×6 thermal labels 100% locally.',
    intro:
      'Speed up high-volume TikTok Shop fulfillment. Strip pick lists and resize dozens of seller-center shipping labels into a single continuous 4×6 thermal PDF.',
    printerTips: [
      'If your export puts the packing list on every even page, switch Page Filter to "Odd pages only".',
      'Combine with our Carrier Dim-Weight Calculator to avoid USPS/UPS surprise adjustments on viral orders.',
      'Print at 100% scale with 203 DPI dark density setting.',
    ],
    faqs: [
      {
        question: 'Can PackCrop handle 100+ TikTok Shop labels in one PDF?',
        answer:
          'Yes. Processing happens in local browser memory using efficient vector page embedding, so batches of 100+ pages finish in just a couple seconds.',
      },
      {
        question: 'Does it work with TikTok Shop UK and US exports?',
        answer:
          'Yes. Choose 4×6" for US sellers or A6 for UK/EU thermal stock.',
      },
      {
        question: 'Are customer phone numbers or addresses ever uploaded?',
        answer:
          'Never. PackCrop has zero backend upload endpoints.',
      },
    ],
    relatedSlugs: ['shopify-4x6', 'amazon-fba-4x6', 'ebay-usps-4x6', 'pirate-ship-4x6'],
  },
  {
    slug: 'shopify-4x6',
    name: 'Shopify Shipping Label to 4×6',
    shortName: 'Shopify',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter / A4 (single or bulk)',
    defaultCrop: { x: 0.05, y: 0.02, width: 0.9, height: 0.49 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Shopify Shipping Label Cropper (4×6 Thermal)',
    title: 'Free Shopify Label Cropper — Resize PDFs to 4×6 Thermal | PackCrop',
    metaDescription:
      'Convert Shopify Shipping PDF labels (USPS, UPS, DHL, Canada Post) from Letter/A4 to exact 4×6 thermal labels with zero data upload.',
    intro:
      'Turn full-page Shopify Shipping PDFs into crisp 4×6 thermal labels ready for Rollo, Zebra, Munbyn, Brother QL, and Bluetooth shipping printers.',
    printerTips: [
      'Works for both single labels and bulk multi-order Shopify exports.',
      'For DHL or UPS horizontal labels, keep Auto-Rotate turned on.',
      'Shipping international boxes? Double-check billable weight with our 3D Box & Dim-Weight tool.',
    ],
    faqs: [
      {
        question: 'Should I use 4×6 Portrait or 6×4 Landscape?',
        answer:
          'Almost all thermal label printers feed labels vertically, so 4×6 Portrait with Auto-Rotate enabled is the best default.',
      },
      {
        question: 'Is this safe for GDPR / CCPA customer privacy?',
        answer:
          'Yes. Because no customer PII ever leaves your local computer, there is zero third-party data processing exposure.',
      },
      {
        question: 'Does it preserve order notes if I want to skip them?',
        answer:
          'Simply keep the crop frame around the label box and any order notes outside the box are removed cleanly.',
      },
    ],
    relatedSlugs: ['pirate-ship-4x6', 'tiktok-shop-4x6', 'amazon-fba-4x6', 'dhl-express-4x6'],
  },
  {
    slug: 'pirate-ship-4x6',
    name: 'Pirate Ship Label to 4×6',
    shortName: 'Pirate Ship',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter (label + receipt)',
    defaultCrop: { x: 0.1, y: 0.03, width: 0.8, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Pirate Ship Label Cropper (Letter PDF to 4×6)',
    title: 'Free Pirate Ship Label Cropper — Convert Letter PDF to 4×6 | PackCrop',
    metaDescription:
      'Already downloaded Pirate Ship labels in 8.5×11 Letter format? Crop them into crisp 4×6 thermal stickers locally in seconds.',
    intro:
      'Convert accidental 8.5×11 Pirate Ship downloads into clean 4×6 thermal printer labels without voiding or regenerating postage.',
    printerTips: [
      'Great for USPS Priority Mail, Ground Advantage, and UPS Simple Export Rate PDFs.',
      'Check Auto-Rotate for UPS labels exported horizontally.',
      'Save even more by checking USPS 1,728 in³ dimensional thresholds in our Dim-Weight tool.',
    ],
    faqs: [
      {
        question: 'Do I have to void and rebuy a label downloaded as Letter instead of 4×6?',
        answer:
          'No! Simply crop your existing PDF to 4×6 here and print immediately.',
      },
      {
        question: 'Will Pirate Ship barcodes scan identically?',
        answer:
          'Yes — vector embedding keeps every bar width mathematically identical to the original PDF.',
      },
      {
        question: 'Can I merge multiple orders from different stores?',
        answer:
          'Yes. Drop any mix of Pirate Ship, eBay, or Etsy PDFs together.',
      },
    ],
    relatedSlugs: ['ebay-usps-4x6', 'usps-click-n-ship-4x6', 'shopify-4x6', 'ups-label-crop'],
  },
  {
    slug: 'whatnot-4x6',
    name: 'Whatnot Shipping Label to 4×6',
    shortName: 'Whatnot',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter bulk livestream export',
    defaultCrop: { x: 0.08, y: 0.03, width: 0.84, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Whatnot Bulk Shipping Label Cropper (4×6 Thermal)',
    title: 'Free Whatnot Label Cropper — Post-Stream PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Batch crop Whatnot livestream shipping labels from US Letter PDF to 4×6 thermal format right inside your browser with zero upload.',
    intro:
      'Finished a huge Whatnot livestream with 50+ orders? Crop your entire batch into crisp 4×6 thermal labels in seconds without uploading buyer info.',
    printerTips: [
      'Use Page Filter → Odd Pages if your export includes alternating packing slips.',
      'Print test label #1 first to verify alignment on your roll before printing all 50+.',
      'Store thermal labels away from heat and direct sunlight to prevent fading.',
    ],
    faqs: [
      {
        question: 'Does PackCrop work for trading card & comic bundle shipments?',
        answer:
          'Yes — and if you also ship smaller bubble mailers, check our Sticker Sheet Imposer for 4-up A4/Letter sheets.',
      },
      {
        question: 'Is there a page limit for big live shows?',
        answer:
          'No artificial limits. Modern desktop browsers handle 100+ page batches smoothly.',
      },
      {
        question: 'Are the barcodes vector-sharp for USPS scans?',
        answer:
          'Yes. Zero rasterization or image compression is applied.',
      },
    ],
    relatedSlugs: ['ebay-usps-4x6', 'mercari-4x6', 'tiktok-shop-4x6', 'usps-click-n-ship-4x6'],
  },
  {
    slug: 'grailed-4x6',
    name: 'Grailed Shipping Label to 4×6',
    shortName: 'Grailed',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter PDF',
    defaultCrop: { x: 0.12, y: 0.04, width: 0.76, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Grailed Label Cropper (PDF to 4×6 Thermal)',
    title: 'Free Grailed Label Cropper — Convert Letter PDF to 4×6 | PackCrop',
    metaDescription:
      'Crop Grailed UPS and USPS shipping labels from US Letter PDF to 4×6 thermal sticker format instantly and privately.',
    intro:
      'Convert Grailed shipping label PDFs into full-size 4×6 thermal stickers with zero blank space and zero server uploads.',
    printerTips: [
      'Keep Auto-Rotate enabled for horizontal UPS Grailed labels.',
      'Export with 4 pt margin so thin outer borders remain intact.',
      'Verify tracking numbers visually before sticking onto apparel poly mailers.',
    ],
    faqs: [
      {
        question: 'Can I rotate sideways UPS Grailed labels automatically?',
        answer:
          'Yes. Auto-Rotate detects landscape crops and centers them cleanly on vertical 4×6 thermal pages.',
      },
      {
        question: 'Does this cost anything or require signup?',
        answer:
          'Completely free with no account required.',
      },
      {
        question: 'Are high-value buyer addresses kept private?',
        answer:
          '100%. All PDF manipulation stays strictly inside your own browser.',
      },
    ],
    relatedSlugs: ['depop-4x6', 'poshmark-4x6', 'ups-label-crop', 'ebay-usps-4x6'],
  },
  {
    slug: 'usps-click-n-ship-4x6',
    name: 'USPS Click-N-Ship to 4×6',
    shortName: 'USPS Click-N-Ship',
    category: 'carrier',
    region: 'US',
    paperSource: 'US Letter (label + receipt)',
    defaultCrop: { x: 0.12, y: 0.04, width: 0.76, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'USPS Click-N-Ship Label Cropper (8.5×11 to 4×6)',
    title: 'USPS Click-N-Ship Label Cropper — Resize PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop USPS Click-N-Ship PDF labels, remove the bottom receipt, and convert to true 4×6 thermal format locally with zero upload.',
    intro:
      'Clean up official USPS.com Click-N-Ship PDFs by stripping the bottom receipt half and exporting an exact 288×432 pt (4×6 in) vector shipping label.',
    printerTips: [
      'Works for Priority Mail, Priority Mail Express, and Ground Advantage labels.',
      'Check if your box exceeds 1,728 in³ (1 cubic foot) using our Dim-Weight calculator to avoid USPS surcharges.',
      'Print at 100% scale on standard 4×6 direct thermal labels.',
    ],
    faqs: [
      {
        question: 'Does USPS accept cropped 4×6 thermal labels?',
        answer:
          'Yes — 4×6 inches is the standard USPS commercial thermal label format. Just ensure barcodes and postage indicia remain completely inside the crop box.',
      },
      {
        question: 'Will it print correctly on Zebra, Rollo, and Munbyn printers?',
        answer:
          'Yes. Because PackCrop outputs a true 4×6 MediaBox instead of a soft CropBox, every thermal driver sizes it accurately.',
      },
      {
        question: 'Can I also print two USPS labels on one Letter sheet?',
        answer:
          'Yes. After cropping, drop the PDF into our Sticker Sheet Imposer and choose US Letter 2-Up.',
      },
    ],
    relatedSlugs: ['pirate-ship-4x6', 'ebay-usps-4x6', 'ups-label-crop', 'fedex-label-crop'],
  },
  {
    slug: 'ups-label-crop',
    name: 'UPS Label Cropper (4×6 Thermal)',
    shortName: 'UPS',
    category: 'carrier',
    region: 'Global',
    paperSource: 'US Letter / A4 (often sideways top half)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'UPS Shipping Label Cropper (Rotate & Resize to 4×6)',
    title: 'Free UPS Label Cropper — Rotate Landscape PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop and auto-rotate sideways UPS PDF shipping labels into clean 4×6 thermal stickers. Strip bottom folding instructions with zero upload.',
    intro:
      'UPS web labels notoriously print sideways across the top half of a Letter/A4 page. PackCrop crops off the folding guide and rotates the label cleanly onto a 4×6 thermal page.',
    printerTips: [
      'Keep Auto-Rotate turned on — sideways landscape UPS labels are rotated 90° and centered automatically.',
      'Check the MaxiCode 2D dot matrix stays fully inside the orange crop frame.',
      'Verify UPS 139 in³/lb (5,000 cm³/kg) billable weight before dropping off heavy-volume cartons.',
    ],
    faqs: [
      {
        question: 'Why does UPS print sideways on standard paper?',
        answer:
          'UPS places a 6×4 landscape label horizontally across the upper half of a portrait 8.5×11 page with folding text below. PackCrop rotates it back to vertical 4×6 for thermal rolls.',
      },
      {
        question: 'Will MaxiCode barcodes stay scannable?',
        answer:
          'Yes. Vector embedding preserves every dot cleanly without JPEG blurring.',
      },
      {
        question: 'Does this work for UPS WorldShip and CampusShip PDFs?',
        answer:
          'Yes — simply tweak the crop frame once and apply it to every page in the batch.',
      },
    ],
    relatedSlugs: ['fedex-label-crop', 'dhl-express-4x6', 'usps-click-n-ship-4x6', 'amazon-fba-4x6'],
  },
  {
    slug: 'fedex-label-crop',
    name: 'FedEx Label Cropper (4×6 Thermal)',
    shortName: 'FedEx',
    category: 'carrier',
    region: 'Global',
    paperSource: 'US Letter / A4 (horizontal top half)',
    defaultCrop: { x: 0.04, y: 0.02, width: 0.92, height: 0.49 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'FedEx Shipping Label Cropper (Rotate to 4×6 Thermal)',
    title: 'Free FedEx Label Cropper — Strip Instructions & Print 4×6 | PackCrop',
    metaDescription:
      'Crop FedEx PDF labels, remove the bottom tear-off receipt, auto-rotate sideways barcodes, and export exact 4×6 thermal PDFs locally.',
    intro:
      'Quickly convert FedEx Ship Manager Letter/A4 PDFs into vertical 4×6 thermal labels without installing bloated printer plugins or uploading addresses.',
    printerTips: [
      'Ensure the bottom tracking barcode and routing block both sit inside the crop box.',
      'Auto-Rotate turns wide FedEx top-half labels vertically for seamless 4×6 roll feeding.',
      'Print with "Scale: 100%" and avoid placing clear packing tape directly over thermal ink if possible.',
    ],
    faqs: [
      {
        question: 'Does this work for FedEx Ground, Home Delivery, and Express?',
        answer:
          'Yes — all FedEx PDF layouts can be cropped and rotated to 4×6 or 6×4.',
      },
      {
        question: 'Is my FedEx account number uploaded anywhere?',
        answer:
          'No. PackCrop processes your PDF strictly on your device.',
      },
      {
        question: 'Can I batch multiple FedEx labels in one file?',
        answer:
          'Yes. Drop multiple files or multi-page PDFs to export one ready-to-print thermal batch.',
      },
    ],
    relatedSlugs: ['ups-label-crop', 'dhl-express-4x6', 'usps-click-n-ship-4x6', 'amazon-fba-4x6'],
  },
  {
    slug: 'royal-mail-4x6',
    name: 'Royal Mail Label (A4 to 4×6 / A6)',
    shortName: 'Royal Mail',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (Click & Drop single or 4-up)',
    defaultCrop: { x: 0.03, y: 0.03, width: 0.47, height: 0.47 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Royal Mail Click & Drop Label Cropper (A4 to 4×6 / A6)',
    title: 'Free Royal Mail Label Cropper — Convert A4 PDF to 4×6 / A6 | PackCrop',
    metaDescription:
      'Crop Royal Mail Click & Drop A4 PDF labels to exact A6 or 4×6 thermal printer format. 100% browser-local and GDPR-friendly.',
    intro:
      'Bought postage in A4 format by mistake? Crop single Royal Mail labels out of the top-left A4 corner into crisp A6 or 4×6 thermal stickers.',
    printerTips: [
      'For A4 4-up Click & Drop sheets containing 4 different orders, use our FBA/Grid Splitter with "A4 4-Up" preset!',
      'Choose A6 (105×148 mm) for UK thermal rolls, or 4×6" (102×152 mm) if using US-sized rolls.',
      'Ensure the Royal Mail 2D QR postage matrix is crisp and never clipped.',
    ],
    faqs: [
      {
        question: 'What if my Royal Mail PDF has 4 labels on one A4 sheet?',
        answer:
          'Open the Sticker Splitter tool, pick "A4 4-Up (Quadrant)", and slice all 4 labels into separate thermal pages in one click.',
      },
      {
        question: 'Are UK customer addresses kept GDPR compliant?',
        answer:
          'Yes — zero bytes leave your computer, making it completely local and private.',
      },
      {
        question: 'Does A6 fit on 4×6 thermal labels?',
        answer:
          'Yes, they are nearly identical. Select 4×6" Portrait and PackCrop scales smoothly with crisp vector sharpness.',
      },
    ],
    relatedSlugs: ['evri-hermes-4x6', 'dpd-4x6', 'vinted-4x6', 'etsy-shipping-label'],
  },
  {
    slug: 'evri-hermes-4x6',
    name: 'Evri (Hermes) Label to 4×6 / A6',
    shortName: 'Evri / Hermes',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (ParcelShop / courier)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.52, height: 0.5 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Evri (Hermes) Shipping Label Cropper (A4 to A6 / 4×6)',
    title: 'Free Evri Label Cropper — Convert A4 PDF to 4×6 / A6 Thermal | PackCrop',
    metaDescription:
      'Crop Evri (formerly Hermes) A4 shipping PDFs into print-ready A6 or 4×6 thermal labels right in your browser with zero upload.',
    intro:
      'Stop cutting A4 paper with scissors and tape. Crop Evri and ParcelShop label PDFs into clean A6 or 4×6 thermal labels instantly.',
    printerTips: [
      'Adjust the crop box around the full black-bordered Evri label and QR/barcode strip.',
      'Select A6 or 4×6" depending on your thermal roll.',
      'Works seamlessly alongside Vinted, eBay UK, and Depop orders.',
    ],
    faqs: [
      {
        question: 'Can I reuse half-empty A4 sticker paper for Evri labels instead?',
        answer:
          'Yes! Crop your Evri label first, then drop it into our Sticker Sheet Imposer and click which slots are already used.',
      },
      {
        question: 'Do Evri ParcelShop barcodes remain fully scannable?',
        answer:
          'Yes — vector embedding keeps bars crisp with zero blur.',
      },
      {
        question: 'Does this work for multiple Evri parcels?',
        answer:
          'Yes. Drop all PDFs together for one merged thermal batch.',
      },
    ],
    relatedSlugs: ['royal-mail-4x6', 'vinted-4x6', 'dpd-4x6', 'depop-4x6'],
  },
  {
    slug: 'dpd-4x6',
    name: 'DPD Label Cropper (A4 to A6 / 4×6)',
    shortName: 'DPD',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (DPD Local / Classic)',
    defaultCrop: { x: 0.03, y: 0.02, width: 0.5, height: 0.5 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'DPD Shipping Label Cropper (A4 to A6 / 4×6 Thermal)',
    title: 'Free DPD Label Cropper — Resize A4 PDF to A6 / 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop DPD UK and EU A4 shipping label PDFs to crisp A6 or 4×6 thermal format directly in your browser. Zero server upload.',
    intro:
      'Clean up DPD A4 shipping labels by cropping the single label quadrant and outputting exact A6 or 4×6 thermal pages.',
    printerTips: [
      'Double-check the vertical routing code and bottom barcode fit inside the crop frame.',
      'Use 203 DPI dark density or 300 DPI standard density for dense DPD barcodes.',
      'Have a 4-label A4 DPD sheet? Use the Grid Splitter tool to split all 4 labels automatically.',
    ],
    faqs: [
      {
        question: 'Does this support both DPD UK and DPD EU layouts?',
        answer:
          'Yes — just adjust the draggable crop box once and apply it across your entire batch.',
      },
      {
        question: 'Is my recipient data uploaded anywhere?',
        answer:
          'No. Everything runs 100% locally in your browser.',
      },
      {
        question: 'Which size is best for DPD?',
        answer:
          'A6 (105×148 mm) matches standard DPD thermal rolls; 4×6" works great too.',
      },
    ],
    relatedSlugs: ['royal-mail-4x6', 'evri-hermes-4x6', 'dhl-express-4x6', 'vinted-4x6'],
  },
  {
    slug: 'dhl-express-4x6',
    name: 'DHL Express Waybill to 4×6',
    shortName: 'DHL Express',
    category: 'carrier',
    region: 'Global',
    paperSource: 'A4 / Letter (Waybill + Archive doc)',
    defaultCrop: { x: 0.03, y: 0.02, width: 0.5, height: 0.94 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'odd',
    h1: 'DHL Express Waybill Label Cropper (A4 to 4×6 Thermal)',
    title: 'Free DHL Express Label Cropper — Strip Archive Doc to 4×6 | PackCrop',
    metaDescription:
      'Crop DHL Express A4/Letter waybill PDFs, strip the Waybill Doc archive copy, and export clean 4×6 thermal shipping labels locally.',
    intro:
      'DHL Express exports often pair the shipping label on page 1 with a "Waybill Doc" archive sheet on page 2 (or side-by-side). Isolate just the carrier label and resize to 4×6.',
    printerTips: [
      'Adjust Page Filter to "Odd pages only" when page 2 is the Waybill Doc copy.',
      'For DHL eCommerce / Paket A4 PDFs, adjust the crop frame to cover only the label box.',
      'Use our Dim-Weight calculator (5,000 cm³/kg divisor) before booking international DHL Express air freight.',
    ],
    faqs: [
      {
        question: 'How do I remove the extra Waybill Doc page from DHL PDFs?',
        answer:
          'Set Page Filter to "Odd pages only" (or type exact page numbers like 1,3,5) and PackCrop automatically skips archive copies.',
      },
      {
        question: 'Are DHL 2D and stacked barcodes kept crisp?',
        answer:
          'Yes — vector embedding guarantees zero pixelation.',
      },
      {
        question: 'Does PackCrop work for cross-border customs labels?',
        answer:
          'Yes, simply adjust the crop frame to cover the required label section.',
      },
    ],
    relatedSlugs: ['ups-label-crop', 'fedex-label-crop', 'dpd-4x6', 'shopify-4x6'],
  },
  {
    slug: 'canada-post-4x6',
    name: 'Canada Post Label to 4×6',
    shortName: 'Canada Post',
    category: 'carrier',
    region: 'CA',
    paperSource: 'US Letter PDF (EST / Snap Ship)',
    defaultCrop: { x: 0.1, y: 0.03, width: 0.8, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Canada Post Label Cropper (Letter PDF to 4×6 Thermal)',
    title: 'Free Canada Post Label Cropper — Convert Snap Ship PDF to 4×6 | PackCrop',
    metaDescription:
      'Crop Canada Post Snap Ship and EST shipping label PDFs from 8.5×11 Letter to crisp 4×6 thermal printer format. 100% private.',
    intro:
      'Convert Canada Post Snap Ship and eBay/Shopify Canada labels from full Letter sheets into exact 4×6 thermal stickers with zero wasted ink.',
    printerTips: [
      'Ensure bilingual French/English service lines and postal routing barcodes stay inside the orange frame.',
      'Auto-Rotate centers horizontal Canada Post top-half labels cleanly on 4×6 rolls.',
      'Print at 100% scale with no browser margin adjustments.',
    ],
    faqs: [
      {
        question: 'Does this support Canada Post 2-up Letter exports?',
        answer:
          'Yes — use the Grid Splitter tool with "US Letter 2-Up" when a single sheet carries two different orders.',
      },
      {
        question: 'Is my PDF uploaded outside Canada?',
        answer:
          'No. Zero data leaves your browser at all.',
      },
      {
        question: 'Does it work with Rollo, Munbyn, and Zebra printers?',
        answer:
          'Yes — outputs standard 288×432 pt (4×6 in) thermal pages.',
      },
    ],
    relatedSlugs: ['usps-click-n-ship-4x6', 'shopify-4x6', 'ebay-usps-4x6', 'ups-label-crop'],
  },
  {
    slug: 'australia-post-4x6',
    name: 'Australia Post (AusPost) to 4×6',
    shortName: 'Australia Post',
    category: 'carrier',
    region: 'AU',
    paperSource: 'A4 PDF (MyPost Business / Sendle)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.48, height: 0.48 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Australia Post Label Cropper (A4 to A6 / 4×6 Thermal)',
    title: 'Free Australia Post Label Cropper — MyPost A4 to 4×6 / A6 | PackCrop',
    metaDescription:
      'Crop Australia Post MyPost Business and Sendle A4 shipping PDFs into crisp A6 or 4×6 thermal printer labels with zero upload.',
    intro:
      'Convert Australia Post MyPost Business and Sendle A4 PDF labels directly into A6 or 4×6 thermal stickers — zero trimming, zero server uploads.',
    printerTips: [
      'Choose A6 (105×148 mm) for standard AusPost thermal stock or 4×6" for US-sized thermal rolls.',
      'For A4 sheets containing 4 MyPost labels, use the Grid Splitter tool with "A4 4-Up" preset.',
      'Check the GS1 parcel barcode scans cleanly before bulk dispatch.',
    ],
    faqs: [
      {
        question: 'Does this work with Sendle and AusPost eParcel too?',
        answer:
          'Yes — drag the crop box to fit any single label layout or use the Grid Splitter for 4-up sheets.',
      },
      {
        question: 'Why does A4 AusPost print tiny on my thermal printer?',
        answer:
          'Because the original PDF has an A4 MediaBox. PackCrop rewrites a true A6 or 4×6 MediaBox so the label fills your sticker completely.',
      },
      {
        question: 'Are Australian customer details stored anywhere?',
        answer:
          'Never. Processing is 100% browser-local.',
      },
    ],
    relatedSlugs: ['royal-mail-4x6', 'shopify-4x6', 'ebay-usps-4x6', 'dhl-express-4x6'],
  },
  {
    slug: 'stockx-4x6',
    name: 'StockX Shipping Label to 4×6',
    shortName: 'StockX',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter / A4 (UPS / DHL label + invoice)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'StockX Shipping Label Cropper (UPS / DHL to 4×6 Thermal)',
    title: 'Free StockX Label Cropper — Convert PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop StockX UPS and DHL shipping labels from US Letter/A4 PDF to crisp 4×6 thermal stickers while separating the verification invoice. Zero upload.',
    intro:
      'StockX gives you a multi-part PDF with the carrier label and an inside-the-box invoice. Crop only the outer UPS or DHL shipping label to 4×6 thermal size cleanly in your browser.',
    printerTips: [
      'Remember to print the StockX invoice page separately to place inside the sneaker box!',
      'Keep Auto-Rotate enabled for sideways UPS labels.',
      'Use Page Filter → Odd Pages if your StockX PDF alternates label and invoice pages.',
    ],
    faqs: [
      {
        question: 'Does StockX require the invoice inside the box?',
        answer:
          'Yes — crop only page 1 (or odd pages) for the outside thermal label, and print page 2 separately to slip inside the parcel.',
      },
      {
        question: 'Will UPS MaxiCode and DHL barcodes scan cleanly?',
        answer:
          'Yes — PackCrop preserves 100% vector geometry with zero screenshot blurring.',
      },
      {
        question: 'Is seller info uploaded anywhere?',
        answer:
          'Never. Runs strictly inside your local browser.',
      },
    ],
    relatedSlugs: ['goat-4x6', 'ups-label-crop', 'dhl-express-4x6', 'grailed-4x6'],
  },
  {
    slug: 'goat-4x6',
    name: 'GOAT Shipping Label to 4×6',
    shortName: 'GOAT',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter (UPS / DHL top half)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'GOAT Alias Shipping Label Cropper (4×6 Thermal)',
    title: 'Free GOAT Label Cropper — Convert Sneaker Label PDF to 4×6 | PackCrop',
    metaDescription:
      'Crop GOAT / Alias UPS and DHL shipping labels from 8.5×11 PDF to exact 4×6 thermal stickers locally with zero data upload.',
    intro:
      'Fast thermal prep for GOAT and Alias sneaker sellers. Auto-rotate sideways UPS labels and output razor-sharp 4×6 stickers in seconds.',
    printerTips: [
      'Drag the crop frame tightly around the black-bordered shipping label.',
      'Keep 4 pt margin so barcodes never touch the sticker edge.',
      'Print at 100% scale on Rollo, Munbyn, Zebra, or Nelko printers.',
    ],
    faqs: [
      {
        question: 'Does this support both GOAT US and international DHL labels?',
        answer:
          'Yes — simply pick A6 or 4×6" depending on your thermal roll.',
      },
      {
        question: 'Can I batch multiple sneaker sales together?',
        answer:
          'Yes. Drop all PDFs at once to generate one merged 4×6 PDF.',
      },
      {
        question: 'Is there any daily limit or watermark?',
        answer:
          'Zero limits, zero accounts, zero watermarks.',
      },
    ],
    relatedSlugs: ['stockx-4x6', 'grailed-4x6', 'ups-label-crop', 'depop-4x6'],
  },
  {
    slug: 'shipstation-4x6',
    name: 'ShipStation Label to 4×6',
    shortName: 'ShipStation',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter / A4 (label + packing slip)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'ShipStation PDF Label Cropper (Convert to 4×6 Thermal)',
    title: 'Free ShipStation Label Cropper — Resize Letter PDF to 4×6 | PackCrop',
    metaDescription:
      'Already exported ShipStation labels in 8.5×11 or A4 format? Crop out the packing slip and output clean 4×6 vector thermal labels locally.',
    intro:
      'Convert accidental 8.5×11 ShipStation batch exports into clean 4×6 thermal PDFs without voiding postage or re-running warehouse queues.',
    printerTips: [
      'Switch Page Filter to "Odd pages only" if packing slips are on every second page.',
      'Keep Auto-Rotate enabled for sideways UPS/FedEx labels inside mixed batches.',
      'Check carrier dimensional weight brackets before printing heavy-cube cartons.',
    ],
    faqs: [
      {
        question: 'Can PackCrop process a 100-order ShipStation batch PDF?',
        answer:
          'Yes — vector embedding handles large multi-page PDFs locally in seconds.',
      },
      {
        question: 'Are customer addresses kept private?',
        answer:
          '100% browser-local — zero upload to any server.',
      },
      {
        question: 'Does this replace needing ShipStation Connect?',
        answer:
          'It works as an instant fallback whenever you download PDFs directly from any browser or tablet.',
      },
    ],
    relatedSlugs: ['shippo-4x6', 'pirate-ship-4x6', 'shopify-4x6', 'easypost-4x6'],
  },
  {
    slug: 'shippo-4x6',
    name: 'Shippo Label to 4×6',
    shortName: 'Shippo',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter / A4 PDF',
    defaultCrop: { x: 0.06, y: 0.03, width: 0.88, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Shippo Shipping Label Cropper (Letter/A4 to 4×6)',
    title: 'Free Shippo Label Cropper — Convert PDF Labels to 4×6 Thermal | PackCrop',
    metaDescription:
      'Convert Shippo 8.5×11 or A4 shipping PDFs into exact 4×6 thermal labels locally. Strip blank space and rotate sideways carrier barcodes cleanly.',
    intro:
      'Fix Shippo labels accidentally purchased in Letter 8.5×11 format. Crop, auto-rotate, and export crisp 4×6 vector pages ready for immediate printing.',
    printerTips: [
      'Works for USPS, UPS, FedEx, DHL, and Canada Post labels purchased in Shippo.',
      'Print at Actual Size / 100% scale with no browser margin shrinking.',
      'Keep 4 pt padding so outer borders never clip.',
    ],
    faqs: [
      {
        question: 'Do I need to refund a Shippo label downloaded in Letter format?',
        answer:
          'No! Crop it to exact 4×6 (288×432 pt) right here and print immediately.',
      },
      {
        question: 'Can I also arrange 2 cropped labels on one Letter sheet?',
        answer:
          'Yes — open our US Letter 2-Up Sticker Sheet Saver after cropping.',
      },
      {
        question: 'Is my Shippo API or customer data exposed?',
        answer:
          'Never. PackCrop has zero backend upload endpoints.',
      },
    ],
    relatedSlugs: ['shipstation-4x6', 'pirate-ship-4x6', 'easypost-4x6', 'stamps-com-4x6'],
  },
  {
    slug: 'stamps-com-4x6',
    name: 'Stamps.com Label to 4×6',
    shortName: 'Stamps.com',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter (label + receipt)',
    defaultCrop: { x: 0.1, y: 0.03, width: 0.8, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Stamps.com Label Cropper (US Letter to 4×6 Thermal)',
    title: 'Free Stamps.com Label Cropper — Resize PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Strip blank margins from Stamps.com USPS/UPS PDF labels and convert cleanly to 4×6 thermal printer format inside your browser.',
    intro:
      'Turn Stamps.com half-sheet Letter PDFs into edge-to-edge 4×6 thermal shipping stickers with zero customer data leaving your computer.',
    printerTips: [
      'Works for Priority Mail, Ground Advantage, and UPS shipments from Stamps.com.',
      'Verify USPS 1,728 in³ dimensional threshold in our Dim-Weight calculator.',
      'Print at 100% scale on 4×6 direct thermal rolls.',
    ],
    faqs: [
      {
        question: 'Does it preserve crisp IMpb tracking barcodes?',
        answer:
          'Yes — vector embedding keeps bar thickness mathematically exact.',
      },
      {
        question: 'Can I crop only odd pages if receipts are separate?',
        answer:
          'Yes, choose Page Filter → Odd.',
      },
      {
        question: 'Is this free for high-volume offices?',
        answer:
          'Completely free with zero page caps.',
      },
    ],
    relatedSlugs: ['usps-click-n-ship-4x6', 'pirate-ship-4x6', 'shipstation-4x6', 'shippo-4x6'],
  },
  {
    slug: 'easypost-4x6',
    name: 'EasyPost Label to 4×6',
    shortName: 'EasyPost',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter / A4 PDF',
    defaultCrop: { x: 0.05, y: 0.03, width: 0.9, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'EasyPost Shipping Label Cropper (4×6 Thermal)',
    title: 'Free EasyPost Label Cropper — Convert PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop EasyPost API-generated Letter or A4 shipping PDFs down to crisp 4×6 vector thermal labels completely locally in your browser.',
    intro:
      'Quickly fix EasyPost test or production labels that arrived in Letter format instead of 4×6 thermal PDF — zero server uploads, zero watermark.',
    printerTips: [
      'Switch Output Size to Exact Crop if you need custom warehouse sticker stock.',
      'Auto-Rotate handles sideways carrier layouts automatically.',
      'Works completely offline once loaded.',
    ],
    faqs: [
      {
        question: 'Does PackCrop modify the underlying barcode vector?',
        answer:
          'No — it embeds the original vector stream inside a new 288×432 pt MediaBox.',
      },
      {
        question: 'Can I merge multiple EasyPost PDFs into one print job?',
        answer:
          'Yes — drag and drop multiple files together.',
      },
      {
        question: 'Is it safe for confidential client shipments?',
        answer:
          '100% browser-local; zero network requests during cropping.',
      },
    ],
    relatedSlugs: ['shippo-4x6', 'shipstation-4x6', 'shopify-4x6', 'ups-label-crop'],
  },
  {
    slug: 'bonanza-4x6',
    name: 'Bonanza Shipping Label to 4×6',
    shortName: 'Bonanza',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter PDF',
    defaultCrop: { x: 0.1, y: 0.03, width: 0.8, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Bonanza Shipping Label Cropper (Letter to 4×6)',
    title: 'Free Bonanza Label Cropper — Convert PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Strip unused whitespace from Bonanza USPS shipping label PDFs and export print-ready 4×6 thermal labels locally.',
    intro:
      'Convert Bonanza emailed/downloaded Letter PDFs straight to crisp 4×6 thermal stickers — faster than cutting paper and taping every parcel.',
    printerTips: [
      'Use Quick Snap → Top Center if the label sits centered in the top half.',
      'Print at Actual Size / 100% scaling.',
      'Batch multiple Bonanza orders into a single PDF.',
    ],
    faqs: [
      {
        question: 'Does it work with Rollo, Munbyn, and Zebra printers?',
        answer:
          'Yes — outputs standard 4×6" (288×432 pt) pages recognized by every thermal driver.',
      },
      {
        question: 'Is signup required?',
        answer:
          'No — open, drop PDF, and download.',
      },
      {
        question: 'Are buyer addresses private?',
        answer:
          'Completely — nothing leaves your device.',
      },
    ],
    relatedSlugs: ['ebay-usps-4x6', 'etsy-shipping-label', 'mercari-4x6', 'poshmark-4x6'],
  },
  {
    slug: 'walmart-seller-4x6',
    name: 'Walmart Marketplace Label to 4×6',
    shortName: 'Walmart Seller',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter (carrier label + packing slip)',
    defaultCrop: { x: 0.05, y: 0.03, width: 0.9, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Walmart Seller Shipping Label Cropper (4×6 Thermal)',
    title: 'Free Walmart Marketplace Label Cropper — Letter to 4×6 | PackCrop',
    metaDescription:
      'Batch crop Walmart Seller Center shipping labels from US Letter PDF to crisp 4×6 thermal stickers. 100% browser-local and GDPR/CCPA safe.',
    intro:
      'Clean up Walmart Seller Center PDFs by stripping the packing slip half and outputting true 4×6 vector shipping labels for FedEx, UPS, or USPS.',
    printerTips: [
      'For WFS inbound carton labels, double-check 50 lb max weight in our FBA/Carton Packer.',
      'Enable Auto-Rotate for landscape FedEx/UPS top-half exports.',
      'Use Page Filter → Odd when packing slips occupy alternating pages.',
    ],
    faqs: [
      {
        question: 'Does this support both FedEx and USPS Walmart labels?',
        answer:
          'Yes — adjust the orange crop frame once and apply it to every page in your batch.',
      },
      {
        question: 'Is Walmart customer data kept private?',
        answer:
          'Yes — zero bytes are uploaded to any server.',
      },
      {
        question: 'Can I batch 50+ daily orders at once?',
        answer:
          'Yes — browser-side vector embedding completes quickly with no daily caps.',
      },
    ],
    relatedSlugs: ['amazon-fba-4x6', 'tiktok-shop-4x6', 'fedex-label-crop', 'ups-label-crop'],
  },
  {
    slug: 'inpost-uk-4x6',
    name: 'InPost UK Label to A6 / 4×6',
    shortName: 'InPost UK',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (locker parcel label)',
    defaultCrop: { x: 0.03, y: 0.03, width: 0.48, height: 0.48 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'InPost UK Locker Label Cropper (A4 to A6 / 4×6)',
    title: 'Free InPost UK Label Cropper — Convert A4 PDF to A6 / 4×6 | PackCrop',
    metaDescription:
      'Crop InPost UK locker shipping labels from A4 PDF to clean A6 or 4×6 thermal stickers locally. Perfect for Vinted and eBay UK sellers.',
    intro:
      'Convert InPost UK A4 locker PDFs into full-bleed A6 or 4×6 thermal stickers so locker QR scanners read them on the first try.',
    printerTips: [
      'Ensure the InPost QR code and locker barcode both stay completely inside the crop box.',
      'Choose A6 (105×148 mm) for UK thermal rolls or 4×6" if using US stock.',
      'Print at 100% scale with crisp medium-high darkness.',
    ],
    faqs: [
      {
        question: 'Will InPost locker scanners read cropped vector PDFs better than screenshots?',
        answer:
          'Yes! Vector PDFs keep every QR dot razor sharp, avoiding blurry screenshot scan failures.',
      },
      {
        question: 'Works for Vinted InPost orders?',
        answer:
          'Yes — this is pre-configured for standard top-left A4 Vinted InPost PDFs.',
      },
      {
        question: 'Are buyer details kept private?',
        answer:
          '100% local processing — GDPR safe.',
      },
    ],
    relatedSlugs: ['vinted-4x6', 'yodel-4x6', 'evri-hermes-4x6', 'royal-mail-4x6'],
  },
  {
    slug: 'yodel-4x6',
    name: 'Yodel UK Label to A6 / 4×6',
    shortName: 'Yodel',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (single label quadrant)',
    defaultCrop: { x: 0.03, y: 0.03, width: 0.48, height: 0.48 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Yodel Shipping Label Cropper (A4 to A6 / 4×6 Thermal)',
    title: 'Free Yodel Label Cropper — Resize A4 PDF to A6 / 4×6 | PackCrop',
    metaDescription:
      'Crop Yodel UK A4 shipping labels to crisp A6 or 4×6 thermal format directly in your browser. Zero upload, free forever.',
    intro:
      'Strip blank A4 margins off Yodel Direct and Vinted Yodel PDFs and print ready-to-stick A6 or 4×6 thermal parcel labels.',
    printerTips: [
      'Check the drop-off barcode stays fully inside the orange crop rectangle.',
      'Use A6 (105×148 mm) for standard UK thermal printers.',
      'For 4 labels on one A4 page, switch to our A4 4-Up → A6 Splitter.',
    ],
    faqs: [
      {
        question: 'Does this work on Mac, Windows, and Chromebook?',
        answer:
          'Yes — runs inside any modern web browser with no drivers to install.',
      },
      {
        question: 'Is there any limit on daily Yodel labels?',
        answer:
          'Zero limits and zero watermarks.',
      },
      {
        question: 'Can I save paper using A4 4-up sticker sheets instead?',
        answer:
          'Yes — open the A4 4-Up Sticker Sheet Saver after cropping.',
      },
    ],
    relatedSlugs: ['inpost-uk-4x6', 'evri-hermes-4x6', 'royal-mail-4x6', 'vinted-4x6'],
  },
  {
    slug: 'mondial-relay-4x6',
    name: 'Mondial Relay Label to A6 / 4×6',
    shortName: 'Mondial Relay',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (Relay Point label + receipt)',
    defaultCrop: { x: 0.03, y: 0.02, width: 0.5, height: 0.49 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Mondial Relay Label Cropper (A4 to A6 / 4×6 Thermal)',
    title: 'Free Mondial Relay Label Cropper — A4 PDF to A6 / 4×6 | PackCrop',
    metaDescription:
      'Crop Mondial Relay A4 PDF shipping labels (Vinted, Leboncoin, eBay FR/ES/BE) to crisp A6 or 4×6 thermal labels. 100% browser-local.',
    intro:
      'Remove the bottom folding instructions from Mondial Relay A4 PDFs (Vinted, Leboncoin, Back Market) and output clean A6 or 4×6 thermal stickers instantly.',
    printerTips: [
      'Adjust the orange frame to exclude the Point Relais receipt text below the barcode.',
      'Select A6 (105×148 mm) for European thermal rolls.',
      'Auto-Rotate turns wide top-half Mondial Relay labels cleanly onto vertical rolls.',
    ],
    faqs: [
      {
        question: 'Does this support French, Belgian, Spanish, and Portuguese Mondial Relay labels?',
        answer:
          'Yes — the crop rectangle adapts to any country layout in seconds.',
      },
      {
        question: 'Are customer addresses kept GDPR compliant?',
        answer:
          'Yes — zero data leaves your computer.',
      },
      {
        question: 'Can I batch multiple Mondial Relay orders into one PDF?',
        answer:
          'Yes, drop all PDFs together for one merged print file.',
      },
    ],
    relatedSlugs: ['vinted-4x6', 'chronopost-4x6', 'gls-parcel-4x6', 'dpd-4x6'],
  },
  {
    slug: 'hermes-germany-4x6',
    name: 'Hermes Germany (DE) Label to A6 / 4×6',
    shortName: 'Hermes DE',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (PaketSchein)',
    defaultCrop: { x: 0.03, y: 0.03, width: 0.48, height: 0.48 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Hermes Germany Label Cropper (A4 PaketSchein to A6)',
    title: 'Free Hermes DE Label Cropper — Convert A4 PaketSchein to A6 / 4×6 | PackCrop',
    metaDescription:
      'Crop German Hermes PaketSchein A4 PDFs into print-ready A6 or 4×6 thermal labels right in your browser. Zero upload, DSGVO/GDPR friendly.',
    intro:
      'Turn Hermes Germany A4 PaketSchein PDFs into exact A6 (105×148 mm) thermal shipping labels — no scissors, no tape, zero server uploads.',
    printerTips: [
      'Ensure both the QR/DataMatrix code and bottom Hermes barcode remain inside the crop box.',
      'Use A6 output for German thermal label rolls (100×150 mm or 105×148 mm).',
      'Print at Actual Size (100%) without shrinking.',
    ],
    faqs: [
      {
        question: 'Is this DSGVO / GDPR safe for German customer addresses?',
        answer:
          'Yes — every PDF is cropped 100% locally in your browser memory.',
      },
      {
        question: 'Does it work with eBay.de and Kleinanzeigen labels?',
        answer:
          'Yes — adjust the orange crop box to fit any Hermes A4 layout.',
      },
      {
        question: 'Can I save paper with A4 4-up sticker sheets instead?',
        answer:
          'Yes — pair with our A4 4-Up Sticker Sheet Saver.',
      },
    ],
    relatedSlugs: ['gls-parcel-4x6', 'dpd-4x6', 'dhl-express-4x6', 'evri-hermes-4x6'],
  },
  {
    slug: 'gls-parcel-4x6',
    name: 'GLS Parcel Label to A6 / 4×6',
    shortName: 'GLS',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (ParcelShop / Business)',
    defaultCrop: { x: 0.03, y: 0.02, width: 0.5, height: 0.49 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'GLS Shipping Label Cropper (A4 to A6 / 4×6 Thermal)',
    title: 'Free GLS Label Cropper — Convert A4 PDF to A6 / 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop GLS European A4 shipping PDFs to crisp A6 or 4×6 thermal stickers locally. Zero upload, free forever.',
    intro:
      'Convert GLS A4 shipping PDFs cleanly to A6 or 4×6 thermal stickers for fast warehouse dispatch across Europe.',
    printerTips: [
      'Choose A6 (105×148 mm) for EU thermal label stock.',
      'Enable Auto-Rotate if your GLS PDF prints sideways across the top half.',
      'Keep 4 pt padding to preserve thin outer barcode frames.',
    ],
    faqs: [
      {
        question: 'Does this support multi-country GLS EU layouts?',
        answer:
          'Yes — simply drag the crop frame over the label quadrant once for your whole batch.',
      },
      {
        question: 'Are barcodes kept vector-sharp?',
        answer:
          'Yes — zero rasterization.',
      },
      {
        question: 'Is there any cost or login?',
        answer:
          'Completely free and private.',
      },
    ],
    relatedSlugs: ['dpd-4x6', 'hermes-germany-4x6', 'dhl-express-4x6', 'mondial-relay-4x6'],
  },
  {
    slug: 'chronopost-4x6',
    name: 'Chronopost Label to A6 / 4×6',
    shortName: 'Chronopost',
    category: 'carrier',
    region: 'UK/EU',
    paperSource: 'A4 PDF (Shop2Shop / Express)',
    defaultCrop: { x: 0.03, y: 0.02, width: 0.5, height: 0.5 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Chronopost Label Cropper (A4 PDF to A6 / 4×6)',
    title: 'Free Chronopost Label Cropper — Convert A4 PDF to A6 / 4×6 | PackCrop',
    metaDescription:
      'Crop Chronopost and Shop2Shop A4 shipping PDFs into exact A6 or 4×6 thermal labels locally in your browser. Zero upload.',
    intro:
      'Clean up French Chronopost and Shop2Shop A4 shipping PDFs by cropping only the carrier label onto A6 or 4×6 thermal rolls.',
    printerTips: [
      'Select A6 (105×148 mm) for standard French thermal rolls.',
      'Confirm the Chronopost tracking barcode is completely framed inside the orange box.',
      'Works seamlessly with Vinted France and Leboncoin exports.',
    ],
    faqs: [
      {
        question: 'Does this work for Colissimo A4 labels too?',
        answer:
          'Yes — drag the crop box to fit any Colissimo or Chronopost A4 PDF.',
      },
      {
        question: 'Is recipient info uploaded anywhere?',
        answer:
          'Never. 100% browser-local processing.',
      },
      {
        question: 'Can I merge multiple orders?',
        answer:
          'Yes — drop multiple PDFs together.',
      },
    ],
    relatedSlugs: ['mondial-relay-4x6', 'vinted-4x6', 'gls-parcel-4x6', 'dpd-4x6'],
  },
  {
    slug: 'sendle-4x6',
    name: 'Sendle Label to A6 / 4×6',
    shortName: 'Sendle',
    category: 'carrier',
    region: 'AU',
    paperSource: 'A4 / Letter PDF (cropped/full)',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.48, height: 0.48 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Sendle Shipping Label Cropper (A4 to A6 / 4×6)',
    title: 'Free Sendle Label Cropper — Convert A4 PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop Sendle Australia and US A4/Letter shipping PDFs into crisp A6 or 4×6 thermal stickers locally with zero upload.',
    intro:
      'Turn Sendle A4 or US Letter PDFs into print-ready thermal stickers without cutting paper or wasting ink.',
    printerTips: [
      'Australian sellers: choose A6 (105×148 mm); US sellers: switch to 4×6" Portrait.',
      'Use Quick Snap → Top-Left Quarter if your Sendle PDF places the label in the upper corner.',
      'Print at Actual Size / 100% scale.',
    ],
    faqs: [
      {
        question: 'Can I switch between A6 and 4×6?',
        answer:
          'Yes — pick your roll size right from the Output Thermal Label Size selector.',
      },
      {
        question: 'Will Sendle pickup drivers scan these cleanly?',
        answer:
          'Yes — vector embedding guarantees razor-sharp barcode lines.',
      },
      {
        question: 'Is there any signup or limit?',
        answer:
          'None — completely free and offline-capable.',
      },
    ],
    relatedSlugs: ['australia-post-4x6', 'shopify-4x6', 'ebay-usps-4x6', 'royal-mail-4x6'],
  },
  {
    slug: 'purolator-4x6',
    name: 'Purolator Label to 4×6 Thermal',
    shortName: 'Purolator',
    category: 'carrier',
    region: 'CA',
    paperSource: 'US Letter PDF (top half)',
    defaultCrop: { x: 0.05, y: 0.03, width: 0.9, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Purolator Shipping Label Cropper (Letter to 4×6)',
    title: 'Free Purolator Label Cropper — Convert Letter PDF to 4×6 | PackCrop',
    metaDescription:
      'Crop Purolator Canada US Letter shipping PDFs, rotate sideways barcodes, and export exact 4×6 thermal stickers locally.',
    intro:
      'Convert Purolator Canada Letter PDFs into clean vertical 4×6 thermal labels with zero data uploaded outside your computer.',
    printerTips: [
      'Keep Auto-Rotate enabled for horizontal Purolator top-half exports.',
      'Print at 100% scale with no border shrinking.',
      'Pair with our Dim-Weight calculator for oversized Canadian parcels.',
    ],
    faqs: [
      {
        question: 'Does this keep bilingual Canadian labels sharp?',
        answer:
          'Yes — original PDF vector fonts and barcodes remain untouched.',
      },
      {
        question: 'Can I batch multiple Purolator labels?',
        answer:
          'Yes — drop multiple files together to download one combined 4×6 PDF.',
      },
      {
        question: 'Is it free and private?',
        answer:
          '100% free and processed strictly in your browser.',
      },
    ],
    relatedSlugs: ['canada-post-4x6', 'ups-label-crop', 'fedex-label-crop', 'dhl-express-4x6'],
  },
  {
    slug: 'flipkart-label-crop',
    name: 'Flipkart Label Crop to 4×6 Thermal',
    shortName: 'Flipkart',
    category: 'marketplace',
    region: 'IN',
    paperSource: 'A4 PDF (label + tax invoice)',
    defaultCrop: { x: 0.22, y: 0.02, width: 0.56, height: 0.44 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Flipkart Shipping Label Cropper (Remove Invoice → 4×6)',
    title: 'Free Flipkart Label Cropper — Auto Crop A4 PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop Flipkart Seller Hub A4 shipping labels, strip the bottom tax invoice, keep barcodes razor-sharp, and export 4×6 thermal PDFs locally.',
    intro:
      'Strip the bottom tax invoice from Flipkart Seller Hub A4 downloads and convert bulk manifests into exact 4×6 thermal shipping labels with zero server uploads.',
    printerTips: [
      'Use Batch Pro to auto-skip blank pages, group orders A–Z by SKU, and stamp pick-codes beneath each 4×6 label.',
      'Check the orange frame around the outer Flipkart barcode border before batch exporting.',
      'Print at 100% / Actual Size on 4×6 direct thermal rolls (TSC, Argox, Zebra, Munbyn).',
    ],
    faqs: [
      {
        question: 'Does PackCrop crop Flipkart labels without uploading customer data?',
        answer:
          'Yes. Every Flipkart PDF is parsed, cropped, and merged 100% inside your browser memory using pdf-lib — buyer addresses and GST invoices never leave your computer.',
      },
      {
        question: 'Can I sort Flipkart bulk labels by SKU before printing?',
        answer:
          'Yes. Toggle Batch Pro ON inside the cropper to detect SKUs, sort labels A–Z, stamp compact pick-codes below the barcode, and export a CSV picking list.',
      },
      {
        question: 'Why are Flipkart barcodes blurry on some crop tools?',
        answer:
          'Many web tools convert PDFs into low-DPI screenshots. PackCrop embeds the original vector PDF page into a clean 4×6 MediaBox so scanners read every tracking bar cleanly.',
      },
    ],
    relatedSlugs: ['meesho-label-crop', 'myntra-label-crop', 'amazon-india-4x6', 'amazon-fba-4x6'],
  },
  {
    slug: 'meesho-label-crop',
    name: 'Meesho Label Crop to 4×6 Thermal',
    shortName: 'Meesho',
    category: 'marketplace',
    region: 'IN',
    paperSource: 'A4 PDF (shipping label + invoice)',
    defaultCrop: { x: 0.04, y: 0.02, width: 0.92, height: 0.44 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Meesho Shipping Label Cropper (A4 Invoice → 4×6)',
    title: 'Free Meesho Label Cropper — Bulk Crop Supplier PDF to 4×6 | PackCrop',
    metaDescription:
      'Crop Meesho Supplier Panel A4 PDFs into crisp 4×6 thermal labels, remove tax invoice halves, and sort multi-order batches by SKU locally.',
    intro:
      'Remove the bottom tax invoice section from Meesho Supplier Panel shipping PDFs and output print-ready 4×6 thermal labels for high-speed warehouse dispatch.',
    printerTips: [
      'Adjust the bottom edge of the orange box just above the fold line separating the tax invoice.',
      'Enable Batch Pro to sort Meesho batches by SKU and skip blank manifest pages automatically.',
      'Print at 203 or 300 DPI with scaling locked at 100%.',
    ],
    faqs: [
      {
        question: 'How do I crop bulk Meesho orders into 4×6 thermal size?',
        answer:
          'Drop your full Meesho manifest PDF (or multiple files at once), align the orange crop frame once on page 1, and download a single merged 4×6 thermal PDF.',
      },
      {
        question: 'Can I keep SKU and quantity visible on the cropped Meesho label?',
        answer:
          'Yes. Batch Pro extracts SKU and quantity from the invoice text before cropping it off and stamps a clean pick-code line below each 4×6 label.',
      },
      {
        question: 'Is there any daily order limit for basic cropping?',
        answer:
          'Standard cropping and merging are 100% free with zero daily limits and zero watermarks.',
      },
    ],
    relatedSlugs: ['flipkart-label-crop', 'myntra-label-crop', 'amazon-india-4x6', 'shopify-4x6'],
  },
  {
    slug: 'myntra-label-crop',
    name: 'Myntra Partner Label to 4×6',
    shortName: 'Myntra',
    category: 'marketplace',
    region: 'IN',
    paperSource: 'A4 PDF (partner shipping label)',
    defaultCrop: { x: 0.04, y: 0.02, width: 0.92, height: 0.46 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Myntra Partner Shipping Label Cropper (4×6 Thermal)',
    title: 'Free Myntra Label Cropper — Convert A4 PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop Myntra Partner Portal A4 shipping labels into exact 4×6 vector thermal PDFs with auto-rotation and zero cloud upload.',
    intro:
      'Prepare Myntra Partner Portal dispatch PDFs for thermal printing in seconds with vector-sharp AWB barcodes and optional SKU batch sorting.',
    printerTips: [
      'Keep Auto-Rotate enabled when cropping horizontal top-half dispatch labels.',
      'Use Batch Pro to group identical apparel styles/SKUs together for faster picking.',
      'Verify thermal darkness settings so fine Myntra QR/barcodes scan reliably.',
    ],
    faqs: [
      {
        question: 'Does this work with Myntra PPMP and omni-channel PDFs?',
        answer:
          'Yes. Drag the crop frame to match any Myntra PDF layout once and PackCrop applies the exact same coordinates across every page in the batch.',
      },
      {
        question: 'Are customer phone numbers and addresses uploaded?',
        answer:
          'Never. Processing runs entirely inside your local browser with zero server storage.',
      },
      {
        question: 'Does it preserve AWB barcode sharpness?',
        answer:
          'Yes — vector embedding retains crisp original PDF curves and text at any thermal DPI.',
      },
    ],
    relatedSlugs: ['flipkart-label-crop', 'meesho-label-crop', 'amazon-india-4x6', 'dhl-express-4x6'],
  },
  {
    slug: 'amazon-india-4x6',
    name: 'Amazon.in Easy Ship Label to 4×6',
    shortName: 'Amazon.in',
    category: 'marketplace',
    region: 'IN',
    paperSource: 'A4 PDF (Easy Ship label + invoice)',
    defaultCrop: { x: 0.04, y: 0.02, width: 0.92, height: 0.46 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'odd',
    h1: 'Amazon India Easy Ship Label Cropper (4×6 Thermal)',
    title: 'Free Amazon.in Easy Ship Label Cropper — Strip Invoice to 4×6 | PackCrop',
    metaDescription:
      'Convert Amazon India Seller Central Easy Ship A4 PDFs into 4×6 thermal labels. Automatically skip invoice-only pages and keep barcodes sharp.',
    intro:
      'Turn Amazon.in Easy Ship 2-page-per-order PDFs (label + GST invoice) into clean 4×6 thermal rolls by filtering odd pages or enabling Batch Pro auto-skip.',
    printerTips: [
      'Easy Ship PDFs commonly alternate label (odd pages) and GST invoice (even pages) — keep Page Filter on "odd" or use Batch Pro.',
      'Need to print FNSKU sheets? Pair with our FBA 30-Up Splitter tool.',
      'Set margin to 4 pt so Amazon routing boxes never clip on 102×152 mm stock.',
    ],
    faqs: [
      {
        question: 'How do I remove GST invoice pages from Amazon.in Easy Ship PDFs?',
        answer:
          'Select "odd" under Page Filter to instantly keep only shipping label pages, or toggle Batch Pro to skip invoice-only pages automatically by keyword.',
      },
      {
        question: 'Can I merge several Easy Ship manifests into one roll?',
        answer:
          'Yes. Drop multiple Amazon.in PDFs together and download a single print-ready 4×6 PDF.',
      },
      {
        question: 'Is PackCrop free for daily Amazon.in cropping?',
        answer:
          'Yes — standard cropping, page filtering, and PDF merging are free forever with zero uploads.',
      },
    ],
    relatedSlugs: ['amazon-fba-4x6', 'flipkart-label-crop', 'meesho-label-crop', 'myntra-label-crop'],
  },
  {
    slug: 'temu-seller-4x6',
    name: 'Temu Seller Label to 4×6 Thermal',
    shortName: 'Temu Seller',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter / A4 PDF',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Temu Seller Shipping Label Cropper (4×6 Thermal)',
    title: 'Free Temu Seller Label Cropper — Resize PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop Temu Seller Center USPS, UPS, FedEx, and carrier PDFs into exact 4×6 thermal labels locally. Zero upload, vector barcodes, optional SKU sort.',
    intro:
      'Trim excess whitespace and packing slips from Temu Seller Center PDFs so multi-order shipments print edge-to-edge on 4×6 thermal label printers.',
    printerTips: [
      'Adjust the preset frame if your Temu carrier export places the barcode slightly lower or sideways.',
      'Enable Auto-Rotate so landscape half-sheet labels fill portrait 4×6 stock cleanly.',
      'Use Batch Pro to stamp SKU pick-codes below each barcode before packing.',
    ],
    faqs: [
      {
        question: 'Does PackCrop work with Temu local-warehouse USPS and UPS labels?',
        answer:
          'Yes. Any US Letter or A4 Temu Seller Center PDF can be cropped to exact 4×6 (288×432 pt) or A6 MediaBox dimensions.',
      },
      {
        question: 'Can I batch-crop 100+ Temu labels at once?',
        answer:
          'Yes — local browser processing handles large multi-page manifests rapidly without server upload limits.',
      },
      {
        question: 'Do tracking barcodes stay 100% vector crisp?',
        answer:
          'Yes. PackCrop embeds original vector PDF instructions directly instead of converting to bitmap images.',
      },
    ],
    relatedSlugs: ['shein-marketplace-4x6', 'tiktok-shop-4x6', 'aliexpress-4x6', 'amazon-fba-4x6'],
  },
  {
    slug: 'shein-marketplace-4x6',
    name: 'SHEIN Marketplace Label to 4×6',
    shortName: 'SHEIN',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'US Letter / A4 PDF',
    defaultCrop: { x: 0.04, y: 0.03, width: 0.92, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'SHEIN Marketplace Shipping Label Cropper (4×6)',
    title: 'Free SHEIN Label Cropper — Convert Seller PDF to 4×6 Thermal | PackCrop',
    metaDescription:
      'Crop SHEIN Marketplace shipping PDFs to crisp 4×6 thermal labels in your browser. Remove margins and packing slips with zero data upload.',
    intro:
      'Convert SHEIN Marketplace dispatch PDFs into exact 4×6 thermal labels with crisp carrier barcodes, auto-rotation, and zero cloud uploads.',
    printerTips: [
      'Check the first preview page and snap the orange box cleanly around the carrier border.',
      'Turn on Batch Pro to group identical apparel SKUs A–Z and print a picking CSV.',
      'Disable "Fit to Page" in your printer dialog so labels print at true 1:1 scale.',
    ],
    faqs: [
      {
        question: 'Is PackCrop safe for SHEIN buyer addresses?',
        answer:
          'Yes — everything runs strictly in local browser memory with zero remote transmission.',
      },
      {
        question: 'Can I remove extra margin around SHEIN 4×6 exports?',
        answer:
          'Yes. Drag the handles tightly around the border and leave a 4 pt safety margin so borders never clip.',
      },
      {
        question: 'What thermal printers are supported?',
        answer:
          'Any standard 4×6 or A6 printer including Rollo, Munbyn, Zebra, Nelko, Jadens, and TSC.',
      },
    ],
    relatedSlugs: ['temu-seller-4x6', 'tiktok-shop-4x6', 'aliexpress-4x6', 'shopify-4x6'],
  },
  {
    slug: 'shopee-awb-a6',
    name: 'Shopee AWB Air Waybill to A6 Thermal',
    shortName: 'Shopee AWB',
    category: 'marketplace',
    region: 'SEA',
    paperSource: 'A4 PDF (AWB air waybill)',
    defaultCrop: { x: 0.03, y: 0.02, width: 0.48, height: 0.49 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Shopee AWB Air Waybill Cropper (A4 → A6 Thermal)',
    title: 'Free Shopee AWB Cropper — Convert A4 PDF to A6 Thermal | PackCrop',
    metaDescription:
      'Crop Shopee Seller Centre A4 air waybills into exact A6 (105×148 mm) or 4×6 thermal stickers locally. Zero upload and sharp QR/barcodes.',
    intro:
      'Crop Shopee Seller Centre A4 air waybills into print-ready A6 (105×148 mm) thermal stickers for SPX, J&T Express, Flash, and Ninja Van parcels.',
    printerTips: [
      'Use the "Top-Left Quarter" snap button if your Shopee PDF places 4 AWBs per A4 page.',
      'Switch Output Size to 4×6" Portrait if your warehouse uses 100×150 mm rolls instead of A6.',
      'Turn on Batch Pro to extract SKU pick-codes and sort high-volume Shopee batches A–Z.',
    ],
    faqs: [
      {
        question: 'Does this support Shopee AWB PDFs for SPX, J&T, and Ninja Van?',
        answer:
          'Yes — crop coordinates apply to any carrier AWB exported from Shopee Seller Centre across SG, MY, PH, TH, VN, and ID.',
      },
      {
        question: 'Can I choose 100×150 mm (4×6) instead of A6?',
        answer:
          'Yes. Change Output Thermal Label Size to 4×6" Portrait right inside the controls panel.',
      },
      {
        question: 'Do Shopee QR codes stay scannable?',
        answer:
          'Yes. Vector PDF embedding keeps QR modules and tracking barcodes crisp with zero blur.',
      },
    ],
    relatedSlugs: ['lazada-awb-a6', 'tiktok-shop-4x6', 'aliexpress-4x6', 'dhl-express-4x6'],
  },
  {
    slug: 'lazada-awb-a6',
    name: 'Lazada AWB Air Waybill to A6 Thermal',
    shortName: 'Lazada AWB',
    category: 'marketplace',
    region: 'SEA',
    paperSource: 'A4 PDF (Lazada AWB)',
    defaultCrop: { x: 0.03, y: 0.02, width: 0.5, height: 0.49 },
    targetSize: 'a6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Lazada AWB Shipping Label Cropper (A4 → A6 Thermal)',
    title: 'Free Lazada AWB Cropper — Convert A4 PDF to A6 Thermal | PackCrop',
    metaDescription:
      'Crop Lazada Seller Center A4 air waybills into exact A6 or 4×6 thermal PDFs inside your browser. Zero upload, crisp LEX/J&T barcodes.',
    intro:
      'Convert Lazada Seller Center A4 shipping PDFs into clean A6 (105×148 mm) or 4×6 thermal stickers with zero uploads and crisp LEX, J&T, and Flash barcodes.',
    printerTips: [
      'Snap the orange box cleanly around the outer Lazada AWB frame before exporting.',
      'Combine multiple Lazada order PDFs in one drop to print sequentially.',
      'Print at 100% scale with borders disabled.',
    ],
    faqs: [
      {
        question: 'Can I convert Lazada A4 AWBs to 4×6 thermal stickers?',
        answer:
          'Yes — switch the Output Thermal Label Size dropdown between A6 and 4×6" Portrait anytime.',
      },
      {
        question: 'Does PackCrop upload buyer contact details?',
        answer:
          'No. Processing is 100% browser-local and works offline once loaded.',
      },
      {
        question: 'Is basic cropping unlimited?',
        answer:
          'Yes — crop and merge unlimited Lazada PDFs for free with zero watermarks.',
      },
    ],
    relatedSlugs: ['shopee-awb-a6', 'tiktok-shop-4x6', 'aliexpress-4x6', 'dhl-express-4x6'],
  },
  {
    slug: 'aliexpress-4x6',
    name: 'AliExpress / Cainiao Label to 4×6',
    shortName: 'AliExpress',
    category: 'marketplace',
    region: 'Global',
    paperSource: 'A4 PDF (Cainiao / carrier waybill)',
    defaultCrop: { x: 0.04, y: 0.02, width: 0.92, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'AliExpress & Cainiao Shipping Label Cropper (4×6)',
    title: 'Free AliExpress / Cainiao Label Cropper — A4 PDF to 4×6 | PackCrop',
    metaDescription:
      'Crop AliExpress and Cainiao A4 cross-border shipping labels into exact 4×6 or A6 thermal PDFs locally with zero cloud uploads.',
    intro:
      'Resize AliExpress Seller Center and Cainiao A4 waybills into crisp 4×6 or A6 thermal labels for faster cross-border dispatch without exposing buyer data.',
    printerTips: [
      'Use Output Size "A6" for EU/UK/SEA parcel stock or "4×6" for US/global rolls.',
      'Keep Auto-Rotate enabled to orient horizontal Cainiao exports properly.',
      'Check customs declaration text sharpness at 100% print scale.',
    ],
    faqs: [
      {
        question: 'Does this preserve customs CN22/CN23 mini-labels?',
        answer:
          'Yes — vector embedding retains every fine customs line and HS code without pixelation.',
      },
      {
        question: 'Can I batch-crop multiple Cainiao PDFs at once?',
        answer:
          'Yes. Drop multiple PDFs together to download one combined thermal roll PDF.',
      },
      {
        question: 'Is there any upload to external servers?',
        answer:
          'Never. Every byte stays in your local browser memory.',
      },
    ],
    relatedSlugs: ['temu-seller-4x6', 'shein-marketplace-4x6', 'shopee-awb-a6', 'dhl-express-4x6'],
  },
  {
    slug: 'faire-wholesale-4x6',
    name: 'Faire Wholesale Label to 4×6',
    shortName: 'Faire',
    category: 'marketplace',
    region: 'US',
    paperSource: 'US Letter PDF (label + packing note)',
    defaultCrop: { x: 0.08, y: 0.03, width: 0.84, height: 0.48 },
    targetSize: '4x6',
    autoRotate: true,
    marginPt: 4,
    pageMode: 'all',
    h1: 'Faire Wholesale Shipping Label Cropper (Letter → 4×6)',
    title: 'Free Faire Wholesale Label Cropper — Convert PDF to 4×6 | PackCrop',
    metaDescription:
      'Crop Faire Wholesale US Letter UPS/USPS/FedEx shipping PDFs into exact 4×6 thermal labels in your browser. Zero uploads and vector barcodes.',
    intro:
      'Strip extra whitespace from Faire Wholesale portal shipping PDFs and merge multi-carton orders into clean 4×6 thermal labels locally.',
    printerTips: [
      'Multi-box wholesale orders? Drop all Faire label PDFs together to merge them into one roll.',
      'Keep Auto-Rotate enabled for sideways UPS/FedEx wholesale labels.',
      'Pair with our 3D Box & Dim-Weight calculator to avoid surprise UPS/FedEx dimensional surcharges.',
    ],
    faqs: [
      {
        question: 'Does PackCrop work with Faire multi-box UPS shipments?',
        answer:
          'Yes. Every page in a multi-carton shipment PDF is cropped to exact 4×6 inches (288×432 pt) sequentially.',
      },
      {
        question: 'Can I keep retailer addresses private?',
        answer:
          'Yes — 100% browser-local execution means no store or recipient data ever leaves your computer.',
      },
      {
        question: 'Will UPS/FedEx tracking barcodes remain sharp?',
        answer:
          'Yes — vector PDF embedding preserves razor-sharp original carrier barcodes.',
      },
    ],
    relatedSlugs: ['shopify-4x6', 'ups-label-crop', 'fedex-label-crop', 'usps-click-n-ship-4x6'],
  },
];

export function getPresetBySlug(slug: string): LabelPreset | undefined {
  return LABEL_PRESETS.find((p) => p.slug === slug);
}

export function getRelatedPresets(preset: LabelPreset): LabelPreset[] {
  return preset.relatedSlugs
    .map((slug) => getPresetBySlug(slug))
    .filter((item): item is LabelPreset => Boolean(item));
}
