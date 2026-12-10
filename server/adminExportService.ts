import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  WidthType,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  ShadingType,
} from 'docx';
import { getGovtUpdates } from './govtUpdatesService.js';
import { listRegisteredCandidates } from './candidateRegistryService.js';

export type ExportDataset = 'candidates' | 'govt-jobs' | 'course-material' | 'all';
export type ExportFormat = 'docx' | 'xlsx' | 'pdf' | 'csv';

interface ExportSection {
  title: string;
  sheetName: string;
  headers: string[];
  rows: string[][];
}

export interface ExportRequestBody {
  dataset?: unknown;
  format?: unknown;
  clientCandidates?: unknown;
  clientCourseMaterial?: unknown;
}

function cleanCell(value: unknown, maxLen = 400): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

// Neutralize spreadsheet formula injection (=, +, -, @) for Excel & CSV cells
function safeSpreadsheetValue(value: string): string {
  const s = cleanCell(value, 500);
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function escapeCsvCell(value: string): string {
  const safe = safeSpreadsheetValue(value);
  if (/[",\r\n]/.test(safe)) {
    return '"' + safe.replace(/"/g, '""') + '"';
  }
  return safe;
}

function mergeCandidates(clientCandidates: unknown): string[][] {
  const serverList = listRegisteredCandidates();
  const byKey = new Map<string, string[]>();

  for (const c of serverList) {
    const key = (c.email || c.phone || c.id).toLowerCase();
    byKey.set(key, [
      c.id,
      c.name,
      c.phone,
      c.email || '—',
      c.track,
      c.validity,
      c.expiry,
      c.status,
      c.whatsappGroupAdded ? 'Added (Auto)' : 'Pending',
      c.telegramGroupAdded ? 'Added (Auto)' : 'Pending',
    ]);
  }

  if (Array.isArray(clientCandidates)) {
    for (const raw of clientCandidates.slice(0, 300)) {
      if (!raw || typeof raw !== 'object') continue;
      const obj = raw as Record<string, unknown>;
      const id = cleanCell(obj.id, 32) || 'RMV-CAND';
      const name = cleanCell(obj.name, 80);
      const phone = cleanCell(obj.phone ?? obj.mobile, 24);
      const email = cleanCell(obj.email, 120);
      if (!name && !email && !phone) continue;
      const key = (email || phone || id).toLowerCase();
      if (!byKey.has(key)) {
        byKey.set(key, [
          id,
          name || 'Registered Candidate',
          phone || '—',
          email || '—',
          cleanCell(obj.track ?? obj.trackLabel, 100) || 'Standard Course',
          cleanCell(obj.validity, 32) || '6 Months',
          cleanCell(obj.expiry, 24) || 'Active',
          cleanCell(obj.status, 24) || 'Active',
          'Added (Auto)',
          'Added (Auto)',
        ]);
      }
    }
  }

  return Array.from(byKey.values());
}

function buildCourseMaterialSections(clientCourseMaterial: unknown): ExportSection[] {
  const sections: ExportSection[] = [];
  const mat = clientCourseMaterial && typeof clientCourseMaterial === 'object'
    ? (clientCourseMaterial as Record<string, unknown>)
    : {};

  // 1. Computer MCQ Test Sets & Sample / PDF Questions
  const mcqRows: string[][] = [];
  const pdfTests = Array.isArray(mat.pdfMcqTests) ? mat.pdfMcqTests : [];
  for (const rawSet of pdfTests.slice(0, 50)) {
    if (!rawSet || typeof rawSet !== 'object') continue;
    const s = rawSet as Record<string, unknown>;
    const qs = Array.isArray(s.questions) ? s.questions : [];
    mcqRows.push([
      cleanCell(s.id, 40),
      cleanCell(s.title, 100),
      `${qs.length || cleanCell(s.questionCount, 10)} MCQs`,
      `${cleanCell(s.durationMinutes ?? s.duration, 10) || '15'} Min`,
      'Mixed Topics (PDF Converted)',
      cleanCell(s.sourceFile, 80) || 'Admin PDF Upload',
    ]);
  }

  const cmsMcqs = Array.isArray(mat.mcqTests) ? mat.mcqTests : [];
  for (const raw of cmsMcqs.slice(0, 50)) {
    if (!raw || typeof raw !== 'object') continue;
    const m = raw as Record<string, unknown>;
    mcqRows.push([
      cleanCell(m.id, 30),
      cleanCell(m.title, 80),
      `${cleanCell(m.questions, 10) || '30'} MCQs`,
      `${cleanCell(m.duration, 10) || '15'} Min`,
      cleanCell(m.sampleTopic, 60) || 'Computer Fundamentals',
      cleanCell(m.sampleQuestion, 180) || 'Standard RM-Vidya Computer MCQ Bank',
    ]);
  }

  if (mcqRows.length === 0) {
    mcqRows.push([
      '—',
      'No Admin-Uploaded Computer MCQ Tests Yet',
      '0 MCQs',
      '—',
      '—',
      'Upload PDF, Excel, CSV, DOC, or JPG from Admin Control Panel',
    ]);
  }

  sections.push({
    title: 'Course Material — Computer MCQ Test Banks',
    sheetName: 'Computer MCQs',
    headers: ['Set ID', 'Test Title', 'Questions', 'Duration', 'Topic Coverage', 'Sample Question / Source'],
    rows: mcqRows,
  });

  // 2. Typing & Stenography Material
  const skillRows: string[][] = [];
  const typingTests = Array.isArray(mat.typingTests) ? mat.typingTests : [];
  for (const raw of typingTests.slice(0, 50)) {
    if (!raw || typeof raw !== 'object') continue;
    const t = raw as Record<string, unknown>;
    skillRows.push([
      'Typing Test',
      cleanCell(t.title, 80),
      cleanCell(t.lang, 40) || 'English / Hindi',
      cleanCell(t.diff, 24) || 'Moderate',
      cleanCell(t.duration, 24) || '15 Min',
      cleanCell(t.body, 220),
    ]);
  }

  const stenoTests = Array.isArray(mat.stenoTests) ? mat.stenoTests : [];
  for (const raw of stenoTests.slice(0, 50)) {
    if (!raw || typeof raw !== 'object') continue;
    const st = raw as Record<string, unknown>;
    skillRows.push([
      'Stenography Dictation',
      cleanCell(st.title, 80),
      cleanCell(st.lang, 40) || 'English / Hindi',
      cleanCell(st.speed, 24) || '80 WPM',
      cleanCell(st.duration, 24) || '10 Min',
      cleanCell(st.transcript ?? st.body, 220),
    ]);
  }

  if (skillRows.length === 0) {
    skillRows.push(
      ['Typing Test', 'Passage #01 • Preamble of Indian Constitution', 'English / Hindi', 'Easy', '15 Min', 'Official SSC, HSSC & High Court typing speed drill passage.'],
      ['Typing Test', 'Passage #04 • Public Administration & Digital Governance', 'English / Hindi', 'Moderate', '15 Min', 'Government clerical drafting & digital governance passage.'],
      ['Stenography Dictation', 'Track #03 • Parliamentary Proceedings', 'English Steno', '80 WPM', '10 Min', 'SSC Stenographer Grade D parliamentary dictation passage.'],
      ['Stenography Dictation', 'Track #05 • High Court Legal Dictation', 'English / Hindi', '100 WPM', '10 Min', 'Punjab & Haryana / Delhi High Court judicial dictation passage.']
    );
  }

  sections.push({
    title: 'Course Material — Typing Passages & Stenography Dictations',
    sheetName: 'Typing & Steno',
    headers: ['Course Type', 'Title', 'Language', 'Level / Speed', 'Duration', 'Passage / Transcript Excerpt'],
    rows: skillRows,
  });

  // 3. Detailed PDF MCQ Questions (if Admin uploaded any Computer MCQ PDFs)
  const pdfQuestionRows: string[][] = [];
  for (const rawSet of pdfTests.slice(0, 15)) {
    if (!rawSet || typeof rawSet !== 'object') continue;
    const s = rawSet as Record<string, unknown>;
    const setTitle = cleanCell(s.title, 60);
    const qs = Array.isArray(s.questions) ? s.questions : [];
    qs.slice(0, 30).forEach((qRaw, idx) => {
      if (!qRaw || typeof qRaw !== 'object') return;
      const q = qRaw as Record<string, unknown>;
      const opts = Array.isArray(q.options) ? q.options.map((o) => cleanCell(o, 60)) : [];
      const ansIdx = Number(q.answer);
      const ansLetter = ['A', 'B', 'C', 'D'][ansIdx] || 'A';
      pdfQuestionRows.push([
        setTitle,
        `Q${idx + 1}`,
        cleanCell(q.topic, 40) || 'Mixed',
        cleanCell(q.text ?? q.question, 200),
        opts.map((o, i) => `(${['A', 'B', 'C', 'D'][i]}) ${o}`).join(' | '),
        `${ansLetter}: ${opts[ansIdx] || ''}`,
      ]);
    });
  }

  if (pdfQuestionRows.length > 0) {
    sections.push({
      title: 'Uploaded PDF Computer MCQ Bank (30-30 Mixed-Topic Sets)',
      sheetName: 'PDF MCQ Bank',
      headers: ['Set', 'Q#', 'Topic', 'Question', 'Options', 'Correct Answer'],
      rows: pdfQuestionRows,
    });
  }

  return sections;
}

async function collectSections(
  dataset: ExportDataset,
  body: ExportRequestBody
): Promise<{ reportTitle: string; sections: ExportSection[] }> {
  const sections: ExportSection[] = [];

  if (dataset === 'candidates' || dataset === 'all') {
    sections.push({
      title: 'RM-Vidya Registered Candidates & Group Enrollment Roster',
      sheetName: 'Candidates',
      headers: [
        'Candidate ID',
        'Full Name',
        'WhatsApp Phone',
        'Email',
        'Course Track',
        'Validity',
        'Expiry',
        'Status',
        'WhatsApp Group',
        'Telegram Group',
      ],
      rows: mergeCandidates(body.clientCandidates),
    });
  }

  if (dataset === 'govt-jobs' || dataset === 'all') {
    const govt = await getGovtUpdates(false);

    sections.push({
      title: 'Live Govt. Job Notifications (Auto-Updated)',
      sheetName: 'Govt Job Alerts',
      headers: ['Department', 'Notification Title', 'Published Date', 'Source', 'Official Dept. Website'],
      rows: govt.notifications.map((n) => [
        n.department,
        n.title,
        n.publishedAt,
        n.source,
        n.officialPortalUrl,
      ]),
    });

    sections.push({
      title: 'Issued Admit Cards (Live Download Links)',
      sheetName: 'Admit Cards',
      headers: ['Department', 'Admit Card Update', 'Published Date', 'Source', 'Official Download Portal'],
      rows: govt.admitCards.map((a) => [
        a.department,
        a.title,
        a.publishedAt,
        a.source,
        a.officialPortalUrl,
      ]),
    });

    sections.push({
      title: 'Declared Exam Results & Cutoffs',
      sheetName: 'Exam Results',
      headers: ['Department', 'Result Announcement', 'Published Date', 'Source', 'Official Result Portal'],
      rows: govt.results.map((r) => [
        r.department,
        r.title,
        r.publishedAt,
        r.source,
        r.officialPortalUrl,
      ]),
    });
  }

  if (dataset === 'course-material' || dataset === 'all') {
    sections.push(...buildCourseMaterialSections(body.clientCourseMaterial));
  }

  const titleMap: Record<ExportDataset, string> = {
    candidates: 'RM-Vidya Registered Candidates Report',
    'govt-jobs': 'RM-Vidya Live Govt. Jobs, Admit Cards & Results Report',
    'course-material': 'RM-Vidya Course Material & Test Bank Export',
    all: 'RM-Vidya Complete Portal Master Data Export',
  };

  return { reportTitle: titleMap[dataset], sections };
}

async function generateExcelBuffer(reportTitle: string, sections: ExportSection[]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'RM-Vidya Admin Portal';
  wb.created = new Date();

  for (const section of sections) {
    const safeSheet = section.sheetName.replace(/[\\/*?:[\]]/g, '').slice(0, 31) || 'Sheet';
    const ws = wb.addWorksheet(safeSheet);

    // Title Row
    const titleRow = ws.addRow([`${reportTitle} — ${section.title}`]);
    titleRow.font = { bold: true, size: 13, color: { argb: 'FF1B3B4B' } };
    ws.addRow([`Generated by RM-Vidya Portal on ${new Date().toLocaleString('en-IN')}`]);
    ws.addRow([]);

    // Header Row
    const headerRow = ws.addRow(section.headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B3B4B' } };
      cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE8B647' } },
        bottom: { style: 'medium', color: { argb: 'FFE8B647' } },
      };
    });
    headerRow.height = 24;

    // Data Rows
    section.rows.forEach((r, idx) => {
      const row = ws.addRow(r.map((val) => safeSpreadsheetValue(val)));
      row.eachCell((cell) => {
        cell.alignment = { vertical: 'top', wrapText: true };
        if (idx % 2 === 1) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF7F3EA' } };
        }
      });
    });

    // Auto column widths
    section.headers.forEach((h, i) => {
      const col = ws.getColumn(i + 1);
      const maxLen = Math.max(
        h.length,
        ...section.rows.slice(0, 40).map((r) => (r[i] || '').length)
      );
      col.width = Math.min(48, Math.max(14, maxLen + 4));
    });
  }

  const arr = await wb.xlsx.writeBuffer();
  return Buffer.from(arr);
}

async function generateDocxBuffer(reportTitle: string, sections: ExportSection[]): Promise<Buffer> {
  const children: Array<Paragraph | Table> = [
    new Paragraph({
      text: reportTitle,
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.LEFT,
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `RM-Vidya Official Portal (Sector 19, Panchkula • +91 9992502807)  |  Generated: ${new Date().toLocaleString('en-IN')}`,
          size: 18,
          color: '555555',
          italics: true,
        }),
      ],
      spacing: { after: 280 },
    }),
  ];

  for (const section of sections) {
    children.push(
      new Paragraph({
        text: `${section.title} (${section.rows.length} records)`,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 },
      })
    );

    const headerCells = section.headers.map(
      (h) =>
        new TableCell({
          shading: { fill: '1B3B4B', type: ShadingType.CLEAR, color: 'auto' },
          children: [
            new Paragraph({
              children: [new TextRun({ text: cleanCell(h, 80), bold: true, color: 'FFFFFF', size: 18 })],
            }),
          ],
        })
    );

    const dataRows = (section.rows.length ? section.rows : [section.headers.map(() => 'No records')]).map(
      (r, idx) =>
        new TableRow({
          children: r.map(
            (val) =>
              new TableCell({
                shading:
                  idx % 2 === 1
                    ? { fill: 'F7F3EA', type: ShadingType.CLEAR, color: 'auto' }
                    : undefined,
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: cleanCell(val, 260) || '—', size: 17 })],
                  }),
                ],
              })
          ),
        })
    );

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 4, color: 'C89B3C' },
          bottom: { style: BorderStyle.SINGLE, size: 4, color: 'C89B3C' },
          left: { style: BorderStyle.SINGLE, size: 2, color: 'CCCCCC' },
          right: { style: BorderStyle.SINGLE, size: 2, color: 'CCCCCC' },
          insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: 'E2DCD0' },
          insideVertical: { style: BorderStyle.SINGLE, size: 2, color: 'E2DCD0' },
        },
        rows: [new TableRow({ tableHeader: true, children: headerCells }), ...dataRows],
      })
    );
  }

  const doc = new Document({
    creator: 'RM-Vidya Admin Portal',
    title: reportTitle,
    sections: [{ children }],
  });

  return Packer.toBuffer(doc);
}

async function generatePdfBuffer(reportTitle: string, sections: ExportSection[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40, bufferPages: true });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header Banner
    doc.rect(0, 0, doc.page.width, 72).fill('#1B3B4B');
    doc.fillColor('#E8B647').font('Helvetica-Bold').fontSize(18).text('RM-Vidya', 40, 18);
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(12).text(reportTitle, 40, 40);
    doc
      .fillColor('#DCE6EA')
      .font('Helvetica')
      .fontSize(8.5)
      .text(`Sector 19, Panchkula • +91 9992502807  |  Generated: ${new Date().toLocaleString('en-IN')}`, 40, 56);

    doc.y = 90;

    for (const section of sections) {
      if (doc.y > doc.page.height - 110) doc.addPage();

      doc
        .fillColor('#1B3B4B')
        .font('Helvetica-Bold')
        .fontSize(12.5)
        .text(`${section.title} (${section.rows.length})`, 40, doc.y);
      doc
        .moveTo(40, doc.y + 2)
        .lineTo(doc.page.width - 40, doc.y + 2)
        .strokeColor('#E8B647')
        .lineWidth(1.5)
        .stroke();
      doc.moveDown(0.6);

      if (!section.rows.length) {
        doc.fillColor('#666666').font('Helvetica').fontSize(9.5).text('No records available.');
        doc.moveDown(0.8);
        continue;
      }

      section.rows.forEach((row, idx) => {
        if (doc.y > doc.page.height - 90) doc.addPage();

        const lead = `${idx + 1}. ${cleanCell(row[0], 70)} — ${cleanCell(row[1], 140)}`;
        doc.fillColor('#142934').font('Helvetica-Bold').fontSize(9.5).text(lead, 44, doc.y, {
          width: doc.page.width - 88,
        });

        const details = section.headers
          .slice(2)
          .map((h, i) => `${h}: ${cleanCell(row[i + 2], 140) || '—'}`)
          .join('  |  ');

        if (details) {
          doc.fillColor('#44545E').font('Helvetica').fontSize(8.5).text(details, 52, doc.y, {
            width: doc.page.width - 96,
          });
        }
        doc.moveDown(0.45);
      });

      doc.moveDown(0.6);
    }

    // Add page numbers
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      doc
        .fillColor('#777777')
        .font('Helvetica')
        .fontSize(8)
        .text(`RM-Vidya Official Export • Page ${i + 1} of ${range.count}`, 40, doc.page.height - 28, {
          align: 'center',
          width: doc.page.width - 80,
        });
    }

    doc.end();
  });
}

function generateCsvBuffer(reportTitle: string, sections: ExportSection[]): Buffer {
  const lines: string[] = [escapeCsvCell(reportTitle), escapeCsvCell(`Generated: ${new Date().toLocaleString('en-IN')}`), ''];

  for (const section of sections) {
    lines.push(escapeCsvCell(`=== ${section.title} ===`));
    lines.push(section.headers.map(escapeCsvCell).join(','));
    for (const row of section.rows) {
      lines.push(row.map(escapeCsvCell).join(','));
    }
    lines.push('');
  }

  // UTF-8 BOM for clean Excel Hindi/₹ rendering
  return Buffer.from('\uFEFF' + lines.join('\r\n'), 'utf8');
}

export async function buildAdminExportFile(body: ExportRequestBody): Promise<{
  buffer: Buffer;
  contentType: string;
  filename: string;
}> {
  const allowedDatasets: ExportDataset[] = ['candidates', 'govt-jobs', 'course-material', 'all'];
  const allowedFormats: ExportFormat[] = ['docx', 'xlsx', 'pdf', 'csv'];

  const dataset: ExportDataset = allowedDatasets.includes(body.dataset as ExportDataset)
    ? (body.dataset as ExportDataset)
    : 'all';
  const format: ExportFormat = allowedFormats.includes(body.format as ExportFormat)
    ? (body.format as ExportFormat)
    : 'xlsx';

  const { reportTitle, sections } = await collectSections(dataset, body);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const baseName = `RM-Vidya-${dataset}-${dateStamp}`;

  if (format === 'docx') {
    return {
      buffer: await generateDocxBuffer(reportTitle, sections),
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      filename: `${baseName}.docx`,
    };
  }
  if (format === 'xlsx') {
    return {
      buffer: await generateExcelBuffer(reportTitle, sections),
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      filename: `${baseName}.xlsx`,
    };
  }
  if (format === 'pdf') {
    return {
      buffer: await generatePdfBuffer(reportTitle, sections),
      contentType: 'application/pdf',
      filename: `${baseName}.pdf`,
    };
  }
  return {
    buffer: generateCsvBuffer(reportTitle, sections),
    contentType: 'text/csv; charset=utf-8',
    filename: `${baseName}.csv`,
  };
}
