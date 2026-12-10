import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import ExcelJS from 'exceljs';
import mammoth from 'mammoth';

export type McqSourceFormat = 'pdf' | 'excel' | 'csv' | 'doc' | 'jpg' | 'txt';
export type McqCategory = 'computer' | 'govt-exam';

export interface ParsedMcqQuestion {
  id: number;
  topic: string;
  en: string;
  hi: string;
  options: [string, string, string, string];
  answer: number; // 0=A, 1=B, 2=C, 3=D
  imageUrl?: string;
}

export interface GeneratedMcqTest {
  id: string;
  title: string;
  duration: number;
  questions: number;
  live: boolean;
  category?: McqCategory;
  examCategory?: string;
  sourcePdf: string;
  sourceFormat?: McqSourceFormat;
  isPdfGenerated: boolean;
  sampleTopic: string;
  sampleQuestion: string;
  options: [string, string, string, string];
  answer: number;
  topicCounts: Record<string, number>;
  questionBank: ParsedMcqQuestion[];
}

export interface PdfConversionResult {
  fileName: string;
  sourceFormat?: McqSourceFormat;
  category?: McqCategory;
  examCategory?: string;
  totalPages: number;
  totalQuestionsParsed: number;
  questionsPerTest: number;
  topicSummary: Record<string, number>;
  tests: GeneratedMcqTest[];
  warnings: string[];
}

const TOPICS = [
  'MS Office',
  'Internet, HTML/DHTML',
  'Windows & Computer Fundamentals',
  'Networking',
] as const;

const TOPIC_KEYWORDS: Record<(typeof TOPICS)[number], string[]> = {
  'MS Office': [
    'ms word', 'ms-word', 'microsoft word', 'ms excel', 'ms-excel', 'microsoft excel',
    'ms powerpoint', 'powerpoint', 'ms access', 'ms office', 'office', 'worksheet',
    'workbook', 'spreadsheet', 'cell', 'vlookup', 'hlookup', 'pivot', 'formula',
    'slide', 'presentation', 'mail merge', 'header', 'footer', 'watermark', 'indent',
    'font', 'paragraph', 'superscript', 'subscript', 'ribbon', 'macro', 'chart',
    'f11', 'ctrl + b', 'ctrl+b', 'ctrl + h', 'ctrl+h', 'ctrl + k', 'ctrl+k',
    'एक्सेल', 'वर्ड', 'पावरपॉइंट', 'वर्कशीट', 'स्लाइड', 'स्प्रेडशीट', 'ऑफिस',
  ],
  'Internet, HTML/DHTML': [
    'html', 'dhtml', 'xhtml', 'xml', 'css', 'javascript', 'hyperlink', 'url', 'uri',
    'www', 'world wide web', 'web page', 'webpage', 'website', 'browser', 'chrome',
    'firefox', 'edge', 'search engine', 'google', 'email', 'e-mail', 'gmail', 'cc',
    'bcc', 'spam', 'phishing', 'cookie', 'cache', 'domain', 'tag', '<a', '<p', '<br',
    '<img', '<table', '<html', '<head', '<body', '<title', 'href', 'homepage', 'blog',
    'इंटरनेट', 'वेबसाइट', 'वेब पेज', 'ब्राउज़र', 'ईमेल', 'हाइपरलिंक', 'टैग',
  ],
  Networking: [
    'network', 'networking', 'osi', 'tcp', 'udp', 'ip address', 'ipv4', 'ipv6',
    'http', 'https', 'ftp', 'smtp', 'pop3', 'imap', 'dns', 'dhcp', 'icmp', 'arp',
    'lan', 'wan', 'man', 'pan', 'vpn', 'router', 'switch', 'hub', 'bridge', 'gateway',
    'repeater', 'modem', 'firewall', 'ethernet', 'wi-fi', 'wifi', 'bluetooth',
    'topology', 'star topology', 'bus topology', 'ring topology', 'mesh', 'bandwidth',
    'packet', 'protocol', 'mac address', 'port', 'server', 'client', 'nic', 'subnet',
    'नेटवर्क', 'नेटवर्किंग', 'प्रोटोकॉल', 'राउटर', 'स्विच', 'टोपोलॉजी', 'फायरवॉल',
  ],
  'Windows & Computer Fundamentals': [
    'windows', 'operating system', 'os ', 'cpu', 'alu', 'cu', 'ram', 'rom', 'eprom',
    'eeprom', 'prom', 'sram', 'dram', 'memory', 'volatile', 'non-volatile', 'bios',
    'boot', 'booting', 'task manager', 'desktop', 'recycle bin', 'file explorer',
    'control panel', 'registry', 'shortcut', 'ctrl + shift + esc', 'alt + f4',
    'binary', 'bit', 'byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'nibble',
    'ascii', 'unicode', 'hexadecimal', 'octal', 'hardware', 'software', 'firmware',
    'compiler', 'interpreter', 'assembler', 'input device', 'output device', 'keyboard',
    'mouse', 'scanner', 'printer', 'plotter', 'monitor', 'ssd', 'hdd', 'hard disk',
    'motherboard', 'processor', 'microprocessor', 'generation', 'supercomputer',
    'virus', 'antivirus', 'malware', 'trojan', 'worm', 'gui', 'cli', 'dos', 'linux',
    'मेमोरी', 'विंडोज', 'ऑपरेटिंग सिस्टम', 'सीपीयू', 'हार्डवेयर', 'सॉफ्टवेयर', 'बाइनरी', 'प्रिंटर',
  ],
};

const GOVT_EXAM_TOPICS = [
  'General Knowledge & Current Affairs',
  'Reasoning & Mental Ability',
  'Quantitative Aptitude & Maths',
  'English & Hindi Language',
  'General Science & Computer',
] as const;

const GOVT_TOPIC_KEYWORDS: Record<(typeof GOVT_EXAM_TOPICS)[number], string[]> = {
  'General Knowledge & Current Affairs': [
    'constitution', 'article', 'parliament', 'president', 'prime minister', 'governor',
    'supreme court', 'high court', 'haryana', 'india', 'capital', 'river', 'mountain',
    'history', 'battle', 'empire', 'mughal', 'freedom', 'gandhi', 'geography', 'polity',
    'economy', 'rbi', 'gdp', 'budget', 'scheme', 'yojana', 'award', 'nobel', 'bharat ratna',
    'current affairs', 'hssc', 'ssc', 'census', 'festival', 'dance', 'temple', 'national park',
    'संविधान', 'अनुच्छेद', 'संसद', 'राष्ट्रपति', 'प्रधानमंत्री', 'हरियाणा', 'भारत', 'राजधानी',
    'नदी', 'इतिहास', 'भूगोल', 'अर्थव्यवस्था', 'योजना', 'पुरस्कार', 'सामान्य ज्ञान',
  ],
  'Reasoning & Mental Ability': [
    'series', 'coding', 'decoding', 'analogy', 'odd one out', 'blood relation', 'direction',
    'syllogism', 'venn diagram', 'seating arrangement', 'puzzle', 'mirror image', 'water image',
    'missing number', 'alphabet', 'ranking', 'clock', 'calendar', 'dice', 'cube', 'statement',
    'conclusion', 'reasoning', 'sequence', 'pattern',
    'श्रृंखला', 'कोडिंग', 'रक्त संबंध', 'दिशा', 'तर्कशक्ति', 'दर्पण', 'कैलेंडर', 'पासा', 'कथन', 'निष्कर्ष',
  ],
  'Quantitative Aptitude & Maths': [
    'percentage', 'profit', 'loss', 'discount', 'simple interest', 'compound interest',
    'ratio', 'proportion', 'average', 'time and work', 'speed', 'distance', 'train', 'boat',
    'lcm', 'hcf', 'algebra', 'trigonometry', 'geometry', 'triangle', 'circle', 'area',
    'volume', 'perimeter', 'equation', 'square root', 'cube root', 'fraction', 'decimal',
    'number system', 'simplification', 'mensuration', 'probability',
    'प्रतिशत', 'लाभ', 'हानि', 'ब्याज', 'अनुपात', 'औसत', 'समय', 'दूरी', 'क्षेत्रफल', 'आयतन', 'गणित', 'समीकरण',
  ],
  'English & Hindi Language': [
    'synonym', 'antonym', 'idiom', 'phrase', 'one word substitution', 'spelling', 'grammar',
    'tense', 'preposition', 'conjunction', 'active voice', 'passive voice', 'direct speech',
    'indirect speech', 'error detection', 'fill in the blank', 'comprehension', 'cloze',
    'पर्यायवाची', 'विलोम', 'मुहावरा', 'लोकोक्ति', 'संधि', 'समास', 'अलंकार', 'रस', 'छंद',
    'तत्सम', 'तद्भव', 'व्याकरण', 'शुद्ध वर्तनी', 'कारक', 'उपसर्ग', 'प्रत्यय', 'संज्ञा', 'सर्वनाम', 'क्रिया',
  ],
  'General Science & Computer': [
    'vitamin', 'blood', 'heart', 'brain', 'cell', 'dna', 'rna', 'photosynthesis', 'acid',
    'base', 'ph value', 'element', 'periodic table', 'atom', 'molecule', 'newton', 'force',
    'gravity', 'electricity', 'voltage', 'ohm', 'light', 'lens', 'mirror', 'sound', 'planet',
    'solar system', 'disease', 'vaccine', 'bacteria', 'virus', 'computer', 'cpu', 'ram',
    'ms word', 'ms excel', 'internet', 'software', 'hardware', 'networking',
    'विटामिन', 'रक्त', 'कोशिका', 'अम्ल', 'क्षार', 'परमाणु', 'बल', 'प्रकाश', 'विद्युत', 'ग्रह', 'रोग', 'विज्ञान', 'कंप्यूटर',
  ],
};

function classifyTopic(text: string, fallbackIndex: number, category: McqCategory = 'computer'): string {
  const lower = text.toLowerCase();
  const topicList = category === 'govt-exam' ? GOVT_EXAM_TOPICS : TOPICS;
  const keywordMap: Record<string, string[]> = category === 'govt-exam' ? GOVT_TOPIC_KEYWORDS : TOPIC_KEYWORDS;
  let bestTopic: string = topicList[fallbackIndex % topicList.length];
  let bestScore = 0;

  for (const topic of topicList) {
    let score = 0;
    for (const kw of keywordMap[topic] || []) {
      if (lower.includes(kw)) {
        score += kw.length > 5 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }
  return bestTopic;
}

function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

function letterToIndex(ch: string): number {
  const c = ch.trim().toUpperCase();
  if (c === 'A' || c === '1' || c === 'क') return 0;
  if (c === 'B' || c === '2' || c === 'ख') return 1;
  if (c === 'C' || c === '3' || c === 'ग') return 2;
  if (c === 'D' || c === '4' || c === 'घ') return 3;
  return 0;
}

export async function extractPdfLines(buffer: Buffer): Promise<{ lines: string[]; totalPages: number }> {
  const data = new Uint8Array(buffer);
  const loadingTask = getDocument({
    data,
    useSystemFonts: true,
    disableFontFace: true,
  });
  const pdf = await loadingTask.promise;
  const allLines: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const textContent = await page.getTextContent();

    interface PositionedItem {
      str: string;
      x: number;
      y: number;
    }

    const items: PositionedItem[] = [];
    for (const raw of textContent.items) {
      if ('str' in raw && typeof raw.str === 'string') {
        const str = raw.str.replace(/\s+/g, ' ');
        if (!str.trim()) continue;
        const transform = Array.isArray(raw.transform) ? raw.transform : [1, 0, 0, 1, 0, 0];
        items.push({
          str,
          x: Number(transform[4]) || 0,
          y: Number(transform[5]) || 0,
        });
      }
    }

    // Group items by vertical y-coordinate (top to bottom)
    items.sort((a, b) => {
      if (Math.abs(b.y - a.y) > 3.5) return b.y - a.y;
      return a.x - b.x;
    });

    const rows: PositionedItem[][] = [];
    for (const item of items) {
      const lastRow = rows[rows.length - 1];
      if (lastRow && Math.abs(lastRow[0].y - item.y) <= 3.5) {
        lastRow.push(item);
      } else {
        rows.push([item]);
      }
    }

    for (const row of rows) {
      row.sort((a, b) => a.x - b.x);
      const line = row
        .map((r) => r.str.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      // Skip standalone page number footers
      if (!line) continue;
      if (/^(?:page|pg\.?)\s*\d+(?:\s*(?:of|\/)\s*\d+)?$/i.test(line)) continue;
      if (/^[-–—\s]*\d{1,4}[-–—\s]*$/.test(line)) continue;
      allLines.push(line);
    }
  }

  return { lines: allLines, totalPages: pdf.numPages };
}

function extractAnswerKeyMap(lines: string[]): { bodyLines: string[]; answerMap: Map<number, number> } {
  const answerMap = new Map<number, number>();
  let keyStartIdx = -1;

  for (let i = Math.floor(lines.length * 0.45); i < lines.length; i++) {
    if (/^(?:answer\s*key|answers?|correct\s*answers?|उत्तर\s*कुंजी|उत्तरमाला)\s*[:：\-–—]?$/i.test(lines[i].trim())) {
      keyStartIdx = i;
      break;
    }
  }

  if (keyStartIdx === -1) {
    return { bodyLines: lines, answerMap };
  }

  const keyText = lines.slice(keyStartIdx + 1).join(' ');
  const pairRegex = /(?:Q\.?\s*)?(\d{1,4})\s*[\.\)\-:\s]\s*\(?([A-Da-d1-4कखगघ])\)?/g;
  let m: RegExpExecArray | null;
  while ((m = pairRegex.exec(keyText)) !== null) {
    const qNum = parseInt(m[1], 10);
    if (!Number.isNaN(qNum)) {
      answerMap.set(qNum, letterToIndex(m[2]));
    }
  }

  return { bodyLines: lines.slice(0, keyStartIdx), answerMap };
}

function splitInlineOptions(text: string): { stem: string; opts: Array<{ idx: number; text: string }> } | null {
  // Matches (a) ... (b) ... (c) ... (d) ... OR A) ... B) ... C) ... D) ... OR A. ... B. ...
  const patterns = [
    /(?:^|\s)\(([A-Da-d])\)\s+/g,
    /(?:^|\s)([A-Da-d])\)\s+/g,
    /(?:^|\s)([A-D])\.\s+/g,
    /(?:^|\s)\(([1-4])\)\s+/g,
  ];

  for (const basePattern of patterns) {
    const regex = new RegExp(basePattern.source, 'g');
    const matches: Array<{ index: number; end: number; label: string }> = [];
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      matches.push({
        index: m.index,
        end: m.index + m[0].length,
        label: m[1],
      });
    }

    if (matches.length >= 2) {
      // Verify labels include at least A and B in order
      const labels = matches.map((x) => letterToIndex(x.label));
      if (labels.includes(0) && labels.includes(1)) {
        const stem = text.slice(0, matches[0].index).trim();
        const opts: Array<{ idx: number; text: string }> = [];
        for (let i = 0; i < matches.length; i++) {
          const nextStart = i + 1 < matches.length ? matches[i + 1].index : text.length;
          const optText = text.slice(matches[i].end, nextStart).trim();
          opts.push({ idx: letterToIndex(matches[i].label), text: optText });
        }
        return { stem, opts };
      }
    }
  }
  return null;
}

export function parseMcqLines(rawLines: string[], category: McqCategory = 'computer'): ParsedMcqQuestion[] {
  const { bodyLines, answerMap } = extractAnswerKeyMap(rawLines);
  const questions: ParsedMcqQuestion[] = [];

  // Question start regex: "1. What is...", "Q.1 ...", "Q1) ...", "Ques 12: ...", "प्रश्न 1. ..."
  const qStartRegex = /^(?:(?:Q(?:ues(?:tion)?)?\.?\s*|प्रश्न\s*)(\d{1,4})[\.\)\-:\s]+|(\d{1,4})\s*[\.\)]\s+)(.+)$/i;
  const singleOptRegex = /^(?:\(([A-Da-d1-4कखगघ])\)|([A-Da-d1-4कखगघ])[\.\)])\s*(.+)$/;
  const inlineAnsRegex = /^(?:ans(?:wer)?|correct\s*ans(?:wer)?|उत्तर|सही\s*उत्तर)\s*[:.\-–—]?\s*\(?([A-Da-d1-4कखगघ])\)?(?:\b.*)?$/i;
  const trailingAnsRegex = /\s*(?:Ans(?:wer)?|Correct\s*Ans(?:wer)?|उत्तर)\s*[:.\-–—]?\s*\(?([A-Da-d1-4कखगघ])\)?\s*$/i;

  interface DraftQ {
    qNum: number;
    stemLines: string[];
    options: string[];
    answer: number | null;
    lastOptIdx: number;
  }

  let current: DraftQ | null = null;

  const finalizeCurrent = () => {
    if (!current) return;
    const filledOptions = current.options.map((o) => (o || '').trim());
    const validCount = filledOptions.filter(Boolean).length;

    // Try splitting inline options if they were embedded in stemLines
    let combinedStem = current.stemLines.join('\n').trim();
    if (validCount < 2) {
      const inline = splitInlineOptions(combinedStem.replace(/\n/g, ' '));
      if (inline) {
        combinedStem = inline.stem;
        for (const o of inline.opts) {
          if (o.idx >= 0 && o.idx < 4 && !filledOptions[o.idx]) {
            filledOptions[o.idx] = o.text;
          }
        }
      }
    }

    // Clean any trailing "Ans: (b)" attached to option D
    for (let i = 0; i < 4; i++) {
      const m = filledOptions[i].match(trailingAnsRegex);
      if (m) {
        if (current.answer === null) current.answer = letterToIndex(m[1]);
        filledOptions[i] = filledOptions[i].replace(trailingAnsRegex, '').trim();
      }
    }

    const nonEmptyCount = filledOptions.filter(Boolean).length;
    if (!combinedStem || nonEmptyCount < 2) {
      current = null;
      return;
    }

    // Pad missing options if a PDF had 2-3 options so test UI always stays clean
    for (let i = 0; i < 4; i++) {
      if (!filledOptions[i]) filledOptions[i] = `Option ${['A', 'B', 'C', 'D'][i]}`;
    }

    // Separate English and Hindi stem lines if bilingual
    const stemParts = combinedStem.split('\n').map((s) => s.trim()).filter(Boolean);
    const enParts = stemParts.filter((s) => !hasDevanagari(s));
    const hiParts = stemParts.filter((s) => hasDevanagari(s));

    const enText = enParts.length ? enParts.join(' ') : combinedStem.replace(/\n/g, ' ');
    const hiText = hiParts.length ? hiParts.join(' ') : '';

    let answerIdx = current.answer;
    if (answerIdx === null && answerMap.has(current.qNum)) {
      answerIdx = answerMap.get(current.qNum)!;
    }
    if (answerIdx === null || answerIdx < 0 || answerIdx > 3) {
      answerIdx = 0;
    }

    const topicText = `${enText} ${hiText} ${filledOptions.join(' ')}`;
    const topic = classifyTopic(topicText, questions.length, category);

    questions.push({
      id: questions.length + 1,
      topic,
      en: enText,
      hi: hiText,
      options: [filledOptions[0], filledOptions[1], filledOptions[2], filledOptions[3]],
      answer: answerIdx,
    });

    current = null;
  };

  for (const rawLine of bodyLines) {
    const line = rawLine.trim();
    if (!line) continue;

    // 1. Check inline answer line first
    const ansMatch = line.match(inlineAnsRegex);
    if (ansMatch && current) {
      current.answer = letterToIndex(ansMatch[1]);
      continue;
    }

    // 2. Check if line contains multiple inline options like "(a) RAM (b) ROM (c) CPU (d) ALU"
    if (current) {
      const multiOpt = splitInlineOptions(line);
      if (multiOpt && multiOpt.opts.length >= 2) {
        if (multiOpt.stem) {
          if (current.lastOptIdx === -1) {
            current.stemLines.push(multiOpt.stem);
          } else {
            current.options[current.lastOptIdx] = (current.options[current.lastOptIdx] + ' ' + multiOpt.stem).trim();
          }
        }
        for (const o of multiOpt.opts) {
          if (o.idx >= 0 && o.idx < 4) {
            current.options[o.idx] = o.text;
            current.lastOptIdx = o.idx;
          }
        }
        continue;
      }
    }

    // 3. Check single option line "(a) ...", "A. ...", "b) ..."
    // Avoid confusing "1. Question..." with option (1) unless we already started a question without letter options
    const optMatch = line.match(singleOptRegex);
    if (optMatch && current) {
      const label = optMatch[1] || optMatch[2];
      const isNumericOption = /^[1-4]$/.test(label);
      const isLetterOption = !isNumericOption;
      const alreadyHasOptions = current.options.some(Boolean);
      const looksLikeNewQuestion = isNumericOption && current.options.filter(Boolean).length >= 3;

      if ((isLetterOption || (isNumericOption && !looksLikeNewQuestion)) && (isLetterOption || !alreadyHasOptions || current.lastOptIdx >= 0)) {
        const idx = letterToIndex(label);
        if (idx >= 0 && idx < 4) {
          current.options[idx] = optMatch[3].trim();
          current.lastOptIdx = idx;
          continue;
        }
      }
    }

    // 4. Check question start line
    const qMatch = line.match(qStartRegex);
    if (qMatch) {
      const qNum = parseInt(qMatch[1] || qMatch[2], 10);
      const rest = (qMatch[3] || '').trim();
      finalizeCurrent();
      current = {
        qNum: Number.isNaN(qNum) ? questions.length + 1 : qNum,
        stemLines: [],
        options: ['', '', '', ''],
        answer: null,
        lastOptIdx: -1,
      };
      // Handle case where options start on the same line as the question
      const inlineOnSameLine = splitInlineOptions(rest);
      if (inlineOnSameLine && inlineOnSameLine.opts.length >= 2) {
        if (inlineOnSameLine.stem) current.stemLines.push(inlineOnSameLine.stem);
        for (const o of inlineOnSameLine.opts) {
          if (o.idx >= 0 && o.idx < 4) {
            current.options[o.idx] = o.text;
            current.lastOptIdx = o.idx;
          }
        }
      } else {
        current.stemLines.push(rest);
      }
      continue;
    }

    // 5. Continuation line for current question stem or last option
    if (current) {
      if (current.lastOptIdx >= 0) {
        current.options[current.lastOptIdx] = (current.options[current.lastOptIdx] + ' ' + line).trim();
      } else {
        current.stemLines.push(line);
      }
    }
  }

  finalizeCurrent();
  return questions;
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildMixedThirtyMcqTests(
  questions: ParsedMcqQuestion[],
  options: {
    fileName: string;
    sourceFormat?: McqSourceFormat;
    category?: McqCategory;
    examCategory?: string;
    totalPages: number;
    titlePrefix?: string;
    durationMinutes?: number;
    questionsPerTest?: number;
    mixTopics?: boolean;
    includePartialLast?: boolean;
    startTestNumber?: number;
  }
): PdfConversionResult {
  const category: McqCategory = options.category === 'govt-exam' ? 'govt-exam' : 'computer';
  const examCategory = (options.examCategory || (category === 'govt-exam' ? 'All Govt. Exams' : 'Computer MCQ')).trim();
  const perTest = Math.max(5, Math.min(100, options.questionsPerTest || 30));
  const duration = Math.max(5, Math.min(180, options.durationMinutes || (category === 'govt-exam' ? 30 : 15)));
  const titlePrefix = (options.titlePrefix || (category === 'govt-exam' ? 'Govt. Exam Mock Test' : 'Mixed MCQ Test')).trim();
  const mixTopics = options.mixTopics !== false;
  const includePartialLast = options.includePartialLast !== false;
  const startNum = options.startTestNumber || 1;
  const sourceFormat: McqSourceFormat = options.sourceFormat || 'pdf';

  const baseTopics: readonly string[] = category === 'govt-exam' ? GOVT_EXAM_TOPICS : TOPICS;
  const topicSummary: Record<string, number> = {};
  for (const t of baseTopics) topicSummary[t] = 0;

  // Group into topic buckets (preserving custom topics for Govt. Exam uploads)
  const buckets = new Map<string, ParsedMcqQuestion[]>();
  for (const t of baseTopics) buckets.set(t, []);

  for (const q of questions) {
    let t = q.topic || baseTopics[0];
    if (!buckets.has(t)) {
      if (category === 'govt-exam') {
        buckets.set(t, []);
        topicSummary[t] = 0;
      } else {
        t = baseTopics[0];
      }
    }
    buckets.get(t)!.push(q);
    topicSummary[t] = (topicSummary[t] || 0) + 1;
  }

  // Drop empty topic keys from summary so UI shows only populated subjects when custom topics are used
  for (const key of Object.keys(topicSummary)) {
    if (topicSummary[key] === 0 && !baseTopics.includes(key)) {
      delete topicSummary[key];
    }
  }

  // Build ordered pool: round-robin interleaved across all topics for true mixed-topic tests
  let orderedPool: ParsedMcqQuestion[] = [];
  if (mixTopics) {
    for (const arr of buckets.values()) shuffleInPlace(arr);
    const topicKeys = Array.from(buckets.keys());
    let added = true;
    while (added) {
      added = false;
      for (const k of topicKeys) {
        const bucket = buckets.get(k)!;
        if (bucket.length > 0) {
          orderedPool.push(bucket.shift()!);
          added = true;
        }
      }
    }
  } else {
    orderedPool = [...questions];
  }

  const warnings: string[] = [];
  const tests: GeneratedMcqTest[] = [];
  const batchStamp = Date.now().toString(36);
  const idPrefix = category === 'govt-exam' ? `govt-${sourceFormat}` : sourceFormat;

  for (let offset = 0, idx = 0; offset < orderedPool.length; offset += perTest, idx++) {
    const chunk = orderedPool.slice(offset, offset + perTest);
    if (chunk.length < perTest && tests.length > 0 && !includePartialLast) {
      warnings.push(
        `Skipped ${chunk.length} leftover question(s) after creating ${tests.length} complete ${perTest}-MCQ test(s).`
      );
      break;
    }

    const topicCounts: Record<string, number> = {};
    for (const q of chunk) {
      topicCounts[q.topic] = (topicCounts[q.topic] || 0) + 1;
    }

    const testNumber = startNum + idx;
    const isPartial = chunk.length < perTest;
    const testId = `${idPrefix}-${batchStamp}-${testNumber}`;
    const first = chunk[0];
    const distinctTopicCount = Object.keys(topicCounts).length;

    tests.push({
      id: testId,
      title: `${titlePrefix} ${testNumber}${isPartial ? ` (${chunk.length} MCQs)` : ''}`,
      duration,
      questions: chunk.length,
      live: true,
      category,
      examCategory,
      sourcePdf: options.fileName,
      sourceFormat,
      isPdfGenerated: true,
      sampleTopic:
        category === 'govt-exam'
          ? `${examCategory} (${distinctTopicCount || 1} Subject${distinctTopicCount === 1 ? '' : 's'})`
          : 'Mixed Topics (4 Syllabus Areas)',
      sampleQuestion: first ? first.en : '',
      options: first ? first.options : ['Option A', 'Option B', 'Option C', 'Option D'],
      answer: first ? first.answer : 0,
      topicCounts,
      questionBank: chunk.map((q, qIdx) => ({
        ...q,
        id: qIdx + 1,
      })),
    });
  }

  if (questions.length < perTest) {
    warnings.push(
      `Uploaded file contained ${questions.length} MCQ(s), fewer than ${perTest}. Created 1 mixed-topic test with all ${questions.length} extracted questions.`
    );
  }

  return {
    fileName: options.fileName,
    sourceFormat,
    category,
    examCategory,
    totalPages: options.totalPages,
    totalQuestionsParsed: questions.length,
    questionsPerTest: perTest,
    topicSummary,
    tests,
    warnings,
  };
}

// =========================================================================
// Multi-Format Parsers: CSV, Excel (.xlsx / .xls), and Word (.doc / .docx)
// =========================================================================

function resolveAnswerFromCell(rawAns: string, options: [string, string, string, string]): number {
  const cleaned = String(rawAns || '').trim();
  if (!cleaned) return 0;

  const letterMatch = cleaned.match(/^(?:option\s*)?\(?([A-Da-d1-4कखगघ])\)?[\.\)]?$/i);
  if (letterMatch) {
    return letterToIndex(letterMatch[1]);
  }

  // Try matching option text directly (case-insensitive)
  const lower = cleaned.toLowerCase();
  for (let i = 0; i < 4; i++) {
    if (options[i] && options[i].trim().toLowerCase() === lower) {
      return i;
    }
  }

  const embeddedMatch = cleaned.match(/\b([A-Da-d1-4कखगघ])\b/);
  if (embeddedMatch) {
    return letterToIndex(embeddedMatch[1]);
  }
  return 0;
}

function normalizeCanonicalTopic(
  rawTopic: string,
  fallbackText: string,
  idx: number,
  category: McqCategory = 'computer'
): string {
  const cleanRaw = String(rawTopic || '').trim();
  const t = cleanRaw.toLowerCase();
  if (category === 'govt-exam') {
    if (t) {
      if (t.includes('gk') || t.includes('general knowledge') || t.includes('current') || t.includes('polity') || t.includes('history') || t.includes('geography') || t.includes('haryana')) {
        return 'General Knowledge & Current Affairs';
      }
      if (t.includes('reason') || t.includes('mental') || t.includes('logic') || t.includes('तर्क')) {
        return 'Reasoning & Mental Ability';
      }
      if (t.includes('math') || t.includes('quant') || t.includes('aptitude') || t.includes('arithmetic') || t.includes('गणित')) {
        return 'Quantitative Aptitude & Maths';
      }
      if (t.includes('english') || t.includes('hindi') || t.includes('grammar') || t.includes('language') || t.includes('व्याकरण')) {
        return 'English & Hindi Language';
      }
      if (t.includes('science') || t.includes('physics') || t.includes('chemistry') || t.includes('biology') || t.includes('computer') || t.includes('विज्ञान')) {
        return 'General Science & Computer';
      }
      return cleanRaw.slice(0, 60);
    }
    return classifyTopic(fallbackText, idx, 'govt-exam');
  }

  if (t) {
    if (t.includes('office') || t.includes('word') || t.includes('excel') || t.includes('powerpoint')) {
      return 'MS Office';
    }
    if (t.includes('internet') || t.includes('html') || t.includes('dhtml') || t.includes('web')) {
      return 'Internet, HTML/DHTML';
    }
    if (t.includes('network')) {
      return 'Networking';
    }
    if (t.includes('window') || t.includes('fundamental') || t.includes('hardware') || t.includes('memory')) {
      return 'Windows & Computer Fundamentals';
    }
  }
  return classifyTopic(fallbackText, idx, 'computer');
}

export function parseTabularMcqRows(rawRows: string[][], category: McqCategory = 'computer'): ParsedMcqQuestion[] {
  const rows = rawRows
    .map((r) => r.map((c) => String(c ?? '').replace(/\s+/g, ' ').trim()))
    .filter((r) => r.some((c) => c.length > 0));

  if (!rows.length) return [];

  // Detect if spreadsheet/CSV is actually single-column text lines
  const multiColCount = rows.filter((r) => r.filter(Boolean).length >= 3).length;
  if (multiColCount === 0) {
    const flatLines = rows.map((r) => r.filter(Boolean).join(' ')).filter(Boolean);
    return parseMcqLines(flatLines, category);
  }

  // Detect header row in first 3 rows
  let headerRowIdx = -1;
  const colMap = {
    question: -1,
    hindi: -1,
    optA: -1,
    optB: -1,
    optC: -1,
    optD: -1,
    answer: -1,
    topic: -1,
  };

  for (let r = 0; r < Math.min(3, rows.length); r++) {
    const cells = rows[r].map((c) => c.toLowerCase());
    let hits = 0;
    const candidate = { ...colMap };
    cells.forEach((cell, cIdx) => {
      if (!cell) return;
      if (candidate.hindi === -1 && (cell.includes('hindi') || cell.includes('हिन्दी') || cell.includes('हिंदी') || cell === 'hi' || cell.includes('question_hi'))) {
        candidate.hindi = cIdx;
        hits++;
      } else if (candidate.question === -1 && (cell.includes('question') || cell === 'q' || cell === 'ques' || cell.includes('प्रश्न'))) {
        candidate.question = cIdx;
        hits++;
      } else if (candidate.optA === -1 && (/^(?:opt(?:ion)?[\s_-]*a|opt(?:ion)?[\s_-]*1|a|विकल्प\s*a|क)$/i.test(cell))) {
        candidate.optA = cIdx;
        hits++;
      } else if (candidate.optB === -1 && (/^(?:opt(?:ion)?[\s_-]*b|opt(?:ion)?[\s_-]*2|b|विकल्प\s*b|ख)$/i.test(cell))) {
        candidate.optB = cIdx;
        hits++;
      } else if (candidate.optC === -1 && (/^(?:opt(?:ion)?[\s_-]*c|opt(?:ion)?[\s_-]*3|c|विकल्प\s*c|ग)$/i.test(cell))) {
        candidate.optC = cIdx;
        hits++;
      } else if (candidate.optD === -1 && (/^(?:opt(?:ion)?[\s_-]*d|opt(?:ion)?[\s_-]*4|d|विकल्प\s*d|घ)$/i.test(cell))) {
        candidate.optD = cIdx;
        hits++;
      } else if (candidate.answer === -1 && (cell.includes('ans') || cell.includes('correct') || cell.includes('उत्तर') || cell === 'key')) {
        candidate.answer = cIdx;
        hits++;
      } else if (candidate.topic === -1 && (cell.includes('topic') || cell.includes('subject') || cell.includes('category') || cell.includes('module') || cell.includes('विषय'))) {
        candidate.topic = cIdx;
        hits++;
      }
    });

    if (hits >= 3 && candidate.question !== -1 && candidate.optA !== -1 && candidate.optB !== -1) {
      headerRowIdx = r;
      Object.assign(colMap, candidate);
      break;
    }
  }

  const dataRows = headerRowIdx >= 0 ? rows.slice(headerRowIdx + 1) : rows;
  const parsed: ParsedMcqQuestion[] = [];

  for (const row of dataRows) {
    let qEn = '';
    let qHi = '';
    let opts: [string, string, string, string] = ['', '', '', ''];
    let ansRaw = '';
    let topicRaw = '';

    if (headerRowIdx >= 0) {
      qEn = (row[colMap.question] || '').trim();
      qHi = colMap.hindi >= 0 ? (row[colMap.hindi] || '').trim() : '';
      opts = [
        colMap.optA >= 0 ? (row[colMap.optA] || '').trim() : '',
        colMap.optB >= 0 ? (row[colMap.optB] || '').trim() : '',
        colMap.optC >= 0 ? (row[colMap.optC] || '').trim() : '',
        colMap.optD >= 0 ? (row[colMap.optD] || '').trim() : '',
      ];
      ansRaw = colMap.answer >= 0 ? (row[colMap.answer] || '').trim() : '';
      topicRaw = colMap.topic >= 0 ? (row[colMap.topic] || '').trim() : '';
    } else {
      // Positional fallback: skip leading serial number if col 0 is purely digits
      const offset = /^\d{1,4}[\.\)]?$/.test(row[0] || '') && row.length >= 6 ? 1 : 0;
      qEn = (row[offset] || '').trim();
      opts = [
        (row[offset + 1] || '').trim(),
        (row[offset + 2] || '').trim(),
        (row[offset + 3] || '').trim(),
        (row[offset + 4] || '').trim(),
      ];
      ansRaw = (row[offset + 5] || '').trim();
      topicRaw = (row[offset + 6] || '').trim();
      qHi = (row[offset + 7] || '').trim();
    }

    // Strip accidental leading numbering like "1. " from question cell
    qEn = qEn.replace(/^(?:Q\.?\s*\d+[\.\)\-:\s]+|\d+[\.\)]\s+)/i, '').trim();
    const validOpts = opts.filter(Boolean).length;
    if (!qEn || validOpts < 2) continue;

    for (let i = 0; i < 4; i++) {
      if (!opts[i]) opts[i] = `Option ${['A', 'B', 'C', 'D'][i]}`;
    }

    const answerIdx = resolveAnswerFromCell(ansRaw, opts);
    const topic = normalizeCanonicalTopic(topicRaw, `${qEn} ${qHi} ${opts.join(' ')}`, parsed.length, category);

    parsed.push({
      id: parsed.length + 1,
      topic,
      en: qEn,
      hi: qHi,
      options: opts,
      answer: answerIdx,
    });
  }

  // If tabular parsing found nothing, fall back to free-text line parser
  if (!parsed.length) {
    const flatLines = rows.map((r) => r.filter(Boolean).join(' ')).filter(Boolean);
    return parseMcqLines(flatLines, category);
  }

  return parsed;
}

function parseCsvText(csvText: string): string[][] {
  const clean = csvText.replace(/^\uFEFF/, '');
  // Auto-detect delimiter from first non-empty line
  const firstLine = clean.split(/\r?\n/).find((l) => l.trim().length > 0) || '';
  const commaCount = (firstLine.match(/,/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const delimiter = tabCount > commaCount && tabCount >= semiCount ? '\t' : semiCount > commaCount ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function extractCsvQuestions(
  buffer: Buffer,
  category: McqCategory = 'computer'
): { questions: ParsedMcqQuestion[]; totalSheets: number } {
  const text = buffer.toString('utf8');
  const rows = parseCsvText(text);
  const questions = parseTabularMcqRows(rows, category);
  return { questions, totalSheets: 1 };
}

function cellValueToString(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    return String(val).trim();
  }
  if (val instanceof Date) {
    return val.toISOString().slice(0, 10);
  }
  if (typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    if (Array.isArray(obj.richText)) {
      return obj.richText.map((part) => String((part as { text?: string }).text || '')).join('').trim();
    }
    if (typeof obj.text === 'string') return obj.text.trim();
    if (obj.result !== undefined && obj.result !== null) return cellValueToString(obj.result);
  }
  return String(val).trim();
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n) || 32));
}

function extractReadableBinaryLines(buffer: Buffer): string[] {
  // Scan UTF-16LE runs (used by Word .doc and Excel .xls BIFF) and UTF-8/ASCII runs
  const collected: string[] = [];

  // 1) UTF-16LE extraction (handles English + Devanagari Hindi Unicode in legacy .doc/.xls)
  const utf16Text = buffer.toString('utf16le');
  const utf16Chunks = utf16Text.split(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFD]+/);
  for (const chunk of utf16Chunks) {
    for (const part of chunk.split(/[\r\n]+/)) {
      const cleaned = part.replace(/\s+/g, ' ').trim();
      if (cleaned.length >= 3 && /[A-Za-z0-9\u0900-\u097F]/.test(cleaned)) {
        // Filter out binary noise with too many non-printable/weird symbols
        const readableChars = (cleaned.match(/[A-Za-z0-9\u0900-\u097F\s.,?!():;\-+/'%&<>_[\]]/g) || []).length;
        if (readableChars / cleaned.length >= 0.8) {
          collected.push(cleaned);
        }
      }
    }
  }

  // 2) Fallback Latin1/UTF-8 ASCII runs if UTF-16LE didn't yield enough lines
  if (collected.length < 4) {
    const latin = buffer.toString('latin1');
    const asciiRuns = latin.match(/[\x20-\x7E\r\n]{4,}/g) || [];
    for (const run of asciiRuns) {
      for (const part of run.split(/[\r\n]+/)) {
        const cleaned = part.replace(/\s+/g, ' ').trim();
        if (cleaned.length >= 3 && /[A-Za-z0-9]/.test(cleaned)) {
          collected.push(cleaned);
        }
      }
    }
  }

  return collected;
}

export async function extractExcelQuestions(
  buffer: Buffer,
  category: McqCategory = 'computer'
): Promise<{ questions: ParsedMcqQuestion[]; totalSheets: number }> {
  const isZipOoxml = buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;

  if (isZipOoxml) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as Parameters<typeof workbook.xlsx.load>[0]);
    const allQuestions: ParsedMcqQuestion[] = [];
    let sheetCount = 0;

    workbook.eachSheet((worksheet) => {
      sheetCount++;
      const rows: string[][] = [];
      worksheet.eachRow({ includeEmpty: false }, (row) => {
        const values = Array.isArray(row.values) ? row.values.slice(1) : [];
        const cells = values.map((v) => cellValueToString(v));
        if (cells.some(Boolean)) {
          rows.push(cells);
        }
      });
      if (rows.length) {
        const sheetQs = parseTabularMcqRows(rows, category);
        allQuestions.push(...sheetQs);
      }
    });

    return {
      questions: allQuestions.map((q, idx) => ({ ...q, id: idx + 1 })),
      totalSheets: Math.max(1, sheetCount),
    };
  }

  // Non-OOXML .xls: support HTML tables, XML SpreadsheetML, CSV/TSV saved as .xls, or binary BIFF .xls
  const textPreview = buffer.subarray(0, 2048).toString('utf8');
  if (/<table[\s>]|<tr[\s>]/i.test(textPreview)) {
    const html = buffer.toString('utf8');
    const rows: string[][] = [];
    const trMatches = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const cells = (tr.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/gi) || []).map((td) =>
        decodeHtmlEntities(td.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
      );
      if (cells.some(Boolean)) rows.push(cells);
    }
    return { questions: parseTabularMcqRows(rows, category), totalSheets: 1 };
  }

  if (/<Workbook|<Row[\s>]/i.test(textPreview)) {
    const xml = buffer.toString('utf8');
    const rows: string[][] = [];
    const rowMatches = xml.match(/<Row[^>]*>[\s\S]*?<\/Row>/gi) || [];
    for (const rXml of rowMatches) {
      const cells = (rXml.match(/<Data[^>]*>[\s\S]*?<\/Data>/gi) || []).map((d) =>
        decodeHtmlEntities(d.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
      );
      if (cells.some(Boolean)) rows.push(cells);
    }
    return { questions: parseTabularMcqRows(rows, category), totalSheets: 1 };
  }

  // Check if plain CSV/TSV text saved with .xls extension
  const isOleBinary = buffer.length >= 4 && buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
  if (!isOleBinary) {
    const rows = parseCsvText(buffer.toString('utf8'));
    return { questions: parseTabularMcqRows(rows, category), totalSheets: 1 };
  }

  // Legacy OLE2 .xls binary fallback: extract readable text lines
  const lines = extractReadableBinaryLines(buffer);
  return { questions: parseMcqLines(lines, category), totalSheets: 1 };
}

function stripRtfToLines(rtf: string): string[] {
  const text = rtf
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\line/g, '\n')
    .replace(/\\tab/g, ' ')
    .replace(/\\u(-?\d+)\??/g, (_m, code) => {
      let n = parseInt(code, 10);
      if (n < 0) n += 65536;
      return String.fromCharCode(n);
    })
    .replace(/\\'([0-9a-fA-F]{2})/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\{\\\*?[^{}]*\}/g, '')
    .replace(/\\[a-z]+-?\d* ?/gi, '')
    .replace(/[{}]/g, '');

  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

export async function extractDocQuestions(
  buffer: Buffer,
  category: McqCategory = 'computer'
): Promise<{ questions: ParsedMcqQuestion[]; totalPages: number }> {
  const isZipOoxml = buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;

  if (isZipOoxml) {
    // .docx file — parse cleanly with mammoth
    const result = await mammoth.extractRawText({ buffer });
    const rawText = result.value || '';
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const questions = parseMcqLines(lines, category);
    const estPages = Math.max(1, Math.ceil(lines.length / 42));
    return { questions, totalPages: estPages };
  }

  const head = buffer.subarray(0, 512).toString('utf8').trim();

  // RTF saved as .doc
  if (head.startsWith('{\\rtf')) {
    const lines = stripRtfToLines(buffer.toString('latin1'));
    return { questions: parseMcqLines(lines, category), totalPages: Math.max(1, Math.ceil(lines.length / 42)) };
  }

  // HTML saved as .doc
  if (/^<!doctype|<html|<body|<table/i.test(head)) {
    const html = buffer.toString('utf8');
    // Check if HTML table has MCQ columns
    if (/<table[\s>]/i.test(html)) {
      const rows: string[][] = [];
      const trMatches = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
      for (const tr of trMatches) {
        const cells = (tr.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/gi) || []).map((td) =>
          decodeHtmlEntities(td.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
        );
        if (cells.some(Boolean)) rows.push(cells);
      }
      const tableQs = parseTabularMcqRows(rows, category);
      if (tableQs.length) {
        return { questions: tableQs, totalPages: Math.max(1, Math.ceil(tableQs.length / 10)) };
      }
    }
    const text = decodeHtmlEntities(html.replace(/<(?:br|p|div|li|tr)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '));
    const lines = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
    return { questions: parseMcqLines(lines, category), totalPages: Math.max(1, Math.ceil(lines.length / 42)) };
  }

  // Legacy binary OLE2 .doc
  const isOleBinary = buffer.length >= 4 && buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
  if (isOleBinary) {
    const lines = extractReadableBinaryLines(buffer);
    return { questions: parseMcqLines(lines, category), totalPages: Math.max(1, Math.ceil(lines.length / 42)) };
  }

  // Plain UTF-8 text saved with .doc extension
  const lines = buffer
    .toString('utf8')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return { questions: parseMcqLines(lines, category), totalPages: Math.max(1, Math.ceil(lines.length / 42)) };
}

const SAMPLE_MCQ_ROWS = [
  {
    topic: 'MS Office',
    question: 'Which shortcut key is used to insert a new worksheet in Microsoft Excel?',
    hindi: 'माइक्रोसॉफ्ट एक्सेल (MS Excel) में नई वर्कशीट जोड़ने के लिए किस शॉर्टकट कुंजी का उपयोग किया जाता है?',
    a: 'Shift + F11',
    b: 'Ctrl + N',
    c: 'Alt + Shift + F1',
    d: 'Ctrl + Shift + W',
    answer: 'A',
  },
  {
    topic: 'Internet, HTML/DHTML',
    question: 'Which HTML tag is used to create a hyperlink on a web page?',
    hindi: 'वेब पेज पर हाइपरलिंक बनाने के लिए किस HTML टैग का उपयोग किया जाता है?',
    a: '<link>',
    b: '<a>',
    c: '<href>',
    d: '<url>',
    answer: 'B',
  },
  {
    topic: 'Windows & Computer Fundamentals',
    question: 'Which memory is volatile and loses its data when power is turned off?',
    hindi: 'कौन-सी मेमोरी अस्थायी (Volatile) होती है और बिजली बंद होने पर अपना डेटा खो देती है?',
    a: 'ROM',
    b: 'RAM',
    c: 'SSD',
    d: 'Hard Disk',
    answer: 'B',
  },
  {
    topic: 'Networking',
    question: 'Which networking device operates at Layer 3 (Network Layer) of the OSI model?',
    hindi: 'कौन-सा नेटवर्किंग डिवाइस OSI मॉडल के लेयर 3 (नेटवर्क लेयर) पर कार्य करता है?',
    a: 'Hub',
    b: 'Repeater',
    c: 'Router',
    d: 'Switch',
    answer: 'C',
  },
];

export function buildSampleCsvTemplate(): Buffer {
  const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
  const header = ['Topic', 'Question', 'Question (Hindi)', 'Option A', 'Option B', 'Option C', 'Option D', 'Answer'];
  const lines = [
    header.map(esc).join(','),
    ...SAMPLE_MCQ_ROWS.map((r) => [r.topic, r.question, r.hindi, r.a, r.b, r.c, r.d, r.answer].map(esc).join(',')),
  ];
  return Buffer.from('\uFEFF' + lines.join('\r\n'), 'utf8');
}

export async function buildSampleExcelTemplate(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Computer MCQs');
  sheet.columns = [
    { header: 'Topic', key: 'topic', width: 28 },
    { header: 'Question', key: 'question', width: 52 },
    { header: 'Question (Hindi)', key: 'hindi', width: 52 },
    { header: 'Option A', key: 'a', width: 20 },
    { header: 'Option B', key: 'b', width: 20 },
    { header: 'Option C', key: 'c', width: 20 },
    { header: 'Option D', key: 'd', width: 20 },
    { header: 'Answer', key: 'answer', width: 12 },
  ];
  sheet.getRow(1).font = { bold: true };
  SAMPLE_MCQ_ROWS.forEach((r) => sheet.addRow(r));
  const arrayBuf = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuf);
}

const SAMPLE_GOVT_MCQ_ROWS = [
  {
    topic: 'General Knowledge & Current Affairs',
    question: 'Which Article of the Indian Constitution provides for the Election Commission of India?',
    hindi: 'भारतीय संविधान का कौन-सा अनुच्छेद भारत के निर्वाचन आयोग का प्रावधान करता है?',
    a: 'Article 280',
    b: 'Article 324',
    c: 'Article 352',
    d: 'Article 368',
    answer: 'B',
  },
  {
    topic: 'Reasoning & Mental Ability',
    question: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
    hindi: 'दी गई श्रृंखला में अगला अंक ज्ञात कीजिए: 3, 7, 15, 31, 63, ?',
    a: '125',
    b: '126',
    c: '127',
    d: '128',
    answer: 'C',
  },
  {
    topic: 'Quantitative Aptitude & Maths',
    question: 'If the cost price of 12 pens is equal to the selling price of 10 pens, what is the profit percentage?',
    hindi: 'यदि 12 पेन का क्रय मूल्य 10 पेन के विक्रय मूल्य के बराबर है, तो लाभ प्रतिशत कितना है?',
    a: '15%',
    b: '20%',
    c: '25%',
    d: '10%',
    answer: 'B',
  },
  {
    topic: 'English & Hindi Language',
    question: 'Choose the correct synonym of the word "ABUNDANT".',
    hindi: '"ABUNDANT" शब्द का सही पर्यायवाची चुनिए।',
    a: 'Scarce',
    b: 'Plentiful',
    c: 'Empty',
    d: 'Rare',
    answer: 'B',
  },
  {
    topic: 'General Science & Computer',
    question: 'Which vitamin is primarily responsible for blood clotting in the human body?',
    hindi: 'मानव शरीर में रक्त का थक्का जमाने के लिए मुख्य रूप से कौन-सा विटामिन उत्तरदायी है?',
    a: 'Vitamin A',
    b: 'Vitamin C',
    c: 'Vitamin D',
    d: 'Vitamin K',
    answer: 'D',
  },
];

export function buildSampleGovtCsvTemplate(): Buffer {
  const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
  const header = ['Topic', 'Question', 'Question (Hindi)', 'Option A', 'Option B', 'Option C', 'Option D', 'Answer'];
  const lines = [
    header.map(esc).join(','),
    ...SAMPLE_GOVT_MCQ_ROWS.map((r) => [r.topic, r.question, r.hindi, r.a, r.b, r.c, r.d, r.answer].map(esc).join(',')),
  ];
  return Buffer.from('\uFEFF' + lines.join('\r\n'), 'utf8');
}

export async function buildSampleGovtExcelTemplate(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Govt Exam Mock MCQs');
  sheet.columns = [
    { header: 'Topic', key: 'topic', width: 32 },
    { header: 'Question', key: 'question', width: 54 },
    { header: 'Question (Hindi)', key: 'hindi', width: 54 },
    { header: 'Option A', key: 'a', width: 20 },
    { header: 'Option B', key: 'b', width: 20 },
    { header: 'Option C', key: 'c', width: 20 },
    { header: 'Option D', key: 'd', width: 20 },
    { header: 'Answer', key: 'answer', width: 12 },
  ];
  sheet.getRow(1).font = { bold: true };
  SAMPLE_GOVT_MCQ_ROWS.forEach((r) => sheet.addRow(r));
  const arrayBuf = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuf);
}

