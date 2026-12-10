import fs from 'fs';
import path from 'path';

export type CouponType = 'percent' | 'flat';

export interface CouponRecord {
  code: string;
  type: CouponType;
  value: number;
  label: string;
  description: string;
  candidateTarget: string; // Optional Gmail or Mobile restriction; blank = any candidate
  maxUses: number; // 0 = unlimited
  usedCount: number;
  active: boolean;
  updatedAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const COUPONS_FILE = path.join(DATA_DIR, 'coupons.json');
const CODE_PATTERN = /^[A-Z0-9_-]{2,32}$/;

const DEFAULT_COUPONS: CouponRecord[] = [
  {
    code: 'FREE100',
    type: 'percent',
    value: 100,
    label: '100% Fee Redemption (Free)',
    description: '100% fee waiver coupon for approved candidate registration',
    candidateTarget: '',
    maxUses: 0,
    usedCount: 0,
    active: true,
    updatedAt: '2026-12-08T00:00:00.000Z',
  },
  {
    code: 'RMVIDYA10',
    type: 'percent',
    value: 10,
    label: '10% off',
    description: 'Standard 10% course registration discount',
    candidateTarget: '',
    maxUses: 0,
    usedCount: 0,
    active: true,
    updatedAt: '2026-12-08T00:00:00.000Z',
  },
  {
    code: 'RMVIDYA20',
    type: 'percent',
    value: 20,
    label: '20% off',
    description: '20% promotional course discount',
    candidateTarget: '',
    maxUses: 0,
    usedCount: 0,
    active: true,
    updatedAt: '2026-12-08T00:00:00.000Z',
  },
  {
    code: 'WELCOME20',
    type: 'percent',
    value: 20,
    label: '20% off',
    description: 'Welcome 20% discount for new candidates',
    candidateTarget: '',
    maxUses: 0,
    usedCount: 0,
    active: true,
    updatedAt: '2026-12-08T00:00:00.000Z',
  },
  {
    code: 'FLAT50',
    type: 'flat',
    value: 50,
    label: '₹50 off',
    description: 'Flat ₹50 discount on course fees',
    candidateTarget: '',
    maxUses: 0,
    usedCount: 0,
    active: true,
    updatedAt: '2026-12-08T00:00:00.000Z',
  },
  {
    code: 'STUDENT100',
    type: 'flat',
    value: 100,
    label: '₹100 off',
    description: 'Flat ₹100 student scholarship discount',
    candidateTarget: '',
    maxUses: 0,
    usedCount: 0,
    active: true,
    updatedAt: '2026-12-08T00:00:00.000Z',
  },
];

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function normalizeCode(raw: unknown): string {
  return cleanText(raw, 40)
    .toUpperCase()
    .replace(/\s+/g, '');
}

function buildDefaultLabel(type: CouponType, value: number): string {
  if (type === 'percent' && value >= 100) {
    return '100% Fee Redemption (Free)';
  }
  return type === 'percent' ? `${value}% off` : `₹${value} off`;
}

function normalizeCouponRecord(raw: unknown): CouponRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const code = normalizeCode(obj.code);
  if (!CODE_PATTERN.test(code)) return null;
  const type: CouponType = obj.type === 'flat' ? 'flat' : 'percent';
  const rawVal = Number(obj.value);
  if (!Number.isFinite(rawVal) || rawVal <= 0) return null;
  const value = type === 'percent' ? Math.min(100, Math.max(1, Math.round(rawVal))) : Math.min(100000, Math.max(1, Math.round(rawVal)));
  const label = cleanText(obj.label, 80) || buildDefaultLabel(type, value);
  const description = cleanText(obj.description, 160);
  const candidateTarget = cleanText(obj.candidateTarget, 120);
  const maxUsesRaw = Number(obj.maxUses);
  const maxUses = Number.isFinite(maxUsesRaw) && maxUsesRaw > 0 ? Math.min(100000, Math.round(maxUsesRaw)) : 0;
  const usedCountRaw = Number(obj.usedCount);
  const usedCount = Number.isFinite(usedCountRaw) && usedCountRaw >= 0 ? Math.round(usedCountRaw) : 0;
  const active = obj.active !== false;
  const updatedAt = cleanText(obj.updatedAt, 40) || new Date().toISOString();

  return {
    code,
    type,
    value,
    label,
    description,
    candidateTarget,
    maxUses,
    usedCount,
    active,
    updatedAt,
  };
}

function readCouponsFromDisk(): CouponRecord[] {
  ensureDataDir();
  if (!fs.existsSync(COUPONS_FILE)) {
    fs.writeFileSync(COUPONS_FILE, JSON.stringify(DEFAULT_COUPONS, null, 2), 'utf8');
    return DEFAULT_COUPONS.map((c) => ({ ...c }));
  }
  try {
    const raw = fs.readFileSync(COUPONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_COUPONS.map((c) => ({ ...c }));
    const cleaned = parsed
      .map(normalizeCouponRecord)
      .filter((c): c is CouponRecord => c !== null);
    return cleaned;
  } catch {
    return DEFAULT_COUPONS.map((c) => ({ ...c }));
  }
}

function writeCouponsToDisk(coupons: CouponRecord[]): void {
  ensureDataDir();
  fs.writeFileSync(COUPONS_FILE, JSON.stringify(coupons, null, 2), 'utf8');
}

export function listCoupons(options?: { activeOnly?: boolean }): CouponRecord[] {
  const all = readCouponsFromDisk();
  if (options?.activeOnly) {
    return all.filter((c) => c.active);
  }
  return all;
}

export function couponsToMap(coupons: CouponRecord[]): Record<string, CouponRecord> {
  const map: Record<string, CouponRecord> = {};
  for (const c of coupons) {
    map[c.code] = c;
  }
  return map;
}

export function upsertCoupon(
  input: Record<string, unknown>,
  originalCode?: string
): { ok: true; coupon: CouponRecord; coupons: CouponRecord[] } | { ok: false; error: string } {
  const code = normalizeCode(input.code);
  if (!CODE_PATTERN.test(code)) {
    return {
      ok: false,
      error: 'Coupon code must be 2–32 characters using only letters, numbers, hyphens, or underscores.',
    };
  }

  const type: CouponType = input.type === 'flat' ? 'flat' : 'percent';
  const rawVal = Number(input.value);
  if (!Number.isFinite(rawVal) || rawVal <= 0) {
    return { ok: false, error: 'Discount value must be greater than 0.' };
  }
  if (type === 'percent' && rawVal > 100) {
    return { ok: false, error: 'Percentage discount cannot exceed 100%.' };
  }
  const value = type === 'percent' ? Math.round(rawVal) : Math.min(100000, Math.round(rawVal));
  const label = cleanText(input.label, 80) || buildDefaultLabel(type, value);
  const description = cleanText(input.description, 160);
  const candidateTarget = cleanText(input.candidateTarget, 120);
  const maxUsesRaw = Number(input.maxUses);
  const maxUses = Number.isFinite(maxUsesRaw) && maxUsesRaw > 0 ? Math.min(100000, Math.round(maxUsesRaw)) : 0;
  const active = input.active !== false;

  const list = readCouponsFromDisk();
  const prevCode = originalCode ? normalizeCode(originalCode) : '';
  const matchIdx = prevCode
    ? list.findIndex((c) => c.code === prevCode)
    : list.findIndex((c) => c.code === code);

  // If renaming to another already-existing code, prevent accidental collision
  if (prevCode && prevCode !== code && list.some((c) => c.code === code)) {
    return { ok: false, error: `Coupon code "${code}" already exists. Choose a different code.` };
  }

  const existing = matchIdx >= 0 ? list[matchIdx] : null;
  const record: CouponRecord = {
    code,
    type,
    value,
    label,
    description,
    candidateTarget,
    maxUses,
    usedCount: existing ? existing.usedCount : 0,
    active,
    updatedAt: new Date().toISOString(),
  };

  if (matchIdx >= 0) {
    list[matchIdx] = record;
  } else {
    list.unshift(record);
  }

  writeCouponsToDisk(list);
  return { ok: true, coupon: record, coupons: list };
}

export function deleteCoupon(codeRaw: string): { ok: boolean; coupons: CouponRecord[] } {
  const code = normalizeCode(codeRaw);
  const list = readCouponsFromDisk();
  const next = list.filter((c) => c.code !== code);
  if (next.length === list.length) {
    return { ok: false, coupons: list };
  }
  writeCouponsToDisk(next);
  return { ok: true, coupons: next };
}

function matchesCandidateTarget(target: string, email: string, mobile: string): boolean {
  const cleanTarget = target.trim().toLowerCase();
  if (!cleanTarget) return true;
  const targetDigits = cleanTarget.replace(/\D/g, '');
  const cleanEmail = email.trim().toLowerCase();
  const mobileDigits = mobile.replace(/\D/g, '');

  if (cleanEmail && cleanEmail === cleanTarget) return true;
  if (targetDigits.length >= 10 && mobileDigits.endsWith(targetDigits.slice(-10))) return true;
  return false;
}

export function validateCouponForCandidate(input: {
  code?: unknown;
  email?: unknown;
  mobile?: unknown;
  baseFee?: unknown;
}):
  | {
      ok: true;
      coupon: CouponRecord;
      discount: number;
      finalFee: number;
      isFullWaiver: boolean;
    }
  | { ok: false; error: string } {
  const code = normalizeCode(input.code);
  if (!code) {
    return { ok: false, error: 'Please enter a coupon code.' };
  }
  const list = readCouponsFromDisk();
  const coupon = list.find((c) => c.code === code);
  if (!coupon) {
    return { ok: false, error: 'Invalid coupon code. Please check with RM-Vidya Admin.' };
  }
  if (!coupon.active) {
    return { ok: false, error: `Coupon "${coupon.code}" is currently paused by Admin.` };
  }
  if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, error: `Coupon "${coupon.code}" has reached its maximum redemption limit.` };
  }

  const email = cleanText(input.email, 120);
  const mobile = cleanText(input.mobile, 30);
  if (coupon.candidateTarget) {
    if (!email && !mobile) {
      return {
        ok: false,
        error: `Coupon "${coupon.code}" is assigned to a specific candidate. Enter your Gmail or WhatsApp number above first.`,
      };
    }
    if (!matchesCandidateTarget(coupon.candidateTarget, email, mobile)) {
      return {
        ok: false,
        error: `Coupon "${coupon.code}" is reserved for another candidate account.`,
      };
    }
  }

  const baseFeeRaw = Number(input.baseFee);
  const baseFee = Number.isFinite(baseFeeRaw) && baseFeeRaw >= 0 ? Math.round(baseFeeRaw) : 0;
  let discount = coupon.type === 'percent' ? Math.round((baseFee * coupon.value) / 100) : coupon.value;
  discount = Math.min(discount, baseFee);
  const finalFee = Math.max(0, baseFee - discount);
  const isFullWaiver = finalFee === 0 && (baseFee === 0 || (coupon.type === 'percent' && coupon.value >= 100) || discount >= baseFee);

  return {
    ok: true,
    coupon,
    discount,
    finalFee,
    isFullWaiver,
  };
}

export function recordCouponRedemption(codeRaw: unknown): CouponRecord | null {
  const code = normalizeCode(codeRaw);
  if (!code) return null;
  const list = readCouponsFromDisk();
  const idx = list.findIndex((c) => c.code === code);
  if (idx < 0) return null;
  if (!list[idx].active) return null;
  if (list[idx].maxUses > 0 && list[idx].usedCount >= list[idx].maxUses) return null;
  list[idx] = {
    ...list[idx],
    usedCount: list[idx].usedCount + 1,
    updatedAt: new Date().toISOString(),
  };
  writeCouponsToDisk(list);
  return list[idx];
}
