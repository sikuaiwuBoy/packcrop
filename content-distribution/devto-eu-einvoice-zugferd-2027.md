Starting in **January 2027**, mandatory B2B e-invoicing ramps up sharply across Europe:
- **Germany** moves into mandatory issuance for businesses above EUR 800k turnover (building on mandatory reception since 2025).
- **ZUGFeRD 2.6 & Factur-X 1.10** roll out on **January 4, 2027**, updating EN 16931 validation rules, code lists, and EXTENDED profiles.
- **France** continues its transition toward **Factur-X** structured invoicing across B2B workflows.

If you build ERP pipelines, accounting automations, or n8n/Make workflows for EU businesses, you quickly hit an annoying engineering problem: **most invoice tools assume you have a Java runtime (for KoSIT/veraPDF) or a heavyweight cloud suite just to pull structured XML out of a hybrid PDF/A-3 invoice and check whether the math actually balances.**

Here is how we built a pure **Node.js (256 MB RAM, zero Java, zero Chromium)** validator and extractor for **ZUGFeRD 2.6, Factur-X 1.10, XRechnung 3.x, and Peppol BIS 3.0**.

---

## Why the Embedded XML Matters More Than the PDF

Hybrid formats like **ZUGFeRD** and **Factur-X** wrap two layers inside a single PDF/A-3 file:
1. A human-readable PDF visual page.
2. An embedded structured XML file (`factur-x.xml` or `zugferd-invoice.xml`) following **UN/CEFACT CII** syntax.

Under EU e-invoicing law, **the embedded XML is the legally binding source of truth**. If the visual PDF says `EUR 119.00` total, but the embedded XML has a rounding error or mismatched VAT breakdown, automated accounts-payable systems reject the invoice (or worse, book the wrong VAT).

---

## Step 1: Extracting `FlateDecode` Embedded XML in Pure Node.js

Inside a PDF/A-3 file, embedded XML payloads are usually wrapped inside a `stream ... endstream` object compressed with zlib (`FlateDecode`). You don't need a heavy PDF rendering engine to extract it—Node's built-in `node:zlib` handles it in milliseconds:

```js
import zlib from 'node:zlib';

function detectXmlRoot(text) {
  return (
    /<(?:[a-zA-Z0-9_-]+:)?CrossIndustryInvoice\b/.test(text) ||
    /<(?:[a-zA-Z0-9_-]+:)?Invoice\b/.test(text) ||
    /<(?:[a-zA-Z0-9_-]+:)?CreditNote\b/.test(text)
  );
}

export function extractXmlFromPdfBuffer(buffer) {
  const raw = buffer.toString('latin1');
  let searchIdx = 0;

  while (searchIdx < raw.length) {
    const sIdx = raw.indexOf('stream', searchIdx);
    if (sIdx === -1) break;

    let dataStart = sIdx + 6;
    if (raw[dataStart] === '\r' && raw[dataStart + 1] === '\n') dataStart += 2;
    else if (raw[dataStart] === '\n' || raw[dataStart] === '\r') dataStart += 1;

    const eIdx = raw.indexOf('endstream', dataStart);
    if (eIdx === -1) break;

    let dataEnd = eIdx;
    while (dataEnd > dataStart && (raw[dataEnd - 1] === '\n' || raw[dataEnd - 1] === '\r')) {
      dataEnd -= 1;
    }

    const chunk = buffer.subarray(dataStart, dataEnd);
    const plain = chunk.toString('utf8');
    if (detectXmlRoot(plain)) return plain.trim();

    try {
      const inflated = zlib.inflateSync(chunk).toString('utf8');
      if (detectXmlRoot(inflated)) return inflated.trim();
    } catch {
      // Skip non-deflate streams (fonts, images, metadata)
    }

    searchIdx = eIdx + 9;
  }
  return null;
}
```

Trimming the trailing `\r\n` before `endstream` avoids spurious zlib errors, and falling back to uncompressed UTF-8 scanning covers generators that emit plain XML attachments.

---

## Step 2: Three Gotchas When Parsing CII & UBL with `fast-xml-parser`

1. **Preserve leading zeros in `BT-1` invoice numbers and dates**:
   By default, XML parsers coerce `"00421"` or `"20270104"` into numbers. Always pass `parseTagValue: false` and `parseAttributeValue: false`, and explicitly parse only monetary amounts and quantities.
2. **Handle both UN/CEFACT CII and OASIS UBL 2.1**:
   Using `removeNSPrefix: true` keeps namespace-agnostic extraction clean across `rsm:CrossIndustryInvoice` (ZUGFeRD/Factur-X), `ubl:Invoice`, and `ubl:CreditNote` (XRechnung & Peppol BIS 3.0).
3. **Run real EN 16931 business & arithmetic checks** (with `0.02` rounding tolerance):
   - **Mandatory terms**: `BR-02` (`BT-1` invoice #), `BR-03` (`BT-2` issue date), `BR-05` (valid ISO-4217 currency), `BR-06`/`BR-09`/`BR-CO-09` (seller name, 2-letter country, VAT or tax number), `BR-07`/`BR-11` (buyer details).
   - **German XRechnung strict rule (`BR-DE-15`)**: `BT-10` Buyer Reference / **Leitweg-ID** is mandatory for German B2G and strict B2B workflows.
   - **Math cross-checks**:
     - `BR-CO-15`: `taxBasisTotal + taxTotal == grossTotal`
     - `BR-CO-16`: `grossTotal - prepaidAmount == duePayable`
     - `BR-CO-10`: `sum(lineItems.lineTotal) == header.lineTotal`

---

## Open-Source Code & Zero-Setup API / MCP Actor

We packaged the full validator, PDF/A-3 extractor, and normalized JSON + CSV line-item exporter as both an MIT open-source repository and a hosted pay-per-event API/MCP tool:

- **GitHub (MIT source + tests)**: [sikuaiwuBoy/eu-einvoice-zugferd-facturx-validator](https://github.com/sikuaiwuBoy/eu-einvoice-zugferd-facturx-validator)
- **Hosted API / n8n / MCP Actor**: [EU E-Invoice Validator (ZUGFeRD 2.6 / Factur-X / XRechnung) on Apify](https://apify.com/sequined_antechinus_pte/eu-einvoice-zugferd-facturx-validator) — runs in 256 MB RAM (`$0.015` per validated invoice, **zero charge** for unreachable URLs, malformed XML, or PDFs without embedded e-invoice XML).

*Disclaimer: Automated EN 16931 / XRechnung checks accelerate validation and extraction at scale, but do not replace official KoSIT certification or tax advisor sign-off.*
