/**
 * RM-Vidya Interactive MS-Office Practical Learning Lab
 * 100% Hands-On Step-by-Step Practical Simulators for:
 *  - MS-Word (8 document formatting & CPT practical tasks)
 *  - MS-Excel (8 live spreadsheet, formula & chart practical tasks)
 *  - MS-PowerPoint (8 slide layout, design, transition & slideshow practical tasks)
 */

(function () {
  const STORAGE_KEY = 'rmvidya_msoffice_practical_v1';

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /* ============================================================================
   * 1. MS-WORD PRACTICAL SIMULATOR DATA & 8 HANDS-ON TASKS
   * ========================================================================== */
  function createWordBaseDoc() {
    return {
      activeBlock: 'title',
      title: {
        text: 'Office Notice Draft',
        font: 'Calibri',
        size: 12,
        bold: false,
        italic: false,
        underline: false,
        align: 'left',
        color: '#1A1E21',
        highlight: false,
      },
      subject: {
        text: 'Subject: Annual Computer Proficiency & Skill Examination 2026',
        font: 'Calibri',
        size: 12,
        bold: true,
        italic: false,
        underline: false,
        align: 'left',
        color: '#1A1E21',
        highlight: false,
      },
      body: {
        text: 'All enrolled candidates are hereby informed that the practical assessment for MS-Office Word, Excel, and PowerPoint will be conducted in the computer laboratory. Candidates must format official notices accurately, verify spreadsheet formulas, and prepare clean presentation slides within the allotted examination time.',
        font: 'Calibri',
        size: 11,
        bold: false,
        italic: false,
        underline: false,
        align: 'left',
        lineSpacing: '1.15',
        color: '#1A1E21',
        highlight: false,
      },
      list: {
        items: [
          'Report to the Computer Lab 15 minutes before the scheduled batch.',
          'Carry your printed RM-Vidya Admit Card and valid Photo ID.',
          'Save your formatted document before clicking final submission.',
        ],
        type: 'none',
        font: 'Calibri',
        size: 11,
      },
      table: {
        inserted: false,
        edited: false,
        rows: [
          ['Roll No', 'Candidate Name', 'Batch Time'],
          ['RMV-101', 'Ananya Sharma', '10:00 AM'],
          ['RMV-102', 'Rohan Verma', '11:30 AM'],
        ],
      },
      headerFooter: {
        enabled: false,
        headerText: '',
        pageNumber: false,
      },
      page: {
        orientation: 'portrait',
        margins: 'normal',
        border: false,
      },
    };
  }

  const WORD_STEPS = [
    {
      id: 'word-1',
      step: 1,
      title: 'Type, Bold & Center Official Title',
      summary: 'Format the top document heading like an official circular.',
      hint: 'Click the top Heading box inside the A4 page, type a heading (e.g. GOVERNMENT OF INDIA or RM-VIDYA OFFICE NOTICE), set Font Size to 18 pt, click B (Bold), and click Center Align.',
      initDoc() {
        return createWordBaseDoc();
      },
      checks(doc) {
        const cleanTitle = doc.title.text.trim();
        return [
          {
            label: 'Edit Heading text (change from default draft)',
            done: cleanTitle.length >= 6 && cleanTitle.toLowerCase() !== 'office notice draft',
          },
          { label: 'Apply Bold (B or Ctrl+B) on Heading', done: doc.title.bold },
          { label: 'Set Heading Font Size to 18 pt or larger', done: Number(doc.title.size) >= 18 },
          { label: 'Align Heading to Center', done: doc.title.align === 'center' },
        ];
      },
    },
    {
      id: 'word-2',
      step: 2,
      title: 'Body Font Family & Justify Alignment',
      summary: 'Apply Times New Roman 12 pt and Justify margins to the body.',
      hint: 'Click the main Body Paragraph on the A4 sheet, select Times New Roman from the Font dropdown, set Font Size to 12 pt, and click Justify Align.',
      initDoc() {
        const d = createWordBaseDoc();
        d.activeBlock = 'body';
        d.title.text = 'RM-VIDYA OFFICE NOTICE';
        d.title.bold = true;
        d.title.size = 18;
        d.title.align = 'center';
        return d;
      },
      checks(doc) {
        return [
          { label: 'Select Times New Roman font on Body Paragraph', done: doc.body.font === 'Times New Roman' },
          { label: 'Set Body Font Size to 12 pt', done: Number(doc.body.size) === 12 },
          { label: 'Apply Justify alignment on Body Paragraph', done: doc.body.align === 'justify' },
        ];
      },
    },
    {
      id: 'word-3',
      step: 3,
      title: 'Underline Subject & Set 1.5 Line Spacing',
      summary: 'Highlight the official Subject line and widen paragraph spacing.',
      hint: 'First click the Subject line and click U (Underline). Then click the Body Paragraph and change Line Spacing to 1.5.',
      initDoc() {
        const d = createWordBaseDoc();
        d.activeBlock = 'subject';
        d.title.text = 'RM-VIDYA OFFICE NOTICE';
        d.title.bold = true;
        d.title.size = 18;
        d.title.align = 'center';
        d.body.font = 'Times New Roman';
        d.body.size = 12;
        d.body.align = 'justify';
        return d;
      },
      checks(doc) {
        return [
          { label: 'Apply Underline (U) on the Subject line', done: doc.subject.underline },
          { label: 'Set Body Paragraph Line Spacing to 1.5', done: String(doc.body.lineSpacing) === '1.5' },
        ];
      },
    },
    {
      id: 'word-4',
      step: 4,
      title: 'Create a Numbered Instruction List',
      summary: 'Convert plain instruction lines into a structured 1, 2, 3 list.',
      hint: 'Click the 3 Candidate Instructions lines on the page, then click the Numbered List (1, 2, 3) button on the Ribbon.',
      initDoc() {
        const d = createWordBaseDoc();
        d.activeBlock = 'list';
        d.title.text = 'RM-VIDYA OFFICE NOTICE';
        d.title.bold = true;
        d.title.size = 18;
        d.title.align = 'center';
        d.subject.underline = true;
        d.body.font = 'Times New Roman';
        d.body.size = 12;
        d.body.align = 'justify';
        d.body.lineSpacing = '1.5';
        return d;
      },
      checks(doc) {
        return [
          { label: 'Select the Candidate Instructions block', done: doc.activeBlock === 'list' || doc.list.type === 'number' },
          { label: 'Apply Numbered List (1. 2. 3.) formatting', done: doc.list.type === 'number' },
        ];
      },
    },
    {
      id: 'word-5',
      step: 5,
      title: 'Insert & Edit a 3×3 Schedule Table',
      summary: 'Insert an official batch schedule table and update a cell.',
      hint: 'Click Insert Table (3×3) on the Ribbon. Then click inside any table cell and edit/type a value (such as changing a candidate name or batch time).',
      initDoc() {
        const d = createWordBaseDoc();
        d.activeBlock = 'body';
        d.title.text = 'EXAMINATION SCHEDULE TABLE';
        d.title.bold = true;
        d.title.size = 18;
        d.title.align = 'center';
        d.list.type = 'number';
        return d;
      },
      checks(doc) {
        return [
          { label: 'Click Insert Table (3×3) on the Ribbon', done: doc.table.inserted },
          { label: 'Edit any cell inside the inserted table', done: doc.table.inserted && doc.table.edited },
        ];
      },
    },
    {
      id: 'word-6',
      step: 6,
      title: 'Add Header Text & Footer Page Number',
      summary: 'Configure official running header and automatic page numbering.',
      hint: 'Click Header & Footer on the Ribbon, type an official header title (e.g. RM-Vidya Circular) in the top Header input, and click Page Number ON.',
      initDoc() {
        const d = createWordBaseDoc();
        d.title.text = 'OFFICE MEMORANDUM';
        d.title.bold = true;
        d.title.size = 18;
        d.title.align = 'center';
        d.body.align = 'justify';
        return d;
      },
      checks(doc) {
        return [
          { label: 'Enable Header & Footer section', done: doc.headerFooter.enabled },
          { label: 'Type Header text (at least 5 characters)', done: doc.headerFooter.enabled && doc.headerFooter.headerText.trim().length >= 5 },
          { label: 'Turn ON Page Number in Footer', done: doc.headerFooter.enabled && doc.headerFooter.pageNumber },
        ];
      },
    },
    {
      id: 'word-7',
      step: 7,
      title: 'Page Setup: Landscape & Narrow Margins',
      summary: 'Adjust page layout for wide tabular reports and certificates.',
      hint: 'Use the Layout controls on the Ribbon: switch Orientation to Landscape and set Margins to Narrow (0.5").',
      initDoc() {
        const d = createWordBaseDoc();
        d.title.text = 'WIDE ATTENDANCE REGISTER';
        d.title.bold = true;
        d.title.size = 18;
        d.title.align = 'center';
        d.table.inserted = true;
        return d;
      },
      checks(doc) {
        return [
          { label: 'Change Page Orientation to Landscape', done: doc.page.orientation === 'landscape' },
          { label: 'Set Page Margins to Narrow (0.5")', done: doc.page.margins === 'narrow' },
        ];
      },
    },
    {
      id: 'word-8',
      step: 8,
      title: 'Full Govt. Exam CPT Formatting Challenge',
      summary: 'Complete all 5 standard SSC/HSSC MS-Word practical checks together.',
      hint: '1) Bold + Center Title (≥14 pt). 2) Body: Times New Roman + Justify + 1.5 Spacing. 3) Insert Table (3×3). 4) Enable Page Border.',
      initDoc() {
        return createWordBaseDoc();
      },
      checks(doc) {
        return [
          { label: 'Title is Bold, Centered & at least 14 pt', done: doc.title.bold && doc.title.align === 'center' && Number(doc.title.size) >= 14 },
          { label: 'Body uses Times New Roman font', done: doc.body.font === 'Times New Roman' },
          { label: 'Body is Justified with 1.5 Line Spacing', done: doc.body.align === 'justify' && String(doc.body.lineSpacing) === '1.5' },
          { label: '3×3 Table is inserted in the document', done: doc.table.inserted },
          { label: 'Page Border is enabled on the A4 sheet', done: doc.page.border },
        ];
      },
    },
  ];

  /* ============================================================================
   * 2. MS-EXCEL PRACTICAL SIMULATOR DATA, FORMULA ENGINE & 8 HANDS-ON TASKS
   * ========================================================================== */
  const EXCEL_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
  const EXCEL_ROWS = 7;

  function cellKey(colIdx, rowNum) {
    return EXCEL_COLS[colIdx] + String(rowNum);
  }

  function parseCellRef(ref) {
    const m = /^([A-F])([1-7])$/i.exec(ref.trim());
    if (!m) return null;
    return { col: EXCEL_COLS.indexOf(m[1].toUpperCase()), row: parseInt(m[2], 10), key: m[1].toUpperCase() + m[2] };
  }

  function expandRange(rangeStr) {
    const parts = rangeStr.split(':');
    if (parts.length !== 2) return [];
    const start = parseCellRef(parts[0]);
    const end = parseCellRef(parts[1]);
    if (!start || !end) return [];
    const keys = [];
    const cMin = Math.min(start.col, end.col);
    const cMax = Math.max(start.col, end.col);
    const rMin = Math.min(start.row, end.row);
    const rMax = Math.max(start.row, end.row);
    for (let r = rMin; r <= rMax; r += 1) {
      for (let c = cMin; c <= cMax; c += 1) {
        keys.push(cellKey(c, r));
      }
    }
    return keys;
  }

  function splitArgs(argStr) {
    const out = [];
    let curr = '';
    let inQuotes = false;
    let depth = 0;
    for (let i = 0; i < argStr.length; i += 1) {
      const ch = argStr[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
        curr += ch;
      } else if (!inQuotes && ch === '(') {
        depth += 1;
        curr += ch;
      } else if (!inQuotes && ch === ')') {
        depth -= 1;
        curr += ch;
      } else if (!inQuotes && depth === 0 && ch === ',') {
        out.push(curr.trim());
        curr = '';
      } else {
        curr += ch;
      }
    }
    if (curr.trim() !== '') out.push(curr.trim());
    return out;
  }

  function evaluateExcelSheet(sheet) {
    const computed = {};
    // Initialize non-formula values
    for (let r = 1; r <= EXCEL_ROWS; r += 1) {
      for (let c = 0; c < EXCEL_COLS.length; c += 1) {
        const k = cellKey(c, r);
        const raw = (sheet.cells[k] && sheet.cells[k].raw) || '';
        if (!String(raw).trim().startsWith('=')) {
          const trimmed = String(raw).trim();
          const num = trimmed !== '' && !Number.isNaN(Number(trimmed)) ? Number(trimmed) : trimmed;
          computed[k] = num;
        } else {
          computed[k] = 0;
        }
      }
    }

    function getNumericValues(argsStr) {
      const nums = [];
      splitArgs(argsStr).forEach((part) => {
        if (part.includes(':')) {
          expandRange(part).forEach((k) => {
            const v = Number(computed[k]);
            if (!Number.isNaN(v) && computed[k] !== '') nums.push(v);
          });
        } else {
          const ref = parseCellRef(part);
          if (ref) {
            const v = Number(computed[ref.key]);
            if (!Number.isNaN(v) && computed[ref.key] !== '') nums.push(v);
          } else {
            const v = Number(part);
            if (!Number.isNaN(v)) nums.push(v);
          }
        }
      });
      return nums;
    }

    function evalExpr(expr) {
      const clean = expr.trim();
      const upper = clean.toUpperCase();

      // IF(condition, trueVal, falseVal)
      if (upper.startsWith('IF(') && clean.endsWith(')')) {
        const inner = clean.slice(3, -1);
        const args = splitArgs(inner);
        if (args.length >= 2) {
          const condMatch = /^(.+?)(>=|<=|!=|<>|=|>|<)(.+)$/.exec(args[0]);
          if (condMatch) {
            const leftVal = evalExpr(condMatch[1]);
            const op = condMatch[2];
            const rightVal = evalExpr(condMatch[3]);
            const lNum = Number(leftVal);
            const rNum = Number(rightVal);
            const useNum = !Number.isNaN(lNum) && !Number.isNaN(rNum) && leftVal !== '' && rightVal !== '';
            const a = useNum ? lNum : String(leftVal);
            const b = useNum ? rNum : String(rightVal);
            let ok = false;
            if (op === '>=') ok = a >= b;
            else if (op === '<=') ok = a <= b;
            else if (op === '>') ok = a > b;
            else if (op === '<') ok = a < b;
            else if (op === '=') ok = a === b;
            else if (op === '!=' || op === '<>') ok = a !== b;
            const chosen = ok ? args[1] : args[2] !== undefined ? args[2] : false;
            return evalExpr(String(chosen));
          }
        }
        return '#ERR';
      }

      // Quoted string literal
      if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
        return clean.slice(1, -1);
      }

      // SUM / AVERAGE / MAX / MIN / COUNT
      const fnMatch = /^(SUM|AVERAGE|AVG|MAX|MIN|COUNT)\((.+)\)$/i.exec(clean);
      if (fnMatch) {
        const fn = fnMatch[1].toUpperCase();
        const nums = getNumericValues(fnMatch[2]);
        if (!nums.length) return 0;
        if (fn === 'SUM') return nums.reduce((acc, n) => acc + n, 0);
        if (fn === 'AVERAGE' || fn === 'AVG') return Number((nums.reduce((acc, n) => acc + n, 0) / nums.length).toFixed(2));
        if (fn === 'MAX') return Math.max(...nums);
        if (fn === 'MIN') return Math.min(...nums);
        if (fn === 'COUNT') return nums.length;
      }

      // Single cell ref
      const singleRef = parseCellRef(clean);
      if (singleRef) {
        return computed[singleRef.key] !== undefined ? computed[singleRef.key] : 0;
      }

      // Numeric literal
      if (clean !== '' && !Number.isNaN(Number(clean))) {
        return Number(clean);
      }

      // Arithmetic expression with cell refs (e.g., B2*C2, B2+C2+D2, E2/3)
      const replaced = clean.replace(/\b([A-F][1-7])\b/gi, (_, r) => {
        const v = Number(computed[r.toUpperCase()]);
        return Number.isNaN(v) ? '0' : String(v);
      });
      if (/^[0-9+\-*/().\s]+$/.test(replaced)) {
        try {
          const val = Function('"use strict"; return (' + replaced + ');')();
          if (typeof val === 'number' && Number.isFinite(val)) {
            return Number(val.toFixed(2));
          }
        } catch (_) {
          return '#ERR';
        }
      }
      return '#NAME?';
    }

    // 3 evaluation passes to resolve chained formulas
    for (let pass = 0; pass < 3; pass += 1) {
      for (let r = 1; r <= EXCEL_ROWS; r += 1) {
        for (let c = 0; c < EXCEL_COLS.length; c += 1) {
          const k = cellKey(c, r);
          const raw = (sheet.cells[k] && sheet.cells[k].raw) || '';
          if (String(raw).trim().startsWith('=')) {
            computed[k] = evalExpr(String(raw).trim().slice(1));
          }
        }
      }
    }

    return computed;
  }

  function createMarksSheet() {
    const cells = {};
    const seed = {
      A1: { raw: 'Student', bold: true, fill: true },
      B1: { raw: 'Word', bold: true, fill: true },
      C1: { raw: 'Excel', bold: true, fill: true },
      D1: { raw: 'PPT', bold: true, fill: true },
      E1: { raw: 'Total', bold: true, fill: true },
      F1: { raw: 'Result', bold: true, fill: true },

      A2: { raw: 'Ananya' }, B2: { raw: '85' }, C2: { raw: '90' }, D2: { raw: '80' }, E2: { raw: '' }, F2: { raw: '' },
      A3: { raw: 'Rohan' },  B3: { raw: '74' }, C3: { raw: '68' }, D3: { raw: '72' }, E3: { raw: '' }, F3: { raw: '' },
      A4: { raw: 'Simran' }, B4: { raw: '92' }, C4: { raw: '88' }, D4: { raw: '84' }, E4: { raw: '' }, F4: { raw: '' },
      A5: { raw: 'Karan' },  B5: { raw: '64' }, C5: { raw: '66' }, D5: { raw: '68' }, E5: { raw: '' }, F5: { raw: '' },

      A6: { raw: 'Grand Total', bold: true },
      A7: { raw: 'Summary', bold: true },
    };
    for (let r = 1; r <= EXCEL_ROWS; r += 1) {
      for (let c = 0; c < EXCEL_COLS.length; c += 1) {
        const k = cellKey(c, r);
        const s = seed[k] || {};
        cells[k] = {
          raw: s.raw || '',
          bold: Boolean(s.bold),
          fill: Boolean(s.fill),
          currency: false,
          percent: false,
          border: r <= 5,
        };
      }
    }
    return {
      activeCell: 'E2',
      mergedTitleRow: false,
      sortedDesc: false,
      chartInserted: false,
      cells,
    };
  }

  function createInvoiceSheet() {
    const cells = {};
    const seed = {
      A1: { raw: 'Item Name', bold: true, fill: true },
      B1: { raw: 'Qty', bold: true, fill: true },
      C1: { raw: 'Rate', bold: true, fill: true },
      D1: { raw: 'Amount', bold: true, fill: true },
      E1: { raw: 'Dept', bold: true, fill: true },
      F1: { raw: 'Status', bold: true, fill: true },

      A2: { raw: 'A4 Paper Ream' }, B2: { raw: '5' }, C2: { raw: '320' }, D2: { raw: '' }, E2: { raw: 'Admin' }, F2: { raw: 'Approved' },
      A3: { raw: 'Printer Toner' }, B3: { raw: '2' }, C3: { raw: '1450' }, D3: { raw: '=B3*C3' }, E3: { raw: 'Lab' }, F3: { raw: 'Approved' },
      A4: { raw: 'USB Keyboard' },  B4: { raw: '4' }, C4: { raw: '550' }, D4: { raw: '=B4*C4' }, E4: { raw: 'Lab' }, F4: { raw: 'Approved' },

      A5: { raw: 'Total Bill', bold: true }, D5: { raw: '' },
    };
    for (let r = 1; r <= EXCEL_ROWS; r += 1) {
      for (let c = 0; c < EXCEL_COLS.length; c += 1) {
        const k = cellKey(c, r);
        const s = seed[k] || {};
        cells[k] = {
          raw: s.raw || '',
          bold: Boolean(s.bold),
          fill: Boolean(s.fill),
          currency: k === 'C2' || k === 'C3' || k === 'C4' || k === 'D3' || k === 'D4',
          percent: false,
          border: r <= 5 && c <= 3,
        };
      }
    }
    return {
      activeCell: 'D2',
      mergedTitleRow: false,
      sortedDesc: false,
      chartInserted: false,
      cells,
    };
  }

  const EXCEL_STEPS = [
    {
      id: 'excel-1',
      step: 1,
      title: 'Title Header: Merge & Center + Bold + Fill',
      summary: 'Design a clean report title banner across the top row.',
      hint: 'Click cell A1, type "Student Marks Report" in the Formula Bar and press Enter. Then click Merge & Center, Bold, and Header Fill on the Ribbon.',
      initSheet() {
        const s = createMarksSheet();
        s.activeCell = 'A1';
        s.cells.A1.raw = '';
        s.cells.A1.bold = false;
        s.cells.A1.fill = false;
        s.cells.B1.raw = ''; s.cells.B1.fill = false;
        s.cells.C1.raw = ''; s.cells.C1.fill = false;
        s.cells.D1.raw = ''; s.cells.D1.fill = false;
        s.cells.E1.raw = ''; s.cells.E1.fill = false;
        s.cells.F1.raw = ''; s.cells.F1.fill = false;
        return s;
      },
      checks(sheet) {
        const titleText = String(sheet.cells.A1.raw || '').trim();
        return [
          { label: 'Enter a Report Title in cell A1 (≥ 5 characters)', done: titleText.length >= 5 },
          { label: 'Click Merge & Center for Row 1 banner', done: sheet.mergedTitleRow },
          { label: 'Apply Bold and Header Fill color to A1', done: sheet.cells.A1.bold && sheet.cells.A1.fill },
        ];
      },
    },
    {
      id: 'excel-2',
      step: 2,
      title: 'Calculate Row Total with =SUM(B2:D2)',
      summary: 'Use the SUM function to total a candidate’s 3 subject scores.',
      hint: 'Click cell E2, type =SUM(B2:D2) in the Formula Bar (or click the AutoSum Σ button) and press Enter. Result must equal 255.',
      initSheet() {
        return createMarksSheet();
      },
      checks(sheet, computed) {
        const raw = String(sheet.cells.E2.raw || '').trim().toUpperCase();
        return [
          { label: 'Enter a formula starting with = in cell E2', done: raw.startsWith('=') && raw.includes('SUM') },
          { label: 'Computed Total in E2 equals 255', done: Number(computed.E2) === 255 },
        ];
      },
    },
    {
      id: 'excel-3',
      step: 3,
      title: 'Compute Grand Total using =SUM(E2:E5)',
      summary: 'Sum an entire column of candidate totals cleanly.',
      hint: 'Click cell E6 (next to Grand Total), type =SUM(E2:E5) and press Enter. Expected Grand Total is 931.',
      initSheet() {
        const s = createMarksSheet();
        s.activeCell = 'E6';
        s.cells.E2.raw = '=SUM(B2:D2)';
        s.cells.E3.raw = '=SUM(B3:D3)';
        s.cells.E4.raw = '=SUM(B4:D4)';
        s.cells.E5.raw = '=SUM(B5:D5)';
        return s;
      },
      checks(sheet, computed) {
        const raw = String(sheet.cells.E6.raw || '').trim().toUpperCase();
        return [
          { label: 'Enter =SUM(E2:E5) formula in cell E6', done: raw.startsWith('=') && raw.includes('SUM') },
          { label: 'Grand Total in E6 calculates to 931', done: Number(computed.E6) === 931 },
        ];
      },
    },
    {
      id: 'excel-4',
      step: 4,
      title: 'Find Class Average with =AVERAGE(B2:B5)',
      summary: 'Calculate the mean MS-Word score across all 4 students.',
      hint: 'Click cell B7, type =AVERAGE(B2:B5) in the Formula Bar and press Enter. Expected Average is 78.75.',
      initSheet() {
        const s = createMarksSheet();
        s.activeCell = 'B7';
        s.cells.E2.raw = '=SUM(B2:D2)';
        s.cells.E3.raw = '=SUM(B3:D3)';
        s.cells.E4.raw = '=SUM(B4:D4)';
        s.cells.E5.raw = '=SUM(B5:D5)';
        s.cells.E6.raw = '=SUM(E2:E5)';
        s.cells.A7.raw = 'Word Avg:';
        return s;
      },
      checks(sheet, computed) {
        const raw = String(sheet.cells.B7.raw || '').trim().toUpperCase();
        return [
          { label: 'Use =AVERAGE(...) formula in cell B7', done: raw.startsWith('=') && raw.includes('AVERAGE') },
          { label: 'Computed Average in B7 equals 78.75', done: Math.abs(Number(computed.B7) - 78.75) < 0.01 },
        ];
      },
    },
    {
      id: 'excel-5',
      step: 5,
      title: 'Find Highest & Lowest (=MAX and =MIN)',
      summary: 'Extract the highest and lowest Total scores automatically.',
      hint: 'Click C7 and type =MAX(E2:E5) (gives 264). Then click D7 and type =MIN(E2:E5) (gives 198).',
      initSheet() {
        const s = createMarksSheet();
        s.activeCell = 'C7';
        s.cells.E2.raw = '=SUM(B2:D2)';
        s.cells.E3.raw = '=SUM(B3:D3)';
        s.cells.E4.raw = '=SUM(B4:D4)';
        s.cells.E5.raw = '=SUM(B5:D5)';
        s.cells.E6.raw = '=SUM(E2:E5)';
        s.cells.A7.raw = 'Max / Min:';
        s.cells.B7.raw = 'Total ->';
        return s;
      },
      checks(sheet, computed) {
        const rawMax = String(sheet.cells.C7.raw || '').trim().toUpperCase();
        const rawMin = String(sheet.cells.D7.raw || '').trim().toUpperCase();
        return [
          { label: 'Enter =MAX(E2:E5) in C7 (Result: 264)', done: rawMax.startsWith('=') && rawMax.includes('MAX') && Number(computed.C7) === 264 },
          { label: 'Enter =MIN(E2:E5) in D7 (Result: 198)', done: rawMin.startsWith('=') && rawMin.includes('MIN') && Number(computed.D7) === 198 },
        ];
      },
    },
    {
      id: 'excel-6',
      step: 6,
      title: 'Auto Pass/Fail using =IF() Logical Formula',
      summary: 'Automatically label students as Pass or Fail based on Total Marks.',
      hint: 'Click cell F2 and type =IF(E2>=200,"Pass","Fail") then press Enter. Notice how it evaluates E2 (255) and returns Pass!',
      initSheet() {
        const s = createMarksSheet();
        s.activeCell = 'F2';
        s.cells.E2.raw = '=SUM(B2:D2)';
        s.cells.E3.raw = '=SUM(B3:D3)';
        s.cells.E4.raw = '=SUM(B4:D4)';
        s.cells.E5.raw = '=SUM(B5:D5)';
        s.cells.F3.raw = '=IF(E3>=200,"Pass","Fail")';
        s.cells.F4.raw = '=IF(E4>=200,"Pass","Fail")';
        s.cells.F5.raw = '=IF(E5>=200,"Pass","Fail")';
        return s;
      },
      checks(sheet, computed) {
        const raw = String(sheet.cells.F2.raw || '').trim().toUpperCase();
        return [
          { label: 'Write an =IF(...) formula in cell F2', done: raw.startsWith('=IF(') },
          { label: 'Cell F2 evaluates cleanly to "Pass"', done: String(computed.F2).trim().toLowerCase() === 'pass' },
        ];
      },
    },
    {
      id: 'excel-7',
      step: 7,
      title: 'Office Invoice (=B2*C2) & Currency (₹)',
      summary: 'Multiply Quantity × Rate, apply Rupee format, and total the bill.',
      hint: '1) Click D2, type =B2*C2 (gives 1600), and click Currency (₹). 2) Click D5 and type =SUM(D2:D4) (gives 6700).',
      initSheet() {
        return createInvoiceSheet();
      },
      checks(sheet, computed) {
        const rawD2 = String(sheet.cells.D2.raw || '').trim().toUpperCase();
        const rawD5 = String(sheet.cells.D5.raw || '').trim().toUpperCase();
        return [
          { label: 'Enter =B2*C2 in cell D2 (Amount = 1600)', done: rawD2.startsWith('=') && Number(computed.D2) === 1600 },
          { label: 'Apply Currency (₹) formatting on cell D2', done: sheet.cells.D2.currency },
          { label: 'Enter =SUM(D2:D4) in D5 (Total Bill = 6700)', done: rawD5.startsWith('=') && Number(computed.D5) === 6700 },
        ];
      },
    },
    {
      id: 'excel-8',
      step: 8,
      title: 'Rank Data (Sort High→Low) & Insert Chart',
      summary: 'Sort candidates by highest score and plot a live Column Chart.',
      hint: 'Click Sort High→Low on the Excel Ribbon to rank Simran (264) first, then click Insert Bar Chart to display the chart.',
      initSheet() {
        const s = createMarksSheet();
        s.activeCell = 'E2';
        s.cells.E2.raw = '=SUM(B2:D2)';
        s.cells.E3.raw = '=SUM(B3:D3)';
        s.cells.E4.raw = '=SUM(B4:D4)';
        s.cells.E5.raw = '=SUM(B5:D5)';
        s.cells.E6.raw = '=SUM(E2:E5)';
        s.cells.F2.raw = '=IF(E2>=200,"Pass","Fail")';
        s.cells.F3.raw = '=IF(E3>=200,"Pass","Fail")';
        s.cells.F4.raw = '=IF(E4>=200,"Pass","Fail")';
        s.cells.F5.raw = '=IF(E5>=200,"Pass","Fail")';
        return s;
      },
      checks(sheet) {
        return [
          { label: 'Sort rows High→Low by Total Marks', done: sheet.sortedDesc },
          { label: 'Insert a live Column Bar Chart', done: sheet.chartInserted },
        ];
      },
    },
  ];

  /* ============================================================================
   * 3. MS-POWERPOINT PRACTICAL SIMULATOR DATA & 8 HANDS-ON TASKS
   * ========================================================================== */
  const PPT_THEMES = {
    classic: {
      name: 'Office Classic',
      bg: 'bg-white',
      border: 'border-slate-300',
      titleColor: 'text-[#1B3B4B]',
      textColor: 'text-slate-800',
      accentBar: 'bg-[#B7472A]',
      shapeBg: 'bg-orange-50 border-[#B7472A] text-orange-950',
    },
    navy: {
      name: 'Royal Navy Gold',
      bg: 'bg-gradient-to-br from-[#14242E] via-[#1B3B4B] to-[#0F1E26]',
      border: 'border-[#E8B647]',
      titleColor: 'text-[#E8B647]',
      textColor: 'text-slate-100',
      accentBar: 'bg-[#E8B647]',
      shapeBg: 'bg-[#E8B647]/20 border-[#E8B647] text-amber-100',
    },
    emerald: {
      name: 'Emerald Corporate',
      bg: 'bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900',
      border: 'border-emerald-400',
      titleColor: 'text-emerald-200',
      textColor: 'text-emerald-50',
      accentBar: 'bg-emerald-400',
      shapeBg: 'bg-emerald-500/20 border-emerald-300 text-emerald-100',
    },
    slate: {
      name: 'Slate Executive',
      bg: 'bg-gradient-to-br from-slate-100 via-white to-indigo-50',
      border: 'border-indigo-400',
      titleColor: 'text-indigo-950',
      textColor: 'text-slate-800',
      accentBar: 'bg-indigo-700',
      shapeBg: 'bg-indigo-100 border-indigo-500 text-indigo-950',
    },
  };

  function createBaseDeck() {
    return {
      theme: 'classic',
      activeIndex: 0,
      slideshowVisitedCount: 0,
      appliedTransitionToAll: false,
      slides: [
        {
          id: 's1',
          layout: 'title',
          title: 'Click to add presentation title',
          subtitle: '',
          bullets: [],
          leftCol: '',
          rightCol: '',
          shapeText: '',
          hasTable: false,
          transition: 'none',
          animation: 'none',
          notes: '',
        },
      ],
    };
  }

  const PPT_STEPS = [
    {
      id: 'ppt-1',
      step: 1,
      title: 'Create Your Slide 1 Title & Subtitle',
      summary: 'Replace placeholder text with a clear presentation title and presenter name.',
      hint: 'Click the Main Title box on the slide canvas, type a title (e.g. Digital India & E-Governance), then type your Name or Department in the Subtitle box below.',
      initDeck() {
        return createBaseDeck();
      },
      checks(deck) {
        const s = deck.slides[0] || {};
        const t = (s.title || '').trim();
        const sub = (s.subtitle || '').trim();
        return [
          {
            label: 'Enter a custom Presentation Title (≥ 6 characters)',
            done: t.length >= 6 && t.toLowerCase() !== 'click to add presentation title',
          },
          { label: 'Enter Presenter Subtitle (≥ 4 characters)', done: sub.length >= 4 },
        ];
      },
    },
    {
      id: 'ppt-2',
      step: 2,
      title: 'Apply a Professional Design Theme',
      summary: 'Style the entire slide deck using a built-in PowerPoint Theme.',
      hint: 'Select Royal Navy Gold, Emerald Corporate, or Slate Executive from the Design Theme buttons on the Ribbon.',
      initDeck() {
        const d = createBaseDeck();
        d.slides[0].title = 'Digital India & E-Governance';
        d.slides[0].subtitle = 'Prepared by RM-Vidya Candidate';
        return d;
      },
      checks(deck) {
        return [
          { label: 'Apply a styled Design Theme (not default Classic)', done: deck.theme !== 'classic' },
        ];
      },
    },
    {
      id: 'ppt-3',
      step: 3,
      title: 'Add Slide 2 with 3 Bullet Points',
      summary: 'Insert a new content slide and organize key ideas into bullets.',
      hint: 'Click + New Slide on the Ribbon, enter a Slide 2 title, and add at least 3 filled bullet points using the Add Bullet button or text fields.',
      initDeck() {
        const d = createBaseDeck();
        d.theme = 'navy';
        d.slides[0].title = 'Digital India & E-Governance';
        d.slides[0].subtitle = 'Prepared by RM-Vidya Candidate';
        return d;
      },
      checks(deck) {
        const s2 = deck.slides[1];
        const filledBullets = s2 ? s2.bullets.filter((b) => String(b).trim().length >= 3).length : 0;
        return [
          { label: 'Insert Slide 2 using + New Slide', done: deck.slides.length >= 2 },
          {
            label: 'Give Slide 2 a clear Heading',
            done: Boolean(s2 && s2.title.trim().length >= 4 && s2.title.trim().toLowerCase() !== 'new slide title'),
          },
          { label: 'Add at least 3 filled Bullet Points on Slide 2', done: filledBullets >= 3 },
        ];
      },
    },
    {
      id: 'ppt-4',
      step: 4,
      title: 'Switch to Two-Content Comparison Layout',
      summary: 'Compare two topics side-by-side in a Two-Content layout.',
      hint: 'Select Layout: Two Content on the Ribbon, then type text in both the Left Column and Right Column boxes on the slide.',
      initDeck() {
        const d = createBaseDeck();
        d.theme = 'navy';
        d.slides[0].title = 'Digital India & E-Governance';
        d.slides[0].subtitle = 'RM-Vidya Practical Presentation';
        d.slides.push({
          id: 's2',
          layout: 'content',
          title: 'Key Citizen Services',
          subtitle: '',
          bullets: ['Online Admit Cards & Results', 'Paperless Office File Movement', 'Instant Digital Certificates'],
          leftCol: '',
          rightCol: '',
          shapeText: '',
          hasTable: false,
          transition: 'none',
          animation: 'none',
          notes: '',
        });
        d.activeIndex = 1;
        return d;
      },
      checks(deck) {
        const hasTwoCol = deck.slides.some(
          (s) => s.layout === 'two-content' && s.leftCol.trim().length >= 4 && s.rightCol.trim().length >= 4
        );
        const switchedLayout = deck.slides.some((s) => s.layout === 'two-content');
        return [
          { label: 'Set a slide to Two Content Layout', done: switchedLayout },
          { label: 'Fill both Left Column and Right Column text', done: hasTwoCol },
        ];
      },
    },
    {
      id: 'ppt-5',
      step: 5,
      title: 'Insert Highlight Shape & Data Table',
      summary: 'Enrich your slide with a visual callout box and structured table.',
      hint: 'On Slide 2, click Insert Shape (Callout Box) and click Insert Data Table on the Ribbon.',
      initDeck() {
        const d = createBaseDeck();
        d.theme = 'slate';
        d.slides[0].title = 'Quarterly Office Report 2026';
        d.slides[0].subtitle = 'Department Performance Summary';
        d.slides.push({
          id: 's2',
          layout: 'content',
          title: 'Department Efficiency Highlights',
          subtitle: '',
          bullets: ['98% files processed digitally within 48 hours', 'Zero pending citizen grievances this quarter'],
          leftCol: '',
          rightCol: '',
          shapeText: '',
          hasTable: false,
          transition: 'none',
          animation: 'none',
          notes: '',
        });
        d.activeIndex = 1;
        return d;
      },
      checks(deck) {
        const active = deck.slides[deck.activeIndex] || deck.slides[0];
        return [
          { label: 'Insert a Highlight Shape on the slide', done: Boolean(active.shapeText && active.shapeText.trim().length > 0) },
          { label: 'Insert a Data Table on the slide', done: Boolean(active.hasTable) },
        ];
      },
    },
    {
      id: 'ppt-6',
      step: 6,
      title: 'Apply Slide Transitions to All Slides',
      summary: 'Make slide changes smooth across the entire deck.',
      hint: 'Choose a Transition (Fade, Slide Push, or Zoom) from the Ribbon, then click Apply to All.',
      initDeck() {
        const d = createBaseDeck();
        d.theme = 'emerald';
        d.slides[0].title = 'Office Productivity Presentation';
        d.slides[0].subtitle = 'MS-PowerPoint Practical';
        d.slides.push({
          id: 's2',
          layout: 'content',
          title: 'Core Tools Covered',
          subtitle: '',
          bullets: ['MS-Word Formatting', 'MS-Excel Formulas', 'MS-PowerPoint Slides'],
          leftCol: '',
          rightCol: '',
          shapeText: 'Target: 100% Accuracy',
          hasTable: false,
          transition: 'none',
          animation: 'none',
          notes: '',
        });
        d.activeIndex = 0;
        return d;
      },
      checks(deck) {
        const active = deck.slides[deck.activeIndex] || deck.slides[0];
        const allHaveTrans = deck.slides.every((s) => s.transition && s.transition !== 'none');
        return [
          { label: 'Pick a Transition effect (Fade, Push, or Zoom)', done: active.transition !== 'none' },
          { label: 'Click Apply to All so every slide has a transition', done: deck.appliedTransitionToAll && allHaveTrans },
        ];
      },
    },
    {
      id: 'ppt-7',
      step: 7,
      title: 'Add Content Animation & Speaker Notes',
      summary: 'Animate bullet entrance and write private presenter notes.',
      hint: 'Select Fade In or Slide Up from the Animation dropdown on the Ribbon, then type a presenter cue in the Speaker Notes box below the slide.',
      initDeck() {
        const d = createBaseDeck();
        d.theme = 'navy';
        d.slides[0].title = 'Annual Skill Test Briefing';
        d.slides[0].subtitle = 'RM-Vidya Examination Cell';
        d.slides[0].transition = 'fade';
        d.slides.push({
          id: 's2',
          layout: 'content',
          title: 'Candidate Guidelines',
          subtitle: '',
          bullets: ['Check computer hardware before starting', 'Follow formatting instructions carefully', 'Verify formula outputs before saving'],
          leftCol: '',
          rightCol: '',
          shapeText: '',
          hasTable: false,
          transition: 'fade',
          animation: 'none',
          notes: '',
        });
        d.activeIndex = 1;
        return d;
      },
      checks(deck) {
        const active = deck.slides[deck.activeIndex] || deck.slides[0];
        return [
          { label: 'Apply an Entrance Animation (Fade In or Slide Up)', done: active.animation !== 'none' },
          { label: 'Type Presenter Notes below the slide (≥ 8 chars)', done: (active.notes || '').trim().length >= 8 },
        ];
      },
    },
    {
      id: 'ppt-8',
      step: 8,
      title: 'Run Full-Screen Slide Show (F5)',
      summary: 'Present your completed deck live and step through slides.',
      hint: 'Click Start Slide Show (F5) on the Ribbon, click Next Slide at least once inside the presentation view, and press Esc or Close when done.',
      initDeck() {
        const d = createBaseDeck();
        d.theme = 'navy';
        d.slides[0].title = 'RM-Vidya Practical Mastery';
        d.slides[0].subtitle = 'MS-Word • MS-Excel • MS-PowerPoint';
        d.slides[0].transition = 'fade';
        d.slides.push({
          id: 's2',
          layout: 'content',
          title: 'Practical Exam Readiness',
          subtitle: '',
          bullets: ['Clean A4 notices & tables in MS-Word', 'Accurate SUM, AVERAGE, MAX & IF in MS-Excel', 'Polished themed decks in MS-PowerPoint'],
          leftCol: '',
          rightCol: '',
          shapeText: 'Ready for Govt. CPT!',
          hasTable: true,
          transition: 'fade',
          animation: 'fade-in',
          notes: 'Welcome candidates and review all three practical skills.',
        });
        d.slides.push({
          id: 's3',
          layout: 'title',
          title: 'Thank You!',
          subtitle: 'Questions & Practical Feedback',
          bullets: [],
          leftCol: '',
          rightCol: '',
          shapeText: '',
          hasTable: false,
          transition: 'zoom',
          animation: 'slide-up',
          notes: 'Thank the audience and conclude.',
        });
        d.activeIndex = 0;
        return d;
      },
      checks(deck) {
        return [
          { label: 'Launch Full-Screen Slide Show (F5)', done: deck.slideshowVisitedCount >= 1 },
          { label: 'Navigate to at least 2 slides in Slide Show mode', done: deck.slideshowVisitedCount >= 2 },
        ];
      },
    },
  ];

  /* ============================================================================
   * MAIN CONTROLLER
   * ========================================================================== */
  function initMsOfficeLab() {
    const root = document.getElementById('ms-office-workspace');
    if (!root) return;

    let progress = loadProgress();
    let currentApp = 'word'; // 'word' | 'excel' | 'powerpoint'
    const stepIndices = { word: 0, excel: 0, powerpoint: 0 };

    // Active working state for each simulator
    let wordDoc = WORD_STEPS[0].initDoc();
    let excelSheet = EXCEL_STEPS[0].initSheet();
    let pptDeck = PPT_STEPS[0].initDeck();
    let showHint = false;

    // Resolve URL ?app= param
    const params = new URLSearchParams(window.location.search);
    const rawApp = (params.get('app') || params.get('tab') || '').toLowerCase();
    if (rawApp === 'excel' || rawApp === 'ms-excel') currentApp = 'excel';
    else if (rawApp === 'powerpoint' || rawApp === 'ppt' || rawApp === 'ms-powerpoint') currentApp = 'powerpoint';
    else currentApp = 'word';

    // DOM references
    const subTabBtns = document.querySelectorAll('.office-subtab-btn');
    const panelWord = document.getElementById('office-panel-word');
    const panelExcel = document.getElementById('office-panel-excel');
    const panelPpt = document.getElementById('office-panel-powerpoint');

    const statWordDone = document.getElementById('stat-word-done');
    const statExcelDone = document.getElementById('stat-excel-done');
    const statPptDone = document.getElementById('stat-ppt-done');
    const statTotalDone = document.getElementById('stat-total-done');

    // Shared Active Task Header & Sidebar elements
    const stepBadgeEl = document.getElementById('office-step-badge');
    const stepTitleEl = document.getElementById('office-step-title');
    const stepSummaryEl = document.getElementById('office-step-summary');
    const checklistEl = document.getElementById('office-step-checklist');
    const hintBtn = document.getElementById('btn-office-hint');
    const hintBox = document.getElementById('office-hint-box');
    const hintText = document.getElementById('office-hint-text');
    const completeBanner = document.getElementById('office-complete-banner');
    const completeBannerText = document.getElementById('office-complete-text');
    const btnBannerNext = document.getElementById('btn-office-banner-next');
    const btnPrevStep = document.getElementById('btn-office-prev');
    const btnResetStep = document.getElementById('btn-office-reset');
    const btnNextStep = document.getElementById('btn-office-next');
    const stepListSidebar = document.getElementById('office-step-list');
    const sidebarAppLabel = document.getElementById('office-sidebar-app-label');

    function getStepsForApp(app) {
      if (app === 'excel') return EXCEL_STEPS;
      if (app === 'powerpoint') return PPT_STEPS;
      return WORD_STEPS;
    }

    function getAppMeta(app) {
      if (app === 'excel') return { name: 'MS-Excel', color: '#217346', badgeClass: 'text-[#217346]' };
      if (app === 'powerpoint') return { name: 'MS-PowerPoint', color: '#B7472A', badgeClass: 'text-[#B7472A]' };
      return { name: 'MS-Word', color: '#2B579A', badgeClass: 'text-[#2B579A]' };
    }

    function updateProgressCounters() {
      const wDone = WORD_STEPS.filter((s) => progress[s.id]).length;
      const eDone = EXCEL_STEPS.filter((s) => progress[s.id]).length;
      const pDone = PPT_STEPS.filter((s) => progress[s.id]).length;
      const total = wDone + eDone + pDone;
      if (statWordDone) statWordDone.textContent = wDone + ' / ' + WORD_STEPS.length;
      if (statExcelDone) statExcelDone.textContent = eDone + ' / ' + EXCEL_STEPS.length;
      if (statPptDone) statPptDone.textContent = pDone + ' / ' + PPT_STEPS.length;
      if (statTotalDone) statTotalDone.textContent = total + ' / 24';

      subTabBtns.forEach((btn) => {
        const app = btn.dataset.officeApp;
        const countEl = btn.querySelector('.subtab-count');
        if (countEl) {
          const n = app === 'word' ? wDone : app === 'excel' ? eDone : pDone;
          countEl.textContent = n + '/8 Done';
        }
      });
    }

    function loadCurrentStepState() {
      showHint = false;
      if (hintBox) hintBox.classList.add('hidden');
      if (currentApp === 'word') {
        wordDoc = WORD_STEPS[stepIndices.word].initDoc();
      } else if (currentApp === 'excel') {
        excelSheet = EXCEL_STEPS[stepIndices.excel].initSheet();
      } else {
        pptDeck = PPT_STEPS[stepIndices.powerpoint].initDeck();
      }
    }

    function evaluateCurrentStep() {
      const steps = getStepsForApp(currentApp);
      const idx = stepIndices[currentApp];
      const stepObj = steps[idx];
      let checks = [];

      if (currentApp === 'word') {
        checks = stepObj.checks(wordDoc);
      } else if (currentApp === 'excel') {
        const computed = evaluateExcelSheet(excelSheet);
        checks = stepObj.checks(excelSheet, computed);
      } else {
        checks = stepObj.checks(pptDeck);
      }

      const allDone = checks.length > 0 && checks.every((c) => c.done);
      if (allDone && !progress[stepObj.id]) {
        progress[stepObj.id] = true;
        saveProgress(progress);
      }

      // Render checklist with explicit icon + text state (never color-only)
      if (checklistEl) {
        checklistEl.innerHTML = checks
          .map((c) => {
            const cls = c.done
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface';
            const icon = c.done ? 'check_circle' : 'radio_button_unchecked';
            const iconCls = c.done ? 'text-emerald-700' : 'text-light-outline';
            const statusText = c.done ? 'Done' : 'To Do';
            return (
              '<div class="rounded-sm border px-3 py-2 flex items-center justify-between gap-2 text-body-sm ' + cls + '">' +
                '<div class="flex items-center gap-2 min-w-0">' +
                  '<span class="material-symbols-outlined text-title-md shrink-0 ' + iconCls + '" aria-hidden="true">' + icon + '</span>' +
                  '<span class="font-body leading-snug">' + escapeHtml(c.label) + '</span>' +
                '</div>' +
                '<span class="font-mono text-[11px] font-bold shrink-0 ' + (c.done ? 'text-emerald-800' : 'text-light-on-surface-variant') + '">' + statusText + '</span>' +
              '</div>'
            );
          })
          .join('');
      }

      if (completeBanner) {
        completeBanner.classList.toggle('hidden', !allDone);
        if (allDone && completeBannerText) {
          const isLast = idx >= steps.length - 1;
          completeBannerText.textContent = isLast
            ? 'All 8 ' + getAppMeta(currentApp).name + ' practical steps completed! Switch sub-tabs to practice another MS-Office app.'
            : 'Practical task verified! Proceed to Step ' + (idx + 2) + ' to continue building hands-on mastery.';
        }
        if (btnBannerNext) {
          btnBannerNext.classList.toggle('hidden', idx >= steps.length - 1);
        }
      }

      updateProgressCounters();
      renderStepSidebar();
    }

    function renderStepHeader() {
      const steps = getStepsForApp(currentApp);
      const idx = stepIndices[currentApp];
      const stepObj = steps[idx];
      const meta = getAppMeta(currentApp);

      if (stepBadgeEl) {
        stepBadgeEl.textContent = meta.name + ' Practical • Step ' + stepObj.step + ' of ' + steps.length;
        stepBadgeEl.className = 'font-label text-label-sm font-bold ' + meta.badgeClass;
      }
      if (stepTitleEl) stepTitleEl.textContent = 'Step ' + stepObj.step + ': ' + stepObj.title;
      if (stepSummaryEl) stepSummaryEl.textContent = stepObj.summary;
      if (hintText) hintText.textContent = stepObj.hint;
      if (sidebarAppLabel) sidebarAppLabel.textContent = meta.name + ' Practical Steps';
      if (btnPrevStep) btnPrevStep.disabled = idx === 0;
      if (btnNextStep) btnNextStep.disabled = idx >= steps.length - 1;
    }

    function renderStepSidebar() {
      if (!stepListSidebar) return;
      const steps = getStepsForApp(currentApp);
      const activeIdx = stepIndices[currentApp];
      stepListSidebar.innerHTML = '';

      steps.forEach((s, idx) => {
        const isCurrent = idx === activeIdx;
        const isDone = Boolean(progress[s.id]);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isCurrent
          ? 'w-full text-left rounded-md border-2 border-light-primary bg-light-surface-container-low px-3 py-2.5 flex items-start justify-between gap-2 transition-colors'
          : 'w-full text-left rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary px-3 py-2.5 flex items-start justify-between gap-2 transition-colors';

        btn.innerHTML =
          '<div class="flex flex-col gap-0.5 min-w-0">' +
            '<span class="font-mono text-[11px] tabular-nums ' + (isCurrent ? 'text-light-primary font-bold' : 'text-light-on-surface-variant') + '">' +
              'Step 0' + s.step + (isDone ? ' · Completed' : isCurrent ? ' · Active' : '') +
            '</span>' +
            '<span class="font-label text-label-sm leading-snug ' + (isCurrent ? 'text-light-primary font-bold' : 'text-light-on-surface') + '">' +
              escapeHtml(s.title) +
            '</span>' +
          '</div>' +
          '<span class="material-symbols-outlined text-title-md shrink-0 mt-0.5 ' + (isDone ? 'text-emerald-700' : isCurrent ? 'text-light-primary' : 'text-light-outline') + '" aria-hidden="true">' +
            (isDone ? 'check_circle' : isCurrent ? 'play_circle' : 'radio_button_unchecked') +
          '</span>';

        btn.addEventListener('click', () => {
          stepIndices[currentApp] = idx;
          loadCurrentStepState();
          renderActiveApp();
        });

        stepListSidebar.appendChild(btn);
      });
    }

    /* ------------------------------------------------------------------------
     * MS-WORD RENDERER & HANDLERS
     * ---------------------------------------------------------------------- */
    const wordFontSelect = document.getElementById('word-font-select');
    const wordSizeSelect = document.getElementById('word-size-select');
    const wordSpacingSelect = document.getElementById('word-spacing-select');
    const wordActiveBlockLabel = document.getElementById('word-active-block-label');
    const wordPageSheet = document.getElementById('word-a4-sheet');
    const wordHeaderArea = document.getElementById('word-header-area');
    const wordHeaderInput = document.getElementById('word-header-input');
    const wordFooterArea = document.getElementById('word-footer-area');
    const wordFooterPageLabel = document.getElementById('word-footer-page-label');
    const wordTitleInput = document.getElementById('word-title-input');
    const wordSubjectInput = document.getElementById('word-subject-input');
    const wordBodyInput = document.getElementById('word-body-input');
    const wordListWrap = document.getElementById('word-list-wrap');
    const wordTableWrap = document.getElementById('word-table-wrap');

    function getActiveWordBlockObj() {
      if (wordDoc.activeBlock === 'subject') return wordDoc.subject;
      if (wordDoc.activeBlock === 'body') return wordDoc.body;
      return wordDoc.title;
    }

    function applyBlockStyle(el, cfg, extraSpacing) {
      if (!el || !cfg) return;
      el.style.fontFamily = cfg.font === 'Times New Roman' ? '"Times New Roman", Georgia, serif' : cfg.font === 'Georgia' ? 'Georgia, serif' : cfg.font === 'Arial' ? 'Arial, sans-serif' : 'Calibri, Lato, sans-serif';
      el.style.fontSize = cfg.size + 'px';
      el.style.fontWeight = cfg.bold ? '700' : '400';
      el.style.fontStyle = cfg.italic ? 'italic' : 'normal';
      el.style.textDecoration = cfg.underline ? 'underline' : 'none';
      el.style.textAlign = cfg.align || 'left';
      el.style.color = cfg.color || '#1A1E21';
      el.style.backgroundColor = cfg.highlight ? '#FEF08A' : 'transparent';
      if (extraSpacing) el.style.lineHeight = String(extraSpacing);
    }

    function renderWordSimulator() {
      if (!wordPageSheet) return;
      const activeCfg = getActiveWordBlockObj();

      // Sync Ribbon controls
      if (wordFontSelect) wordFontSelect.value = activeCfg.font || 'Calibri';
      if (wordSizeSelect) wordSizeSelect.value = String(activeCfg.size || 12);
      if (wordSpacingSelect) wordSpacingSelect.value = String(wordDoc.body.lineSpacing || '1.15');
      if (wordActiveBlockLabel) {
        const names = { title: 'Document Title', subject: 'Subject Line', body: 'Body Paragraph', list: 'Instructions List', table: '3×3 Table' };
        wordActiveBlockLabel.textContent = 'Selected: ' + (names[wordDoc.activeBlock] || 'Document Title');
      }

      // Highlight active Ribbon toggles
      const setRibbonBtn = (id, active) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.setAttribute('aria-pressed', String(Boolean(active)));
        el.classList.toggle('bg-[#2B579A]', Boolean(active));
        el.classList.toggle('text-white', Boolean(active));
        el.classList.toggle('border-[#2B579A]', Boolean(active));
        el.classList.toggle('bg-white', !active);
        el.classList.toggle('text-slate-800', !active);
      };

      setRibbonBtn('word-btn-bold', activeCfg.bold);
      setRibbonBtn('word-btn-italic', activeCfg.italic);
      setRibbonBtn('word-btn-underline', activeCfg.underline);
      setRibbonBtn('word-btn-highlight', activeCfg.highlight);
      setRibbonBtn('word-btn-align-left', activeCfg.align === 'left');
      setRibbonBtn('word-btn-align-center', activeCfg.align === 'center');
      setRibbonBtn('word-btn-align-right', activeCfg.align === 'right');
      setRibbonBtn('word-btn-align-justify', activeCfg.align === 'justify');
      setRibbonBtn('word-btn-list-bullet', wordDoc.list.type === 'bullet');
      setRibbonBtn('word-btn-list-number', wordDoc.list.type === 'number');
      setRibbonBtn('word-btn-insert-table', wordDoc.table.inserted);
      setRibbonBtn('word-btn-header-footer', wordDoc.headerFooter.enabled);
      setRibbonBtn('word-btn-page-number', wordDoc.headerFooter.pageNumber);
      setRibbonBtn('word-btn-page-border', wordDoc.page.border);
      setRibbonBtn('word-btn-orient-portrait', wordDoc.page.orientation === 'portrait');
      setRibbonBtn('word-btn-orient-landscape', wordDoc.page.orientation === 'landscape');
      setRibbonBtn('word-btn-margin-normal', wordDoc.page.margins === 'normal');
      setRibbonBtn('word-btn-margin-narrow', wordDoc.page.margins === 'narrow');

      // Page geometry (orientation, margins, border)
      wordPageSheet.className =
        'mx-auto bg-white shadow-md transition-all duration-150 flex flex-col gap-3 text-[#1B1A19] ' +
        (wordDoc.page.orientation === 'landscape' ? 'max-w-full' : 'max-w-2xl') + ' ' +
        (wordDoc.page.margins === 'narrow' ? 'p-4 sm:p-5' : 'p-6 sm:p-10') + ' ' +
        (wordDoc.page.border ? 'border-4 border-double border-[#2B579A]' : 'border border-[#C8C6C4]');

      // Header & Footer
      if (wordHeaderArea && wordHeaderInput && wordFooterArea && wordFooterPageLabel) {
        wordHeaderArea.classList.toggle('hidden', !wordDoc.headerFooter.enabled);
        wordFooterArea.classList.toggle('hidden', !wordDoc.headerFooter.enabled);
        if (document.activeElement !== wordHeaderInput) {
          wordHeaderInput.value = wordDoc.headerFooter.headerText;
        }
        wordFooterPageLabel.textContent = wordDoc.headerFooter.pageNumber ? 'Page 1 of 1' : 'No page number';
      }

      // Blocks selection rings
      const setRing = (id, blockName) => {
        const el = document.getElementById(id);
        if (!el) return;
        const selected = wordDoc.activeBlock === blockName;
        el.classList.toggle('ring-2', selected);
        el.classList.toggle('ring-[#2B579A]', selected);
        el.classList.toggle('bg-blue-50/40', selected);
      };
      setRing('word-block-title', 'title');
      setRing('word-block-subject', 'subject');
      setRing('word-block-body', 'body');
      setRing('word-block-list', 'list');

      // Sync text inputs
      if (wordTitleInput) {
        if (document.activeElement !== wordTitleInput) wordTitleInput.value = wordDoc.title.text;
        applyBlockStyle(wordTitleInput, wordDoc.title);
      }
      if (wordSubjectInput) {
        if (document.activeElement !== wordSubjectInput) wordSubjectInput.value = wordDoc.subject.text;
        applyBlockStyle(wordSubjectInput, wordDoc.subject);
      }
      if (wordBodyInput) {
        if (document.activeElement !== wordBodyInput) wordBodyInput.value = wordDoc.body.text;
        applyBlockStyle(wordBodyInput, wordDoc.body, wordDoc.body.lineSpacing);
      }

      // Render List Block
      if (wordListWrap) {
        const tag = wordDoc.list.type === 'number' ? 'ol' : wordDoc.list.type === 'bullet' ? 'ul' : 'div';
        const listCls =
          wordDoc.list.type === 'number'
            ? 'list-decimal pl-6 space-y-1 text-[13px]'
            : wordDoc.list.type === 'bullet'
              ? 'list-disc pl-6 space-y-1 text-[13px]'
              : 'space-y-1 text-[13px]';
        wordListWrap.innerHTML =
          '<' + tag + ' class="' + listCls + '">' +
          wordDoc.list.items
            .map((item) => (tag === 'div' ? '<p>' + escapeHtml(item) + '</p>' : '<li>' + escapeHtml(item) + '</li>'))
            .join('') +
          '</' + tag + '>';
      }

      // Render 3x3 Table
      if (wordTableWrap) {
        wordTableWrap.classList.toggle('hidden', !wordDoc.table.inserted);
        if (wordDoc.table.inserted) {
          wordTableWrap.innerHTML =
            '<div class="overflow-x-auto">' +
              '<table class="w-full border-collapse border border-slate-400 text-[13px]">' +
                wordDoc.table.rows
                  .map((row, rIdx) =>
                    '<tr>' +
                      row
                        .map((cell, cIdx) => {
                          const cellBg = rIdx === 0 ? 'bg-blue-50 font-bold text-[#1B3B4B]' : 'bg-white';
                          return (
                            '<td class="border border-slate-400 p-0 ' + cellBg + '">' +
                              '<input type="text" data-word-cell="' + rIdx + '-' + cIdx + '" value="' + escapeHtml(cell) + '" class="w-full bg-transparent px-2 py-1.5 text-[13px] focus:outline-none focus:bg-amber-50" />' +
                            '</td>'
                          );
                        })
                        .join('') +
                    '</tr>'
                  )
                  .join('') +
              '</table>' +
            '</div>';

          wordTableWrap.querySelectorAll('input[data-word-cell]').forEach((inp) => {
            inp.addEventListener('focus', () => {
              wordDoc.activeBlock = 'table';
            });
            inp.addEventListener('input', () => {
              const parts = (inp.dataset.wordCell || '0-0').split('-');
              const r = parseInt(parts[0], 10);
              const c = parseInt(parts[1], 10);
              if (wordDoc.table.rows[r]) {
                wordDoc.table.rows[r][c] = inp.value;
                wordDoc.table.edited = true;
                evaluateCurrentStep();
              }
            });
          });
        }
      }

      evaluateCurrentStep();
    }

    // Bind Word DOM Listeners once
    function bindWordEvents() {
      const selectBlock = (name) => {
        wordDoc.activeBlock = name;
        renderWordSimulator();
      };

      const bindBlockClick = (id, name) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', () => selectBlock(name));
      };
      bindBlockClick('word-block-title', 'title');
      bindBlockClick('word-block-subject', 'subject');
      bindBlockClick('word-block-body', 'body');
      bindBlockClick('word-block-list', 'list');

      if (wordTitleInput) {
        wordTitleInput.addEventListener('focus', () => { wordDoc.activeBlock = 'title'; renderWordSimulator(); });
        wordTitleInput.addEventListener('input', () => { wordDoc.title.text = wordTitleInput.value; evaluateCurrentStep(); });
      }
      if (wordSubjectInput) {
        wordSubjectInput.addEventListener('focus', () => { wordDoc.activeBlock = 'subject'; renderWordSimulator(); });
        wordSubjectInput.addEventListener('input', () => { wordDoc.subject.text = wordSubjectInput.value; evaluateCurrentStep(); });
      }
      if (wordBodyInput) {
        wordBodyInput.addEventListener('focus', () => { wordDoc.activeBlock = 'body'; renderWordSimulator(); });
        wordBodyInput.addEventListener('input', () => { wordDoc.body.text = wordBodyInput.value; evaluateCurrentStep(); });
      }
      if (wordHeaderInput) {
        wordHeaderInput.addEventListener('input', () => { wordDoc.headerFooter.headerText = wordHeaderInput.value; evaluateCurrentStep(); });
      }

      if (wordFontSelect) {
        wordFontSelect.addEventListener('change', () => {
          getActiveWordBlockObj().font = wordFontSelect.value;
          renderWordSimulator();
        });
      }
      if (wordSizeSelect) {
        wordSizeSelect.addEventListener('change', () => {
          getActiveWordBlockObj().size = parseInt(wordSizeSelect.value, 10) || 12;
          renderWordSimulator();
        });
      }
      if (wordSpacingSelect) {
        wordSpacingSelect.addEventListener('change', () => {
          wordDoc.body.lineSpacing = wordSpacingSelect.value;
          renderWordSimulator();
        });
      }

      const onClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', () => { fn(); renderWordSimulator(); });
      };

      onClick('word-btn-bold', () => { const c = getActiveWordBlockObj(); c.bold = !c.bold; });
      onClick('word-btn-italic', () => { const c = getActiveWordBlockObj(); c.italic = !c.italic; });
      onClick('word-btn-underline', () => { const c = getActiveWordBlockObj(); c.underline = !c.underline; });
      onClick('word-btn-highlight', () => { const c = getActiveWordBlockObj(); c.highlight = !c.highlight; });
      onClick('word-btn-align-left', () => { getActiveWordBlockObj().align = 'left'; });
      onClick('word-btn-align-center', () => { getActiveWordBlockObj().align = 'center'; });
      onClick('word-btn-align-right', () => { getActiveWordBlockObj().align = 'right'; });
      onClick('word-btn-align-justify', () => { getActiveWordBlockObj().align = 'justify'; });
      onClick('word-btn-list-bullet', () => { wordDoc.list.type = wordDoc.list.type === 'bullet' ? 'none' : 'bullet'; wordDoc.activeBlock = 'list'; });
      onClick('word-btn-list-number', () => { wordDoc.list.type = wordDoc.list.type === 'number' ? 'none' : 'number'; wordDoc.activeBlock = 'list'; });
      onClick('word-btn-insert-table', () => { wordDoc.table.inserted = !wordDoc.table.inserted; wordDoc.activeBlock = 'table'; });
      onClick('word-btn-header-footer', () => {
        wordDoc.headerFooter.enabled = !wordDoc.headerFooter.enabled;
      });
      onClick('word-btn-page-number', () => {
        wordDoc.headerFooter.enabled = true;
        wordDoc.headerFooter.pageNumber = !wordDoc.headerFooter.pageNumber;
      });
      onClick('word-btn-page-border', () => { wordDoc.page.border = !wordDoc.page.border; });
      onClick('word-btn-orient-portrait', () => { wordDoc.page.orientation = 'portrait'; });
      onClick('word-btn-orient-landscape', () => { wordDoc.page.orientation = 'landscape'; });
      onClick('word-btn-margin-normal', () => { wordDoc.page.margins = 'normal'; });
      onClick('word-btn-margin-narrow', () => { wordDoc.page.margins = 'narrow'; });

      // Word Keyboard Shortcuts inside MS-Word panel
      if (panelWord) {
        panelWord.addEventListener('keydown', (e) => {
          if (!(e.ctrlKey || e.metaKey)) return;
          const k = e.key.toLowerCase();
          if (k === 'b') { e.preventDefault(); const c = getActiveWordBlockObj(); c.bold = !c.bold; renderWordSimulator(); }
          else if (k === 'i') { e.preventDefault(); const c = getActiveWordBlockObj(); c.italic = !c.italic; renderWordSimulator(); }
          else if (k === 'u') { e.preventDefault(); const c = getActiveWordBlockObj(); c.underline = !c.underline; renderWordSimulator(); }
          else if (k === 'e') { e.preventDefault(); getActiveWordBlockObj().align = 'center'; renderWordSimulator(); }
          else if (k === 'l') { e.preventDefault(); getActiveWordBlockObj().align = 'left'; renderWordSimulator(); }
          else if (k === 'r') { e.preventDefault(); getActiveWordBlockObj().align = 'right'; renderWordSimulator(); }
          else if (k === 'j') { e.preventDefault(); getActiveWordBlockObj().align = 'justify'; renderWordSimulator(); }
        });
      }
    }

    /* ------------------------------------------------------------------------
     * MS-EXCEL RENDERER & HANDLERS
     * ---------------------------------------------------------------------- */
    const excelNameBox = document.getElementById('excel-name-box');
    const excelFormulaInput = document.getElementById('excel-formula-input');
    const excelGridBody = document.getElementById('excel-grid-body');
    const excelChartWrap = document.getElementById('excel-chart-wrap');
    const excelChartBars = document.getElementById('excel-chart-bars');

    function formatExcelDisplay(val, cellMeta) {
      if (val === '' || val === undefined || val === null) return '';
      if (typeof val === 'number' && !Number.isNaN(val)) {
        if (cellMeta && cellMeta.currency) {
          return '₹' + val.toLocaleString('en-IN');
        }
        if (cellMeta && cellMeta.percent) {
          return (val * 100).toFixed(1) + '%';
        }
        return String(val);
      }
      return String(val);
    }

    function renderExcelSimulator() {
      if (!excelGridBody) return;
      const computed = evaluateExcelSheet(excelSheet);
      const activeKey = excelSheet.activeCell || 'A1';
      const activeMeta = excelSheet.cells[activeKey] || { raw: '' };

      if (excelNameBox) excelNameBox.textContent = activeKey;
      if (excelFormulaInput && document.activeElement !== excelFormulaInput) {
        excelFormulaInput.value = activeMeta.raw || '';
      }

      const setRibbon = (id, active) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.setAttribute('aria-pressed', String(Boolean(active)));
        el.classList.toggle('bg-[#217346]', Boolean(active));
        el.classList.toggle('text-white', Boolean(active));
        el.classList.toggle('border-[#217346]', Boolean(active));
        el.classList.toggle('bg-white', !active);
        el.classList.toggle('text-slate-800', !active);
      };

      setRibbon('excel-btn-bold', activeMeta.bold);
      setRibbon('excel-btn-fill', activeMeta.fill);
      setRibbon('excel-btn-currency', activeMeta.currency);
      setRibbon('excel-btn-merge', excelSheet.mergedTitleRow);
      setRibbon('excel-btn-sort', excelSheet.sortedDesc);
      setRibbon('excel-btn-chart', excelSheet.chartInserted);

      excelGridBody.innerHTML = '';

      for (let r = 1; r <= EXCEL_ROWS; r += 1) {
        const tr = document.createElement('tr');
        const rowHeader = document.createElement('th');
        rowHeader.className = 'w-9 bg-[#F3F2F1] border border-slate-300 font-mono text-[12px] text-slate-600 text-center select-none tabular-nums';
        rowHeader.textContent = String(r);
        tr.appendChild(rowHeader);

        if (r === 1 && excelSheet.mergedTitleRow) {
          const td = document.createElement('td');
          td.colSpan = EXCEL_COLS.length;
          const meta = excelSheet.cells.A1;
          const isActive = activeKey === 'A1';
          td.className =
            'border border-slate-300 px-3 py-2 text-center cursor-pointer transition-colors ' +
            (meta.bold ? 'font-bold text-[15px] ' : 'text-[14px] ') +
            (meta.fill ? 'bg-emerald-100 text-emerald-950 ' : 'bg-white text-slate-900 ') +
            (isActive ? 'ring-2 ring-inset ring-[#217346]' : 'hover:bg-emerald-50/40');
          td.textContent = formatExcelDisplay(computed.A1, meta) || 'Click to enter merged title...';
          td.addEventListener('click', () => {
            excelSheet.activeCell = 'A1';
            renderExcelSimulator();
            if (excelFormulaInput) excelFormulaInput.focus();
          });
          tr.appendChild(td);
        } else {
          for (let c = 0; c < EXCEL_COLS.length; c += 1) {
            const k = cellKey(c, r);
            const meta = excelSheet.cells[k];
            const isActive = activeKey === k;
            const val = computed[k];
            const isFormula = String(meta.raw || '').trim().startsWith('=');
            const isNumeric = typeof val === 'number';

            const td = document.createElement('td');
            td.className =
              'border border-slate-300 px-2.5 py-1.5 min-w-[82px] cursor-pointer text-[13px] tabular-nums transition-colors ' +
              (meta.bold ? 'font-bold ' : '') +
              (meta.fill ? 'bg-emerald-100/80 text-emerald-950 ' : 'bg-white text-slate-900 ') +
              (isNumeric ? 'text-right font-mono ' : 'text-left ') +
              (isFormula ? 'text-[#217346] font-bold ' : '') +
              (isActive ? 'ring-2 ring-inset ring-[#217346] bg-emerald-50/50' : 'hover:bg-slate-50');

            td.textContent = formatExcelDisplay(val, meta);
            td.title = isFormula ? k + ': ' + meta.raw : k;

            td.addEventListener('click', () => {
              excelSheet.activeCell = k;
              renderExcelSimulator();
              if (excelFormulaInput) {
                excelFormulaInput.focus();
                excelFormulaInput.select();
              }
            });

            tr.appendChild(td);
          }
        }

        excelGridBody.appendChild(tr);
      }

      // Render Live Bar Chart when enabled
      if (excelChartWrap && excelChartBars) {
        excelChartWrap.classList.toggle('hidden', !excelSheet.chartInserted);
        if (excelSheet.chartInserted) {
          const rows = [2, 3, 4, 5].map((r) => ({
            name: String(computed['A' + r] || 'Row ' + r),
            val: Number(computed['E' + r]) || Number(computed['D' + r]) || 0,
          }));
          const maxVal = Math.max(1, ...rows.map((x) => x.val));
          const colors = [
            'from-indigo-700 to-sky-600',
            'from-orange-600 to-amber-500',
            'from-purple-700 to-fuchsia-600',
            'from-emerald-700 to-teal-500',
          ];
          excelChartBars.innerHTML = rows
            .map((item, i) => {
              const pct = Math.max(8, Math.round((item.val / maxVal) * 100));
              return (
                '<div class="flex flex-col gap-1">' +
                  '<div class="flex items-center justify-between text-[12px] font-label">' +
                    '<span class="text-slate-800 font-bold">' + escapeHtml(item.name) + '</span>' +
                    '<span class="font-mono font-bold text-[#217346] tabular-nums">' + item.val + '</span>' +
                  '</div>' +
                  '<div class="w-full h-5 rounded-sm bg-slate-100 border border-slate-200 overflow-hidden">' +
                    '<div class="h-full bg-gradient-to-r ' + colors[i % colors.length] + ' transition-all duration-300" style="width:' + pct + '%;"></div>' +
                  '</div>' +
                '</div>'
              );
            })
            .join('');
        }
      }

      evaluateCurrentStep();
    }

    function bindExcelEvents() {
      const commitFormula = () => {
        if (!excelFormulaInput) return;
        const k = excelSheet.activeCell || 'A1';
        if (excelSheet.cells[k]) {
          excelSheet.cells[k].raw = excelFormulaInput.value;
          renderExcelSimulator();
        }
      };

      if (excelFormulaInput) {
        excelFormulaInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commitFormula();
          }
        });
        excelFormulaInput.addEventListener('input', () => {
          const k = excelSheet.activeCell || 'A1';
          if (excelSheet.cells[k]) {
            excelSheet.cells[k].raw = excelFormulaInput.value;
            renderExcelSimulator();
          }
        });
      }

      const btnApplyFormula = document.getElementById('excel-btn-apply-fx');
      if (btnApplyFormula) {
        btnApplyFormula.addEventListener('click', commitFormula);
      }

      const onClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', () => { fn(); renderExcelSimulator(); });
      };

      onClick('excel-btn-bold', () => {
        const c = excelSheet.cells[excelSheet.activeCell];
        if (c) c.bold = !c.bold;
      });
      onClick('excel-btn-fill', () => {
        const c = excelSheet.cells[excelSheet.activeCell];
        if (c) c.fill = !c.fill;
      });
      onClick('excel-btn-currency', () => {
        const c = excelSheet.cells[excelSheet.activeCell];
        if (c) c.currency = !c.currency;
      });
      onClick('excel-btn-merge', () => {
        excelSheet.mergedTitleRow = !excelSheet.mergedTitleRow;
      });
      onClick('excel-btn-autosum', () => {
        const k = excelSheet.activeCell || 'E2';
        const ref = parseCellRef(k);
        if (!ref) return;
        if (k === 'E6') excelSheet.cells[k].raw = '=SUM(E2:E5)';
        else if (k === 'D5') excelSheet.cells[k].raw = '=SUM(D2:D4)';
        else if (ref.col === 4 && ref.row >= 2 && ref.row <= 5) excelSheet.cells[k].raw = '=SUM(B' + ref.row + ':D' + ref.row + ')';
        else excelSheet.cells[k].raw = '=SUM(B2:D2)';
        if (excelFormulaInput) excelFormulaInput.value = excelSheet.cells[k].raw;
      });
      onClick('excel-btn-sort', () => {
        const computed = evaluateExcelSheet(excelSheet);
        const dataRows = [2, 3, 4, 5].map((r) => ({
          total: Number(computed['E' + r]) || 0,
          cols: EXCEL_COLS.map((c) => clone(excelSheet.cells[c + r])),
        }));
        dataRows.sort((a, b) => b.total - a.total);
        dataRows.forEach((rowObj, i) => {
          const targetRow = i + 2;
          EXCEL_COLS.forEach((c, cIdx) => {
            const cell = rowObj.cols[cIdx];
            // Rewrite row numbers in simple formulas cleanly
            if (typeof cell.raw === 'string' && cell.raw.startsWith('=')) {
              cell.raw = cell.raw.replace(/([A-F])[2-5]/gi, '$1' + targetRow);
            }
            excelSheet.cells[c + targetRow] = cell;
          });
        });
        excelSheet.sortedDesc = true;
      });
      onClick('excel-btn-chart', () => {
        excelSheet.chartInserted = !excelSheet.chartInserted;
      });

      // Quick Formula Chips for learning syntax interactively
      document.querySelectorAll('[data-excel-quick-fx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fx = btn.dataset.excelQuickFx || '';
          const k = excelSheet.activeCell || 'E2';
          if (excelSheet.cells[k]) {
            excelSheet.cells[k].raw = fx;
            if (excelFormulaInput) excelFormulaInput.value = fx;
            renderExcelSimulator();
          }
        });
      });
    }

    /* ------------------------------------------------------------------------
     * MS-POWERPOINT RENDERER, HANDLERS & FULL-SCREEN SLIDESHOW (F5)
     * ---------------------------------------------------------------------- */
    const pptSlideSorter = document.getElementById('ppt-slide-sorter');
    const pptCanvas = document.getElementById('ppt-slide-canvas');
    const pptLayoutSelect = document.getElementById('ppt-layout-select');
    const pptTransitionSelect = document.getElementById('ppt-transition-select');
    const pptAnimationSelect = document.getElementById('ppt-animation-select');
    const pptNotesInput = document.getElementById('ppt-notes-input');
    const pptModal = document.getElementById('ppt-slideshow-modal');
    const pptModalStage = document.getElementById('ppt-slideshow-stage');
    const pptModalCounter = document.getElementById('ppt-slideshow-counter');

    let slideshowIdx = 0;

    function getActiveSlide() {
      if (!pptDeck.slides.length) pptDeck.slides.push(createBaseDeck().slides[0]);
      if (pptDeck.activeIndex >= pptDeck.slides.length) pptDeck.activeIndex = pptDeck.slides.length - 1;
      if (pptDeck.activeIndex < 0) pptDeck.activeIndex = 0;
      return pptDeck.slides[pptDeck.activeIndex];
    }

    function renderSlideHtml(slide, themeObj, interactive) {
      const animClass =
        slide.animation === 'fade-in'
          ? 'transition-opacity duration-500 opacity-100'
          : slide.animation === 'slide-up'
            ? 'transition-transform duration-300 translate-y-0'
            : '';

      const shapeHtml = slide.shapeText
        ? '<div class="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border-2 font-label text-label-sm font-bold ' + themeObj.shapeBg + '">' +
            '<span class="material-symbols-outlined text-body-md" aria-hidden="true">star</span>' +
            '<span>' + escapeHtml(slide.shapeText) + '</span>' +
          '</div>'
        : '';

      const tableHtml = slide.hasTable
        ? '<div class="mt-3 overflow-x-auto">' +
            '<table class="w-full max-w-md border-collapse border border-current/30 text-[12px] tabular-nums">' +
              '<thead><tr class="bg-black/15"><th class="border border-current/30 px-2 py-1 text-left">Module</th><th class="border border-current/30 px-2 py-1 text-right">Target</th><th class="border border-current/30 px-2 py-1 text-right">Status</th></tr></thead>' +
              '<tbody>' +
                '<tr><td class="border border-current/30 px-2 py-1">MS-Word</td><td class="border border-current/30 px-2 py-1 text-right">100%</td><td class="border border-current/30 px-2 py-1 text-right">Ready</td></tr>' +
                '<tr><td class="border border-current/30 px-2 py-1">MS-Excel</td><td class="border border-current/30 px-2 py-1 text-right">100%</td><td class="border border-current/30 px-2 py-1 text-right">Ready</td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>'
        : '';

      if (!interactive) {
        // Presentation / Full-screen Slide View
        if (slide.layout === 'title') {
          return (
            '<div class="h-full flex flex-col items-center justify-center text-center p-10 gap-4 ' + animClass + '">' +
              '<div class="w-20 h-1.5 rounded-full ' + themeObj.accentBar + '"></div>' +
              '<h2 class="font-headline text-3xl sm:text-5xl font-bold leading-tight ' + themeObj.titleColor + '">' + escapeHtml(slide.title) + '</h2>' +
              '<p class="font-body text-xl opacity-90 ' + themeObj.textColor + '">' + escapeHtml(slide.subtitle || 'RM-Vidya Presentation') + '</p>' +
              shapeHtml +
            '</div>'
          );
        }
        if (slide.layout === 'two-content') {
          return (
            '<div class="h-full flex flex-col p-8 sm:p-10 gap-4 ' + animClass + '">' +
              '<div class="border-b border-current/20 pb-3">' +
                '<h2 class="font-headline text-2xl sm:text-3xl font-bold ' + themeObj.titleColor + '">' + escapeHtml(slide.title) + '</h2>' +
              '</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1 ' + themeObj.textColor + '">' +
                '<div class="rounded-md border border-current/20 bg-black/5 p-4 whitespace-pre-wrap text-body-lg">' + escapeHtml(slide.leftCol || 'Left column comparison') + '</div>' +
                '<div class="rounded-md border border-current/20 bg-black/5 p-4 whitespace-pre-wrap text-body-lg">' + escapeHtml(slide.rightCol || 'Right column comparison') + '</div>' +
              '</div>' +
              shapeHtml + tableHtml +
            '</div>'
          );
        }
        return (
          '<div class="h-full flex flex-col p-8 sm:p-10 gap-4 ' + animClass + '">' +
            '<div class="border-b border-current/20 pb-3">' +
              '<h2 class="font-headline text-2xl sm:text-3xl font-bold ' + themeObj.titleColor + '">' + escapeHtml(slide.title) + '</h2>' +
            '</div>' +
            '<ul class="list-disc pl-6 space-y-2.5 text-body-lg ' + themeObj.textColor + '">' +
              (slide.bullets || []).map((b) => '<li>' + escapeHtml(b) + '</li>').join('') +
            '</ul>' +
            shapeHtml + tableHtml +
          '</div>'
        );
      }

      // Interactive Editor Canvas
      if (slide.layout === 'title') {
        return (
          '<div class="min-h-[300px] sm:min-h-[340px] flex flex-col items-center justify-center text-center p-6 sm:p-10 gap-3">' +
            '<div class="w-16 h-1 rounded-full ' + themeObj.accentBar + '"></div>' +
            '<input id="ppt-edit-title" type="text" value="' + escapeHtml(slide.title) + '" placeholder="Click to add presentation title" class="w-full max-w-xl bg-transparent border border-dashed border-current/30 focus:border-solid focus:border-amber-400 rounded-sm px-3 py-2 text-center font-headline text-headline-md sm:text-headline-lg font-bold focus:outline-none ' + themeObj.titleColor + '" />' +
            '<input id="ppt-edit-subtitle" type="text" value="' + escapeHtml(slide.subtitle) + '" placeholder="Click to add presenter name or subtitle" class="w-full max-w-lg bg-transparent border border-dashed border-current/30 focus:border-solid focus:border-amber-400 rounded-sm px-3 py-1.5 text-center font-body text-body-lg focus:outline-none ' + themeObj.textColor + '" />' +
            shapeHtml + tableHtml +
          '</div>'
        );
      }

      if (slide.layout === 'two-content') {
        return (
          '<div class="min-h-[300px] sm:min-h-[340px] flex flex-col p-5 sm:p-7 gap-3">' +
            '<input id="ppt-edit-title" type="text" value="' + escapeHtml(slide.title) + '" placeholder="Slide Title" class="w-full bg-transparent border border-dashed border-current/30 focus:border-solid focus:border-amber-400 rounded-sm px-3 py-1.5 font-headline text-headline-sm font-bold focus:outline-none ' + themeObj.titleColor + '" />' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">' +
              '<textarea id="ppt-edit-left" rows="5" placeholder="Type Left Column points..." class="w-full bg-black/5 border border-dashed border-current/30 focus:border-solid focus:border-amber-400 rounded-sm p-3 font-body text-body-md focus:outline-none ' + themeObj.textColor + '">' + escapeHtml(slide.leftCol) + '</textarea>' +
              '<textarea id="ppt-edit-right" rows="5" placeholder="Type Right Column points..." class="w-full bg-black/5 border border-dashed border-current/30 focus:border-solid focus:border-amber-400 rounded-sm p-3 font-body text-body-md focus:outline-none ' + themeObj.textColor + '">' + escapeHtml(slide.rightCol) + '</textarea>' +
            '</div>' +
            shapeHtml + tableHtml +
          '</div>'
        );
      }

      // Title & Content (Bullets)
      const bullets = slide.bullets && slide.bullets.length ? slide.bullets : [''];
      return (
        '<div class="min-h-[300px] sm:min-h-[340px] flex flex-col p-5 sm:p-7 gap-3">' +
          '<input id="ppt-edit-title" type="text" value="' + escapeHtml(slide.title) + '" placeholder="Slide Heading" class="w-full bg-transparent border border-dashed border-current/30 focus:border-solid focus:border-amber-400 rounded-sm px-3 py-1.5 font-headline text-headline-sm font-bold focus:outline-none ' + themeObj.titleColor + '" />' +
          '<div class="flex flex-col gap-2">' +
            bullets
              .map(
                (b, idx) =>
                  '<div class="flex items-center gap-2">' +
                    '<span class="font-bold ' + themeObj.titleColor + '">•</span>' +
                    '<input type="text" data-ppt-bullet="' + idx + '" value="' + escapeHtml(b) + '" placeholder="Type bullet point ' + (idx + 1) + '..." class="flex-1 bg-transparent border border-dashed border-current/25 focus:border-solid focus:border-amber-400 rounded-sm px-2.5 py-1 font-body text-body-md focus:outline-none ' + themeObj.textColor + '" />' +
                  '</div>'
              )
              .join('') +
          '</div>' +
          shapeHtml + tableHtml +
        '</div>'
      );
    }

    function renderPptSimulator() {
      if (!pptCanvas || !pptSlideSorter) return;
      const slide = getActiveSlide();
      const themeObj = PPT_THEMES[pptDeck.theme] || PPT_THEMES.classic;

      // Sync Ribbon selects & theme buttons
      if (pptLayoutSelect) pptLayoutSelect.value = slide.layout;
      if (pptTransitionSelect) pptTransitionSelect.value = slide.transition || 'none';
      if (pptAnimationSelect) pptAnimationSelect.value = slide.animation || 'none';
      if (pptNotesInput && document.activeElement !== pptNotesInput) {
        pptNotesInput.value = slide.notes || '';
      }

      document.querySelectorAll('.ppt-theme-btn').forEach((btn) => {
        const active = btn.dataset.pptTheme === pptDeck.theme;
        btn.setAttribute('aria-pressed', String(active));
        btn.classList.toggle('ring-2', active);
        btn.classList.toggle('ring-[#B7472A]', active);
        btn.classList.toggle('font-bold', active);
      });

      // Render Slide Sorter sidebar
      pptSlideSorter.innerHTML = '';
      pptDeck.slides.forEach((s, idx) => {
        const isCurrent = idx === pptDeck.activeIndex;
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className =
          'w-full text-left rounded-sm border-2 p-2 transition-all flex flex-col gap-1 ' +
          (isCurrent ? 'border-[#B7472A] bg-orange-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-400');
        thumb.innerHTML =
          '<div class="flex items-center justify-between text-[11px] font-mono text-slate-500">' +
            '<span>Slide ' + (idx + 1) + '</span>' +
            '<span>' + (s.transition && s.transition !== 'none' ? s.transition : '') + '</span>' +
          '</div>' +
          '<div class="rounded-xs border px-2 py-2 text-[11px] font-headline font-bold truncate ' + themeObj.bg + ' ' + themeObj.titleColor + ' ' + themeObj.border + '">' +
            escapeHtml(s.title || 'Untitled Slide') +
          '</div>';
        thumb.addEventListener('click', () => {
          pptDeck.activeIndex = idx;
          renderPptSimulator();
        });
        pptSlideSorter.appendChild(thumb);
      });

      // Render Main 16:9 Slide Canvas
      pptCanvas.className = 'rounded-md border-2 shadow-lg overflow-hidden transition-all duration-200 ' + themeObj.bg + ' ' + themeObj.border;
      pptCanvas.innerHTML = renderSlideHtml(slide, themeObj, true);

      // Bind live inputs inside the freshly rendered canvas
      const titleInput = document.getElementById('ppt-edit-title');
      if (titleInput) {
        titleInput.addEventListener('input', () => {
          slide.title = titleInput.value;
          evaluateCurrentStep();
        });
      }
      const subInput = document.getElementById('ppt-edit-subtitle');
      if (subInput) {
        subInput.addEventListener('input', () => {
          slide.subtitle = subInput.value;
          evaluateCurrentStep();
        });
      }
      const leftInput = document.getElementById('ppt-edit-left');
      if (leftInput) {
        leftInput.addEventListener('input', () => {
          slide.leftCol = leftInput.value;
          evaluateCurrentStep();
        });
      }
      const rightInput = document.getElementById('ppt-edit-right');
      if (rightInput) {
        rightInput.addEventListener('input', () => {
          slide.rightCol = rightInput.value;
          evaluateCurrentStep();
        });
      }
      pptCanvas.querySelectorAll('input[data-ppt-bullet]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const i = parseInt(inp.dataset.pptBullet || '0', 10);
          slide.bullets[i] = inp.value;
          evaluateCurrentStep();
        });
      });

      evaluateCurrentStep();
    }

    function renderSlideshowModal() {
      if (!pptModal || !pptModalStage || !pptModalCounter) return;
      const slide = pptDeck.slides[slideshowIdx] || pptDeck.slides[0];
      const themeObj = PPT_THEMES[pptDeck.theme] || PPT_THEMES.classic;
      pptModalCounter.textContent = 'Slide ' + (slideshowIdx + 1) + ' of ' + pptDeck.slides.length;
      pptModalStage.className = 'w-full max-w-4xl aspect-[16/9] rounded-lg border-2 shadow-2xl overflow-hidden ' + themeObj.bg + ' ' + themeObj.border;
      pptModalStage.innerHTML = renderSlideHtml(slide, themeObj, false);
      evaluateCurrentStep();
    }

    function openSlideshow() {
      if (!pptModal) return;
      slideshowIdx = pptDeck.activeIndex || 0;
      pptDeck.slideshowVisitedCount = Math.max(pptDeck.slideshowVisitedCount, 1);
      pptModal.classList.remove('hidden');
      renderSlideshowModal();
    }

    function closeSlideshow() {
      if (!pptModal) return;
      pptModal.classList.add('hidden');
      evaluateCurrentStep();
    }

    function bindPptEvents() {
      const onClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', () => { fn(); renderPptSimulator(); });
      };

      onClick('ppt-btn-new-slide', () => {
        pptDeck.slides.push({
          id: 's-' + Date.now(),
          layout: 'content',
          title: 'New Slide Title',
          subtitle: '',
          bullets: ['First key point', 'Second key point'],
          leftCol: '',
          rightCol: '',
          shapeText: '',
          hasTable: false,
          transition: 'none',
          animation: 'none',
          notes: '',
        });
        pptDeck.activeIndex = pptDeck.slides.length - 1;
      });

      onClick('ppt-btn-duplicate-slide', () => {
        const copy = clone(getActiveSlide());
        copy.id = 's-' + Date.now();
        pptDeck.slides.splice(pptDeck.activeIndex + 1, 0, copy);
        pptDeck.activeIndex += 1;
      });

      onClick('ppt-btn-delete-slide', () => {
        if (pptDeck.slides.length <= 1) return;
        pptDeck.slides.splice(pptDeck.activeIndex, 1);
        pptDeck.activeIndex = Math.max(0, pptDeck.activeIndex - 1);
      });

      onClick('ppt-btn-add-bullet', () => {
        const slide = getActiveSlide();
        if (slide.layout === 'title') slide.layout = 'content';
        if (!Array.isArray(slide.bullets)) slide.bullets = [];
        slide.bullets.push('Point ' + (slide.bullets.length + 1));
      });

      onClick('ppt-btn-insert-shape', () => {
        const slide = getActiveSlide();
        slide.shapeText = slide.shapeText ? '' : 'Key Highlight: 100% Practical Target';
      });

      onClick('ppt-btn-insert-table', () => {
        const slide = getActiveSlide();
        slide.hasTable = !slide.hasTable;
      });

      onClick('ppt-btn-apply-all-trans', () => {
        const active = getActiveSlide();
        const trans = active.transition && active.transition !== 'none' ? active.transition : 'fade';
        pptDeck.slides.forEach((s) => { s.transition = trans; });
        pptDeck.appliedTransitionToAll = true;
      });

      if (pptLayoutSelect) {
        pptLayoutSelect.addEventListener('change', () => {
          const slide = getActiveSlide();
          slide.layout = pptLayoutSelect.value;
          if (slide.layout === 'content' && (!slide.bullets || !slide.bullets.length)) {
            slide.bullets = ['First bullet point', 'Second bullet point'];
          }
          renderPptSimulator();
        });
      }

      if (pptTransitionSelect) {
        pptTransitionSelect.addEventListener('change', () => {
          getActiveSlide().transition = pptTransitionSelect.value;
          renderPptSimulator();
        });
      }

      if (pptAnimationSelect) {
        pptAnimationSelect.addEventListener('change', () => {
          getActiveSlide().animation = pptAnimationSelect.value;
          renderPptSimulator();
        });
      }

      if (pptNotesInput) {
        pptNotesInput.addEventListener('input', () => {
          getActiveSlide().notes = pptNotesInput.value;
          evaluateCurrentStep();
        });
      }

      document.querySelectorAll('.ppt-theme-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const th = btn.dataset.pptTheme;
          if (PPT_THEMES[th]) {
            pptDeck.theme = th;
            renderPptSimulator();
          }
        });
      });

      const btnStartShow = document.getElementById('ppt-btn-slideshow');
      if (btnStartShow) btnStartShow.addEventListener('click', openSlideshow);

      const btnCloseShow = document.getElementById('ppt-slideshow-close');
      if (btnCloseShow) btnCloseShow.addEventListener('click', closeSlideshow);

      const btnShowPrev = document.getElementById('ppt-slideshow-prev');
      if (btnShowPrev) {
        btnShowPrev.addEventListener('click', () => {
          if (slideshowIdx > 0) {
            slideshowIdx -= 1;
            pptDeck.slideshowVisitedCount += 1;
            renderSlideshowModal();
          }
        });
      }

      const btnShowNext = document.getElementById('ppt-slideshow-next');
      if (btnShowNext) {
        btnShowNext.addEventListener('click', () => {
          if (slideshowIdx < pptDeck.slides.length - 1) {
            slideshowIdx += 1;
            pptDeck.slideshowVisitedCount += 1;
            renderSlideshowModal();
          }
        });
      }

      document.addEventListener('keydown', (e) => {
        if (currentApp === 'powerpoint' && e.key === 'F5') {
          e.preventDefault();
          openSlideshow();
        } else if (pptModal && !pptModal.classList.contains('hidden')) {
          if (e.key === 'Escape') closeSlideshow();
          else if (e.key === 'ArrowRight' && slideshowIdx < pptDeck.slides.length - 1) {
            slideshowIdx += 1;
            pptDeck.slideshowVisitedCount += 1;
            renderSlideshowModal();
          } else if (e.key === 'ArrowLeft' && slideshowIdx > 0) {
            slideshowIdx -= 1;
            pptDeck.slideshowVisitedCount += 1;
            renderSlideshowModal();
          }
        }
      });
    }

    /* ------------------------------------------------------------------------
     * SUB-TAB SWITCHING & STEP NAVIGATION
     * ---------------------------------------------------------------------- */
    function renderSubTabStyles() {
      const styles = {
        word: {
          active: 'bg-[#2B579A] text-white border-[#1E3E70] shadow-md',
          inactive: 'bg-white text-[#1E3E70] border-blue-300 hover:bg-blue-50',
        },
        excel: {
          active: 'bg-[#217346] text-white border-[#155231] shadow-md',
          inactive: 'bg-white text-[#155231] border-emerald-300 hover:bg-emerald-50',
        },
        powerpoint: {
          active: 'bg-[#B7472A] text-white border-[#8C331C] shadow-md',
          inactive: 'bg-white text-[#8C331C] border-orange-300 hover:bg-orange-50',
        },
      };

      subTabBtns.forEach((btn) => {
        const app = btn.dataset.officeApp || 'word';
        const isActive = app === currentApp;
        const st = styles[app] || styles.word;
        btn.setAttribute('aria-selected', String(isActive));
        btn.className = 'office-subtab-btn inline-flex items-center justify-between gap-3 px-4 py-2.5 rounded-md border-2 font-label text-label-sm transition-all whitespace-nowrap ' + (isActive ? st.active : st.inactive);
      });

      if (panelWord) panelWord.classList.toggle('hidden', currentApp !== 'word');
      if (panelExcel) panelExcel.classList.toggle('hidden', currentApp !== 'excel');
      if (panelPpt) panelPpt.classList.toggle('hidden', currentApp !== 'powerpoint');
    }

    function renderActiveApp() {
      renderSubTabStyles();
      renderStepHeader();
      if (currentApp === 'word') renderWordSimulator();
      else if (currentApp === 'excel') renderExcelSimulator();
      else renderPptSimulator();
    }

    function switchOfficeApp(appKey) {
      if (appKey !== 'word' && appKey !== 'excel' && appKey !== 'powerpoint') return;
      currentApp = appKey;
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('app', appKey);
        window.history.replaceState({}, '', url.toString());
      } catch (_) {}
      loadCurrentStepState();
      renderActiveApp();
    }

    subTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchOfficeApp(btn.dataset.officeApp || 'word');
      });
    });

    if (hintBtn && hintBox) {
      hintBtn.addEventListener('click', () => {
        showHint = !showHint;
        hintBox.classList.toggle('hidden', !showHint);
        hintBtn.setAttribute('aria-expanded', String(showHint));
      });
    }

    if (btnResetStep) {
      btnResetStep.addEventListener('click', () => {
        loadCurrentStepState();
        renderActiveApp();
      });
    }

    if (btnPrevStep) {
      btnPrevStep.addEventListener('click', () => {
        if (stepIndices[currentApp] > 0) {
          stepIndices[currentApp] -= 1;
          loadCurrentStepState();
          renderActiveApp();
        }
      });
    }

    const goNext = () => {
      const steps = getStepsForApp(currentApp);
      if (stepIndices[currentApp] < steps.length - 1) {
        stepIndices[currentApp] += 1;
        loadCurrentStepState();
        renderActiveApp();
      }
    };

    if (btnNextStep) btnNextStep.addEventListener('click', goNext);
    if (btnBannerNext) btnBannerNext.addEventListener('click', goNext);

    bindWordEvents();
    bindExcelEvents();
    bindPptEvents();
    loadCurrentStepState();
    renderActiveApp();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMsOfficeLab);
  } else {
    initMsOfficeLab();
  }
})();
