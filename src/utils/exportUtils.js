const FILE_TS_OPTIONS = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
};

const toAscii = (value) => {
  const raw = value == null ? '' : String(value);
  return raw
    .normalize('NFKD')
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/[^\x20-\x7E\r\n\t]/g, '');
};

const sanitizeFileName = (name, ext) => {
  const base = toAscii(name || 'export')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const safeBase = base || 'export';
  return safeBase.endsWith(`.${ext}`) ? safeBase : `${safeBase}.${ext}`;
};

const downloadBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const escapeCsvCell = (value) => {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export function downloadCsv({ filename = 'export', headers = [], rows = [] }) {
  const csvHeaders = headers.map((h) => escapeCsvCell(h.label)).join(',');
  const csvRows = rows
    .map((row) => headers.map((h) => escapeCsvCell(row[h.key])).join(','))
    .join('\n');

  const csv = `\uFEFF${csvHeaders}\n${csvRows}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, sanitizeFileName(filename, 'csv'));
}

const escapePdfText = (value) =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const wrapLine = (line, maxChars) => {
  const text = toAscii(line);
  if (!text) return [''];
  if (text.length <= maxChars) return [text];

  const words = text.split(/\s+/);
  const wrapped = [];
  let current = '';

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      return;
    }
    if (current) wrapped.push(current);
    if (word.length > maxChars) {
      const chunks = word.match(new RegExp(`.{1,${maxChars}}`, 'g')) || [word];
      wrapped.push(...chunks.slice(0, -1));
      current = chunks[chunks.length - 1];
      return;
    }
    current = word;
  });

  if (current) wrapped.push(current);
  return wrapped;
};

export function downloadPdfReport({ filename = 'report', title = 'Report', lines = [] }) {
  const docWidth = 595;
  const docHeight = 842;
  const marginX = 40;
  const marginTop = 42;
  const marginBottom = 42;
  const lineHeight = 13;
  const maxChars = 94;

  const createdAt = new Date().toLocaleString('fr-TN', FILE_TS_OPTIONS);
  const normalizedLines = [
    ...wrapLine(`Generated at: ${createdAt}`, maxChars),
    '',
    ...lines.flatMap((line) => wrapLine(line, maxChars)),
  ];

  const maxRowsPerPage = Math.max(1, Math.floor((docHeight - marginTop - marginBottom - 28) / lineHeight));
  const pages = [];
  for (let i = 0; i < normalizedLines.length; i += maxRowsPerPage) {
    pages.push(normalizedLines.slice(i, i + maxRowsPerPage));
  }
  if (pages.length === 0) pages.push(['']);

  const catalogId = 1;
  const pagesId = 2;
  const fontId = 3;
  const firstPageObjId = 4;
  const objectCount = firstPageObjId + pages.length * 2 - 1;
  const objects = new Array(objectCount + 1);

  objects[catalogId] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[fontId] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

  const kids = [];
  pages.forEach((pageLines, index) => {
    const pageObjId = firstPageObjId + index * 2;
    const contentObjId = pageObjId + 1;
    kids.push(`${pageObjId} 0 R`);

    const streamLines = [];
    streamLines.push('BT');
    streamLines.push('/F1 12 Tf');
    streamLines.push(`${marginX} ${docHeight - marginTop} Td`);
    const titleLabel =
      pages.length > 1 ? `${toAscii(title)} - Page ${index + 1}/${pages.length}` : toAscii(title);
    streamLines.push(`(${escapePdfText(titleLabel)}) Tj`);
    streamLines.push('/F1 10 Tf');
    streamLines.push(`0 -18 Td`);

    pageLines.forEach((line, lineIndex) => {
      if (lineIndex > 0) streamLines.push(`0 -${lineHeight} Td`);
      streamLines.push(`(${escapePdfText(line)}) Tj`);
    });
    streamLines.push('ET');

    const stream = `${streamLines.join('\n')}\n`;
    objects[contentObjId] = `<< /Length ${stream.length} >>\nstream\n${stream}endstream`;
    objects[pageObjId] =
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${docWidth} ${docHeight}] ` +
      `/Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentObjId} 0 R >>`;
  });

  objects[pagesId] = `<< /Type /Pages /Count ${pages.length} /Kids [${kids.join(' ')}] >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 1; i <= objectCount; i += 1) {
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objectCount + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objectCount; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objectCount + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  downloadBlob(blob, sanitizeFileName(filename, 'pdf'));
}

