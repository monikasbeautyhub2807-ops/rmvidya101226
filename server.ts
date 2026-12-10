import express from 'express';
import compression from 'compression';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  extractPdfLines,
  parseMcqLines,
  extractCsvQuestions,
  extractExcelQuestions,
  extractDocQuestions,
  buildMixedThirtyMcqTests,
  buildSampleCsvTemplate,
  buildSampleExcelTemplate,
  buildSampleGovtCsvTemplate,
  buildSampleGovtExcelTemplate,
  type McqCategory,
  type McqSourceFormat,
  type ParsedMcqQuestion,
} from './server/mcqPdfParser.js';
import {
  listUploadedMcqFiles,
  saveUploadedMcqFile,
  deleteUploadedMcqFile,
  resolveUploadedMcqFile,
  listGovtMockTests,
  getGovtMockTestById,
  upsertGovtMockTests,
  updateGovtMockTest,
  deleteGovtMockTest,
  clearAllGovtMockTests,
} from './server/mcqUploadsService.js';
import { getGovtUpdates } from './server/govtUpdatesService.js';
import {
  getSocialGroupStatus,
  getBroadcastLogs,
  updateSocialGroupProfile,
  processAutoBroadcasts,
} from './server/socialBroadcastService.js';
import {
  listRegisteredCandidates,
  lookupCandidateApprovalStatus,
  registerCandidateWithGroups,
  updateCandidateApproval,
  upsertCandidateByAdmin,
} from './server/candidateRegistryService.js';
import {
  listCoupons,
  couponsToMap,
  upsertCoupon,
  deleteCoupon,
  validateCouponForCandidate,
} from './server/couponService.js';
import { buildAdminExportFile } from './server/adminExportService.js';
import {
  listStoreProducts,
  createStoreProduct,
  updateStoreProduct,
  deleteStoreProduct,
  listStoreOrders,
  createStoreOrder,
} from './server/storeCatalogService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max PDF size
});

// Clean route aliases (both extensionless and legacy Stitch paths)
const PAGE_ALIASES: Record<string, string> = {
  '/': '/index.html',
  '/home': '/index.html',
  '/register': '/register.html',
  '/login': '/login.html',
  '/mcq-dashboard': '/mcq-dashboard.html',
  '/mcq-test': '/mcq-test.html',
  '/typing-test': '/typing-test.html',
  '/ms-office': '/ms-office.html',
  '/stenography-test': '/stenography-test.html',
  '/results': '/results.html',
  '/competitive-exams': '/competitive-exams.html',
  '/govt-jobs': '/competitive-exams.html',
  '/admin-login': '/admin-login.html',
  '/admin': '/admin.html',
};

const LEGACY_REDIRECTS: Record<string, string> = {
  '/home-3d-slate-copper/RMvidyaHome3DSlateCopper.html': '/',
  '/google-translate-dropdown/RMvidyaGoogleTranslateDropdown.html': '/',
  '/candidate-register/RMvidyaCandidateRegister.html': '/register.html',
  '/candidate-login/RMvidyaCandidateLogin.html': '/login.html',
  '/computer-mcq-dashboard/RMvidyaComputerMcqDashboard.html': '/mcq-dashboard.html',
  '/computer-mcq-test/RMvidyaComputerMcqTest.html': '/mcq-test.html',
  '/typing-test/RMvidyaTypingTest.html': '/typing-test.html',
  '/stenography-test/RMvidyaStenographyTest.html': '/stenography-test.html',
  '/test-result-dashboard/RMvidyaTestResultDashboard.html': '/results.html',
  '/admin-login/RMvidyaAdminLogin.html': '/admin-login.html',
  '/admin-upload/RMvidyaAdminUpload.html': '/admin.html',
};

function isSameOriginMutation(req: express.Request): boolean {
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith !== 'RMVidya-Admin') return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  const expectedHost = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  try {
    return !expectedHost || new URL(origin).host === expectedHost;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
    next();
  });
  app.use(compression());
  app.use(express.json({ limit: '5mb' }));

  // Redirect legacy Stitch relative URLs if directly accessed
  app.use((req, res, next) => {
    const cleanPath = req.path.replace(/\/+$/, '') || '/';
    const redirectTarget = LEGACY_REDIRECTS[cleanPath];
    if (redirectTarget) {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      return res.redirect(301, redirectTarget + qs);
    }
    if (PAGE_ALIASES[cleanPath] && cleanPath !== '/') {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      req.url = PAGE_ALIASES[cleanPath] + qs;
    }
    next();
  });

  // Health check endpoint for production deployment
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'rm-vidya-portal' });
  });

  // Live Auto-Updated Govt. Jobs Notifications, Admit Cards & Results API
  app.get('/api/govt-updates', async (req, res) => {
    try {
      const force = req.query.refresh === '1';
      const data = await getGovtUpdates(force);
      // Automatically queue/send any newly discovered Govt. Jobs updates to RM-Vidya groups
      void processAutoBroadcasts(data).catch(() => {});
      res.setHeader('Cache-Control', 'public, max-age=60');
      return res.json(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch government updates right now.';
      console.error('[govt-updates] error:', msg);
      return res.status(502).json({ error: 'Unable to refresh live updates right now. Please try again shortly.' });
    }
  });

  // RM-Vidya Telegram & WhatsApp Business Group Profile & Auto-Broadcast APIs
  app.get('/api/social-groups/config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    return res.json(getSocialGroupStatus());
  });

  app.post('/api/social-groups/config', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const result = updateSocialGroupProfile(req.body || {});
    if (result.ok === false) {
      return res.status(400).json({ error: result.error });
    }
    return res.json(result.status);
  });

  app.get('/api/social-groups/logs', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const limit = Number(req.query.limit) || 24;
    return res.json({
      status: getSocialGroupStatus(),
      logs: getBroadcastLogs(limit),
    });
  });

  app.post('/api/social-groups/broadcast', async (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    try {
      const force = Boolean(req.body?.forceRefresh);
      const data = await getGovtUpdates(force);
      const result = await processAutoBroadcasts(data, { manualTrigger: true, maxBatch: 9 });
      return res.json({
        ...result,
        status: getSocialGroupStatus(),
        logs: getBroadcastLogs(24),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Broadcast sync failed.';
      console.error('[social-broadcast] error:', msg);
      return res.status(502).json({ error: 'Unable to sync & broadcast live updates right now.' });
    }
  });

  // Candidate Registration, Admin Approval/Disapproval & Automatic RM-Vidya Group Enrollment
  app.get('/api/candidates', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const candidates = listRegisteredCandidates();
    const counts = {
      total: candidates.length,
      pending: candidates.filter((c) => c.approvalStatus === 'pending').length,
      approved: candidates.filter((c) => c.approvalStatus === 'approved').length,
      disapproved: candidates.filter((c) => c.approvalStatus === 'disapproved').length,
    };
    return res.json({ candidates, counts });
  });

  app.get('/api/candidates/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const identifier = req.query.identifier;
    return res.json(lookupCandidateApprovalStatus(identifier));
  });

  app.post('/api/candidates/register', async (req, res) => {
    try {
      const result = await registerCandidateWithGroups(req.body || {});
      return res.status(201).json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to register candidate.';
      console.error('[candidate-register] error:', msg);
      return res.status(500).json({ error: 'Unable to submit candidate registration request right now.' });
    }
  });

  app.patch('/api/candidates/:id/approval', async (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    try {
      const decision = req.body?.decision;
      const note = req.body?.note;
      const result = await updateCandidateApproval(req.params.id, decision, note);
      if (result.ok === false) {
        const statusCode = result.error === 'Candidate not found.' ? 404 : 400;
        return res.status(statusCode).json({ error: result.error });
      }
      return res.json({ candidate: result.candidate, candidates: result.candidates });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to update candidate approval.';
      console.error('[candidate-approval] error:', msg);
      return res.status(500).json({ error: 'Unable to update candidate approval status right now.' });
    }
  });

  app.put('/api/candidates/:id', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    try {
      const result = upsertCandidateByAdmin({ ...(req.body || {}), id: req.params.id });
      return res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save candidate details.';
      console.error('[candidate-update] error:', msg);
      return res.status(400).json({ error: msg });
    }
  });

  // Editable Discount & 100% Fee Redemption Coupons API
  app.get('/api/coupons', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const activeOnly = req.query.active === '1' || req.query.active === 'true';
    const coupons = listCoupons({ activeOnly });
    return res.json({ coupons, couponMap: couponsToMap(coupons) });
  });

  app.post('/api/coupons/validate', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const result = validateCouponForCandidate(req.body || {});
    if (result.ok === false) {
      return res.status(400).json({ ok: false, error: result.error });
    }
    return res.json(result);
  });

  app.post('/api/coupons', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const result = upsertCoupon(req.body || {});
    if (result.ok === false) {
      return res.status(400).json({ error: result.error });
    }
    return res.status(201).json({
      coupon: result.coupon,
      coupons: result.coupons,
      couponMap: couponsToMap(result.coupons),
    });
  });

  app.put('/api/coupons/:code', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const result = upsertCoupon(req.body || {}, req.params.code);
    if (result.ok === false) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({
      coupon: result.coupon,
      coupons: result.coupons,
      couponMap: couponsToMap(result.coupons),
    });
  });

  app.delete('/api/coupons/:code', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const result = deleteCoupon(req.params.code);
    if (!result.ok) {
      return res.status(404).json({ error: 'Coupon not found.' });
    }
    return res.json({
      ok: true,
      coupons: result.coupons,
      couponMap: couponsToMap(result.coupons),
    });
  });

  // Admin Data Export Center: MS Word (.docx), Excel (.xlsx), PDF (.pdf), CSV (.csv)
  app.post('/api/admin/export', async (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized export request.' });
    }
    try {
      const file = await buildAdminExportFile(req.body || {});
      res.setHeader('Content-Type', file.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
      res.setHeader('Cache-Control', 'no-store');
      return res.send(file.buffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to build export file.';
      console.error('[admin-export] error:', msg);
      return res.status(500).json({ error: 'Failed to generate export file. Please try again.' });
    }
  });

  // RM-Vidya Store Catalog (Courses, Books, PDFs, Mock Tests, Notes & Combos)
  app.get('/api/store-products', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const liveOnly = req.query.live === '1' || req.query.live === 'true';
    return res.json({ products: listStoreProducts({ liveOnly }) });
  });

  app.post('/api/store-products', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    try {
      const product = createStoreProduct(req.body || {});
      return res.status(201).json({ product, products: listStoreProducts() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save product.';
      return res.status(400).json({ error: msg });
    }
  });

  app.put('/api/store-products/:id', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    try {
      const product = updateStoreProduct(req.params.id, req.body || {});
      return res.json({ product, products: listStoreProducts() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to update product.';
      const statusCode = msg === 'Product not found.' ? 404 : 400;
      return res.status(statusCode).json({ error: msg });
    }
  });

  app.delete('/api/store-products/:id', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const deleted = deleteStoreProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ ok: true, products: listStoreProducts() });
  });

  app.get('/api/store-orders', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request.' });
    }
    res.setHeader('Cache-Control', 'no-store');
    return res.json({ orders: listStoreOrders() });
  });

  app.post('/api/store-orders', (req, res) => {
    try {
      const order = createStoreOrder(req.body || {});
      return res.status(201).json({ order });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit order.';
      return res.status(400).json({ error: msg });
    }
  });

  // Background 15-minute scheduler: auto-fetch Govt. Jobs & auto-send to RM-Vidya Telegram & WhatsApp Business groups
  const runBackgroundSync = () => {
    void getGovtUpdates(false)
      .then((payload) => processAutoBroadcasts(payload))
      .catch(() => {});
  };
  setTimeout(runBackgroundSync, 4000);
  setInterval(runBackgroundSync, 15 * 60 * 1000);

  // Admin API: Uploaded Computer & Govt. Exam MCQ Files Library (PDF, Excel, CSV, DOC, JPG)
  app.get('/api/mcq-files', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const rawCat = String(req.query.category || '').trim().toLowerCase();
    const cat: McqCategory | undefined =
      rawCat === 'govt-exam' ? 'govt-exam' : rawCat === 'computer' ? 'computer' : undefined;
    return res.json({ files: listUploadedMcqFiles(cat) });
  });

  app.delete('/api/mcq-files/:id', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const deleted = deleteUploadedMcqFile(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Uploaded file not found.' });
    }
    const rawCat = String(req.query.category || '').trim().toLowerCase();
    const cat: McqCategory | undefined =
      rawCat === 'govt-exam' ? 'govt-exam' : rawCat === 'computer' ? 'computer' : undefined;
    return res.json({ ok: true, files: listUploadedMcqFiles(cat) });
  });

  app.get('/api/mcq-uploads/:filename', (req, res) => {
    const resolved = resolveUploadedMcqFile(req.params.filename);
    if (!resolved) {
      return res.status(404).json({ error: 'File not found.' });
    }
    res.setHeader('Content-Type', resolved.contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (resolved.isInlineImage) {
      res.setHeader('Content-Disposition', 'inline');
      res.setHeader('Cache-Control', 'public, max-age=86400');
    } else {
      const safeDownload = resolved.downloadName.replace(/["\r\n]/g, '_');
      res.setHeader('Content-Disposition', `attachment; filename="${safeDownload}"`);
      res.setHeader('Cache-Control', 'no-store');
    }
    return res.sendFile(resolved.filePath);
  });

  // Download sample CSV / Excel templates for Computer MCQ & Govt. Exam Mock Test bulk upload
  app.get('/api/mcq-template/:format', async (req, res) => {
    const fmt = String(req.params.format || '').toLowerCase();
    try {
      if (fmt === 'csv') {
        const buf = buildSampleCsvTemplate();
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="RM-Vidya-Computer-MCQ-Template.csv"');
        return res.send(buf);
      }
      if (fmt === 'xlsx' || fmt === 'excel') {
        const buf = await buildSampleExcelTemplate();
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="RM-Vidya-Computer-MCQ-Template.xlsx"');
        return res.send(buf);
      }
      if (fmt === 'govt-csv') {
        const buf = buildSampleGovtCsvTemplate();
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="RM-Vidya-Govt-Exam-Mock-Template.csv"');
        return res.send(buf);
      }
      if (fmt === 'govt-xlsx' || fmt === 'govt-excel') {
        const buf = await buildSampleGovtExcelTemplate();
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="RM-Vidya-Govt-Exam-Mock-Template.xlsx"');
        return res.send(buf);
      }
      return res.status(400).json({ error: 'Unsupported template format. Use csv, xlsx, govt-csv, or govt-xlsx.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to build template.';
      console.error('[mcq-template] error:', msg);
      return res.status(500).json({ error: 'Unable to generate MCQ template right now.' });
    }
  });

  // Persistent Govt. Exam Preparation Mock Tests API (Admin publish + Student portal fetch)
  app.get('/api/govt-mock-tests', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const liveOnly = String(req.query.live || '').toLowerCase() === '1' || String(req.query.live || '').toLowerCase() === 'true';
    return res.json({ tests: listGovtMockTests(liveOnly) });
  });

  app.get('/api/govt-mock-tests/:id', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const test = getGovtMockTestById(req.params.id);
    if (!test) {
      return res.status(404).json({ error: 'Govt. Exam Mock Test not found.' });
    }
    return res.json({ test });
  });

  app.post('/api/govt-mock-tests', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const body = req.body || {};
    const incoming = Array.isArray(body.tests) ? body.tests : body.test ? [body.test] : [];
    if (!incoming.length) {
      return res.status(400).json({ error: 'No Govt. Exam Mock Test data provided.' });
    }
    const tests = upsertGovtMockTests(incoming);
    return res.json({ ok: true, tests });
  });

  app.patch('/api/govt-mock-tests/:id', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const updated = updateGovtMockTest(req.params.id, req.body || {});
    if (!updated) {
      return res.status(404).json({ error: 'Govt. Exam Mock Test not found.' });
    }
    return res.json({ ok: true, test: updated, tests: listGovtMockTests(false) });
  });

  app.delete('/api/govt-mock-tests/:id', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    const remaining = deleteGovtMockTest(req.params.id);
    if (!remaining) {
      return res.status(404).json({ error: 'Govt. Exam Mock Test not found.' });
    }
    return res.json({ ok: true, tests: remaining });
  });

  app.delete('/api/govt-mock-tests', (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized request origin.' });
    }
    clearAllGovtMockTests();
    return res.json({ ok: true, tests: [] });
  });

  // Admin API: Upload Computer MCQ File (PDF, Excel, CSV, DOC/DOCX, JPG/JPEG) -> Convert into 30-30 Mixed Tests or Visual MCQ
  const handleMcqFileUpload: express.RequestHandler = async (req, res) => {
    if (!isSameOriginMutation(req)) {
      return res.status(403).json({ error: 'Unauthorized upload request.' });
    }
    try {
      const filesMap = req.files as Record<string, Express.Multer.File[]> | undefined;
      const file = (filesMap?.file && filesMap.file[0]) || (filesMap?.pdf && filesMap.pdf[0]) || req.file;
      if (!file || !file.buffer || file.buffer.length === 0) {
        return res.status(400).json({
          error: 'Please select a Computer MCQ file (.pdf, .xlsx, .xls, .csv, .doc, .docx, or .jpg) to upload.',
        });
      }

      const originalName = (file.originalname || 'computer-mcq-file').replace(/[^\w.\-\s()]/g, '_');
      const ext = path.extname(originalName).slice(1).toLowerCase();
      const mime = (file.mimetype || '').toLowerCase();

      const hasPdfMagic = file.buffer.length >= 5 && file.buffer.subarray(0, 5).toString('ascii') === '%PDF-';
      const hasJpgMagic = file.buffer.length >= 3 && file.buffer[0] === 0xff && file.buffer[1] === 0xd8 && file.buffer[2] === 0xff;

      let sourceFormat: McqSourceFormat | null = null;
      let normalizedExt = ext;

      if (ext === 'pdf' || mime === 'application/pdf' || hasPdfMagic) {
        sourceFormat = 'pdf';
        normalizedExt = 'pdf';
      } else if (
        ext === 'xlsx' ||
        ext === 'xls' ||
        mime.includes('spreadsheetml') ||
        mime === 'application/vnd.ms-excel'
      ) {
        sourceFormat = 'excel';
        normalizedExt = ext === 'xls' ? 'xls' : 'xlsx';
      } else if (ext === 'csv' || mime === 'text/csv' || mime === 'application/csv') {
        sourceFormat = 'csv';
        normalizedExt = 'csv';
      } else if (
        ext === 'doc' ||
        ext === 'docx' ||
        mime === 'application/msword' ||
        mime.includes('wordprocessingml')
      ) {
        sourceFormat = 'doc';
        normalizedExt = ext === 'doc' ? 'doc' : 'docx';
      } else if (ext === 'jpg' || ext === 'jpeg' || mime === 'image/jpeg' || mime === 'image/jpg' || hasJpgMagic) {
        sourceFormat = 'jpg';
        normalizedExt = ext === 'jpeg' ? 'jpeg' : 'jpg';
      } else if (ext === 'txt' || mime === 'text/plain') {
        sourceFormat = 'txt';
        normalizedExt = 'txt';
      }

      if (!sourceFormat) {
        return res.status(400).json({
          error: 'Unsupported file format. Please upload PDF (.pdf), Excel (.xlsx/.xls), CSV (.csv), Word (.doc/.docx), or JPG (.jpg/.jpeg) files.',
        });
      }

      const rawCategory = String(req.body?.category || '').trim().toLowerCase();
      const category: McqCategory = rawCategory === 'govt-exam' ? 'govt-exam' : 'computer';
      const examCategory =
        typeof req.body?.examCategory === 'string' && req.body.examCategory.trim()
          ? req.body.examCategory.trim().slice(0, 60)
          : category === 'govt-exam'
            ? 'All Govt. Exams'
            : 'Computer MCQ';

      // Handle JPG / JPEG visual MCQ upload
      if (sourceFormat === 'jpg') {
        if (!hasJpgMagic) {
          return res.status(400).json({
            error: 'Invalid JPG image header. Please upload a valid .jpg or .jpeg image file.',
          });
        }
        const savedFile = saveUploadedMcqFile({
          buffer: file.buffer,
          originalName,
          ext: normalizedExt,
          format: 'jpg',
          category,
          examCategory,
          mimeType: 'image/jpeg',
          questionsParsed: 1,
          testsGenerated: 0,
        });

        const cleanTitle = path.basename(originalName, path.extname(originalName)).replace(/[_-]+/g, ' ').trim();
        return res.json({
          kind: 'jpg',
          category,
          examCategory,
          fileName: savedFile.originalName,
          sourceFormat: 'jpg',
          imageUrl: savedFile.url,
          uploadedFile: savedFile,
          files: listUploadedMcqFiles(category),
          suggestedQuestion: {
            topic: category === 'govt-exam' ? 'General Knowledge & Current Affairs' : 'Windows & Computer Fundamentals',
            en:
              category === 'govt-exam'
                ? `Observe the uploaded Govt. Exam question sheet/diagram (${cleanTitle || examCategory}) and select the correct option.`
                : `Observe the uploaded diagram/question sheet (${cleanTitle || 'Computer MCQ'}) and select the correct option.`,
            hi: 'ऊपर दिए गए चित्र / प्रश्न पत्र को ध्यानपूर्वक देखें और सही विकल्प चुनें।',
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            answer: 0,
            imageUrl: savedFile.url,
          },
        });
      }

      // Extract questions for PDF, Excel, CSV, DOC/DOCX, or TXT
      let parsedQuestions: ParsedMcqQuestion[] = [];
      let totalPages = 1;

      if (sourceFormat === 'pdf') {
        if (!hasPdfMagic) {
          return res.status(400).json({ error: 'Invalid PDF file header. Please upload a valid PDF document.' });
        }
        const extracted = await extractPdfLines(file.buffer);
        totalPages = extracted.totalPages;
        if (!extracted.lines.length) {
          const savedFile = saveUploadedMcqFile({
            buffer: file.buffer,
            originalName,
            ext: 'pdf',
            format: 'pdf',
            category,
            examCategory,
            mimeType: 'application/pdf',
            questionsParsed: 0,
            testsGenerated: 0,
          });
          return res.status(422).json({
            error:
              'No readable text was found inside this PDF (it may be a scanned image PDF). The file was archived in Uploaded Files, or upload a text-based PDF / Excel / CSV / DOC / JPG question sheet.',
            uploadedFile: savedFile,
            files: listUploadedMcqFiles(category),
          });
        }
        parsedQuestions = parseMcqLines(extracted.lines, category);
      } else if (sourceFormat === 'excel') {
        const extracted = await extractExcelQuestions(file.buffer, category);
        parsedQuestions = extracted.questions;
        totalPages = extracted.totalSheets;
      } else if (sourceFormat === 'csv') {
        const extracted = extractCsvQuestions(file.buffer, category);
        parsedQuestions = extracted.questions;
        totalPages = extracted.totalSheets;
      } else if (sourceFormat === 'doc') {
        const extracted = await extractDocQuestions(file.buffer, category);
        parsedQuestions = extracted.questions;
        totalPages = extracted.totalPages;
      } else {
        const lines = file.buffer
          .toString('utf8')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        parsedQuestions = parseMcqLines(lines, category);
      }

      const defaultPrefixMap: Record<McqSourceFormat, string> =
        category === 'govt-exam'
          ? {
              pdf: `${examCategory} Mock Test`,
              excel: `${examCategory} Excel Mock Test`,
              csv: `${examCategory} CSV Mock Test`,
              doc: `${examCategory} Word Mock Test`,
              jpg: `${examCategory} Visual Mock Test`,
              txt: `${examCategory} Mock Test`,
            }
          : {
              pdf: 'PDF Mixed MCQ Test',
              excel: 'Excel Mixed MCQ Test',
              csv: 'CSV Mixed MCQ Test',
              doc: 'DOC Mixed MCQ Test',
              jpg: 'Visual MCQ Test',
              txt: 'Computer Mixed Test',
            };

      const titlePrefix =
        typeof req.body?.titlePrefix === 'string' && req.body.titlePrefix.trim()
          ? req.body.titlePrefix.trim().slice(0, 60)
          : defaultPrefixMap[sourceFormat];
      const durationMinutes = Number(req.body?.durationMinutes) || (category === 'govt-exam' ? 30 : 15);
      const questionsPerTest = Number(req.body?.questionsPerTest) || 30;
      const mixTopics = req.body?.mixTopics !== 'false';
      const includePartialLast = req.body?.includePartialLast !== 'false';
      const startTestNumber = Math.max(1, Number(req.body?.startTestNumber) || 1);

      if (!parsedQuestions.length) {
        const savedFile = saveUploadedMcqFile({
          buffer: file.buffer,
          originalName,
          ext: normalizedExt,
          format: sourceFormat,
          category,
          examCategory,
          mimeType: file.mimetype || 'application/octet-stream',
          questionsParsed: 0,
          testsGenerated: 0,
        });
        const hint =
          sourceFormat === 'excel' || sourceFormat === 'csv'
            ? 'Ensure columns include Question, Option A, Option B, Option C, Option D, and Answer (or download the sample CSV/Excel template).'
            : 'Ensure questions are numbered (e.g., 1. Question...) with options (a), (b), (c), (d).';
        const libName = category === 'govt-exam' ? 'Govt. Exam Mock Test Library' : 'Computer MCQ Library';
        return res.status(422).json({
          error: `File was saved to your ${libName}, but no structured MCQs could be extracted automatically. ${hint}`,
          uploadedFile: savedFile,
          files: listUploadedMcqFiles(category),
        });
      }

      const result = buildMixedThirtyMcqTests(parsedQuestions, {
        fileName: originalName,
        sourceFormat,
        category,
        examCategory,
        totalPages,
        titlePrefix,
        durationMinutes,
        questionsPerTest,
        mixTopics,
        includePartialLast,
        startTestNumber,
      });

      const savedFile = saveUploadedMcqFile({
        buffer: file.buffer,
        originalName,
        ext: normalizedExt,
        format: sourceFormat,
        category,
        examCategory,
        mimeType: file.mimetype || 'application/octet-stream',
        questionsParsed: result.totalQuestionsParsed,
        testsGenerated: result.tests.length,
      });

      return res.json({
        kind: 'tests',
        ...result,
        uploadedFile: savedFile,
        files: listUploadedMcqFiles(category),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to process uploaded MCQ file.';
      console.error('[parse-mcq-file] error:', msg);
      return res.status(500).json({ error: 'Failed to read uploaded file: ' + msg });
    }
  };

  const mcqUploadMiddleware = upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
  ]);

  app.post('/api/parse-mcq-file', mcqUploadMiddleware, handleMcqFileUpload);
  app.post('/api/parse-mcq-pdf', mcqUploadMiddleware, handleMcqFileUpload);

  // Clean JSON 404 for unknown /api/* routes
  app.all('/api/*', (_req, res) => {
    return res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Clean JSON error handler for /api/* (e.g. Multer file size limit or malformed JSON body)
  app.use('/api', (err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!err) return next();
    const errorObj = err as { code?: string; status?: number; type?: string; message?: string };
    if (errorObj.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Uploaded file exceeds the 25 MB maximum size limit.' });
    }
    if (errorObj.type === 'entity.parse.failed' || errorObj.status === 400) {
      return res.status(400).json({ error: 'Invalid JSON request payload.' });
    }
    if (errorObj.type === 'entity.too.large' || errorObj.status === 413) {
      return res.status(413).json({ error: 'Request payload is too large.' });
    }
    console.error('[api] unhandled error:', errorObj.message || err);
    return res.status(500).json({ error: 'Internal server error. Please try again.' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'mpa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        extensions: ['html'],
        maxAge: '1d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (
            filePath.includes(`${path.sep}assets${path.sep}`) &&
            (filePath.endsWith('.js') || filePath.endsWith('.css'))
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          }
        },
      })
    );
    app.use((_req, res) => {
      res.status(404).sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RM-Vidya portal running on http://0.0.0.0:${PORT} (${isProd ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RM-Vidya server:', err);
  process.exit(1);
});
