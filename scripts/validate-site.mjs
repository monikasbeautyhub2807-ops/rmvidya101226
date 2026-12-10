import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const PAGES = [
  'index.html',
  'register.html',
  'login.html',
  'mcq-dashboard.html',
  'mcq-test.html',
  'typing-test.html',
  'ms-office.html',
  'stenography-test.html',
  'results.html',
  'competitive-exams.html',
  'admin-login.html',
  'admin.html',
];

const validRoutes = new Set(['/', ...PAGES.map((p) => '/' + p), ...PAGES.map((p) => '/' + p.replace('.html', ''))]);
const KNOWN_JS_HASHES = new Set([
  '#lang-en',
  '#lang-hi',
  '#lang-pa',
  '#lang-mr',
  '#lang-gu',
  '#lang-ta',
  '#lang-bn',
  '#lang-te',
  '#hindi-skill-video',
  '#english-skill-video',
  '#forgot',
]);
const PUBLIC_PORTAL_PAGES = new Set(PAGES.filter((p) => p !== 'admin.html' && p !== 'admin-login.html'));
const errors = [];

// Pre-collect all element IDs on every page for cross-page hash anchor verification
const pageContents = new Map();
const pageIds = new Map();
for (const page of PAGES) {
  const fullPath = path.join(ROOT, page);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing page: ${page}`);
    continue;
  }
  const html = fs.readFileSync(fullPath, 'utf8');
  pageContents.set(page, html);
  pageIds.set(page, new Set([...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((m) => m[1])));
}

for (const page of PAGES) {
  const html = pageContents.get(page);
  if (!html) continue;

  // Check viewport & title
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) {
    errors.push(`${page}: missing viewport meta tag`);
  }
  if (!/<title>[^<]+<\/title>/i.test(html)) {
    errors.push(`${page}: missing <title> tag`);
  }

  // Ensure no broken Stitch legacy paths or external Tailwind CDN or broken AIDA URLs remain
  if (/cdn\.tailwindcss\.com/i.test(html)) {
    errors.push(`${page}: still references cdn.tailwindcss.com`);
  }
  if (/lh3\.googleusercontent\.com\/aida/i.test(html)) {
    errors.push(`${page}: still references expired Google AIDA image URL`);
  }
  if (/\.\.\/[a-z0-9-]+\/RMvidya[a-zA-Z0-9]+\.html/i.test(html)) {
    errors.push(`${page}: still contains broken legacy Stitch relative link`);
  }

  // Verify Punjabi Gurmukhi font is loaded whenever Gurmukhi text is displayed
  if (html.includes('ਪੰਜਾਬੀ') && !html.includes('Noto+Sans+Gurmukhi')) {
    errors.push(`${page}: displays Punjabi text without loading Noto Sans Gurmukhi font`);
  }

  // Verify public portal pages load site-common.js and link to /ms-office.html
  if (PUBLIC_PORTAL_PAGES.has(page)) {
    if (!html.includes('site-common.js')) {
      errors.push(`${page}: missing /src/scripts/site-common.js module`);
    }
    if (!html.includes('/ms-office.html')) {
      errors.push(`${page}: missing /ms-office.html navigation link`);
    }
  }

  // Strip <script> blocks for markup-level attribute checks
  const markup = html.replace(/<script[\s\S]*?<\/script>/gi, '');

  // Verify no empty or bare <img src> attributes exist
  if (/<img\b[^>]*\bsrc=(?:["']\s*["']|(?=\s|>))/i.test(markup)) {
    errors.push(`${page}: contains <img> with empty src attribute`);
  }

  // Verify every local image src exists in public/
  for (const m of markup.matchAll(/<img[^>]+src=["'](\/assets\/[^"']+)["']/gi)) {
    const assetPath = path.join(ROOT, 'public', m[1]);
    if (!fs.existsSync(assetPath)) {
      errors.push(`${page}: missing local image asset ${m[1]}`);
    }
  }

  // Verify internal HTML links & hash anchors
  for (const m of markup.matchAll(/\bhref=["']([^"']*)["']/gi)) {
    const href = m[1].trim();
    if (!href || href === '#') {
      errors.push(`${page}: empty or dead href="${href}"`);
      continue;
    }
    if (href.startsWith('#')) {
      if (!KNOWN_JS_HASHES.has(href) && !pageIds.get(page)?.has(href.slice(1))) {
        errors.push(`${page}: broken same-page anchor ${href}`);
      }
      continue;
    }
    if (href.startsWith('/#')) {
      if (!pageIds.get('index.html')?.has(href.slice(2))) {
        errors.push(`${page}: broken home anchor ${href}`);
      }
      continue;
    }
    if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/assets/') && !href.startsWith('/api/')) {
      const [routePart, hashPart] = href.split('#');
      const cleanRoute = routePart.split('?')[0];
      if (!validRoutes.has(cleanRoute)) {
        errors.push(`${page}: broken internal link ${href}`);
      } else if (hashPart) {
        const targetPage = cleanRoute === '/' ? 'index.html' : cleanRoute.endsWith('.html') ? cleanRoute.slice(1) : `${cleanRoute.slice(1)}.html`;
        if (pageIds.has(targetPage) && !pageIds.get(targetPage).has(hashPart)) {
          errors.push(`${page}: broken cross-page anchor ${href}`);
        }
      }
    }
  }

  // Verify interactive #google_translate_element buttons have a dropdown menu sibling
  const translateBlock = html.match(/id=["']google_translate_element["'][\s\S]{0,3500}/i);
  if (translateBlock && /<button\b/i.test(translateBlock[0]) && !/#lang-en/i.test(translateBlock[0])) {
    errors.push(`${page}: #google_translate_element button is missing its language dropdown menu`);
  }

  // Verify all inline scripts parse without syntax errors
  for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const code = m[1].trim();
    if (!code) continue;
    try {
      new Function(code);
    } catch (e) {
      errors.push(`${page}: JS syntax error in inline script: ${e.message}`);
    }
  }
}

if (errors.length) {
  console.error('Site validation failed:\n' + errors.map((e) => ' - ' + e).join('\n'));
  process.exit(1);
}

console.log(`Validated all ${PAGES.length} RM-Vidya pages: zero broken links, zero missing assets, zero broken anchors, zero syntax errors.`);
