import fs from 'fs';
import path from 'path';
import { getSocialGroupStatus } from './socialBroadcastService.js';
import { recordCouponRedemption } from './couponService.js';

export type CandidateApprovalStatus = 'pending' | 'approved' | 'disapproved';

export interface RegisteredCandidateRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  track: string;
  paidTrack?: string;
  paidCourses?: string[];
  validity: string;
  expiry: string;
  status: string;
  approvalStatus: CandidateApprovalStatus;
  approvalNote: string;
  approvedAt: string;
  feePaid: string;
  couponCode: string;
  feeDiscount: string;
  whatsappGroupAdded: boolean;
  telegramGroupAdded: boolean;
  whatsappWelcomeSent: boolean;
  telegramWelcomeSent: boolean;
  groupJoinedAt: string;
  registeredAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CANDIDATES_FILE = path.join(DATA_DIR, 'candidates.json');
const MAX_CANDIDATES = 500;

const DEFAULT_CANDIDATES: RegisteredCandidateRecord[] = [
  {
    id: 'RMV-2026-1042',
    name: 'Ananya Sharma',
    phone: '+91 9876543210',
    email: 'ananya.sharma@gmail.com',
    track: 'All Courses Combo (Computer, Typing & Steno)',
    paidTrack: 'all',
    paidCourses: ['computer-mcq', 'typing', 'stenography'],
    validity: '12 Months',
    expiry: '2027-06-04',
    status: 'Active',
    approvalStatus: 'approved',
    approvalNote: 'Verified enrollment',
    approvedAt: '2026-06-04T09:20:00.000Z',
    feePaid: '₹1,599',
    couponCode: '',
    feeDiscount: '',
    whatsappGroupAdded: true,
    telegramGroupAdded: true,
    whatsappWelcomeSent: true,
    telegramWelcomeSent: true,
    groupJoinedAt: '2026-06-04T09:15:00.000Z',
    registeredAt: '2026-06-04T09:15:00.000Z',
  },
  {
    id: 'RMV-2026-1043',
    name: 'Rohan Verma',
    phone: '+91 9811223344',
    email: 'rohan.verma@gmail.com',
    track: 'Computer & Typing Test (Combined)',
    paidTrack: 'mcq-typing',
    paidCourses: ['computer-mcq', 'typing'],
    validity: '3 Months',
    expiry: '2026-12-28',
    status: 'Active',
    approvalStatus: 'approved',
    approvalNote: 'Verified enrollment',
    approvedAt: '2026-09-28T11:25:00.000Z',
    feePaid: '₹299',
    couponCode: '',
    feeDiscount: '',
    whatsappGroupAdded: true,
    telegramGroupAdded: true,
    whatsappWelcomeSent: true,
    telegramWelcomeSent: true,
    groupJoinedAt: '2026-09-28T11:20:00.000Z',
    registeredAt: '2026-09-28T11:20:00.000Z',
  },
  {
    id: 'RMV-2026-1044',
    name: 'Priya Nair',
    phone: '+91 9988776655',
    email: 'priya.nair@gmail.com',
    track: 'Stenography & Typing Test (Combined)',
    paidTrack: 'steno-typing',
    paidCourses: ['stenography', 'typing'],
    validity: '6 Months',
    expiry: '2027-03-15',
    status: 'Pending Approval',
    approvalStatus: 'pending',
    approvalNote: 'Awaiting admin verification',
    approvedAt: '',
    feePaid: '₹999',
    couponCode: '',
    feeDiscount: '',
    whatsappGroupAdded: true,
    telegramGroupAdded: true,
    whatsappWelcomeSent: false,
    telegramWelcomeSent: false,
    groupJoinedAt: '2026-09-15T14:40:00.000Z',
    registeredAt: '2026-09-15T14:40:00.000Z',
  },
  {
    id: 'RMV-2026-1045',
    name: 'Vikram Singh',
    phone: '+91 9765432109',
    email: 'vikram.singh@gmail.com',
    track: 'Typing Test Only (English & Hindi)',
    paidTrack: 'typing-only',
    paidCourses: ['typing'],
    validity: '1 Month',
    expiry: '2026-11-20',
    status: 'Expired',
    approvalStatus: 'approved',
    approvalNote: 'Renewal pending',
    approvedAt: '2026-10-20T08:15:00.000Z',
    feePaid: '₹99',
    couponCode: '',
    feeDiscount: '',
    whatsappGroupAdded: true,
    telegramGroupAdded: true,
    whatsappWelcomeSent: true,
    telegramWelcomeSent: true,
    groupJoinedAt: '2026-10-20T08:10:00.000Z',
    registeredAt: '2026-10-20T08:10:00.000Z',
  },
];

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function cleanText(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  return raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen) || fallback;
}

function normalizePhone(raw: unknown): string {
  const s = cleanText(raw, 24, '');
  const digits = s.replace(/\D/g, '');
  if (digits.length === 10) return `+91 ${digits}`;
  if (digits.length > 10 && digits.startsWith('91')) return `+91 ${digits.slice(2, 12)}`;
  return s || 'Not Provided';
}

function normalizeApprovalStatus(raw: unknown, statusStr?: string): CandidateApprovalStatus {
  if (raw === 'pending' || raw === 'approved' || raw === 'disapproved') {
    return raw;
  }
  const s = (statusStr || '').toLowerCase();
  if (s.includes('pending')) return 'pending';
  if (s.includes('disapprov') || s.includes('reject')) return 'disapproved';
  return 'approved';
}

function readCandidatesFromDisk(): RegisteredCandidateRecord[] {
  ensureDataDir();
  if (!fs.existsSync(CANDIDATES_FILE)) {
    fs.writeFileSync(CANDIDATES_FILE, JSON.stringify(DEFAULT_CANDIDATES, null, 2), 'utf8');
    return DEFAULT_CANDIDATES.map((c) => ({ ...c }));
  }
  try {
    const raw = fs.readFileSync(CANDIDATES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_CANDIDATES.map((c) => ({ ...c }));
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => {
        const status = cleanText(item.status, 32, 'Active');
        const approvalStatus = normalizeApprovalStatus(item.approvalStatus, status);
        return {
          id: cleanText(item.id, 32, 'RMV-CAND'),
          name: cleanText(item.name, 80, 'Registered Candidate'),
          phone: normalizePhone(item.phone),
          email: cleanText(item.email, 120, ''),
          track: cleanText(item.track, 100, 'Computer & Typing Test'),
          paidTrack: cleanText(item.paidTrack, 32, ''),
          paidCourses: Array.isArray(item.paidCourses)
            ? item.paidCourses.filter((x): x is string => typeof x === 'string').slice(0, 6)
            : undefined,
          validity: cleanText(item.validity, 32, '6 Months'),
          expiry: cleanText(item.expiry, 20, computeExpiryDate('6 Months')),
          status,
          approvalStatus,
          approvalNote: cleanText(item.approvalNote, 180, ''),
          approvedAt: cleanText(item.approvedAt, 40, ''),
          feePaid: cleanText(item.feePaid, 32, 'Paid'),
          couponCode: cleanText(item.couponCode, 32, ''),
          feeDiscount: cleanText(item.feeDiscount, 32, ''),
          whatsappGroupAdded: item.whatsappGroupAdded !== false,
          telegramGroupAdded: item.telegramGroupAdded !== false,
          whatsappWelcomeSent: Boolean(item.whatsappWelcomeSent),
          telegramWelcomeSent: Boolean(item.telegramWelcomeSent),
          groupJoinedAt: cleanText(item.groupJoinedAt, 40, new Date().toISOString()),
          registeredAt: cleanText(item.registeredAt, 40, new Date().toISOString()),
        };
      });
  } catch {
    return DEFAULT_CANDIDATES.map((c) => ({ ...c }));
  }
}

function writeCandidatesToDisk(list: RegisteredCandidateRecord[]): void {
  ensureDataDir();
  fs.writeFileSync(CANDIDATES_FILE, JSON.stringify(list.slice(0, MAX_CANDIDATES), null, 2), 'utf8');
}

function computeExpiryDate(validity: string): string {
  const d = new Date();
  const m = validity.match(/(\d+)/);
  const months = m ? Math.max(1, Math.min(36, Number(m[1]))) : 6;
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

async function dispatchCandidateGroupOnboarding(record: RegisteredCandidateRecord): Promise<{
  whatsappWelcomeSent: boolean;
  telegramWelcomeSent: boolean;
}> {
  const social = getSocialGroupStatus();
  const profile = social.profile;
  let whatsappWelcomeSent = false;
  let telegramWelcomeSent = false;

  const waToken = process.env.WHATSAPP_BUSINESS_TOKEN?.trim();
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const candidateDigits = record.phone.replace(/\D/g, '');
  const candidateWaTo = candidateDigits.length === 10 ? `91${candidateDigits}` : candidateDigits;

  if (waToken && waPhoneId && candidateWaTo.length >= 10) {
    try {
      const msg = [
        `Namaste ${record.name}! Your registration on ${profile.brandName} (${record.id}) is approved.`,
        `Course Enrolled: ${record.track} (${record.validity}, valid till ${record.expiry}).`,
        `You have been added to ${profile.groupDisplayName} for auto-updated Competitive Exam & Live Govt. Jobs alerts.`,
        `WhatsApp Business Group: ${profile.whatsappGroupUrl}`,
        `Telegram Group: ${profile.telegramGroupUrl}`,
      ].join('\n');

      const res = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(waPhoneId)}/messages`, {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: {
          Authorization: `Bearer ${waToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: candidateWaTo,
          type: 'text',
          text: { preview_url: true, body: msg },
        }),
      });
      whatsappWelcomeSent = res.ok;
    } catch {
      whatsappWelcomeSent = false;
    }
  }

  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (tgToken && tgChatId) {
    try {
      const tgMsg = `🎉 Candidate Approved on ${profile.brandName}: ${record.name} (${record.track}) — Welcome to ${profile.groupDisplayName}!`;
      const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(tgToken)}/sendMessage`, {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: tgMsg,
          disable_web_page_preview: true,
        }),
      });
      telegramWelcomeSent = res.ok;
    } catch {
      telegramWelcomeSent = false;
    }
  }

  return { whatsappWelcomeSent, telegramWelcomeSent };
}

export function listRegisteredCandidates(): RegisteredCandidateRecord[] {
  return readCandidatesFromDisk();
}

export function lookupCandidateApprovalStatus(identifierRaw: unknown): {
  found: boolean;
  id?: string;
  approvalStatus?: CandidateApprovalStatus;
  status?: string;
  approvalNote?: string;
  expiry?: string;
} {
  const ident = cleanText(identifierRaw, 120, '').toLowerCase();
  if (!ident) return { found: false };
  const identDigits = ident.replace(/\D/g, '');
  const list = readCandidatesFromDisk();
  const match = list.find((c) => {
    if (c.email && c.email.toLowerCase() === ident) return true;
    if (c.id && c.id.toLowerCase() === ident) return true;
    const phoneDigits = c.phone.replace(/\D/g, '');
    if (identDigits.length >= 10 && phoneDigits.endsWith(identDigits.slice(-10))) return true;
    return false;
  });
  if (!match) return { found: false };
  return {
    found: true,
    id: match.id,
    approvalStatus: match.approvalStatus,
    status: match.status,
    approvalNote: match.approvalNote,
    expiry: match.expiry,
  };
}

export async function registerCandidateWithGroups(input: {
  name?: unknown;
  mobile?: unknown;
  phone?: unknown;
  email?: unknown;
  trackLabel?: unknown;
  track?: unknown;
  paidTrack?: unknown;
  paidCourses?: unknown;
  validity?: unknown;
  feePaid?: unknown;
  couponCode?: unknown;
  feeDiscount?: unknown;
}): Promise<{
  candidate: RegisteredCandidateRecord;
  whatsappGroupUrl: string;
  telegramGroupUrl: string;
  groupDisplayName: string;
}> {
  const list = readCandidatesFromDisk();
  const name = cleanText(input.name, 80, 'Registered Candidate');
  const phone = normalizePhone(input.mobile ?? input.phone);
  const email = cleanText(input.email, 120, '');
  const track = cleanText(input.trackLabel ?? input.track, 100, 'Computer & Typing Test');
  const paidTrack = cleanText(input.paidTrack, 32, '');
  const paidCourses = Array.isArray(input.paidCourses)
    ? input.paidCourses.filter((x): x is string => typeof x === 'string').slice(0, 6)
    : undefined;
  const validity = cleanText(input.validity, 32, '6 Months');
  const feeRaw = input.feePaid !== undefined ? String(input.feePaid).replace(/[^\d₹,.\sA-Za-z()%]/g, '').slice(0, 28) : '';
  const feePaid = feeRaw ? (feeRaw.includes('₹') || /free/i.test(feeRaw) ? feeRaw : `₹${feeRaw}`) : 'Paid';
  const couponCode = cleanText(input.couponCode, 32, '').toUpperCase();
  const feeDiscount = cleanText(input.feeDiscount, 32, '');

  if (couponCode) {
    recordCouponRedemption(couponCode);
  }

  const nowIso = new Date().toISOString();
  const id = `RMV-${new Date().getFullYear()}-${String(1046 + list.length).padStart(4, '0')}`;

  // New self-registrations always start as Pending Approval until Admin approves or disapproves
  const record: RegisteredCandidateRecord = {
    id,
    name,
    phone,
    email,
    track,
    paidTrack,
    paidCourses,
    validity,
    expiry: computeExpiryDate(validity),
    status: 'Pending Approval',
    approvalStatus: 'pending',
    approvalNote: couponCode
      ? `Submitted with coupon ${couponCode} (${feePaid}) — awaiting admin approval`
      : 'Registration request submitted — awaiting admin approval',
    approvedAt: '',
    feePaid,
    couponCode,
    feeDiscount,
    whatsappGroupAdded: true,
    telegramGroupAdded: true,
    whatsappWelcomeSent: false,
    telegramWelcomeSent: false,
    groupJoinedAt: nowIso,
    registeredAt: nowIso,
  };

  const existingIdx = list.findIndex(
    (c) => (email && c.email.toLowerCase() === email.toLowerCase()) || (phone !== 'Not Provided' && c.phone === phone)
  );
  if (existingIdx >= 0) {
    record.id = list[existingIdx].id;
    list[existingIdx] = record;
  } else {
    list.unshift(record);
    if (list.length > MAX_CANDIDATES) {
      list.length = MAX_CANDIDATES;
    }
  }
  writeCandidatesToDisk(list);

  const social = getSocialGroupStatus();
  return {
    candidate: record,
    whatsappGroupUrl: social.profile.whatsappGroupUrl,
    telegramGroupUrl: social.profile.telegramGroupUrl,
    groupDisplayName: social.profile.groupDisplayName,
  };
}

export async function updateCandidateApproval(
  idRaw: string,
  decisionRaw: unknown,
  noteRaw?: unknown
): Promise<{ ok: true; candidate: RegisteredCandidateRecord; candidates: RegisteredCandidateRecord[] } | { ok: false; error: string }> {
  const id = cleanText(idRaw, 32, '');
  const decision = typeof decisionRaw === 'string' ? decisionRaw.trim().toLowerCase() : '';
  if (!['approve', 'approved', 'disapprove', 'disapproved', 'pending'].includes(decision)) {
    return { ok: false, error: 'Decision must be approve, disapprove, or pending.' };
  }

  const list = readCandidatesFromDisk();
  const idx = list.findIndex((c) => c.id === id);
  if (idx < 0) {
    return { ok: false, error: 'Candidate not found.' };
  }

  const note = cleanText(noteRaw, 180, '');
  const nowIso = new Date().toISOString();
  const current = { ...list[idx] };

  if (decision === 'approve' || decision === 'approved') {
    current.approvalStatus = 'approved';
    current.status = 'Active';
    current.approvedAt = nowIso;
    current.approvalNote = note || 'Approved by Administrator';
    if (!current.whatsappWelcomeSent && !current.telegramWelcomeSent) {
      const delivery = await dispatchCandidateGroupOnboarding(current);
      current.whatsappWelcomeSent = delivery.whatsappWelcomeSent;
      current.telegramWelcomeSent = delivery.telegramWelcomeSent;
    }
  } else if (decision === 'disapprove' || decision === 'disapproved') {
    current.approvalStatus = 'disapproved';
    current.status = 'Disapproved';
    current.approvedAt = nowIso;
    current.approvalNote = note || 'Disapproved by Administrator';
  } else {
    current.approvalStatus = 'pending';
    current.status = 'Pending Approval';
    current.approvedAt = '';
    current.approvalNote = note || 'Marked Pending Approval by Administrator';
  }

  list[idx] = current;
  writeCandidatesToDisk(list);
  return { ok: true, candidate: current, candidates: list };
}

export function upsertCandidateByAdmin(input: Record<string, unknown>): {
  candidate: RegisteredCandidateRecord;
  candidates: RegisteredCandidateRecord[];
} {
  const list = readCandidatesFromDisk();
  const id = cleanText(input.id, 32, '') || `RMV-${new Date().getFullYear()}-${String(1046 + list.length).padStart(4, '0')}`;
  const idx = list.findIndex((c) => c.id === id);
  const existing = idx >= 0 ? list[idx] : null;

  const status = cleanText(input.status, 32, existing?.status || 'Active');
  const approvalStatus = normalizeApprovalStatus(input.approvalStatus, status);
  const nowIso = new Date().toISOString();

  const updated: RegisteredCandidateRecord = {
    id,
    name: cleanText(input.name, 80, existing?.name || 'Registered Candidate'),
    phone: normalizePhone(input.phone ?? existing?.phone),
    email: cleanText(input.email, 120, existing?.email || ''),
    track: cleanText(input.track, 100, existing?.track || 'All Courses Combo'),
    paidTrack: cleanText(input.paidTrack, 32, existing?.paidTrack || ''),
    paidCourses: existing?.paidCourses,
    validity: cleanText(input.validity, 32, existing?.validity || '6 Months'),
    expiry: cleanText(input.expiry, 20, existing?.expiry || computeExpiryDate('6 Months')),
    status,
    approvalStatus,
    approvalNote: cleanText(input.approvalNote, 180, existing?.approvalNote || ''),
    approvedAt: approvalStatus === 'pending' ? '' : (existing?.approvedAt || nowIso),
    feePaid: cleanText(input.feePaid, 32, existing?.feePaid || 'Paid'),
    couponCode: cleanText(input.couponCode, 32, existing?.couponCode || '').toUpperCase(),
    feeDiscount: cleanText(input.feeDiscount, 32, existing?.feeDiscount || ''),
    whatsappGroupAdded: existing ? existing.whatsappGroupAdded : true,
    telegramGroupAdded: existing ? existing.telegramGroupAdded : true,
    whatsappWelcomeSent: existing ? existing.whatsappWelcomeSent : false,
    telegramWelcomeSent: existing ? existing.telegramWelcomeSent : false,
    groupJoinedAt: existing?.groupJoinedAt || nowIso,
    registeredAt: existing?.registeredAt || nowIso,
  };

  if (idx >= 0) {
    list[idx] = updated;
  } else {
    list.unshift(updated);
  }
  writeCandidatesToDisk(list);
  return { candidate: updated, candidates: list };
}
