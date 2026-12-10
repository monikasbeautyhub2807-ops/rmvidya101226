export type ExamDepartment =
  | 'HSSC'
  | 'SSC'
  | 'Railway'
  | 'Banking'
  | 'High Court'
  | 'UPSC / Govt';

export interface GovtUpdateItem {
  id: string;
  title: string;
  link: string;
  officialPortalUrl: string;
  officialPortalName: string;
  source: string;
  publishedAt: string;
  publishedIso: string;
  department: ExamDepartment;
  category: 'notification' | 'admit-card' | 'result';
  isLive: boolean;
}

export interface OfficialDepartmentPortal {
  department: ExamDepartment;
  name: string;
  shortName: string;
  website: string;
  notificationsUrl: string;
  admitCardUrl: string;
  resultUrl: string;
  exams: string;
}

export interface GovtUpdatesPayload {
  lastUpdatedIso: string;
  nextAutoSyncMinutes: number;
  liveFeedCount: number;
  notifications: GovtUpdateItem[];
  admitCards: GovtUpdateItem[];
  results: GovtUpdateItem[];
  officialPortals: OfficialDepartmentPortal[];
}

export const OFFICIAL_PORTALS: OfficialDepartmentPortal[] = [
  {
    department: 'HSSC',
    name: 'Haryana Staff Selection Commission (HSSC)',
    shortName: 'HSSC',
    website: 'https://hssc.gov.in',
    notificationsUrl: 'https://hssc.gov.in/Advertisements',
    admitCardUrl: 'https://hssc.gov.in',
    resultUrl: 'https://hssc.gov.in/Result',
    exams: 'CET Group C & D, Clerk, Patwari, Haryana Police, Steno',
  },
  {
    department: 'SSC',
    name: 'Staff Selection Commission (SSC India)',
    shortName: 'SSC',
    website: 'https://ssc.gov.in',
    notificationsUrl: 'https://ssc.gov.in',
    admitCardUrl: 'https://ssc.gov.in/for-candidates/admit-card',
    resultUrl: 'https://ssc.gov.in/for-candidates/results',
    exams: 'SSC CGL, CHSL, Stenographer Grade C & D, MTS, GD, CPO',
  },
  {
    department: 'Railway',
    name: 'Railway Recruitment Board (RRB India)',
    shortName: 'RRB Railway',
    website: 'https://www.rrbcdg.gov.in',
    notificationsUrl: 'https://www.rrbcdg.gov.in',
    admitCardUrl: 'https://www.rrbcdg.gov.in',
    resultUrl: 'https://www.rrbcdg.gov.in',
    exams: 'RRB NTPC, Group D, ALP, Technician, Junior Clerk, Typist',
  },
  {
    department: 'Banking',
    name: 'IBPS & State Bank of India (Banking)',
    shortName: 'IBPS / SBI',
    website: 'https://www.ibps.in',
    notificationsUrl: 'https://www.ibps.in',
    admitCardUrl: 'https://www.ibps.in',
    resultUrl: 'https://www.ibps.in',
    exams: 'IBPS PO, Clerk, RRB Officer, SBI PO, SBI Clerk, RBI Assistant',
  },
  {
    department: 'High Court',
    name: 'Punjab & Haryana High Court (SSSC) & Delhi High Court',
    shortName: 'High Court',
    website: 'https://sssc.gov.in',
    notificationsUrl: 'https://sssc.gov.in',
    admitCardUrl: 'https://sssc.gov.in',
    resultUrl: 'https://sssc.gov.in',
    exams: 'High Court Clerk, Stenographer Grade III, Restorer, PA, Reader',
  },
  {
    department: 'UPSC / Govt',
    name: 'UPSC, HPSC & National Career Service (Govt. of India)',
    shortName: 'UPSC / NCS',
    website: 'https://upsc.gov.in',
    notificationsUrl: 'https://www.ncs.gov.in',
    admitCardUrl: 'https://upsconline.nic.in',
    resultUrl: 'https://upsc.gov.in/examinations/active-examinations',
    exams: 'Civil Services, EPFO, CDS, HPSC HCS, State Govt Recruitments',
  },
];

const FEED_URLS = {
  notification: [
    'https://news.google.com/rss/search?q=(HSSC+OR+SSC+OR+RRB+OR+IBPS+OR+%22High+Court%22+OR+SBI)+recruitment+notification+India+when:30d&hl=en-IN&gl=IN&ceid=IN:en',
    'https://news.google.com/rss/search?q=(HSSC+CET+OR+%22SSC+CGL%22+OR+%22SSC+CHSL%22+OR+%22SSC+Stenographer%22+OR+%22Railway+Recruitment%22)+vacancy+notification+when:30d&hl=en-IN&gl=IN&ceid=IN:en',
  ],
  'admit-card': [
    'https://news.google.com/rss/search?q=(HSSC+OR+SSC+OR+RRB+OR+IBPS+OR+SBI+OR+%22High+Court%22)+%22admit+card%22+download+when:30d&hl=en-IN&gl=IN&ceid=IN:en',
    'https://news.google.com/rss/search?q=(%22call+letter%22+OR+%22hall+ticket%22)+(SSC+OR+IBPS+OR+RRB+OR+HSSC+OR+Court)+India+when:30d&hl=en-IN&gl=IN&ceid=IN:en',
  ],
  result: [
    'https://news.google.com/rss/search?q=(HSSC+OR+SSC+OR+RRB+OR+IBPS+OR+SBI+OR+%22High+Court%22)+exam+result+declared+merit+list+when:30d&hl=en-IN&gl=IN&ceid=IN:en',
    'https://news.google.com/rss/search?q=(%22SSC+result%22+OR+%22HSSC+result%22+OR+%22RRB+result%22+OR+%22IBPS+result%22+OR+%22High+Court+result%22)+cutoff+when:30d&hl=en-IN&gl=IN&ceid=IN:en',
  ],
} as const;

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectDepartment(text: string): ExamDepartment {
  const lower = text.toLowerCase();
  if (/\bhssc\b|haryana\s+staff|haryana\s+cet|haryana\s+police|hpsc\b/.test(lower)) {
    return 'HSSC';
  }
  if (/high\s+court|district\s+court|supreme\s+court|\bsssc\b|judicial\s+clerk|court\s+steno/.test(lower)) {
    return 'High Court';
  }
  if (/\brrb\b|\brrc\b|railway|ntpc|alp\s+recruitment|group\s*d\s+railway/.test(lower)) {
    return 'Railway';
  }
  if (/\bibps\b|\bsbi\b|\brbi\b|\bnabard\b|bank\s+po|bank\s+clerk|banking\s+exam/.test(lower)) {
    return 'Banking';
  }
  if (/\bssc\b|staff\s+selection\s+commission|\bcgl\b|\bchsl\b|\bmts\b|stenographer\s+grade/.test(lower)) {
    return 'SSC';
  }
  return 'UPSC / Govt';
}

function getOfficialPortalFor(dept: ExamDepartment, category: 'notification' | 'admit-card' | 'result'): {
  url: string;
  name: string;
} {
  const found = OFFICIAL_PORTALS.find((p) => p.department === dept) || OFFICIAL_PORTALS[5];
  const url =
    category === 'admit-card'
      ? found.admitCardUrl
      : category === 'result'
        ? found.resultUrl
        : found.notificationsUrl;
  return { url, name: found.shortName + ' Official' };
}

function formatIndianDate(dateStr: string): { display: string; iso: string; ts: number } {
  const parsed = Date.parse(dateStr);
  const d = Number.isNaN(parsed) ? new Date() : new Date(parsed);
  const display = d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return { display, iso: d.toISOString(), ts: d.getTime() };
}

function parseRssXml(
  xml: string,
  category: 'notification' | 'admit-card' | 'result'
): Array<GovtUpdateItem & { _ts: number }> {
  const items: Array<GovtUpdateItem & { _ts: number }> = [];
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);

  for (const match of itemMatches) {
    const block = match[1];
    const rawTitle = (block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
    const rawLink = (block.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || '';
    const rawDate = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || '';
    const rawSource = (block.match(/<source[^>]*>([\s\S]*?)<\/source>/i) || [])[1] || '';

    const fullTitle = decodeXmlEntities(rawTitle);
    const source = decodeXmlEntities(rawSource) || 'Govt Exam Bulletin';
    const link = decodeXmlEntities(rawLink);

    if (!fullTitle || !/^https?:\/\//i.test(link)) continue;

    // Remove trailing " - Source Name" from Google News titles for clean readability
    const cleanTitle = fullTitle.replace(/\s+-\s+[^-]{2,60}$/, '').trim() || fullTitle;
    const dept = detectDepartment(cleanTitle);
    const official = getOfficialPortalFor(dept, category);
    const dt = formatIndianDate(rawDate);

    items.push({
      id: `${category}-${Buffer.from(cleanTitle.slice(0, 48)).toString('base64url')}`,
      title: cleanTitle,
      link,
      officialPortalUrl: official.url,
      officialPortalName: official.name,
      source,
      publishedAt: dt.display,
      publishedIso: dt.iso,
      department: dept,
      category,
      isLive: true,
      _ts: dt.ts,
    });
  }

  return items;
}

async function fetchCategoryFeed(category: 'notification' | 'admit-card' | 'result'): Promise<GovtUpdateItem[]> {
  const urls = FEED_URLS[category];
  const collected: Array<GovtUpdateItem & { _ts: number }> = [];

  await Promise.all(
    urls.map(async (url) => {
      try {
        const res = await fetch(url, {
          signal: AbortSignal.timeout(6000),
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; RM-Vidya-Portal/1.0)',
            Accept: 'application/rss+xml, application/xml, text/xml',
          },
        });
        if (!res.ok) return;
        const xml = await res.text();
        collected.push(...parseRssXml(xml, category));
      } catch (_) {
        // Ignore transient single-feed error; other feeds or cached data still serve
      }
    })
  );

  // Deduplicate by normalized title prefix and sort newest first
  const seen = new Set<string>();
  const deduped = collected
    .sort((a, b) => b._ts - a._ts)
    .filter((item) => {
      const key = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 45);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 24)
    .map(({ _ts: _, ...rest }) => rest);

  return deduped;
}

const CACHE_TTL_MS = 15 * 60 * 1000; // Auto-refresh every 15 minutes
const MIN_MANUAL_REFRESH_MS = 30 * 1000; // Protect upstream feeds on rapid refresh clicks

let cachedPayload: GovtUpdatesPayload | null = null;
let lastFetchedMs = 0;
let inflightPromise: Promise<GovtUpdatesPayload> | null = null;

async function refreshNow(): Promise<GovtUpdatesPayload> {
  const [notifications, admitCards, results] = await Promise.all([
    fetchCategoryFeed('notification'),
    fetchCategoryFeed('admit-card'),
    fetchCategoryFeed('result'),
  ]);

  const totalLive = notifications.length + admitCards.length + results.length;

  // If live fetch succeeded (or we had no cache), update cache
  if (totalLive > 0 || !cachedPayload) {
    cachedPayload = {
      lastUpdatedIso: new Date().toISOString(),
      nextAutoSyncMinutes: 15,
      liveFeedCount: totalLive,
      notifications,
      admitCards,
      results,
      officialPortals: OFFICIAL_PORTALS,
    };
    lastFetchedMs = Date.now();
  }

  return cachedPayload;
}

export async function getGovtUpdates(forceRefresh = false): Promise<GovtUpdatesPayload> {
  const now = Date.now();
  const isFresh = cachedPayload && now - lastFetchedMs < CACHE_TTL_MS;
  const tooSoonForForce = cachedPayload && now - lastFetchedMs < MIN_MANUAL_REFRESH_MS;

  if (isFresh && (!forceRefresh || tooSoonForForce)) {
    return cachedPayload!;
  }

  if (!inflightPromise) {
    inflightPromise = refreshNow().finally(() => {
      inflightPromise = null;
    });
  }

  return inflightPromise;
}
