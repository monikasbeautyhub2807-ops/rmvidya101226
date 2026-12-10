import type { GovtUpdateItem, GovtUpdatesPayload } from './govtUpdatesService.js';

export type BroadcastCategory = 'notification' | 'admit-card' | 'result';

export interface SocialGroupProfile {
  brandName: string;
  groupDisplayName: string;
  tagline: string;
  iconUrl: string;
  whatsappBusinessPhone: string;
  telegramGroupUrl: string;
  whatsappGroupUrl: string;
  groupDescription: string;
  welcomeMessage: string;
  autoBroadcastEnabled: boolean;
  categories: BroadcastCategory[];
}

export interface BroadcastLogEntry {
  id: string;
  itemId: string;
  title: string;
  department: string;
  category: BroadcastCategory;
  officialPortalUrl: string;
  sentAtIso: string;
  formattedMessage: string;
  telegramStatus: 'sent' | 'queued-ready' | 'failed';
  whatsappStatus: 'sent' | 'queued-ready' | 'failed';
  telegramShareUrl: string;
  whatsappShareUrl: string;
}

export interface SocialGroupStatusResponse {
  profile: SocialGroupProfile;
  telegramApiConfigured: boolean;
  whatsappApiConfigured: boolean;
  totalAutoDispatched: number;
  lastBroadcastIso: string | null;
  autoSyncIntervalMinutes: number;
}

const ALLOWED_TELEGRAM_HOSTS = new Set(['t.me', 'telegram.me', 'telegram.dog']);
const ALLOWED_WHATSAPP_HOSTS = new Set([
  'chat.whatsapp.com',
  'whatsapp.com',
  'www.whatsapp.com',
  'wa.me',
  'api.whatsapp.com',
]);

const DEFAULT_TELEGRAM_URL =
  sanitizeGroupUrl(process.env.RMVIDYA_TELEGRAM_GROUP_URL, ALLOWED_TELEGRAM_HOSTS) ||
  'https://t.me/RMVidyaOfficial';

const DEFAULT_WHATSAPP_URL =
  sanitizeGroupUrl(process.env.RMVIDYA_WHATSAPP_GROUP_URL, ALLOWED_WHATSAPP_HOSTS) ||
  'https://wa.me/919992502807?text=' +
    encodeURIComponent(
      'Namaste RM-Vidya! Please add me to the official RM-Vidya WhatsApp Business Group for Live Govt. Jobs, Admit Cards, Results & Competitive Exam updates.'
    );

export function sanitizeGroupUrl(raw: unknown, allowedHosts: Set<string>): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (!allowedHosts.has(host)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function isSafeWebhookUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:') return null;
    const h = u.hostname.toLowerCase();
    // Block loopback, link-local, and RFC1918 private ranges to prevent SSRF
    if (
      h === 'localhost' ||
      h === '0.0.0.0' ||
      h === '::1' ||
      h.endsWith('.local') ||
      h.endsWith('.internal') ||
      /^127\./.test(h) ||
      /^10\./.test(h) ||
      /^169\.254\./.test(h) ||
      /^192\.168\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
    ) {
      return null;
    }
    return u.toString();
  } catch {
    return null;
  }
}

let groupProfile: SocialGroupProfile = {
  brandName: 'RM-Vidya',
  groupDisplayName: 'RM-Vidya — Official Govt. Jobs & Competitive Exams',
  tagline: 'ज्ञान से नई उड़ान • Live Govt. Jobs, Admit Cards, Results & Skill Tests',
  iconUrl: '/assets/aistudio/SAVE_20261205_141819_a7ecef24.jpg',
  whatsappBusinessPhone: '+91 9992502807',
  telegramGroupUrl: DEFAULT_TELEGRAM_URL,
  whatsappGroupUrl: DEFAULT_WHATSAPP_URL,
  groupDescription:
    'Official RM-Vidya Business & Aspirants Group (Sector 19, Panchkula). Get instant auto-updated alerts for HSSC, SSC, Railway (RRB), Banking (IBPS/SBI) & High Court Govt. Job Notifications, Issued Admit Cards, Declared Results, plus Computer MCQ, Typing & Stenography test links.',
  welcomeMessage:
    'Welcome to RM-Vidya Official Group! Here you automatically receive every new Indian Govt. Job Notification, Admit Card download link, Exam Result, and free practice links for Computer MCQ, Typing & Stenography.',
  autoBroadcastEnabled: true,
  categories: ['notification', 'admit-card', 'result'],
};

const dispatchedItemIds = new Set<string>();
const broadcastLogs: BroadcastLogEntry[] = [];
const MAX_LOG_ENTRIES = 60;
let lastBroadcastIso: string | null = null;
let lastManualBroadcastMs = 0;

function isTelegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim());
}

function isWhatsAppConfigured(): boolean {
  const hasCloudApi = Boolean(
    process.env.WHATSAPP_BUSINESS_TOKEN?.trim() &&
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
      process.env.WHATSAPP_GROUP_RECIPIENT?.trim()
  );
  const hasWebhook = Boolean(isSafeWebhookUrl(process.env.WHATSAPP_WEBHOOK_URL));
  return hasCloudApi || hasWebhook;
}

export function getSocialGroupStatus(): SocialGroupStatusResponse {
  return {
    profile: { ...groupProfile, categories: [...groupProfile.categories] },
    telegramApiConfigured: isTelegramConfigured(),
    whatsappApiConfigured: isWhatsAppConfigured(),
    totalAutoDispatched: broadcastLogs.length,
    lastBroadcastIso,
    autoSyncIntervalMinutes: 15,
  };
}

export function getBroadcastLogs(limit = 30): BroadcastLogEntry[] {
  const safeLimit = Math.max(1, Math.min(MAX_LOG_ENTRIES, Number(limit) || 30));
  return broadcastLogs.slice(0, safeLimit);
}

export function updateSocialGroupProfile(input: {
  groupDisplayName?: unknown;
  tagline?: unknown;
  whatsappBusinessPhone?: unknown;
  telegramGroupUrl?: unknown;
  whatsappGroupUrl?: unknown;
  groupDescription?: unknown;
  welcomeMessage?: unknown;
  autoBroadcastEnabled?: unknown;
  categories?: unknown;
}): { ok: true; status: SocialGroupStatusResponse } | { ok: false; error: string } {
  const next = { ...groupProfile };

  if (input.telegramGroupUrl !== undefined) {
    const validTg = sanitizeGroupUrl(input.telegramGroupUrl, ALLOWED_TELEGRAM_HOSTS);
    if (!validTg) {
      return {
        ok: false,
        error: 'Telegram Group URL must be a valid https://t.me/... or https://telegram.me/... invite link.',
      };
    }
    next.telegramGroupUrl = validTg;
  }

  if (input.whatsappGroupUrl !== undefined) {
    const validWa = sanitizeGroupUrl(input.whatsappGroupUrl, ALLOWED_WHATSAPP_HOSTS);
    if (!validWa) {
      return {
        ok: false,
        error:
          'WhatsApp Business Group URL must be a valid https://chat.whatsapp.com/... or https://wa.me/... link.',
      };
    }
    next.whatsappGroupUrl = validWa;
  }

  if (typeof input.groupDisplayName === 'string' && input.groupDisplayName.trim()) {
    next.groupDisplayName = input.groupDisplayName.trim().slice(0, 100);
  }
  if (typeof input.tagline === 'string' && input.tagline.trim()) {
    next.tagline = input.tagline.trim().slice(0, 140);
  }
  if (typeof input.whatsappBusinessPhone === 'string' && input.whatsappBusinessPhone.trim()) {
    const cleanedPhone = input.whatsappBusinessPhone.trim().replace(/[^\d+\-\s()]/g, '').slice(0, 24);
    if (cleanedPhone) next.whatsappBusinessPhone = cleanedPhone;
  }
  if (typeof input.groupDescription === 'string' && input.groupDescription.trim()) {
    next.groupDescription = input.groupDescription.trim().slice(0, 500);
  }
  if (typeof input.welcomeMessage === 'string' && input.welcomeMessage.trim()) {
    next.welcomeMessage = input.welcomeMessage.trim().slice(0, 400);
  }
  if (typeof input.autoBroadcastEnabled === 'boolean') {
    next.autoBroadcastEnabled = input.autoBroadcastEnabled;
  }
  if (Array.isArray(input.categories)) {
    const allowed: BroadcastCategory[] = ['notification', 'admit-card', 'result'];
    const filtered = input.categories.filter(
      (c): c is BroadcastCategory => typeof c === 'string' && allowed.includes(c as BroadcastCategory)
    );
    if (filtered.length > 0) {
      next.categories = Array.from(new Set(filtered));
    }
  }

  groupProfile = next;
  return { ok: true, status: getSocialGroupStatus() };
}

function formatUpdateMessage(item: GovtUpdateItem): string {
  const header =
    item.category === 'admit-card'
      ? '🎫 ADMIT CARD ISSUED'
      : item.category === 'result'
        ? '🏆 EXAM RESULT DECLARED'
        : '📢 NEW GOVT. JOB NOTIFICATION';

  return [
    `${header} — ${groupProfile.brandName}`,
    `Department: ${item.department}`,
    `Update: ${item.title}`,
    `Date: ${item.publishedAt}`,
    `Official Website: ${item.officialPortalUrl}`,
    `Full Details: ${item.link}`,
    `Join ${groupProfile.brandName} Telegram: ${groupProfile.telegramGroupUrl}`,
  ].join('\n');
}

async function sendToTelegramApi(text: string): Promise<'sent' | 'queued-ready' | 'failed'> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return 'queued-ready';

  try {
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
      method: 'POST',
      signal: AbortSignal.timeout(5000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: false,
      }),
    });
    return res.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

async function sendToWhatsAppApi(text: string, item: GovtUpdateItem): Promise<'sent' | 'queued-ready' | 'failed'> {
  const token = process.env.WHATSAPP_BUSINESS_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const recipient = process.env.WHATSAPP_GROUP_RECIPIENT?.trim();

  if (token && phoneId && recipient) {
    try {
      const res = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(phoneId)}/messages`, {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: recipient,
          type: 'text',
          text: { preview_url: true, body: text },
        }),
      });
      return res.ok ? 'sent' : 'failed';
    } catch {
      return 'failed';
    }
  }

  const webhookUrl = isSafeWebhookUrl(process.env.WHATSAPP_WEBHOOK_URL);
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: groupProfile.brandName,
          groupName: groupProfile.groupDisplayName,
          category: item.category,
          department: item.department,
          title: item.title,
          message: text,
          officialPortalUrl: item.officialPortalUrl,
        }),
      });
      return res.ok ? 'sent' : 'failed';
    } catch {
      return 'failed';
    }
  }

  return 'queued-ready';
}

export async function processAutoBroadcasts(
  payload: GovtUpdatesPayload,
  options: { manualTrigger?: boolean; maxBatch?: number } = {}
): Promise<{ newlyDispatched: number; totalLogged: number }> {
  if (!groupProfile.autoBroadcastEnabled && !options.manualTrigger) {
    return { newlyDispatched: 0, totalLogged: broadcastLogs.length };
  }

  if (options.manualTrigger) {
    const now = Date.now();
    if (now - lastManualBroadcastMs < 15_000) {
      return { newlyDispatched: 0, totalLogged: broadcastLogs.length };
    }
    lastManualBroadcastMs = now;
  }

  const enabled = new Set(groupProfile.categories);
  const candidates: GovtUpdateItem[] = [];

  // Pick top newest items from each enabled category so all 3 types are well represented
  if (enabled.has('notification')) candidates.push(...payload.notifications.slice(0, 4));
  if (enabled.has('admit-card')) candidates.push(...payload.admitCards.slice(0, 4));
  if (enabled.has('result')) candidates.push(...payload.results.slice(0, 4));

  const maxBatch = Math.max(1, Math.min(12, options.maxBatch || 9));
  const unseen = candidates.filter((item) => !dispatchedItemIds.has(item.id)).slice(0, maxBatch);

  if (unseen.length === 0) {
    return { newlyDispatched: 0, totalLogged: broadcastLogs.length };
  }

  const sentAtIso = new Date().toISOString();

  await Promise.all(
    unseen.map(async (item) => {
      dispatchedItemIds.add(item.id);
      const formattedMessage = formatUpdateMessage(item);
      const [telegramStatus, whatsappStatus] = await Promise.all([
        sendToTelegramApi(formattedMessage),
        sendToWhatsAppApi(formattedMessage, item),
      ]);

      const entry: BroadcastLogEntry = {
        id: 'bc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        itemId: item.id,
        title: item.title,
        department: item.department,
        category: item.category,
        officialPortalUrl: item.officialPortalUrl,
        sentAtIso,
        formattedMessage,
        telegramStatus,
        whatsappStatus,
        telegramShareUrl:
          'https://t.me/share/url?url=' +
          encodeURIComponent(item.officialPortalUrl) +
          '&text=' +
          encodeURIComponent(formattedMessage),
        whatsappShareUrl: 'https://wa.me/?text=' + encodeURIComponent(formattedMessage),
      };

      broadcastLogs.unshift(entry);
    })
  );

  if (broadcastLogs.length > MAX_LOG_ENTRIES) {
    broadcastLogs.length = MAX_LOG_ENTRIES;
  }

  lastBroadcastIso = sentAtIso;
  return { newlyDispatched: unseen.length, totalLogged: broadcastLogs.length };
}
