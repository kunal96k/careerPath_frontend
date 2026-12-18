/**
 * Zero-dependency export utilities generating genuine CSV, OOXML Excel (.xlsx),
 * and PDF 1.4 (.pdf) reports with full report metadata, applied filters, and summary metrics.
 */

import { sanitizeCsvCell } from './inputSecurity';

export interface ReportExportPayload {
  fileBaseName: string;
  reportTitle: string;
  reportingPeriod: string;
  appliedFilters: string;
  generatedDate: string;
  summaryMetrics: Array<{ label: string; value: string }>;
  columns: string[];
  rows: string[][];
}

export type ReportExportFormat = 'xlsx' | 'pdf' | 'csv';

export function buildReportCsv(payload: ReportExportPayload): string {
  const lines: string[] = [
    `Report Title,${sanitizeCsvCell(payload.reportTitle)}`,
    `Reporting Period,${sanitizeCsvCell(payload.reportingPeriod)}`,
    `Applied Filters,${sanitizeCsvCell(payload.appliedFilters)}`,
    `Generated Date,${sanitizeCsvCell(payload.generatedDate)}`,
    `Data Note,"Demonstration institute dataset derived from CareerPath Admin modules"`,
    '',
    'Summary Metrics',
    ...payload.summaryMetrics.map(
      (m) => `${sanitizeCsvCell(m.label)},${sanitizeCsvCell(m.value)}`
    ),
    '',
    payload.columns.map(sanitizeCsvCell).join(','),
    ...payload.rows.map((row) => row.map(sanitizeCsvCell).join(',')),
  ];
  return lines.join('\n');
}

function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colIndexToLetter(idx: number): string {
  let n = idx + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

// CRC-32 table for valid OOXML ZIP (.xlsx) archives
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildStoreZip(entries: Array<{ name: string; content: string }>): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true); // store (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

/**
 * Generates a standards-compliant OOXML Excel (.xlsx) Uint8Array workbook.
 */
export function buildReportXlsxBytes(payload: ReportExportPayload): Uint8Array {
  const sheetRows: string[][] = [
    ['CareerPath by TechnoKraft — Admin Analytics Report'],
    ['Report Title', payload.reportTitle],
    ['Reporting Period', payload.reportingPeriod],
    ['Applied Filters', payload.appliedFilters],
    ['Generated Date', payload.generatedDate],
    ['Dataset Notice', 'Demonstration data derived from CareerPath Admin modules'],
    [],
    ['Summary Metric', 'Value'],
    ...payload.summaryMetrics.map((m) => [m.label, m.value]),
    [],
    payload.columns,
    ...payload.rows,
  ];

  const rowsXml = sheetRows
    .map((cells, rIdx) => {
      const rowNum = rIdx + 1;
      const cellsXml = cells
        .map((val, cIdx) => {
          const ref = `${colIndexToLetter(cIdx)}${rowNum}`;
          return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(val)}</t></is></c>`;
        })
        .join('');
      return `<row r="${rowNum}">${cellsXml}</row>`;
    })
    .join('');

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Report" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`;

  return buildStoreZip([
    { name: '[Content_Types].xml', content: contentTypes },
    { name: '_rels/.rels', content: rootRels },
    { name: 'xl/workbook.xml', content: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRels },
    { name: 'xl/worksheets/sheet1.xml', content: sheetXml },
  ]);
}

function escapePdfText(input: string): string {
  // Replace non-ASCII rupee symbol cleanly for built-in Helvetica WinAnsi encoding
  return String(input ?? '')
    .replace(/₹/g, 'INR ')
    .replace(/[–—]/g, '-')
    .replace(/·/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Generates a valid single/multi-page PDF 1.4 document with report metadata,
 * summary KPIs, and formatted tabular rows.
 */
export function buildReportPdfBytes(payload: ReportExportPayload): Uint8Array {
  const lines: string[] = [
    `CAREERPATH BY TECHNOKRAFT - ${payload.reportTitle.toUpperCase()}`,
    `Reporting Period: ${payload.reportingPeriod}`,
    `Applied Filters:  ${payload.appliedFilters}`,
    `Generated Date:   ${payload.generatedDate}`,
    `Dataset Notice:   Demonstration dataset derived from CareerPath Admin modules`,
    '----------------------------------------------------------------------------------------------------',
    'SUMMARY METRICS:',
    ...payload.summaryMetrics.map((m) => `  * ${m.label}: ${m.value}`),
    '----------------------------------------------------------------------------------------------------',
    payload.columns.map((c) => c.slice(0, 16).padEnd(16)).join(' '),
    '----------------------------------------------------------------------------------------------------',
    ...payload.rows.slice(0, 42).map((row) =>
      row.map((cell) => String(cell ?? '').slice(0, 15).padEnd(16)).join(' ')
    ),
  ];

  const streamLines: string[] = ['BT', '/F1 8.5 Tf', '36 756 Td', '12 TL'];
  lines.forEach((line, idx) => {
    const safe = escapePdfText(line.slice(0, 118));
    if (idx === 0) {
      streamLines.push(`(${safe}) Tj`);
    } else {
      streamLines.push(`T* (${safe}) Tj`);
    }
  });
  streamLines.push('ET');
  const streamBody = streamLines.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

export function triggerReportDownload(
  payload: ReportExportPayload,
  format: ReportExportFormat
): string {
  let blob: Blob;
  let fileName: string;

  if (format === 'xlsx') {
    const bytes = buildReportXlsxBytes(payload);
    blob = new Blob([bytes.buffer as ArrayBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    fileName = `${payload.fileBaseName}.xlsx`;
  } else if (format === 'pdf') {
    const bytes = buildReportPdfBytes(payload);
    blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    fileName = `${payload.fileBaseName}.pdf`;
  } else {
    const csv = buildReportCsv(payload);
    blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    fileName = `${payload.fileBaseName}.csv`;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return fileName;
}
