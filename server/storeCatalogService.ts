import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export type StoreProductCategory =
  | 'course'
  | 'book'
  | 'pdf'
  | 'mock-test'
  | 'notes'
  | 'combo'
  | 'other';

export interface StoreProduct {
  id: string;
  title: string;
  category: StoreProductCategory;
  price: number;
  mrp: number;
  badge: string;
  deliveryFormat: string;
  description: string;
  highlights: string[];
  imageUrl: string;
  actionUrl: string;
  live: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoreOrderInquiry {
  id: string;
  productId: string;
  productTitle: string;
  category: StoreProductCategory;
  price: number;
  buyerName: string;
  phone: string;
  email: string;
  paymentMode: 'upi' | 'cod' | 'whatsapp';
  utrRef: string;
  notes: string;
  createdAt: string;
}

const ALLOWED_CATEGORIES: readonly StoreProductCategory[] = [
  'course',
  'book',
  'pdf',
  'mock-test',
  'notes',
  'combo',
  'other',
];

const DEFAULT_FALLBACK_IMAGE = '/assets/images/slide-computer-course.jpg';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const PRODUCTS_FILE_NAME = 'store-products.json';
const ORDERS_FILE_NAME = 'store-orders.json';
const MAX_PRODUCTS = 200;
const MAX_ORDERS = 500;
const MAX_DATA_IMAGE_CHARS = 520_000;

function resolveConfinedDataPath(filename: string): string {
  const safeBase = path.basename(filename);
  const resolved = path.resolve(DATA_DIR, safeBase);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  return resolved;
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

function normalizeCategory(value: unknown): StoreProductCategory {
  const raw = cleanText(value, 32).toLowerCase();
  if ((ALLOWED_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as StoreProductCategory;
  }
  return 'other';
}

export function sanitizeImageUrl(raw: unknown): string {
  const value = cleanText(raw, MAX_DATA_IMAGE_CHARS);
  if (!value) return DEFAULT_FALLBACK_IMAGE;

  // Local static asset under /assets/
  if (value.startsWith('/assets/')) {
    if (value.includes('..') || !/^\/assets\/[a-zA-Z0-9._/-]+\.(jpg|jpeg|png|webp)$/i.test(value)) {
      throw new Error('Local image path must be a valid JPG, PNG, or WEBP inside /assets/.');
    }
    return value;
  }

  // Uploaded raster image encoded safely as base64 (never allow SVG/HTML)
  if (value.startsWith('data:')) {
    if (value.length > MAX_DATA_IMAGE_CHARS) {
      throw new Error('Uploaded cover image is too large. Please use a smaller image (under 350 KB).');
    }
    if (!/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value)) {
      throw new Error('Only JPG, PNG, or WEBP cover images are supported.');
    }
    return value;
  }

  // Verified HTTPS image URL
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') {
      throw new Error('External image URL must use https://.');
    }
    return parsed.toString();
  } catch {
    throw new Error('Cover image must be an /assets/... path, uploaded JPG/PNG/WEBP, or valid https:// URL.');
  }
}

export function sanitizeActionUrl(raw: unknown): string {
  const value = cleanText(raw, 500);
  if (!value) return '';

  // Allow safe internal portal routes
  if (value.startsWith('/')) {
    if (
      value.startsWith('//') ||
      value.includes('..') ||
      !/^\/[a-zA-Z0-9._/?=&%#-]+$/.test(value)
    ) {
      throw new Error('Internal link path contains unsupported characters.');
    }
    return value;
  }

  // Allow verified HTTPS checkout or download links only
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') {
      throw new Error('External buy or download link must use https://.');
    }
    return parsed.toString();
  } catch {
    throw new Error('Buy / Access link must be a valid https:// URL or internal portal path.');
  }
}

function parseHighlights(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => cleanText(item, 140))
      .filter(Boolean)
      .slice(0, 6);
  }
  if (typeof raw === 'string') {
    return raw
      .split(/\r?\n/)
      .map((line) => cleanText(line.replace(/^[•\-*]\s*/, ''), 140))
      .filter(Boolean)
      .slice(0, 6);
  }
  return [];
}

function parseNonNegativeInt(raw: unknown, label: string, max: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0 || num > max) {
    throw new Error(`${label} must be a valid number between 0 and ${max.toLocaleString('en-IN')}.`);
  }
  return Math.round(num);
}

const DEFAULT_SEED_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-ssc-steno-combo',
    title: 'SSC & Court Stenographer Complete Mastery Batch',
    category: 'course',
    price: 799,
    mrp: 1499,
    badge: 'Bestseller',
    deliveryFormat: 'Online Portal Access + 120 Dictations',
    description:
      'Complete 80/100/120 WPM English & Hindi Pitman/Rishi Pranali dictation batch with instant transcription accuracy analysis.',
    highlights: [
      '120+ progressive court & SSC dictation audios',
      'Live transcription error & half-mistake grader',
      'Valid for 6 months with weekly live doubt sessions',
    ],
    imageUrl: '/assets/images/slide-stenography-course.jpg',
    actionUrl: '',
    live: true,
    featured: true,
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'prod-computer-mcq-pdf',
    title: '3000+ Solved Computer MCQ Question Bank (Hindi & English PDF)',
    category: 'pdf',
    price: 149,
    mrp: 299,
    badge: 'Instant PDF',
    deliveryFormat: 'Instant Downloadable PDF (420 Pages)',
    description:
      'Chapter-wise solved computer fundamentals, MS Office 365, networking, cyber security & shortcut keys PDF for SSC, CPCT & High Court exams.',
    highlights: [
      'Bilingual Hindi + English explanations',
      'Includes 2020–2026 previous year exam papers',
      'Printable A4 layout with answer keys',
    ],
    imageUrl: '/assets/images/slide-computer-course.jpg',
    actionUrl: '',
    live: true,
    featured: false,
    createdAt: '2026-12-02T09:00:00.000Z',
    updatedAt: '2026-12-02T09:00:00.000Z',
  },
  {
    id: 'prod-typing-handbook-book',
    title: 'RM-Vidya Mangal Inscript & Kruti Dev Typing Practice Book',
    category: 'book',
    price: 299,
    mrp: 450,
    badge: 'Printed Book',
    deliveryFormat: 'Printed Paperback + Speed Post Delivery',
    description:
      'Structured 60-day finger placement, Alt-code mastery charts, and 150 official exam passages for Hindi & English typing tests.',
    highlights: [
      'Complete Kruti Dev 010 & Mangal Remington Gail drills',
      '150 real court & clerical exam passages',
      'Pan-India courier dispatch within 48 hours',
    ],
    imageUrl: '/assets/images/slide-typing-course.jpg',
    actionUrl: '',
    live: true,
    featured: false,
    createdAt: '2026-12-03T09:00:00.000Z',
    updatedAt: '2026-12-03T09:00:00.000Z',
  },
  {
    id: 'prod-all-india-mock-pack',
    title: 'All-India Government Skill & MCQ Mock Test Pass (50 Tests)',
    category: 'mock-test',
    price: 249,
    mrp: 499,
    badge: 'Exam Special',
    deliveryFormat: 'Online Exam Simulator (1 Year Validity)',
    description:
      '50 full-length timed computer MCQ, typing speed, and shorthand mock tests modelled on SSC, RRB, IBPS, CPCT & High Court interfaces.',
    highlights: [
      'Real exam-hall timer & negative marking scoring',
      'Detailed scorecard & rank certificate download',
      'Unlimited re-attempts for 12 months',
    ],
    imageUrl: '/assets/images/slide-competitive-exams.jpg',
    actionUrl: '',
    live: true,
    featured: false,
    createdAt: '2026-12-04T09:00:00.000Z',
    updatedAt: '2026-12-04T09:00:00.000Z',
  },
];

let productsStore: StoreProduct[] | null = null;
let ordersStore: StoreOrderInquiry[] | null = null;

function ensureDataDir(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch {
    // Graceful fallback to in-memory storage if filesystem is read-only
  }
}

function loadProducts(): StoreProduct[] {
  if (productsStore) return productsStore;
  const filePath = resolveConfinedDataPath(PRODUCTS_FILE_NAME);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        productsStore = parsed;
        return productsStore;
      }
    }
  } catch {
    // Fall through to seed defaults
  }

  productsStore = DEFAULT_SEED_PRODUCTS.map((item) => ({
    ...item,
    highlights: [...item.highlights],
  }));
  persistProducts(productsStore);
  return productsStore;
}

function persistProducts(items: StoreProduct[]): void {
  try {
    ensureDataDir();
    const filePath = resolveConfinedDataPath(PRODUCTS_FILE_NAME);
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf8');
  } catch {
    // Keep operating in-memory if disk persistence is unavailable
  }
}

function loadOrders(): StoreOrderInquiry[] {
  if (ordersStore) return ordersStore;
  const filePath = resolveConfinedDataPath(ORDERS_FILE_NAME);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        ordersStore = parsed;
        return ordersStore;
      }
    }
  } catch {
    // Ignore corrupt file
  }
  ordersStore = [];
  return ordersStore;
}

function persistOrders(items: StoreOrderInquiry[]): void {
  try {
    ensureDataDir();
    const filePath = resolveConfinedDataPath(ORDERS_FILE_NAME);
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf8');
  } catch {
    // Keep operating in-memory
  }
}

export function listStoreProducts(options: { liveOnly?: boolean } = {}): StoreProduct[] {
  const all = loadProducts();
  const filtered = options.liveOnly ? all.filter((item) => item.live) : all;
  return [...filtered].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function getStoreProductById(id: string): StoreProduct | undefined {
  const cleanId = cleanText(id, 80);
  if (!cleanId) return undefined;
  return loadProducts().find((item) => item.id === cleanId);
}

export interface StoreProductPayload {
  title?: unknown;
  category?: unknown;
  price?: unknown;
  mrp?: unknown;
  badge?: unknown;
  deliveryFormat?: unknown;
  description?: unknown;
  highlights?: unknown;
  imageUrl?: unknown;
  actionUrl?: unknown;
  live?: unknown;
  featured?: unknown;
}

export function createStoreProduct(payload: StoreProductPayload): StoreProduct {
  const products = loadProducts();
  if (products.length >= MAX_PRODUCTS) {
    throw new Error(`Store catalog limit reached (${MAX_PRODUCTS} items). Delete an old item before adding more.`);
  }

  const title = cleanText(payload.title, 120);
  if (title.length < 3) {
    throw new Error('Product title must be at least 3 characters.');
  }

  const category = normalizeCategory(payload.category);
  const price = parseNonNegativeInt(payload.price, 'Selling price', 500_000);
  const mrpInput =
    payload.mrp === '' || payload.mrp === undefined || payload.mrp === null
      ? price
      : parseNonNegativeInt(payload.mrp, 'Original MRP', 1_000_000);
  const mrp = Math.max(price, mrpInput);

  const description = cleanText(payload.description, 450);
  if (description.length < 10) {
    throw new Error('Please enter a short description (at least 10 characters).');
  }

  const badge = cleanText(payload.badge, 32);
  const deliveryFormat = cleanText(payload.deliveryFormat, 80) || 'Digital / Portal Access';
  const highlights = parseHighlights(payload.highlights);
  const imageUrl = sanitizeImageUrl(payload.imageUrl);
  const actionUrl = sanitizeActionUrl(payload.actionUrl);
  const live = payload.live === undefined ? true : Boolean(payload.live);
  const featured = Boolean(payload.featured);

  const now = new Date().toISOString();
  const product: StoreProduct = {
    id: `prod-${crypto.randomBytes(6).toString('hex')}`,
    title,
    category,
    price,
    mrp,
    badge,
    deliveryFormat,
    description,
    highlights,
    imageUrl,
    actionUrl,
    live,
    featured,
    createdAt: now,
    updatedAt: now,
  };

  products.unshift(product);
  persistProducts(products);
  return product;
}

export function updateStoreProduct(id: string, payload: StoreProductPayload): StoreProduct {
  const products = loadProducts();
  const cleanId = cleanText(id, 80);
  const index = products.findIndex((item) => item.id === cleanId);
  if (index === -1) {
    throw new Error('Product not found.');
  }

  const existing = products[index];
  const nextTitle =
    payload.title !== undefined ? cleanText(payload.title, 120) : existing.title;
  if (nextTitle.length < 3) {
    throw new Error('Product title must be at least 3 characters.');
  }

  const nextCategory =
    payload.category !== undefined ? normalizeCategory(payload.category) : existing.category;
  const nextPrice =
    payload.price !== undefined
      ? parseNonNegativeInt(payload.price, 'Selling price', 500_000)
      : existing.price;
  const nextMrpRaw =
    payload.mrp !== undefined
      ? payload.mrp === '' || payload.mrp === null
        ? nextPrice
        : parseNonNegativeInt(payload.mrp, 'Original MRP', 1_000_000)
      : existing.mrp;
  const nextMrp = Math.max(nextPrice, nextMrpRaw);

  const nextDescription =
    payload.description !== undefined
      ? cleanText(payload.description, 450)
      : existing.description;
  if (nextDescription.length < 10) {
    throw new Error('Description must be at least 10 characters.');
  }

  const updated: StoreProduct = {
    ...existing,
    title: nextTitle,
    category: nextCategory,
    price: nextPrice,
    mrp: nextMrp,
    badge: payload.badge !== undefined ? cleanText(payload.badge, 32) : existing.badge,
    deliveryFormat:
      payload.deliveryFormat !== undefined
        ? cleanText(payload.deliveryFormat, 80) || 'Digital / Portal Access'
        : existing.deliveryFormat,
    description: nextDescription,
    highlights:
      payload.highlights !== undefined ? parseHighlights(payload.highlights) : existing.highlights,
    imageUrl:
      payload.imageUrl !== undefined ? sanitizeImageUrl(payload.imageUrl) : existing.imageUrl,
    actionUrl:
      payload.actionUrl !== undefined ? sanitizeActionUrl(payload.actionUrl) : existing.actionUrl,
    live: payload.live !== undefined ? Boolean(payload.live) : existing.live,
    featured: payload.featured !== undefined ? Boolean(payload.featured) : existing.featured,
    updatedAt: new Date().toISOString(),
  };

  products[index] = updated;
  persistProducts(products);
  return updated;
}

export function deleteStoreProduct(id: string): boolean {
  const products = loadProducts();
  const cleanId = cleanText(id, 80);
  const index = products.findIndex((item) => item.id === cleanId);
  if (index === -1) return false;
  products.splice(index, 1);
  persistProducts(products);
  return true;
}

export function listStoreOrders(): StoreOrderInquiry[] {
  return [...loadOrders()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export interface StoreOrderPayload {
  productId?: unknown;
  buyerName?: unknown;
  phone?: unknown;
  email?: unknown;
  paymentMode?: unknown;
  utrRef?: unknown;
  notes?: unknown;
}

export function createStoreOrder(payload: StoreOrderPayload): StoreOrderInquiry {
  const productId = cleanText(payload.productId, 80);
  const product = getStoreProductById(productId);
  if (!product || !product.live) {
    throw new Error('Selected product is currently unavailable.');
  }

  const buyerName = cleanText(payload.buyerName, 80);
  if (buyerName.length < 2) {
    throw new Error('Please enter your full name.');
  }

  const phoneRaw = cleanText(payload.phone, 24).replace(/[^\d+\-\s()]/g, '');
  const digits = phoneRaw.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    throw new Error('Please enter a valid 10-digit WhatsApp / mobile number.');
  }

  const email = cleanText(payload.email, 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address or leave it blank.');
  }

  const modeRaw = cleanText(payload.paymentMode, 20).toLowerCase();
  const paymentMode: 'upi' | 'cod' | 'whatsapp' =
    modeRaw === 'cod' || modeRaw === 'whatsapp' ? modeRaw : 'upi';

  const utrRef = cleanText(payload.utrRef, 60);
  const notes = cleanText(payload.notes, 240);

  const order: StoreOrderInquiry = {
    id: `RMV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    productId: product.id,
    productTitle: product.title,
    category: product.category,
    price: product.price,
    buyerName,
    phone: phoneRaw,
    email,
    paymentMode,
    utrRef,
    notes,
    createdAt: new Date().toISOString(),
  };

  const orders = loadOrders();
  orders.unshift(order);
  if (orders.length > MAX_ORDERS) {
    orders.length = MAX_ORDERS;
  }
  persistOrders(orders);
  return order;
}
