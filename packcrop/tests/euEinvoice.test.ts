import { describe, expect, it } from 'vitest';
import {
  SAMPLE_XRECHNUNG_XML,
  SAMPLE_ZUGFERD_XML,
  buildBatchLineItemsCsv,
  buildBatchSummaryCsv,
  processInvoiceBytes,
  validateInvoiceXml,
} from '../src/lib/euEinvoice';

async function deflateBytes(input: string | Uint8Array): Promise<Uint8Array> {
  const raw = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const cs = new CompressionStream('deflate');
  const writer = cs.writable.getWriter();
  const writePromise = writer.write(raw as unknown as BufferSource).then(() => writer.close());
  const reader = cs.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.byteLength;
    }
  }
  await writePromise;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

function buildSyntheticPdf(streams: Array<{ filter?: string; data: Uint8Array }>): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [enc.encode('%PDF-1.7\n')];
  streams.forEach((s, idx) => {
    const header = s.filter
      ? `${idx + 1} 0 obj\n<< /Filter /${s.filter} >>\nstream\n`
      : `${idx + 1} 0 obj\n<< /Length ${s.data.byteLength} >>\nstream\n`;
    parts.push(enc.encode(header), s.data, enc.encode('\nendstream\nendobj\n'));
  });
  parts.push(enc.encode('%%EOF\n'));
  const total = parts.reduce((sum, p) => sum + p.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.byteLength;
  }
  return out;
}

describe('euEinvoice browser-local validator', () => {
  it('validates CII ZUGFeRD / Factur-X XML and preserves leading zeros', () => {
    const res = validateInvoiceXml(SAMPLE_ZUGFERD_XML, { source: 'factur-x.xml' });
    expect(res.isValid).toBe(true);
    expect(res.extractionStatus).toBe('DIRECT_XML');
    expect(res.conformanceStatus).toBe('PASS');
    expect(res.syntax).toBe('CII');
    expect(res.format).toBe('ZUGFeRD / Factur-X');
    expect(res.invoiceNumber).toBe('00421-2027');
    expect(res.issueDate).toBe('2027-01-04');
    expect(res.totals?.grossTotal).toBe(595);
    expect(res.totals?.duePayable).toBe(495);
    expect(res.lineItems?.length).toBe(1);
    expect(res.csvLineItems).toContain('Packaging Compliance Audit');
  });

  it('validates UBL 2.1 XRechnung 3.0 XML with strict BT-10 Leitweg-ID', () => {
    const res = validateInvoiceXml(SAMPLE_XRECHNUNG_XML, { strictXRechnung: true, source: 'xr.xml' });
    expect(res.isValid).toBe(true);
    expect(res.syntax).toBe('UBL');
    expect(res.format).toBe('XRechnung');
    expect(res.profile).toBe('XRechnung 3.0');
    expect(res.buyerReference).toBe('04011000-12345-67');
    expect(res.seller?.vatId).toBe('DE999888777');
    expect(res.grossTotal).toBe(238);
  });

  it('extracts valid CII XML from multi-attachment PDF/A-3 while skipping non-invoice XML streams', async () => {
    const nonXml = await deflateBytes('BT /F1 12 Tf (Hello PDF page) Tj ET');
    const orderMeta = await deflateBytes(
      '<?xml version="1.0" encoding="UTF-8"?><OrderMetadata><Invoice>REF-999</Invoice></OrderMetadata>'
    );
    const xmp = new TextEncoder().encode(
      '<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF/></x:xmpmeta>'
    );
    const invoice = await deflateBytes(SAMPLE_ZUGFERD_XML);

    const pdf = buildSyntheticPdf([
      { filter: 'FlateDecode', data: nonXml },
      { filter: 'FlateDecode', data: orderMeta },
      { data: xmp },
      { filter: 'FlateDecode', data: invoice },
    ]);

    const res = await processInvoiceBytes(pdf, 'multi.pdf');
    expect(res.extractionStatus).toBe('EXTRACTED');
    expect(res.conformanceStatus).toBe('PASS');
    expect(res.isValid).toBe(true);
    expect(res.error).toBeNull();
    expect(res.invoiceNumber).toBe('00421-2027');
    expect(res.extraction.streamsScanned).toBe(4);
    expect(res.extraction.xmlStreamsFound).toBe(3);
    expect(res.extraction.invoiceCandidatesFound).toBe(1);
    expect(res.extraction.nonInvoiceXmlRoots).toEqual(['OrderMetadata', 'xmpmeta']);
  });

  it('does not falsely extract compressed non-invoice XML containing nested Invoice tags', async () => {
    const archiveXml = await deflateBytes(
      '<?xml version="1.0" encoding="UTF-8"?><OrderArchive><Invoice>REF-1</Invoice></OrderArchive>'
    );
    const pdf = buildSyntheticPdf([{ filter: 'FlateDecode', data: archiveXml }]);

    const res = await processInvoiceBytes(pdf, 'archive.pdf');
    expect(res.extractionStatus).toBe('NO_INVOICE_XML');
    expect(res.conformanceStatus).toBe('NOT_EVALUATED');
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('OrderArchive');
    expect(res.extraction.nonInvoiceXmlRoots).toEqual(['OrderArchive']);
  });

  it('separates extraction success from EN 16931 arithmetic/tax conformance failures', async () => {
    const badTotalsXml = SAMPLE_ZUGFERD_XML
      .replace('<ram:GrandTotalAmount>595.00</ram:GrandTotalAmount>', '<ram:GrandTotalAmount>610.00</ram:GrandTotalAmount>')
      .replace('<ram:CalculatedAmount>95.00</ram:CalculatedAmount>', '<ram:CalculatedAmount>90.00</ram:CalculatedAmount>');
    const pdf = buildSyntheticPdf([{ filter: 'FlateDecode', data: await deflateBytes(badTotalsXml) }]);

    const res = await processInvoiceBytes(pdf, 'bad-totals.pdf');
    expect(res.extractionStatus).toBe('EXTRACTED');
    expect(res.error).toBeNull();
    expect(res.conformanceStatus).toBe('FAIL');
    expect(res.isValid).toBe(false);
    const rules = new Set((res.errors ?? []).map((e) => e.ruleId));
    expect(rules.has('BR-CO-15')).toBe(true);
    expect(rules.has('BR-CO-14')).toBe(true);
    expect(rules.has('BR-S-09')).toBe(true);
  });

  it('prefers guideline-bearing invoice XML and emits warning when PDF has multiple invoice candidates', async () => {
    const minimalUbl = SAMPLE_XRECHNUNG_XML.replace(/<cbc:CustomizationID>[\s\S]*?<\/cbc:CustomizationID>/, '');
    const pdf = buildSyntheticPdf([
      { filter: 'FlateDecode', data: await deflateBytes(minimalUbl) },
      { filter: 'FlateDecode', data: await deflateBytes(SAMPLE_ZUGFERD_XML) },
    ]);

    const res = await processInvoiceBytes(pdf, 'two-invoices.pdf');
    expect(res.extractionStatus).toBe('EXTRACTED_MULTIPLE_CANDIDATES');
    expect(res.extraction.invoiceCandidatesFound).toBe(2);
    expect(res.invoiceNumber).toBe('00421-2027');
    expect(res.conformanceStatus).toBe('PASS');
    expect((res.warnings ?? []).some((w) => w.ruleId === 'EXT-MULTI-INVOICE')).toBe(true);
  });

  it('builds combined accounting summary CSV and line-items CSV', () => {
    const r1 = validateInvoiceXml(SAMPLE_ZUGFERD_XML, { source: 'inv-1.xml' });
    const r2 = validateInvoiceXml(SAMPLE_XRECHNUNG_XML, { source: 'inv-2.xml' });
    const summaryCsv = buildBatchSummaryCsv([r1, r2]);
    const linesCsv = buildBatchLineItemsCsv([r1, r2]);

    expect(summaryCsv).toContain('extractionStatus,conformanceStatus');
    expect(summaryCsv).toContain('inv-1.xml,EXTRACTED'.replace('EXTRACTED', 'DIRECT_XML'));
    expect(summaryCsv).toContain('XR-2027-09');
    expect(linesCsv).toContain('Packaging Compliance Audit');
    expect(linesCsv).toContain('Support Services');
  });
});
