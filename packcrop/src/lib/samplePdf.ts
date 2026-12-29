import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { getSheetSlots, getSheetTemplate } from './sheetImposer';

function drawFakeBarcode(
  page: ReturnType<PDFDocument['addPage']>,
  x: number,
  y: number,
  width: number,
  height: number,
  seed = 1
): void {
  const pattern = [2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 2, 1, 3, 1, 2, 1, 2];
  let cursor = x;
  let i = seed;
  while (cursor < x + width - 4) {
    const barW = Math.min(pattern[i % pattern.length] * 1.35, x + width - cursor);
    if (i % 2 === 0) {
      page.drawRectangle({ x: cursor, y, width: barW, height, color: rgb(0.06, 0.09, 0.16) });
    }
    cursor += barW + 1.1;
    i++;
  }
}

/**
 * Generates a realistic 2-page US Letter shipping label PDF (4x6 label on top half +
 * packing slip / receipt on bottom half) so users can test cropping immediately.
 */
export async function createSampleShippingLabelPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);

  const orders = [
    {
      orderId: 'ORD-2026-4812',
      tracking: '9400 1118 9956 2539 1142 01',
      recipient: 'JORDAN TAYLOR',
      street: '742 EVERGREEN TERRACE',
      city: 'AUSTIN, TX 78701',
      item: '1x Insulated Travel Mug (Matte Slate)',
      sku: 'MUG-SLATE-16OZ',
      qty: 1,
    },
    {
      orderId: 'ORD-2026-4813',
      tracking: '9400 1118 9956 2539 1142 88',
      recipient: 'MORGAN CASEY',
      street: '1850 MARKET STREET STE 400',
      city: 'PHILADELPHIA, PA 19103',
      item: '2x Ceramic Pour-Over Dripper (Ivory)',
      sku: 'DRIP-IVORY-02',
      qty: 2,
    },
  ];

  for (let idx = 0; idx < orders.length; idx++) {
    const order = orders[idx];
    const page = doc.addPage([612, 792]); // US Letter

    // Label region on top half (centered 4x6-ish box inside top 52%)
    const lx = 132;
    const ly = 398;
    const lw = 348;
    const lh = 356;

    page.drawRectangle({
      x: lx,
      y: ly,
      width: lw,
      height: lh,
      borderColor: rgb(0.06, 0.09, 0.16),
      borderWidth: 2,
      color: rgb(1, 1, 1),
    });

    // Top carrier strip
    page.drawText('P', { x: lx + 16, y: ly + lh - 58, size: 52, font: fontBold, color: rgb(0, 0, 0) });
    page.drawRectangle({ x: lx + 74, y: ly + lh - 72, width: 2, height: 72, color: rgb(0, 0, 0) });
    page.drawText('USPS PRIORITY MAIL', { x: lx + 92, y: ly + lh - 32, size: 15, font: fontBold });
    page.drawText('SAMPLE LABEL • 1 LB 4 OZ', { x: lx + 92, y: ly + lh - 52, size: 9, font: fontReg });
    page.drawLine({
      start: { x: lx, y: ly + lh - 72 },
      end: { x: lx + lw, y: ly + lh - 72 },
      thickness: 2,
      color: rgb(0, 0, 0),
    });

    // Addresses
    page.drawText('FROM: PACKCROP DEMO SHOP', { x: lx + 16, y: ly + lh - 96, size: 8.5, font: fontBold });
    page.drawText('120 INDUSTRIAL WAY, SEATTLE, WA 98101', { x: lx + 16, y: ly + lh - 108, size: 8, font: fontReg });

    page.drawText('SHIP TO:', { x: lx + 16, y: ly + lh - 146, size: 9, font: fontBold });
    page.drawText(order.recipient, { x: lx + 28, y: ly + lh - 166, size: 13, font: fontBold });
    page.drawText(order.street, { x: lx + 28, y: ly + lh - 183, size: 11, font: fontReg });
    page.drawText(order.city, { x: lx + 28, y: ly + lh - 200, size: 11, font: fontBold });

    page.drawLine({
      start: { x: lx, y: ly + 128 },
      end: { x: lx + lw, y: ly + 128 },
      thickness: 2,
      color: rgb(0, 0, 0),
    });

    page.drawText('USPS TRACKING # EP', { x: lx + 96, y: ly + 108, size: 10, font: fontBold });
    drawFakeBarcode(page, lx + 28, ly + 42, lw - 56, 56, idx * 5 + 2);
    page.drawText(order.tracking, { x: lx + 82, y: ly + 22, size: 11, font: fontBold });

    // Dashed fold/cut line separating label from packing slip
    page.drawLine({
      start: { x: 24, y: 360 },
      end: { x: 588, y: 360 },
      thickness: 1,
      dashArray: [6, 5],
      color: rgb(0.58, 0.64, 0.72),
    });
    page.drawText('FOLD OR CROP HERE — PACKING SLIP BELOW', {
      x: 196,
      y: 344,
      size: 8.5,
      font: fontBold,
      color: rgb(0.39, 0.45, 0.55),
    });

    // Bottom packing slip noise (to be removed by crop)
    page.drawRectangle({
      x: 42,
      y: 72,
      width: 528,
      height: 252,
      borderColor: rgb(0.8, 0.84, 0.88),
      borderWidth: 1,
      color: rgb(0.98, 0.99, 1),
    });
    page.drawText(`PACKING SLIP / ORDER RECEIPT — ${order.orderId}`, {
      x: 62,
      y: 294,
      size: 12,
      font: fontBold,
      color: rgb(0.2, 0.25, 0.33),
    });
    page.drawText(`Item: ${order.item}`, {
      x: 62,
      y: 262,
      size: 10,
      font: fontReg,
      color: rgb(0.28, 0.33, 0.41),
    });
    page.drawText(`SKU: ${order.sku} | Qty: ${order.qty}`, {
      x: 62,
      y: 244,
      size: 10,
      font: fontBold,
      color: rgb(0.12, 0.16, 0.23),
    });
    page.drawText('Thank you for supporting our small business!', {
      x: 62,
      y: 230,
      size: 10,
      font: fontReg,
      color: rgb(0.28, 0.33, 0.41),
    });
    page.drawText('This receipt section is automatically stripped when cropped for a 4x6 thermal printer.', {
      x: 62,
      y: 196,
      size: 9,
      font: fontReg,
      color: rgb(0.5, 0.55, 0.64),
    });
  }

  return doc.save();
}

/**
 * Generates a realistic 6-page mixed warehouse PDF for demonstrating Batch Pro
 * (4 unsorted carrier shipping labels with distinct SKUs + 1 completely blank page +
 * 1 packing-slip-only page without carrier markers).
 */
export async function createBatchDemoShippingLabelPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);

  const drawCarrierLabelPage = (
    order: {
      orderId: string;
      tracking: string;
      recipient: string;
      street: string;
      city: string;
      item: string;
      sku: string;
      qty: number;
    },
    seedIdx: number
  ) => {
    const page = doc.addPage([612, 792]); // US Letter
    const lx = 132;
    const ly = 398;
    const lw = 348;
    const lh = 356;

    page.drawRectangle({
      x: lx,
      y: ly,
      width: lw,
      height: lh,
      borderColor: rgb(0.06, 0.09, 0.16),
      borderWidth: 2,
      color: rgb(1, 1, 1),
    });

    page.drawText('P', { x: lx + 16, y: ly + lh - 58, size: 52, font: fontBold, color: rgb(0, 0, 0) });
    page.drawRectangle({ x: lx + 74, y: ly + lh - 72, width: 2, height: 72, color: rgb(0, 0, 0) });
    page.drawText('USPS PRIORITY MAIL', { x: lx + 92, y: ly + lh - 32, size: 15, font: fontBold });
    page.drawText('BATCH DEMO LABEL • 1 LB 8 OZ', { x: lx + 92, y: ly + lh - 52, size: 9, font: fontReg });
    page.drawLine({
      start: { x: lx, y: ly + lh - 72 },
      end: { x: lx + lw, y: ly + lh - 72 },
      thickness: 2,
      color: rgb(0, 0, 0),
    });

    page.drawText('FROM: PACKCROP DEMO SHOP', { x: lx + 16, y: ly + lh - 96, size: 8.5, font: fontBold });
    page.drawText('120 INDUSTRIAL WAY, SEATTLE, WA 98101', { x: lx + 16, y: ly + lh - 108, size: 8, font: fontReg });

    page.drawText('SHIP TO:', { x: lx + 16, y: ly + lh - 146, size: 9, font: fontBold });
    page.drawText(order.recipient, { x: lx + 28, y: ly + lh - 166, size: 13, font: fontBold });
    page.drawText(order.street, { x: lx + 28, y: ly + lh - 183, size: 11, font: fontReg });
    page.drawText(order.city, { x: lx + 28, y: ly + lh - 200, size: 11, font: fontBold });

    page.drawLine({
      start: { x: lx, y: ly + 128 },
      end: { x: lx + lw, y: ly + 128 },
      thickness: 2,
      color: rgb(0, 0, 0),
    });

    page.drawText('USPS TRACKING # EP', { x: lx + 96, y: ly + 108, size: 10, font: fontBold });
    drawFakeBarcode(page, lx + 28, ly + 42, lw - 56, 56, seedIdx * 5 + 3);
    page.drawText(order.tracking, { x: lx + 82, y: ly + 22, size: 11, font: fontBold });

    page.drawLine({
      start: { x: 24, y: 360 },
      end: { x: 588, y: 360 },
      thickness: 1,
      dashArray: [6, 5],
      color: rgb(0.58, 0.64, 0.72),
    });
    page.drawText('FOLD OR CROP HERE — PACKING SLIP BELOW', {
      x: 196,
      y: 344,
      size: 8.5,
      font: fontBold,
      color: rgb(0.39, 0.45, 0.55),
    });

    page.drawRectangle({
      x: 42,
      y: 72,
      width: 528,
      height: 252,
      borderColor: rgb(0.8, 0.84, 0.88),
      borderWidth: 1,
      color: rgb(0.98, 0.99, 1),
    });
    page.drawText(`PACKING SLIP / ORDER RECEIPT — ${order.orderId}`, {
      x: 62,
      y: 294,
      size: 12,
      font: fontBold,
      color: rgb(0.2, 0.25, 0.33),
    });
    page.drawText(`Item: ${order.item}`, {
      x: 62,
      y: 262,
      size: 10,
      font: fontReg,
      color: rgb(0.28, 0.33, 0.41),
    });
    page.drawText(`SKU: ${order.sku} | Qty: ${order.qty}`, {
      x: 62,
      y: 244,
      size: 10,
      font: fontBold,
      color: rgb(0.12, 0.16, 0.23),
    });
  };

  // Page 1: Unsorted label #1 (Z)
  drawCarrierLabelPage(
    {
      orderId: 'ORD-2026-9011',
      tracking: '9400 1118 9956 2539 1143 11',
      recipient: 'ALEXANDER REED',
      street: '410 PINE STREET STE 210',
      city: 'SEATTLE, WA 98101',
      item: '2x Thermal Packing Tape Roll (4x6 Core)',
      sku: 'ZEBRA-TAPE-4X6',
      qty: 2,
    },
    1
  );

  // Page 2: Completely blank page (to demonstrate blank-page skipping)
  doc.addPage([612, 792]);

  // Page 3: Unsorted label #2 (C)
  drawCarrierLabelPage(
    {
      orderId: 'ORD-2026-9012',
      tracking: '9400 1118 9956 2539 1143 22',
      recipient: 'ELENA MARTINEZ',
      street: '925 CONGRESS AVE',
      city: 'AUSTIN, TX 78701',
      item: '1x Cedarwood Soy Candle (8oz)',
      sku: 'CANDLE-CEDAR-8OZ',
      qty: 1,
    },
    2
  );

  // Page 4: Packing slip only page (no carrier barcode/tracking words -> skipped by keyword)
  const slipPage = doc.addPage([612, 792]);
  slipPage.drawRectangle({
    x: 48,
    y: 420,
    width: 516,
    height: 300,
    borderColor: rgb(0.8, 0.84, 0.88),
    borderWidth: 1,
    color: rgb(0.98, 0.99, 1),
  });
  slipPage.drawText('Packing Slip Only — Thank you for your order!', {
    x: 72,
    y: 675,
    size: 16,
    font: fontBold,
    color: rgb(0.12, 0.16, 0.23),
  });
  slipPage.drawText('This page contains no carrier barcode and is automatically skipped by Batch Pro.', {
    x: 72,
    y: 640,
    size: 10.5,
    font: fontReg,
    color: rgb(0.35, 0.4, 0.48),
  });
  slipPage.drawText('Order Reference: ORD-2026-9012 • Customer Copy', {
    x: 72,
    y: 615,
    size: 10,
    font: fontReg,
    color: rgb(0.35, 0.4, 0.48),
  });

  // Page 5: Unsorted label #3 (B)
  drawCarrierLabelPage(
    {
      orderId: 'ORD-2026-9013',
      tracking: '9400 1118 9956 2539 1143 33',
      recipient: 'DAVID CHEN',
      street: '1500 K STREET NW',
      city: 'WASHINGTON, DC 20005',
      item: '3x Amber Apothecary Bottle (16oz)',
      sku: 'BOTTLE-AMBER-16',
      qty: 3,
    },
    3
  );

  // Page 6: Unsorted label #4 (A)
  drawCarrierLabelPage(
    {
      orderId: 'ORD-2026-9014',
      tracking: '9400 1118 9956 2539 1143 44',
      recipient: 'SOPHIA PATEL',
      street: '233 S WACKER DR',
      city: 'CHICAGO, IL 60606',
      item: '1x Heavyweight Linen Apron (Navy)',
      sku: 'APRON-LINEN-NV',
      qty: 1,
    },
    4
  );

  return doc.save();
}

/**
 * Generates a realistic Avery 5160 30-up Amazon FBA FNSKU barcode sheet with `labelCount`
 * filled labels and trailing blank cells.
 */
export async function createSampleFba30UpPdf(labelCount = 14): Promise<Uint8Array> {
  const template = getSheetTemplate('avery-5160');
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);

  const page = doc.addPage([template.pageWidthPt, template.pageHeightPt]);
  const slots = getSheetSlots(template);
  const count = Math.max(1, Math.min(slots.length, Math.floor(labelCount)));

  for (let i = 0; i < count; i++) {
    const slot = slots[i];
    const padX = 12;
    drawFakeBarcode(page, slot.left + padX, slot.bottom + 26, slot.width - padX * 2, 34, i + 3);
    page.drawText(`X003PACK${String(i + 101)}`, {
      x: slot.left + padX,
      y: slot.bottom + 16,
      size: 7,
      font: fontBold,
      color: rgb(0, 0, 0),
    });
    page.drawText(`PackCrop Demo SKU #${i + 1} - New`, {
      x: slot.left + padX,
      y: slot.bottom + 7,
      size: 6,
      font: fontReg,
      color: rgb(0.15, 0.2, 0.28),
    });
  }

  return doc.save();
}

/**
 * Generates a single standalone shipping/barcode label PDF for testing the Sticker Sheet Imposer.
 */
export async function createSampleSingleLabelPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([189, 72]);

  page.drawRectangle({
    x: 2,
    y: 2,
    width: 185,
    height: 68,
    borderColor: rgb(0.06, 0.09, 0.16),
    borderWidth: 0.75,
  });
  drawFakeBarcode(page, 12, 27, 165, 34, 7);
  page.drawText('X003DEMO77', { x: 12, y: 16, size: 7.5, font: fontBold });
  page.drawText('Sample Product Sticker - New', { x: 12, y: 7, size: 6.2, font: fontReg });

  return doc.save();
}
