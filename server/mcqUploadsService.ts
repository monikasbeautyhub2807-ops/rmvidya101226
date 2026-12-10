import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const UPLOADS_DIR = path.join(DATA_DIR, 'mcq-uploads');
const INDEX_FILE = path.join(DATA_DIR, 'mcq-files.json');
const GOVT_TESTS_FILE = path.join(DATA_DIR, 'govt-mock-tests.json');

export type McqUploadFormat = 'pdf' | 'excel' | 'csv' | 'doc' | 'jpg' | 'txt';
export type McqUploadCategory = 'computer' | 'govt-exam';

export interface UploadedMcqFileRecord {
  id: string;
  originalName: string;
  storedName: string;
  ext: string;
  format: McqUploadFormat;
  category?: McqUploadCategory;
  examCategory?: string;
  mimeType: string;
  sizeBytes: number;
  questionsParsed: number;
  testsGenerated: number;
  url: string;
  uploadedAt: string;
}

export interface GovtMockQuestionRecord {
  id: number;
  topic: string;
  en: string;
  hi: string;
  options: [string, string, string, string];
  answer: number;
  imageUrl?: string;
}

export interface GovtMockTestRecord {
  id: string;
  title: string;
  examCategory: string;
  duration: number;
  questions: number;
  live: boolean;
  isPdfGenerated?: boolean;
  isAdminUploaded?: boolean;
  sourcePdf?: string;
  sourceFormat?: McqUploadFormat | 'manual';
  imageUrl?: string;
  topicCounts?: Record<string, number>;
  sampleTopic?: string;
  sampleQuestion?: string;
  options?: [string, string, string, string];
  answer?: number;
  questionBank: GovtMockQuestionRecord[];
  createdAt?: string;
  updatedAt?: string;
}

const ALLOWED_EXTENSIONS = new Set(['pdf', 'xlsx', 'xls', 'csv', 'doc', 'docx', 'jpg', 'jpeg', 'txt']);
const SAFE_STORED_NAME_RE = /^[a-zA-Z0-9_-]+\.(pdf|xlsx|xls|csv|doc|docx|jpg|jpeg|txt)$/;

function ensureStorageDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function readIndex(): UploadedMcqFileRecord[] {
  ensureStorageDirs();
  if (!fs.existsSync(INDEX_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(INDEX_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeIndex(records: UploadedMcqFileRecord[]): void {
  ensureStorageDirs();
  fs.writeFileSync(INDEX_FILE, JSON.stringify(records, null, 2), 'utf8');
}

export function sanitizeDisplayFilename(name: string): string {
  const base = path.basename(name || 'mcq-file');
  const cleaned = base.replace(/[^\w.\-\s()]/g, '_').trim();
  return cleaned.slice(0, 120) || 'mcq-file';
}

export function listUploadedMcqFiles(category?: McqUploadCategory): UploadedMcqFileRecord[] {
  const records = readIndex();
  return records
    .filter((r) => {
      if (!r || typeof r.storedName !== 'string' || !SAFE_STORED_NAME_RE.test(r.storedName)) {
        return false;
      }
      if (!category) return true;
      const recCategory: McqUploadCategory = r.category === 'govt-exam' ? 'govt-exam' : 'computer';
      return recCategory === category;
    })
    .sort((a, b) => String(b.uploadedAt || '').localeCompare(String(a.uploadedAt || '')));
}

export function saveUploadedMcqFile(params: {
  buffer: Buffer;
  originalName: string;
  ext: string;
  format: McqUploadFormat;
  category?: McqUploadCategory;
  examCategory?: string;
  mimeType: string;
  questionsParsed: number;
  testsGenerated: number;
}): UploadedMcqFileRecord {
  ensureStorageDirs();
  const cleanExt = params.ext.toLowerCase().replace(/^\./, '');
  if (!ALLOWED_EXTENSIONS.has(cleanExt)) {
    throw new Error('Unsupported file extension.');
  }

  const category: McqUploadCategory = params.category === 'govt-exam' ? 'govt-exam' : 'computer';
  const id = `${category === 'govt-exam' ? 'govtf' : 'mcqf'}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
  const storedName = `${id}.${cleanExt}`;
  const fullPath = path.join(UPLOADS_DIR, storedName);
  fs.writeFileSync(fullPath, params.buffer);

  const record: UploadedMcqFileRecord = {
    id,
    originalName: sanitizeDisplayFilename(params.originalName),
    storedName,
    ext: cleanExt,
    format: params.format,
    category,
    examCategory: params.examCategory ? String(params.examCategory).slice(0, 60) : undefined,
    mimeType: params.mimeType,
    sizeBytes: params.buffer.length,
    questionsParsed: Math.max(0, Number(params.questionsParsed) || 0),
    testsGenerated: Math.max(0, Number(params.testsGenerated) || 0),
    url: `/api/mcq-uploads/${encodeURIComponent(storedName)}`,
    uploadedAt: new Date().toISOString(),
  };

  const existing = readIndex();
  const updated = [record, ...existing].slice(0, 200);
  writeIndex(updated);
  return record;
}

export function deleteUploadedMcqFile(id: string): boolean {
  const cleanId = String(id || '').trim();
  if (!cleanId) return false;
  const records = readIndex();
  const target = records.find((r) => r.id === cleanId);
  if (!target) return false;

  const remaining = records.filter((r) => r.id !== cleanId);
  writeIndex(remaining);

  if (SAFE_STORED_NAME_RE.test(target.storedName)) {
    const filePath = path.join(UPLOADS_DIR, target.storedName);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch {
      // Ignore unlink errors if file was already removed
    }
  }
  return true;
}

export function resolveUploadedMcqFile(storedName: string): {
  filePath: string;
  contentType: string;
  isInlineImage: boolean;
  downloadName: string;
} | null {
  const cleanName = String(storedName || '').trim();
  if (!SAFE_STORED_NAME_RE.test(cleanName)) {
    return null;
  }
  ensureStorageDirs();
  const resolved = path.resolve(UPLOADS_DIR, cleanName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolved)) {
    return null;
  }

  const ext = path.extname(cleanName).slice(1).toLowerCase();
  const contentTypeMap: Record<string, string> = {
    pdf: 'application/pdf',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    xls: 'application/vnd.ms-excel',
    csv: 'text/csv; charset=utf-8',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    txt: 'text/plain; charset=utf-8',
  };

  const record = readIndex().find((r) => r.storedName === cleanName);
  const downloadName = record ? record.originalName : cleanName;

  return {
    filePath: resolved,
    contentType: contentTypeMap[ext] || 'application/octet-stream',
    isInlineImage: ext === 'jpg' || ext === 'jpeg',
    downloadName,
  };
}

// =========================================================================
// Persistent Govt. Exam Preparation Mock Tests Repository
// =========================================================================

function readGovtMockTests(): GovtMockTestRecord[] {
  ensureStorageDirs();
  if (!fs.existsSync(GOVT_TESTS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(GOVT_TESTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGovtMockTests(tests: GovtMockTestRecord[]): void {
  ensureStorageDirs();
  fs.writeFileSync(GOVT_TESTS_FILE, JSON.stringify(tests, null, 2), 'utf8');
}

function sanitizeGovtQuestion(q: Partial<GovtMockQuestionRecord>, idx: number): GovtMockQuestionRecord {
  const optsRaw = Array.isArray(q.options) ? q.options : [];
  const options: [string, string, string, string] = [
    String(optsRaw[0] ?? 'Option A').slice(0, 400),
    String(optsRaw[1] ?? 'Option B').slice(0, 400),
    String(optsRaw[2] ?? 'Option C').slice(0, 400),
    String(optsRaw[3] ?? 'Option D').slice(0, 400),
  ];
  const ans = Number(q.answer);
  const safeAnswer = Number.isFinite(ans) && ans >= 0 && ans <= 3 ? Math.floor(ans) : 0;
  const img = typeof q.imageUrl === 'string' && (q.imageUrl.startsWith('/api/mcq-uploads/') || q.imageUrl.startsWith('/assets/'))
    ? q.imageUrl
    : undefined;
  return {
    id: idx + 1,
    topic: String(q.topic || 'General Knowledge & Current Affairs').slice(0, 80),
    en: String(q.en || '').slice(0, 1500),
    hi: String(q.hi || '').slice(0, 1500),
    options,
    answer: safeAnswer,
    ...(img ? { imageUrl: img } : {}),
  };
}

export function listGovtMockTests(onlyLive = false): GovtMockTestRecord[] {
  const list = readGovtMockTests();
  return onlyLive ? list.filter((t) => t && t.live !== false) : list;
}

export function getGovtMockTestById(id: string): GovtMockTestRecord | null {
  const cleanId = String(id || '').trim();
  if (!cleanId) return null;
  const list = readGovtMockTests();
  return list.find((t) => t.id === cleanId) || null;
}

export function upsertGovtMockTests(incoming: Partial<GovtMockTestRecord>[]): GovtMockTestRecord[] {
  const existing = readGovtMockTests();
  const byId = new Map<string, GovtMockTestRecord>();
  existing.forEach((t) => byId.set(t.id, t));

  const now = new Date().toISOString();
  for (const item of incoming) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id || `govt-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`).slice(0, 80);
    const prev = byId.get(id);
    const rawBank = Array.isArray(item.questionBank) && item.questionBank.length
      ? item.questionBank
      : prev?.questionBank || [];
    const questionBank = rawBank.slice(0, 200).map((q, idx) => sanitizeGovtQuestion(q, idx));
    const first = questionBank[0];
    const topicCounts: Record<string, number> = {};
    questionBank.forEach((q) => {
      topicCounts[q.topic] = (topicCounts[q.topic] || 0) + 1;
    });

    const record: GovtMockTestRecord = {
      id,
      title: String(item.title || prev?.title || 'Govt. Exam Mock Test').trim().slice(0, 120),
      examCategory: String(item.examCategory || prev?.examCategory || 'All Govt. Exams').trim().slice(0, 60),
      duration: Math.max(1, Math.min(240, Number(item.duration ?? prev?.duration ?? 30) || 30)),
      questions: questionBank.length || Math.max(1, Number(item.questions ?? prev?.questions ?? 1)),
      live: item.live !== undefined ? Boolean(item.live) : (prev ? prev.live : true),
      isPdfGenerated: item.isPdfGenerated !== undefined ? Boolean(item.isPdfGenerated) : (prev?.isPdfGenerated ?? true),
      isAdminUploaded: true,
      sourcePdf: item.sourcePdf !== undefined ? String(item.sourcePdf).slice(0, 160) : (prev?.sourcePdf || ''),
      sourceFormat: (item.sourceFormat || prev?.sourceFormat || 'pdf') as GovtMockTestRecord['sourceFormat'],
      imageUrl: typeof item.imageUrl === 'string' && (item.imageUrl.startsWith('/api/mcq-uploads/') || item.imageUrl.startsWith('/assets/'))
        ? item.imageUrl
        : prev?.imageUrl,
      topicCounts: Object.keys(topicCounts).length ? topicCounts : (item.topicCounts || prev?.topicCounts),
      sampleTopic: String(item.sampleTopic || first?.topic || prev?.sampleTopic || 'General Knowledge & Current Affairs').slice(0, 80),
      sampleQuestion: String(item.sampleQuestion || first?.en || prev?.sampleQuestion || '').slice(0, 1500),
      options: first ? first.options : (item.options || prev?.options || ['Option A', 'Option B', 'Option C', 'Option D']),
      answer: first ? first.answer : (typeof item.answer === 'number' ? item.answer : (prev?.answer ?? 0)),
      questionBank,
      createdAt: prev?.createdAt || now,
      updatedAt: now,
    };

    byId.set(id, record);
  }

  const result = Array.from(byId.values()).slice(0, 200);
  writeGovtMockTests(result);
  return result;
}

export function updateGovtMockTest(id: string, patch: Partial<GovtMockTestRecord>): GovtMockTestRecord | null {
  const cleanId = String(id || '').trim();
  if (!cleanId) return null;
  const list = readGovtMockTests();
  const idx = list.findIndex((t) => t.id === cleanId);
  if (idx === -1) return null;

  const updated = upsertGovtMockTests([{ ...list[idx], ...patch, id: cleanId }]);
  return updated.find((t) => t.id === cleanId) || null;
}

export function deleteGovtMockTest(id: string): GovtMockTestRecord[] | null {
  const cleanId = String(id || '').trim();
  if (!cleanId) return null;
  const list = readGovtMockTests();
  const exists = list.some((t) => t.id === cleanId);
  if (!exists) return null;
  const remaining = list.filter((t) => t.id !== cleanId);
  writeGovtMockTests(remaining);
  return remaining;
}

export function clearAllGovtMockTests(): void {
  writeGovtMockTests([]);
}
