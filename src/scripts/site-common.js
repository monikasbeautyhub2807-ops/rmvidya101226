import '../styles/main.css';

(function () {
  const LANG_KEY = 'rmvidya_selected_lang';
  const LANG_LABELS = {
    en: { label: 'English', htmlLang: 'en' },
    hi: { label: 'हिन्दी (Hindi)', htmlLang: 'hi' },
    pa: { label: 'ਪੰਜਾਬੀ (Punjabi)', htmlLang: 'pa' },
    mr: { label: 'मराठी (Marathi)', htmlLang: 'mr' },
    gu: { label: 'ગુજરાતી (Gujarati)', htmlLang: 'gu' },
    ta: { label: 'தமிழ் (Tamil)', htmlLang: 'ta' },
    bn: { label: 'বাংলা (Bengali)', htmlLang: 'bn' },
    te: { label: 'తెలుగు (Telugu)', htmlLang: 'te' },
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  // 1. Google Translate language dropdown interactivity across all pages
  function initLanguageDropdown() {
    const container = document.getElementById('google_translate_element');
    if (!container) return;

    const triggerBtn = container.querySelector('button');
    let menu = triggerBtn ? triggerBtn.nextElementSibling : null;
    if (!triggerBtn) return;

    // Ensure a valid dropdown menu exists with all 8 supported Indian languages
    if (!menu) {
      menu = document.createElement('div');
      menu.className = 'hidden absolute left-0 sm:left-auto sm:right-0 top-full pt-1.5 w-56 z-50';
      container.appendChild(menu);
    }

    let innerList = menu.querySelector('div');
    if (!innerList) {
      innerList = document.createElement('div');
      innerList.className =
        'bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl py-1.5 flex flex-col';
      menu.appendChild(innerList);
    }

    const existingCodes = new Set(
      Array.from(innerList.querySelectorAll('a[href^="#lang-"]')).map((a) =>
        (a.getAttribute('href') || '').replace('#lang-', '')
      )
    );
    if (existingCodes.size === 0) {
      const hdr = document.createElement('div');
      hdr.className = 'px-3 py-1.5 border-b border-light-outline-variant flex items-center justify-between';
      hdr.innerHTML =
        '<span data-design-text-token="label-sm" class="font-label text-label-sm text-light-on-surface-variant">Select Language</span>' +
        '<span class="material-symbols-outlined text-body-sm text-light-primary" aria-hidden="true">g_translate</span>';
      innerList.appendChild(hdr);
    }
    Object.keys(LANG_LABELS).forEach((code) => {
      if (existingCodes.has(code)) return;
      const a = document.createElement('a');
      a.href = '#lang-' + code;
      a.className =
        'flex items-center justify-between px-3 py-2 text-label-sm font-label text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change ease-state-change';
      const labelSpan = document.createElement('span');
      labelSpan.setAttribute('data-design-text-token', 'label-sm');
      labelSpan.textContent = LANG_LABELS[code].label;
      a.appendChild(labelSpan);
      innerList.appendChild(a);
    });

    // Ensure menu starts closed on initial load
    menu.classList.add('hidden');
    triggerBtn.setAttribute('aria-expanded', 'false');

    const langLinks = menu.querySelectorAll('a[href^="#lang-"]');

    function applyLang(code) {
      const info = LANG_LABELS[code] || LANG_LABELS.en;
      document.documentElement.lang = info.htmlLang;

      // Update trigger button label while preserving icons and 'Google Translate:' prefix
      const boldSpan = triggerBtn.querySelector('span.font-bold');
      if (boldSpan) {
        boldSpan.textContent = info.label;
      } else {
        const textSpans = triggerBtn.querySelectorAll('span:not(.material-symbols-outlined)');
        if (textSpans.length) {
          const target = textSpans[textSpans.length - 1];
          if (target.textContent && target.textContent.includes(':')) {
            target.textContent = 'Google Translate: ' + info.label;
          } else {
            target.textContent = info.label;
          }
        }
      }

      // Move active styling & checkmark
      langLinks.forEach((a) => {
        const aCode = (a.getAttribute('href') || '').replace('#lang-', '');
        const isSelected = aCode === code;
        const existingCheck = a.querySelector('.lang-check-icon, .material-symbols-outlined');
        if (isSelected) {
          a.classList.add('flex', 'items-center', 'justify-between', 'bg-light-surface-container-low', 'font-bold', 'text-light-primary');
          if (!existingCheck) {
            const icon = document.createElement('span');
            icon.className = 'material-symbols-outlined text-body-sm text-light-primary lang-check-icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = 'check';
            a.appendChild(icon);
          } else {
            existingCheck.classList.remove('hidden');
          }
        } else {
          a.classList.remove('bg-light-surface-container-low', 'font-bold', 'text-light-primary');
          if (existingCheck) existingCheck.remove();
        }
      });
    }

    langLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const code = (link.getAttribute('href') || '#lang-en').replace('#lang-', '');
        try {
          localStorage.setItem(LANG_KEY, code);
        } catch (_) {}
        applyLang(code);
        menu.classList.add('hidden');
        triggerBtn.setAttribute('aria-expanded', 'false');
      });
    });

    const saved = (function () {
      try {
        return localStorage.getItem(LANG_KEY) || 'en';
      } catch (_) {
        return 'en';
      }
    })();
    applyLang(saved);

    // Close dropdown on outside click or Escape
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) {
        menu.classList.add('hidden');
        triggerBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        menu.classList.add('hidden');
        triggerBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 2. Consistent Courses dropdown & Mobile drawer closing UX
  function initMenusAndDrawer() {
    const drawer = document.getElementById('mobile-nav-drawer');
    const toggleBtn =
      document.getElementById('mobile-nav-toggle') ||
      document.getElementById('mobile-menu-toggle');

    if (drawer) {
      // Close drawer after selecting an in-page link
      drawer.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', () => {
          drawer.classList.add('hidden');
          if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !drawer.classList.contains('hidden')) {
          drawer.classList.add('hidden');
          if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Close any open desktop "Courses" dropdown on outside click / Escape
    document.querySelectorAll('header nav button[aria-haspopup="true"]').forEach((btn) => {
      const menu = btn.nextElementSibling;
      if (!menu) return;
      document.addEventListener('click', (e) => {
        if (!btn.contains(e.target) && !menu.contains(e.target)) {
          menu.classList.add('hidden');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          menu.classList.add('hidden');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // 3. Guidance Video Modal on Front Page (#hindi-skill-video / #english-skill-video)
  function initGuidanceVideoModal() {
    const videoLinks = document.querySelectorAll(
      'a[href="#hindi-skill-video"], a[href="#english-skill-video"]'
    );
    if (!videoLinks.length) return;

    const GUIDES = {
      '#hindi-skill-video': {
        badge: 'हिन्दी स्टेनोग्राफी एवं टाइपिंग मार्गदर्शन',
        title: 'RM-Vidya Hindi Skill Test Guidance',
        steps: [
          'Mangal Inscript / Remington layout के लिए 10-minute और 15-minute अभ्यास मोड चुनें।',
          'Dictation शुरू होने से पहले 60, 80 या 100 WPM गति चुनकर हेडफ़ोन जांच लें।',
          'Backspace Lock और Error Highlight ऑन करके वास्तविक परीक्षा जैसा अनुभव पाएं।',
          'परीक्षा समाप्त होते ही Net WPM, Accuracy% और Mistake Breakdown तुरंत देखें।',
        ],
        demoHref: '/stenography-test.html?lang=hi&demo=1',
        demoLabel: 'Launch Hindi Steno Demo',
      },
      '#english-skill-video': {
        badge: 'English Stenography & Typing Guidance',
        title: 'RM-Vidya English Skill Test Guidance',
        steps: [
          'Select QWERTY English Typing or English Stenography (60–120 WPM) from the exam portal.',
          'Practice SSC Grade C & D, High Court, and State Secretariat passages with live timer.',
          'Enable Exam Focus Mode (Strict Paste & Enter Lock) to match official CBT rules.',
          'Submit to view Gross WPM, Net WPM, Accuracy Score, and printable Result Dashboard.',
        ],
        demoHref: '/stenography-test.html?lang=en&demo=1',
        demoLabel: 'Launch English Steno Demo',
      },
    };

    let modal = document.getElementById('rmvidya-guidance-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'rmvidya-guidance-modal';
      modal.className =
        'fixed inset-0 z-50 hidden items-center justify-center bg-black/60 p-4 backdrop-blur-sm';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML =
        '<div class="bg-light-surface-container-lowest border-2 border-accent-gold rounded-lg max-w-xl w-full p-6 shadow-2xl relative">' +
        '  <div class="flex items-start justify-between gap-4 mb-4">' +
        '    <div>' +
        '      <span id="guide-modal-badge" class="inline-block px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-accent-gold/60 text-light-primary font-label text-label-sm mb-2"></span>' +
        '      <h3 id="guide-modal-title" class="font-headline text-headline-md text-light-primary"></h3>' +
        '    </div>' +
        '    <button type="button" id="guide-modal-close" aria-label="Close modal" class="p-1.5 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low">' +
        '      <span class="material-symbols-outlined">close</span>' +
        '    </button>' +
        '  </div>' +
        '  <ul id="guide-modal-steps" class="space-y-2.5 font-body text-body-md text-light-on-surface mb-6 list-disc pl-5"></ul>' +
        '  <div class="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-light-outline-variant">' +
        '    <a href="https://www.youtube.com/@RM-Vidya" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-sm inline-flex items-center gap-1.5 hover:bg-light-surface-container">' +
        '      <span class="material-symbols-outlined text-body-md" aria-hidden="true">smart_display</span>' +
        '      <span>Watch on YouTube</span>' +
        '    </a>' +
        '    <a id="guide-modal-demo" href="/stenography-test.html?demo=1" class="btn-3d-gold px-5 py-2 rounded-sm text-white font-label text-label-sm inline-flex items-center gap-1.5">' +
        '      <span class="material-symbols-outlined text-body-md" aria-hidden="true">play_arrow</span>' +
        '      <span id="guide-modal-demo-label">Launch Demo</span>' +
        '    </a>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(modal);

      const closeModal = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      };
      modal.querySelector('#guide-modal-close').addEventListener('click', closeModal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
      });
    }

    videoLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const key = link.getAttribute('href');
        const data = GUIDES[key] || GUIDES['#english-skill-video'];
        document.getElementById('guide-modal-badge').textContent = data.badge;
        document.getElementById('guide-modal-title').textContent = data.title;
        const stepsUl = document.getElementById('guide-modal-steps');
        stepsUl.innerHTML = data.steps.map((s) => '<li>' + s + '</li>').join('');
        document.getElementById('guide-modal-demo').setAttribute('href', data.demoHref);
        document.getElementById('guide-modal-demo-label').textContent = data.demoLabel;
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      });
    });
  }

  // 4. Demo Mode (?demo=1) + "Try Free Demo" button on Paid Course Lock Banner
  function initDemoAccessSupport() {
    const lockBanner = document.getElementById('course-fee-lock-banner');
    if (!lockBanner) return;

    const params = new URLSearchParams(window.location.search);
    const isDemo = params.get('demo') === '1';

    if (isDemo) {
      // Unlock workspace for demo trial
      const mainContainer = lockBanner.parentElement;
      if (mainContainer) {
        Array.prototype.forEach.call(mainContainer.children, (el) => {
          if (el !== lockBanner && el.tagName !== 'SCRIPT') {
            el.classList.remove('hidden');
            el.style.display = '';
          }
        });
      }
      lockBanner.classList.add('hidden');
      lockBanner.style.display = 'none';

      // Show subtle demo ribbon at top of workspace if not already added
      if (mainContainer && !document.getElementById('rmvidya-demo-ribbon')) {
        const ribbon = document.createElement('div');
        ribbon.id = 'rmvidya-demo-ribbon';
        ribbon.className =
          'max-w-7xl mx-auto px-page-margin pt-4';
        ribbon.innerHTML =
          '<div class="rounded-md bg-light-surface-container-low border border-accent-gold px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">' +
          '  <div class="flex items-center gap-2 font-body text-body-sm text-light-on-surface">' +
          '    <span class="material-symbols-outlined text-light-secondary text-title-md" aria-hidden="true">workspace_premium</span>' +
          '    <span><strong>Free Demo Mode Active</strong> — Practice live now or register to unlock full course analytics &amp; unlimited tests.</span>' +
          '  </div>' +
          '  <a href="/register.html" class="px-3 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-90 shrink-0">Unlock Full Access</a>' +
          '</div>';
        mainContainer.insertBefore(ribbon, mainContainer.firstChild);
      }
      return;
    }

    // If locked, add a helpful "Try Free Demo" action right inside the lock banner
    const actionRow = lockBanner.querySelector('.flex.flex-wrap');
    if (actionRow && !document.getElementById('rmvidya-try-demo-btn')) {
      const demoUrl = new URL(window.location.href);
      demoUrl.searchParams.set('demo', '1');
      const demoBtn = document.createElement('a');
      demoBtn.id = 'rmvidya-try-demo-btn';
      demoBtn.href = demoUrl.pathname + demoUrl.search;
      demoBtn.className =
        'px-4 py-2.5 rounded-sm border-2 border-light-tertiary text-light-tertiary bg-light-surface-container-lowest font-label text-label-sm inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low transition-colors';
      demoBtn.innerHTML =
        '<span class="material-symbols-outlined text-body-md" aria-hidden="true">play_circle</span><span>Try Free Demo</span>';
      actionRow.appendChild(demoBtn);
    }
  }

  // 5. Login Page Enhancements: Forgot Password inline panel + Demo Candidate helper
  function initLoginEnhancements() {
    const loginForm = document.getElementById('candidate-login-form');
    if (!loginForm) return;

    // Pre-seed a demo candidate into rmvidya_registered_candidates if empty so testing works smoothly
    try {
      const existing = safeParse(localStorage.getItem('rmvidya_registered_candidates'), []);
      if (!Array.isArray(existing) || existing.length === 0) {
        const seeded = [
          {
            id: 'RMV-2026-101',
            name: 'Ananya Sharma',
            mobile: '9992502807',
            email: 'ananya@rmvidya.in',
            password: 'demo123',
            track: 'all',
            trackLabel: 'All Courses Combo (MCQ + Typing + Steno)',
            validity: '6 Months',
            feePaid: 599,
            paidCourses: ['computer-mcq', 'typing', 'stenography'],
            registeredAt: new Date().toISOString(),
          },
        ];
        localStorage.setItem('rmvidya_registered_candidates', JSON.stringify(seeded));
      }
    } catch (_) {}

    // Wire Forgot Password link cleanly without alert()
    const forgotLink = document.querySelector('a[href="#forgot"]');
    if (forgotLink) {
      let forgotBox = document.getElementById('candidate-forgot-panel');
      if (!forgotBox) {
        forgotBox = document.createElement('div');
        forgotBox.id = 'candidate-forgot-panel';
        forgotBox.className =
          'hidden mt-4 p-4 rounded-md border border-accent-gold bg-light-surface-container-low text-body-sm font-body text-light-on-surface space-y-2';
        forgotBox.innerHTML =
          '<div class="flex items-center justify-between gap-2">' +
          '  <span class="font-label text-label-sm text-light-primary">Candidate Password Recovery</span>' +
          '  <button type="button" id="close-forgot-panel" class="text-light-outline hover:text-light-primary text-label-sm font-label">Close</button>' +
          '</div>' +
          '<p>Enter your registered mobile number or email, or use the pre-seeded Demo Candidate account (<strong>ananya@rmvidya.in</strong> / <strong>demo123</strong>) to explore all paid courses.</p>' +
          '<div class="flex flex-wrap items-center gap-2 pt-1">' +
          '  <button type="button" id="fill-demo-candidate-btn" class="px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-90">Fill Demo Account</button>' +
          '  <a href="https://wa.me/919992502807" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-sm">WhatsApp Support</a>' +
          '</div>';
        loginForm.appendChild(forgotBox);

        forgotBox.querySelector('#close-forgot-panel').addEventListener('click', () => {
          forgotBox.classList.add('hidden');
        });
        forgotBox.querySelector('#fill-demo-candidate-btn').addEventListener('click', () => {
          const idInput = document.getElementById('login-identifier');
          const passInput = document.getElementById('login-password');
          if (idInput) idInput.value = 'ananya@rmvidya.in';
          if (passInput) passInput.value = 'demo123';
          forgotBox.classList.add('hidden');
        });
      }

      forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        forgotBox.classList.toggle('hidden');
      });
    }
  }

  // 6. Registration Page: pre-select track from ?track= query param
  function initRegisterPreselect() {
    const trackSelect = document.getElementById('exam-track');
    if (!trackSelect) return;
    const params = new URLSearchParams(window.location.search);
    const track = (params.get('track') || '').trim().toLowerCase();
    if (!track) return;

    const TRACK_ALIASES = {
      stenography: 'steno-only',
      steno: 'steno-only',
      'steno-only': 'steno-only',
      'steno-typing': 'steno-typing',
      typing: 'typing-only',
      'typing-only': 'typing-only',
      mcq: 'mcq-only',
      computer: 'mcq-only',
      'mcq-only': 'mcq-only',
      'mcq-typing': 'mcq-typing',
      all: 'all',
      combo: 'all',
    };

    const mapped = TRACK_ALIASES[track] || track;
    for (const opt of trackSelect.options) {
      const val = opt.value.toLowerCase();
      const txt = (opt.textContent || '').toLowerCase();
      if (val === mapped || val.includes(mapped) || txt.includes(track)) {
        trackSelect.value = opt.value;
        trackSelect.dispatchEvent(new Event('change'));
        break;
      }
    }
  }

  // 7. Typing Test Page: Wire difficulty, language (English, Hindi Mangal, Hindi Kruti Dev 010), keyboard mapper & live WPM/Accuracy
  function initTypingEnhancements() {
    const refPassageEl = document.getElementById('reference-passage');
    const passageTitleEl = document.getElementById('passage-title');
    const passageMetaEl = document.getElementById('passage-meta');
    const typingInput = document.getElementById('typing-input');
    if (!refPassageEl || !typingInput) return;

    const wordProgressEl = document.getElementById('word-progress');
    const keystrokesEl = document.getElementById('metric-keystrokes');
    const grossWpmEl = document.getElementById('metric-gross-wpm');
    const netWpmEl = document.getElementById('metric-net-wpm');
    const accuracyEl = document.getElementById('metric-accuracy');
    const errorsEl = document.getElementById('metric-errors');
    const targetWpmEl = document.getElementById('metric-target-wpm');

    const hindiKeyboardBar = document.getElementById('hindi-keyboard-bar');
    const hindiLayoutLabel = document.getElementById('hindi-layout-label');
    const hindiLayoutHint = document.getElementById('hindi-layout-hint');
    const hindiPendingIndicator = document.getElementById('hindi-pending-indicator');
    const btnToggleMapper = document.getElementById('btn-toggle-hindi-mapper');
    const hindiMapperLabel = document.getElementById('hindi-mapper-label');
    const btnToggleKeychart = document.getElementById('btn-toggle-keychart');
    const hindiKeychartPanel = document.getElementById('hindi-keychart-panel');
    const keychartNormalTitle = document.getElementById('keychart-normal-title');
    const keychartNormalBody = document.getElementById('keychart-normal-body');
    const keychartShiftTitle = document.getElementById('keychart-shift-title');
    const keychartShiftBody = document.getElementById('keychart-shift-body');

    const PASSAGES = {
      preamble: {
        level: 'easy',
        meta: 'Passage #01 • Easy Level • 10 Minutes',
        title: 'Passage #01 • Preamble of Indian Constitution',
        en: 'We, the people of India, having solemnly resolved to constitute India into a sovereign socialist secular democratic republic and to secure to all its citizens justice, social, economic and political; liberty of thought, expression, belief, faith and worship; equality of status and of opportunity; and to promote among them all fraternity assuring the dignity of the individual and the unity and integrity of the nation.',
        hi: 'हम, भारत के लोग, भारत को एक संपूर्ण प्रभुत्व-संपन्न समाजवादी पंथनिरपेक्ष लोकतंत्रात्मक गणराज्य बनाने के लिए तथा उसके समस्त नागरिकों को सामाजिक, आर्थिक और राजनैतिक न्याय, विचार, अभिव्यक्ति, विश्वास, धर्म और उपासना की स्वतंत्रता, प्रतिष्ठा और अवसर की समता प्राप्त कराने के लिए संकल्पित हैं।',
        pa: 'ਅਸੀਂ, ਭਾਰਤ ਦੇ ਲੋਕ, ਭਾਰਤ ਨੂੰ ਇੱਕ ਸੰਪੂਰਨ ਪ੍ਰਭੂਸੱਤਾ-ਸੰਪੰਨ ਸਮਾਜਵਾਦੀ ਧਰਮਨਿਰਪੱਖ ਲੋਕਤੰਤਰੀ ਗਣਰਾਜ ਬਣਾਉਣ ਲਈ ਅਤੇ ਇਸ ਦੇ ਸਾਰੇ ਨਾਗਰਿਕਾਂ ਨੂੰ ਸਮਾਜਿਕ, ਆਰਥਿਕ ਅਤੇ ਰਾਜਨੀਤਿਕ ਨਿਆਂ, ਵਿਚਾਰ, ਪ੍ਰਗਟਾਵੇ, ਵਿਸ਼ਵਾਸ, ਧਰਮ ਅਤੇ ਉਪਾਸਨਾ ਦੀ ਆਜ਼ਾਦੀ, ਦਰਜੇ ਅਤੇ ਮੌਕੇ ਦੀ ਸਮਾਨਤਾ ਪ੍ਰਾਪਤ ਕਰਵਾਉਣ ਲਈ ਦ੍ਰਿੜ ਸੰਕਲਪ ਹਾਂ।',
      },
      governance: {
        level: 'moderate',
        meta: 'Passage #04 • Moderate Level • 10 Minutes',
        title: 'Passage #04 • Public Administration & Digital Governance',
        en: 'Modern public administration relies on transparent workflows, citizen-centric digital portals, and accurate record management. Government clerks, data entry operators, and stenographers play a vital role in ensuring official circulars, parliamentary questions, and judicial orders are prepared accurately within strict statutory timelines.',
        hi: 'आधुनिक लोक प्रशासन पारदर्शी कार्यप्रणाली, नागरिक-केंद्रित डिजिटल पोर्टल और सटीक अभिलेख प्रबंधन पर आधारित है। सरकारी लिपिक, डेटा एंट्री ऑपरेटर और आशुलिपिक आधिकारिक परिपत्रों तथा आदेशों को समयबद्ध और त्रुटिरहित तैयार करने में महत्वपूर्ण भूमिका निभाते हैं।',
        pa: 'ਆਧੁਨਿਕ ਲੋਕ ਪ੍ਰਸ਼ਾਸਨ ਪਾਰਦਰਸ਼ੀ ਕਾਰਜਪ੍ਰਣਾਲੀ, ਨਾਗਰਿਕ-ਕੇਂਦਰਿਤ ਡਿਜੀਟਲ ਪੋਰਟਲ ਅਤੇ ਸਹੀ ਰਿਕਾਰਡ ਪ੍ਰਬੰਧਨ ਉੱਤੇ ਆਧਾਰਿਤ ਹੈ। ਸਰਕਾਰੀ ਕਲਰਕ, ਡਾਟਾ ਐਂਟਰੀ ਆਪਰੇਟਰ ਅਤੇ ਸਟੈਨੋਗ੍ਰਾਫਰ ਦਫ਼ਤਰੀ ਪੱਤਰਾਂ ਅਤੇ ਹੁਕਮਾਂ ਨੂੰ ਸਮੇਂ ਸਿਰ ਅਤੇ ਗ਼ਲਤੀ ਰਹਿਤ ਤਿਆਰ ਕਰਨ ਵਿੱਚ ਮਹੱਤਵਪੂਰਨ ਭੂਮਿਕਾ ਨਿਭਾਉਂਦੇ ਹਨ।',
      },
      judicial: {
        level: 'hard',
        meta: 'Passage #07 • Hard Level • 15 Minutes',
        title: 'Passage #07 • High Court Judicial Dictation & Drafting',
        en: 'Whereas the petitioner has approached this Honourable Court invoking extraordinary writ jurisdiction under Article 226 of the Constitution, seeking issuance of an appropriate direction to the respondent authority to reconsider the representation dated fifteenth March in accordance with established principles of natural justice and administrative fairness.',
        hi: 'माननीय उच्च न्यायालय के समक्ष प्रस्तुत याचिका में संविधान के अनुच्छेद 226 के अंतर्गत नैसर्गिक न्याय के सिद्धांतों तथा प्रशासनिक निष्पक्षता के अनुरूप संबंधित प्राधिकारी को अभ्यावेदन पर पुनर्विचार करने का समुचित निर्देश जारी करने का अनुरोध किया गया है।',
        pa: 'ਮਾਨਯੋਗ ਉੱਚ ਅਦਾਲਤ ਦੇ ਸਾਹਮਣੇ ਪੇਸ਼ ਕੀਤੀ ਪਟੀਸ਼ਨ ਵਿੱਚ ਸੰਵਿਧਾਨ ਦੀ ਧਾਰਾ 226 ਅਧੀਨ ਕੁਦਰਤੀ ਨਿਆਂ ਦੇ ਸਿਧਾਂਤਾਂ ਅਤੇ ਪ੍ਰਸ਼ਾਸਨਿਕ ਨਿਰਪੱਖਤਾ ਅਨੁਸਾਰ ਸੰਬੰਧਿਤ ਅਧਿਕਾਰੀ ਨੂੰ ਅਰਜ਼ੀ ਉੱਤੇ ਮੁੜ ਵਿਚਾਰ ਕਰਨ ਲਈ ਢੁਕਵਾਂ ਹੁਕਮ ਜਾਰੀ ਕਰਨ ਦੀ ਬੇਨਤੀ ਕੀਤੀ ਗਈ ਹੈ।',
      },
    };

    const LAYOUT_META = {
      english: {
        passageLang: 'en',
        label: 'English (QWERTY)',
        targetText: 'Target: 35 WPM Qualifying',
        placeholder: 'Start typing the passage here...',
      },
      'hindi-mangal': {
        passageLang: 'hi',
        label: 'Hindi (Mangal)',
        targetText: 'Target: 30 WPM Qualifying (Hindi Mangal)',
        placeholder: 'यहाँ हिंदी (मंगल) में टाइप करना शुरू करें...',
      },
      'hindi-krutidev': {
        passageLang: 'hi',
        label: 'Hindi (Kruti Dev 010)',
        targetText: 'Target: 30 WPM Qualifying (Kruti Dev 010)',
        placeholder: 'यहाँ हिंदी (कृति देव 010) में टाइप करना शुरू करें...',
      },
      punjabi: {
        passageLang: 'pa',
        label: 'Punjabi (Raavi Inscript)',
        targetText: 'Target: 30 WPM Qualifying (Punjabi Raavi)',
        placeholder: 'ਇੱਥੇ ਪੰਜਾਬੀ (ਰਾਵੀ ਇਨਸਕ੍ਰਿਪਟ) ਵਿੱਚ ਟਾਈਪ ਕਰਨਾ ਸ਼ੁਰੂ ਕਰੋ...',
      },
    };

    // Standard Kruti Dev 010 (Remington) key mappings
    const KRUTI_MAP = {
      '`': 'ृ', '1': '१', '2': '२', '3': '३', '4': '४', '5': '५', '6': '६', '7': '७', '8': '८', '9': '९', '0': '०', '-': ';', '=': 'त्र',
      q: 'ु', w: 'ू', e: 'म', r: 'त', t: 'ज', y: 'ल', u: 'न', i: 'प', o: 'व', p: 'च', '[': 'ख्', ']': ',',
      a: 'ं', s: 'े', d: 'क', f: 'ि', g: 'ह', h: 'ी', j: 'र', k: 'ा', l: 'स', ';': 'य', "'": 'श्',
      z: '्र', x: 'ग', c: 'ब', v: 'अ', b: 'इ', n: 'द', m: 'उ', ',': 'ए', '.': 'ण्', '/': 'ध्', '\\': ')',
      '~': '्', '!': '!', '@': '/', '#': 'रू', '$': '+', '%': 'ः', '^': "'", '&': '-', '*': "'", '(': ';', ')': 'द्व', '_': 'ऋ', '+': '्',
      Q: 'फ', W: 'ॅ', E: 'म्', R: 'त्', T: 'ज्', Y: 'ल्', U: 'न्', I: 'प्', O: 'व्', P: 'च्', '{': 'क्ष्', '}': 'द्व',
      A: '।', S: 'ै', D: 'क्', F: 'थ्', G: 'ळ', H: 'भ्', J: 'श्र', K: 'ज्ञ', L: 'स्', ':': 'रू', '"': 'ष्',
      Z: 'र्', X: 'ग्', C: 'ब्', V: 'ट', B: 'ठ', N: 'छ', M: 'ड', '<': 'ढ', '>': 'झ', '?': 'घ्', '|': '(',
    };

    // Standard Hindi Mangal Inscript key mappings (optional built-in toggle)
    const INSCRIPT_MAP = {
      '`': '़', '1': '१', '2': '२', '3': '३', '4': '४', '5': '५', '6': '६', '7': '७', '8': '८', '9': '९', '0': '०', '-': '-', '=': 'ृ',
      q: 'ौ', w: 'ै', e: 'ा', r: 'ी', t: 'ू', y: 'ब', u: 'ह', i: 'ग', o: 'द', p: 'ज', '[': 'ड', ']': '़',
      a: 'ो', s: 'े', d: '्', f: 'ि', g: 'ु', h: 'प', j: 'र', k: 'क', l: 'त', ';': 'च', "'": 'ट',
      z: 'ॆ', x: 'ं', c: 'म', v: 'न', b: 'व', n: 'ल', m: 'स', ',': ',', '.': '.', '/': 'य',
      '~': 'ॊ', '!': 'ऍ', '@': 'ॅ', '#': '्र', '$': 'र्', '%': 'ज्ञ', '^': 'त्र', '&': 'क्ष', '*': 'श्र', '(': '(', ')': ')', '_': 'ः', '+': 'ऋ',
      Q: 'औ', W: 'ऐ', E: 'आ', R: 'ई', T: 'ऊ', Y: 'भ', U: 'ङ', I: 'घ', O: 'ध', P: 'झ', '{': 'ढ', '}': 'ञ',
      A: 'ओ', S: 'ए', D: 'अ', F: 'इ', G: 'उ', H: 'फ', J: 'ऱ', K: 'ख', L: 'थ', ':': 'छ', '"': 'ठ',
      Z: 'ऎ', X: 'ँ', C: 'ण', V: 'ऩ', B: 'ऴ', N: 'ळ', M: 'श', '<': 'ष', '>': '।', '?': 'य़',
    };

    // Standard Punjabi Raavi (Gurmukhi Inscript) key mappings
    const PUNJABI_INSCRIPT_MAP = {
      '`': '਼', '1': '੧', '2': '੨', '3': '੩', '4': '੪', '5': '੫', '6': '੬', '7': '੭', '8': '੮', '9': '੯', '0': '੦', '-': '-', '=': 'ੰ',
      q: 'ੌ', w: 'ੈ', e: 'ਾ', r: 'ੀ', t: 'ੂ', y: 'ਬ', u: 'ਹ', i: 'ਗ', o: 'ਦ', p: 'ਜ', '[': 'ਡ', ']': '਼',
      a: 'ੋ', s: 'ੇ', d: '੍', f: 'ਿ', g: 'ੁ', h: 'ਪ', j: 'ਰ', k: 'ਕ', l: 'ਤ', ';': 'ਚ', "'": 'ਟ',
      z: 'ੱ', x: 'ੰ', c: 'ਮ', v: 'ਨ', b: 'ਵ', n: 'ਲ', m: 'ਸ', ',': ',', '.': '.', '/': 'ਯ',
      '~': 'ੑ', '!': '!', '@': '@', '#': '੍ਰ', '$': '₹', '%': '%', '^': 'ੱ', '&': '☬', '*': '*', '(': '(', ')': ')', '_': 'ਃ', '+': 'ੱ',
      Q: 'ਔ', W: 'ਐ', E: 'ਆ', R: 'ਈ', T: 'ਊ', Y: 'ਭ', U: 'ਙ', I: 'ਘ', O: 'ਧ', P: 'ਝ', '{': 'ਢ', '}': 'ਞ',
      A: 'ਓ', S: 'ਏ', D: 'ਅ', F: 'ਇ', G: 'ਉ', H: 'ਫ', J: 'ੜ', K: 'ਖ', L: 'ਥ', ':': 'ਛ', '"': 'ਠ',
      Z: 'ੱ', X: 'ਂ', C: 'ਣ', V: 'ੳ', B: 'ੲ', N: 'ਲ਼', M: 'ਸ਼', '<': 'ਖ਼', '>': '।', '?': 'ਗ਼',
    };

    const DEVA_CONSONANT_RE = /[\u0915-\u0939\u0958-\u095F]/;
    const DEVA_MATRA_RE = /[\u093E-\u094C\u0945\u0949\u0901-\u0903\u0943\u0944\u093C]/;

    let currentKey = 'governance';
    let currentLayout = 'english';
    let typingStartMs = null;
    let builtInMapperByLayout = {
      'hindi-krutidev': true,
      'hindi-mangal': false,
      punjabi: true,
    };
    let pendingKrutiShortI = false;

    const langBtns = Array.from(document.querySelectorAll('.lang-btn'));
    const levelTabs = Array.from(document.querySelectorAll('.level-tab'));
    const sidebar = document.getElementById('typing-sidebar');
    const sidebarPassageBtns = sidebar
      ? Array.from(sidebar.querySelectorAll('button')).filter((b) => {
          const t = (b.textContent || '').toLowerCase();
          return t.includes('#01') || t.includes('#04') || t.includes('#07');
        })
      : [];

    function setPendingShortI(flag) {
      pendingKrutiShortI = Boolean(flag);
      if (hindiPendingIndicator) {
        hindiPendingIndicator.classList.toggle('hidden', !pendingKrutiShortI);
      }
    }

    function isMapperEnabled() {
      return Boolean(builtInMapperByLayout[currentLayout]);
    }

    function syncHindiKeyboardBar() {
      if (!hindiKeyboardBar) return;
      const isIndic = currentLayout !== 'english';
      hindiKeyboardBar.classList.toggle('hidden', !isIndic);
      if (!isIndic) {
        setPendingShortI(false);
        return;
      }

      const isKruti = currentLayout === 'hindi-krutidev';
      const isPunjabi = currentLayout === 'punjabi';
      const mapperOn = isMapperEnabled();

      if (hindiLayoutLabel) {
        hindiLayoutLabel.textContent = isKruti
          ? 'Hindi Kruti Dev 010 (Remington Layout)'
          : isPunjabi
            ? 'Punjabi Raavi (Gurmukhi Inscript Layout)'
            : 'Hindi Mangal (Inscript / Unicode Layout)';
      }

      if (btnToggleMapper && hindiMapperLabel) {
        btnToggleMapper.setAttribute('aria-pressed', String(mapperOn));
        btnToggleMapper.className = mapperOn
          ? 'inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-95 transition-opacity'
          : 'inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:border-light-primary transition-colors';
        hindiMapperLabel.textContent = isKruti
          ? mapperOn
            ? 'Built-in Kruti Dev Keys: ON'
            : 'System Keyboard (IME)'
          : isPunjabi
            ? mapperOn
              ? 'Built-in Punjabi Raavi: ON'
              : 'System Keyboard (Raavi IME)'
            : mapperOn
              ? 'Built-in Mangal Inscript: ON'
              : 'System Keyboard (Mangal IME)';
      }

      if (hindiLayoutHint) {
        if (isKruti) {
          hindiLayoutHint.innerHTML = mapperOn
            ? 'Type directly using standard Kruti Dev 010 Remington keys: <span class="font-mono font-bold text-light-primary">d=क</span> · <span class="font-mono font-bold text-light-primary">g=ह</span> · <span class="font-mono font-bold text-light-primary">j=र</span> · <span class="font-mono font-bold text-light-primary">k=ा</span> · <span class="font-mono font-bold text-light-primary">f=ि</span> (before letter) · <span class="font-mono font-bold text-light-primary">h=ी</span> · <span class="font-mono font-bold text-light-primary">s=े</span> · <span class="font-mono font-bold text-light-primary">S=ै</span> · <span class="font-mono font-bold text-light-primary">Z=र्</span> (reph) · <span class="font-mono font-bold text-light-primary">A=।</span>'
            : 'System Keyboard mode active — use your device Hindi Kruti Dev / Unicode IME directly, or switch <strong>Built-in Kruti Dev Keys</strong> ON to type on any English keyboard.';
        } else if (isPunjabi) {
          hindiLayoutHint.innerHTML = mapperOn
            ? 'Built-in Punjabi Raavi (Inscript) active: <span class="font-mono font-bold text-light-primary">k=ਕ</span> · <span class="font-mono font-bold text-light-primary">u=ਹ</span> · <span class="font-mono font-bold text-light-primary">j=ਰ</span> · <span class="font-mono font-bold text-light-primary">e=ਾ</span> · <span class="font-mono font-bold text-light-primary">f=ਿ</span> · <span class="font-mono font-bold text-light-primary">r=ੀ</span> · <span class="font-mono font-bold text-light-primary">s=ੇ</span> · <span class="font-mono font-bold text-light-primary">x=ੰ</span> (Tippi) · <span class="font-mono font-bold text-light-primary">X=ਂ</span> (Bindi) · <span class="font-mono font-bold text-light-primary">z=ੱ</span> (Addak) · <span class="font-mono font-bold text-light-primary">&gt;=।</span>'
            : 'System Keyboard mode active — use your OS Punjabi Raavi IME directly, or click <strong>System Keyboard (Raavi IME)</strong> above to turn on Built-in Punjabi Raavi keys.';
        } else {
          hindiLayoutHint.innerHTML = mapperOn
            ? 'Built-in Mangal Inscript active: <span class="font-mono font-bold text-light-primary">k=क</span> · <span class="font-mono font-bold text-light-primary">u=ह</span> · <span class="font-mono font-bold text-light-primary">j=र</span> · <span class="font-mono font-bold text-light-primary">e=ा</span> · <span class="font-mono font-bold text-light-primary">f=ि</span> · <span class="font-mono font-bold text-light-primary">r=ी</span> · <span class="font-mono font-bold text-light-primary">s=े</span> · <span class="font-mono font-bold text-light-primary">d=्</span> (halant) · <span class="font-mono font-bold text-light-primary">&gt;=।</span>'
            : 'Using OS Hindi Mangal IME (default). Have only an English keyboard? Click <strong>System Keyboard (Mangal IME)</strong> above to turn on Built-in Mangal Inscript.';
        }
      }

      if (keychartNormalTitle && keychartNormalBody && keychartShiftTitle && keychartShiftBody) {
        if (isKruti) {
          keychartNormalTitle.textContent = 'Kruti Dev 010 — Normal Keys (Unshifted)';
          keychartNormalBody.textContent =
            "q=ु  w=ू  e=म  r=त  t=ज  y=ल  u=न  i=प  o=व  p=च  [=ख्  ]=,  |  a=ं  s=े  d=क  f=ि  g=ह  h=ी  j=र  k=ा  l=स  ;=य  '=श्  |  z=्र  x=ग  c=ब  v=अ  b=इ  n=द  m=उ  ,=ए  .=ण्  /=ध्";
          keychartShiftTitle.textContent = 'Kruti Dev 010 — Shift Keys & Special Combos';
          keychartShiftBody.textContent =
            'Q=फ  W=ॅ  E=म्  R=त्  T=ज्  Y=ल्  U=न्  I=प्  O=व्  P=च्  {=क्ष्  |  A=।  S=ै  D=क्  F=थ्  H=भ्  J=श्र  K=ज्ञ  L=स्  "=ष्  |  Z=र्  X=ग्  C=ब्  V=ट  B=ठ  N=छ  M=ड  <=ढ  >=झ  ?=घ्  |  Half+k = Full (H+k=भ, [+k=ख, F+k=थ, \'+k=श) · v+k=आ · k+s=ो · k+S=ौ';
        } else if (isPunjabi) {
          keychartNormalTitle.textContent = 'Punjabi Raavi (Inscript) — Normal Keys (Unshifted)';
          keychartNormalBody.textContent =
            "q=ੌ  w=ੈ  e=ਾ  r=ੀ  t=ੂ  y=ਬ  u=ਹ  i=ਗ  o=ਦ  p=ਜ  [=ਡ  ]=਼  |  a=ੋ  s=ੇ  d=੍  f=ਿ  g=ੁ  h=ਪ  j=ਰ  k=ਕ  l=ਤ  ;=ਚ  '=ਟ  |  z=ੱ  x=ੰ  c=ਮ  v=ਨ  b=ਵ  n=ਲ  m=ਸ  /=ਯ";
          keychartShiftTitle.textContent = 'Punjabi Raavi (Inscript) — Shift Keys';
          keychartShiftBody.textContent =
            'Q=ਔ  W=ਐ  E=ਆ  R=ਈ  T=ਊ  Y=ਭ  U=ਙ  I=ਘ  O=ਧ  P=ਝ  {=ਢ  }=ਞ  |  A=ਓ  S=ਏ  D=ਅ  F=ਇ  G=ਉ  H=ਫ  J=ੜ  K=ਖ  L=ਥ  :=ਛ  "=ਠ  |  Z=ੱ  X=ਂ  C=ਣ  V=ੳ  B=ੲ  N=ਲ਼  M=ਸ਼  <=ਖ਼  >=।  ?=ਗ਼';
        } else {
          keychartNormalTitle.textContent = 'Mangal Inscript — Normal Keys (Unshifted)';
          keychartNormalBody.textContent =
            "q=ौ  w=ै  e=ा  r=ी  t=ू  y=ब  u=ह  i=ग  o=द  p=ज  [=ड  ]=़  |  a=ो  s=े  d=्  f=ि  g=ु  h=प  j=र  k=क  l=त  ;=च  '=ट  |  x=ं  c=म  v=न  b=व  n=ल  m=स  /=य  ==ृ";
          keychartShiftTitle.textContent = 'Mangal Inscript — Shift Keys';
          keychartShiftBody.textContent =
            'Q=औ  W=ऐ  E=आ  R=ई  T=ऊ  Y=भ  U=ङ  I=घ  O=ध  P=झ  {=ढ  }=ञ  |  A=ओ  S=ए  D=अ  F=इ  G=उ  H=फ  K=ख  L=थ  :=छ  "=ठ  |  X=ँ  C=ण  N=ळ  M=श  <=ष  >=।  #=्र  $=र्  %=ज्ञ  ^=त्र  &=क्ष  *=श्र';
        }
      }
    }

    function applyTextareaEdit(newBefore, after) {
      typingInput.value = newBefore + after;
      const caret = newBefore.length;
      typingInput.selectionStart = caret;
      typingInput.selectionEnd = caret;
      typingInput.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function handleKrutiDevKey(key) {
      const start = typingInput.selectionStart;
      const end = typingInput.selectionEnd;
      let before = typingInput.value.slice(0, start);
      const after = typingInput.value.slice(end);

      // Special 1: 'f' (pre-base short-i matra 'ि')
      if (key === 'f') {
        setPendingShortI(true);
        applyTextareaEdit(before + 'ि', after);
        return true;
      }

      // Special 2: 'Z' (Reph 'र्' placed before preceding syllable, or इ+Z = ई)
      if (key === 'Z') {
        setPendingShortI(false);
        if (before.endsWith('इ')) {
          applyTextareaEdit(before.slice(0, -1) + 'ई', after);
          return true;
        }
        // Scan back over trailing matras/signs, then base consonant (+ any preceding conjuncts)
        let idx = before.length;
        while (idx > 0 && DEVA_MATRA_RE.test(before.charAt(idx - 1))) {
          idx -= 1;
        }
        if (idx > 0 && DEVA_CONSONANT_RE.test(before.charAt(idx - 1))) {
          idx -= 1;
          while (idx >= 2 && before.charAt(idx - 1) === '्' && DEVA_CONSONANT_RE.test(before.charAt(idx - 2))) {
            idx -= 2;
          }
          applyTextareaEdit(before.slice(0, idx) + 'र्' + before.slice(idx), after);
          return true;
        }
        applyTextareaEdit(before + 'र्', after);
        return true;
      }

      // If pre-base 'ि' was typed right before this key
      if (pendingKrutiShortI && before.endsWith('ि')) {
        const mapped = KRUTI_MAP[key];
        if (!mapped) {
          setPendingShortI(false);
          return false;
        }
        const withoutI = before.slice(0, -1);

        // Half-letter + 'k' completes the consonant while keeping 'ि' attached after it (e.g. f + H + k -> भि)
        if (key === 'k' && withoutI.endsWith('्')) {
          setPendingShortI(false);
          applyTextareaEdit(withoutI.slice(0, -1) + 'ि', after);
          return true;
        }

        // Half consonant typed after 'f' (e.g. f + L -> स्ि, keep pending so next consonant completes स्ति)
        if (mapped.endsWith('्')) {
          applyTextareaEdit(withoutI + mapped + 'ि', after);
          return true;
        }

        // Full consonant typed after 'f' (e.g. f + d -> कि, f + L + r -> स्ति)
        if (DEVA_CONSONANT_RE.test(mapped.charAt(0))) {
          setPendingShortI(false);
          applyTextareaEdit(withoutI + mapped + 'ि', after);
          return true;
        }

        // Non-consonant clears pending state and continues normally
        setPendingShortI(false);
      } else if (pendingKrutiShortI) {
        setPendingShortI(false);
      }

      // Special 3: 'k' ('ा') — completes half-consonant or turns अ -> आ
      if (key === 'k') {
        if (before.endsWith('्')) {
          applyTextareaEdit(before.slice(0, -1), after);
          return true;
        }
        if (before.endsWith('अ')) {
          applyTextareaEdit(before.slice(0, -1) + 'आ', after);
          return true;
        }
        applyTextareaEdit(before + 'ा', after);
        return true;
      }

      // Special 4: 's' ('े') — combines आ+े->ओ, ए+े->ऐ, ा+े->ो
      if (key === 's') {
        if (before.endsWith('आ')) {
          applyTextareaEdit(before.slice(0, -1) + 'ओ', after);
          return true;
        }
        if (before.endsWith('ए')) {
          applyTextareaEdit(before.slice(0, -1) + 'ऐ', after);
          return true;
        }
        if (before.endsWith('ा')) {
          applyTextareaEdit(before.slice(0, -1) + 'ो', after);
          return true;
        }
        applyTextareaEdit(before + 'े', after);
        return true;
      }

      // Special 5: 'S' ('ै') — combines आ+ै->औ, ा+ै->ौ
      if (key === 'S') {
        if (before.endsWith('आ')) {
          applyTextareaEdit(before.slice(0, -1) + 'औ', after);
          return true;
        }
        if (before.endsWith('ा')) {
          applyTextareaEdit(before.slice(0, -1) + 'ौ', after);
          return true;
        }
        applyTextareaEdit(before + 'ै', after);
        return true;
      }

      // Special 6: 'W' ('ॅ') — combines अ+ॅ->ऑ, ा+ॅ->ॉ
      if (key === 'W') {
        if (before.endsWith('अ')) {
          applyTextareaEdit(before.slice(0, -1) + 'ऑ', after);
          return true;
        }
        if (before.endsWith('ा')) {
          applyTextareaEdit(before.slice(0, -1) + 'ॉ', after);
          return true;
        }
        applyTextareaEdit(before + 'ॅ', after);
        return true;
      }

      // Standard mapped key
      const mapped = KRUTI_MAP[key];
      if (!mapped) return false;
      applyTextareaEdit(before + mapped, after);
      return true;
    }

    function handleInscriptKey(key, mapObj) {
      const mapped = mapObj[key];
      if (!mapped) return false;
      const start = typingInput.selectionStart;
      const end = typingInput.selectionEnd;
      const before = typingInput.value.slice(0, start);
      const after = typingInput.value.slice(end);
      applyTextareaEdit(before + mapped, after);
      return true;
    }

    typingInput.addEventListener('keydown', function (e) {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setPendingShortI(false);
        return;
      }
      if (e.key.length !== 1) return;
      if (currentLayout === 'english' || !isMapperEnabled()) return;

      // Only intercept printable ASCII keys so system Indic IME Unicode passes through natively
      const code = e.key.charCodeAt(0);
      if (code < 33 || code > 126) return;

      const handled =
        currentLayout === 'hindi-krutidev'
          ? handleKrutiDevKey(e.key)
          : currentLayout === 'hindi-mangal'
            ? handleInscriptKey(e.key, INSCRIPT_MAP)
            : currentLayout === 'punjabi'
              ? handleInscriptKey(e.key, PUNJABI_INSCRIPT_MAP)
              : false;

      if (handled) {
        e.preventDefault();
      }
    });

    if (btnToggleMapper) {
      btnToggleMapper.addEventListener('click', function () {
        if (currentLayout === 'english') return;
        builtInMapperByLayout[currentLayout] = !builtInMapperByLayout[currentLayout];
        setPendingShortI(false);
        syncHindiKeyboardBar();
        typingInput.focus();
      });
    }

    if (btnToggleKeychart && hindiKeychartPanel) {
      btnToggleKeychart.addEventListener('click', function () {
        const isHidden = hindiKeychartPanel.classList.toggle('hidden');
        btnToggleKeychart.setAttribute('aria-expanded', String(!isHidden));
      });
    }

    function syncSidebarHighlight() {
      sidebarPassageBtns.forEach((btn) => {
        const txt = (btn.textContent || '').toLowerCase();
        const isActive =
          (currentKey === 'preamble' && txt.includes('#01')) ||
          (currentKey === 'governance' && txt.includes('#04')) ||
          (currentKey === 'judicial' && txt.includes('#07'));
        btn.className = isActive
          ? 'w-full text-left px-3 py-2 rounded-md bg-light-surface-container-low border-2 border-light-primary flex items-center justify-between gap-gutter-xs'
          : 'w-full text-left px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary flex items-center justify-between gap-gutter-xs transition-colors duration-state-change ease-state-change';
        const labelSpan = btn.querySelector('span[data-design-text-token]');
        const iconSpan = btn.querySelector('.material-symbols-outlined');
        if (labelSpan) {
          labelSpan.className = isActive
            ? 'font-label text-label-sm text-light-primary'
            : 'font-label text-label-sm text-light-on-surface';
        }
        if (iconSpan) {
          iconSpan.textContent = isActive ? 'check_circle' : 'chevron_right';
          iconSpan.className = isActive
            ? 'material-symbols-outlined text-body-md text-light-primary'
            : 'material-symbols-outlined text-body-md text-light-on-surface-variant';
        }
      });
    }

    function syncLevelTabs(level) {
      levelTabs.forEach((t) => {
        const isSelected = (t.dataset.level || '').toLowerCase() === level;
        t.setAttribute('aria-selected', String(isSelected));
        t.className = isSelected
          ? 'level-tab px-3 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm'
          : 'level-tab px-3 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary';
      });
    }

    function resolveBtnLayout(btn) {
      const ds = (btn.dataset.lang || '').toLowerCase();
      if (ds === 'hindi-krutidev' || ds === 'krutidev' || ds === 'kruti') return 'hindi-krutidev';
      if (ds === 'hindi-mangal' || ds === 'hindi' || ds === 'mangal') return 'hindi-mangal';
      if (ds === 'punjabi' || ds === 'pa' || ds === 'raavi') return 'punjabi';
      if (ds === 'english' || ds === 'en') return 'english';
      const txt = (btn.textContent || '').toLowerCase();
      if (txt.includes('punjabi') || txt.includes('raavi')) return 'punjabi';
      if (txt.includes('kruti')) return 'hindi-krutidev';
      if (txt.includes('hindi') || txt.includes('mangal')) return 'hindi-mangal';
      return 'english';
    }

    function syncLangButtons() {
      langBtns.forEach((btn) => {
        const btnLayout = resolveBtnLayout(btn);
        const isActive = btnLayout === currentLayout;
        btn.setAttribute('aria-pressed', String(isActive));
        btn.className = isActive
          ? 'lang-btn px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap'
          : 'lang-btn px-2.5 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary whitespace-nowrap';
      });
    }

    function updateTypingMetrics() {
      const p = PASSAGES[currentKey] || PASSAGES.governance;
      const meta = LAYOUT_META[currentLayout] || LAYOUT_META.english;
      const refText = p[meta.passageLang] || p.en;
      const refWords = refText.trim().split(/\s+/);
      const typedRaw = typingInput.value;
      const typedTrim = typedRaw.trim();
      const typedWords = typedTrim ? typedTrim.split(/\s+/) : [];
      const chars = typedRaw.length;

      if (typedRaw.length > 0 && !typingStartMs) {
        typingStartMs = Date.now();
      } else if (typedRaw.length === 0) {
        typingStartMs = null;
      }

      if (wordProgressEl) {
        wordProgressEl.textContent = typedWords.length + ' / ' + refWords.length + ' Words Typed';
      }
      if (keystrokesEl) {
        keystrokesEl.textContent = chars + ' / ' + Math.max(chars, refText.length) + ' Keystrokes';
      }

      let errors = 0;
      typedWords.forEach((w, idx) => {
        if (refWords[idx] && w !== refWords[idx]) {
          errors += 1;
        }
      });

      const elapsedMin = typingStartMs ? Math.max((Date.now() - typingStartMs) / 60000, 1 / 12) : 0;
      const grossWpm = elapsedMin > 0 ? Math.round((chars / 5) / elapsedMin) : 0;
      const netWpm = Math.max(0, Math.round(grossWpm - errors / Math.max(elapsedMin, 0.5)));
      const accuracy = typedWords.length
        ? Math.max(0, Math.round(((typedWords.length - errors) / typedWords.length) * 1000) / 10)
        : 100;

      if (grossWpmEl) grossWpmEl.textContent = grossWpm + ' WPM';
      if (netWpmEl) netWpmEl.textContent = netWpm + ' WPM';
      if (accuracyEl) accuracyEl.textContent = accuracy.toFixed(1) + '%';
      if (errorsEl) errorsEl.textContent = errors + (errors === 1 ? ' Error' : ' Errors');
    }

    function renderPassage(resetInput) {
      const p = PASSAGES[currentKey] || PASSAGES.governance;
      const meta = LAYOUT_META[currentLayout] || LAYOUT_META.english;
      const isHindi = meta.passageLang === 'hi';
      const isPunjabi = meta.passageLang === 'pa';
      const text = p[meta.passageLang] || p.en;
      const wordCount = text.trim().split(/\s+/).length;

      if (passageTitleEl) passageTitleEl.textContent = p.title;
      if (passageMetaEl) passageMetaEl.textContent = p.meta + ' • ' + wordCount + ' Words • ' + meta.label;
      if (targetWpmEl) targetWpmEl.textContent = meta.targetText;
      refPassageEl.textContent = text;
      typingInput.dataset.typingLayout = currentLayout;

      refPassageEl.classList.toggle('font-devanagari', isHindi);
      typingInput.classList.toggle('font-devanagari', isHindi);
      refPassageEl.classList.toggle('font-gurmukhi', isPunjabi);
      typingInput.classList.toggle('font-gurmukhi', isPunjabi);
      typingInput.placeholder = meta.placeholder;

      setPendingShortI(false);
      syncLangButtons();
      syncHindiKeyboardBar();
      syncLevelTabs(p.level);
      syncSidebarHighlight();

      if (resetInput) {
        typingInput.value = '';
        typingStartMs = null;
      }
      updateTypingMetrics();
    }

    // Read ?lang=hi / ?lang=mangal / ?lang=krutidev / ?lang=pa / ?lang=punjabi / ?lang=en from URL
    const params = new URLSearchParams(window.location.search);
    const urlLang = (params.get('lang') || '').toLowerCase();
    if (urlLang === 'kruti' || urlLang === 'krutidev' || urlLang === 'krutidev010' || urlLang === 'hindi-krutidev') {
      currentLayout = 'hindi-krutidev';
    } else if (urlLang === 'hi' || urlLang === 'hindi' || urlLang === 'mangal' || urlLang === 'hindi-mangal') {
      currentLayout = 'hindi-mangal';
    } else if (urlLang === 'pa' || urlLang === 'punjabi' || urlLang === 'raavi') {
      currentLayout = 'punjabi';
    }

    // Allow Learn Typing Tutor to jump straight into a specific language speed test
    window.RMVidyaSetTypingLayout = function (layoutKey) {
      if (LAYOUT_META[layoutKey]) {
        currentLayout = layoutKey;
        renderPassage(true);
      }
    };

    // Wire language buttons
    langBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentLayout = resolveBtnLayout(btn);
        renderPassage(true);
      });
    });

    // Wire difficulty level tabs (inside #typing-main-col)
    levelTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const level = (tab.dataset.level || tab.textContent || '').trim().toLowerCase();
        currentKey = level === 'easy' ? 'preamble' : level === 'hard' ? 'judicial' : 'governance';
        renderPassage(true);
      });
    });

    // Wire sidebar passage selector buttons
    sidebarPassageBtns.forEach((btn) => {
      const txt = (btn.textContent || '').toLowerCase();
      btn.addEventListener('click', () => {
        if (txt.includes('#01')) currentKey = 'preamble';
        else if (txt.includes('#07')) currentKey = 'judicial';
        else currentKey = 'governance';
        renderPassage(true);
      });
    });

    typingInput.addEventListener('input', updateTypingMetrics);

    const resetBtn = document.getElementById('btn-reset-typing');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        typingStartMs = null;
        setPendingShortI(false);
        setTimeout(updateTypingMetrics, 0);
      });
    }

    // Initial render
    renderPassage(false);

    // Save result snapshot when clicking Submit Typing Test
    const submitLink = document.getElementById('btn-submit-typing');
    if (submitLink) {
      submitLink.addEventListener('click', () => {
        try {
          const meta = LAYOUT_META[currentLayout] || LAYOUT_META.english;
          const gross = grossWpmEl ? grossWpmEl.textContent : '0 WPM';
          const net = netWpmEl ? netWpmEl.textContent : '0 WPM';
          const acc = accuracyEl ? accuracyEl.textContent : '100%';
          const errs = errorsEl ? errorsEl.textContent : '0 Errors';
          localStorage.setItem(
            'rmvidya_last_result',
            JSON.stringify({
              testType: 'Typing Test (' + meta.label + ')',
              title: passageTitleEl ? passageTitleEl.textContent : 'Typing Speed Test',
              grossWpm: gross,
              netWpm: net,
              accuracy: acc,
              errors: errs,
              completedAt: new Date().toLocaleString(),
            })
          );
        } catch (_) {}
      });
    }
  }

  // 8. Stenography Test Page: Unified language, speed, passage list, live dictation timer & audio
  function initStenoEnhancements() {
    const stenoInput = document.getElementById('steno-input');
    const playBtn = document.getElementById('btn-play-dictation');
    const playIcon = document.getElementById('play-icon');
    const startBtn = document.getElementById('btn-start-steno');
    const resetBtn = document.getElementById('btn-reset-steno');
    if (!stenoInput || !playBtn) return;

    const timerEl = document.getElementById('steno-timer');
    const speedMetricEl = document.getElementById('steno-metric-speed');
    const wordsMetricEl = document.getElementById('steno-metric-words');
    const wordProgressEl = document.getElementById('steno-word-progress');
    const accMetricEl = document.getElementById('steno-metric-accuracy');
    const errMetricEl = document.getElementById('steno-metric-errors');
    const audioStatusEl = document.getElementById('audio-status');
    const progressBar = document.getElementById('audio-progress-bar');

    const TRACKS = {
      general: {
        id: 'general',
        titleEn: '#01 • General Dictation (80 WPM)',
        titleHi: '#01 • सामान्य श्रुतलेखन (80 WPM)',
        speed: 80,
        en: 'Respected Chairman and Members of the Committee, we gather today to review the annual progress of digital skill development initiatives across districts. Consistent daily shorthand practice builds both fluency and transcription accuracy for competitive examinations.',
        hi: 'आदरणीय सभापति महोदय एवं समिति के सदस्यगण, आज हम विभिन्न जिलों में डिजिटल कौशल विकास कार्यक्रमों की वार्षिक प्रगति की समीक्षा हेतु एकत्र हुए हैं। नियमित आशुलिपि अभ्यास प्रतियोगी परीक्षाओं में गति और सटीकता दोनों को मजबूत बनाता है।',
      },
      parliamentary: {
        id: 'parliamentary',
        titleEn: '#03 • Parliamentary Proceedings (80 WPM)',
        titleHi: '#03 • संसदीय कार्यवाही श्रुतलेखन (80 WPM)',
        speed: 80,
        en: 'Mr. Speaker Sir, I rise to support the motion moved by the Honourable Minister regarding modernization of public libraries and vocational training centres. Every candidate preparing for stenography examinations must maintain composure, crisp outlines, and strict punctuation.',
        hi: 'अध्यक्ष महोदय, मैं माननीय मंत्री जी द्वारा सार्वजनिक पुस्तकालयों एवं व्यावसायिक प्रशिक्षण केंद्रों के आधुनिकीकरण हेतु प्रस्तुत प्रस्ताव का समर्थन करता हूँ। आशुलिपि परीक्षा की तैयारी करने वाले प्रत्येक अभ्यर्थी को स्पष्ट रूपरेखा और शुद्ध विराम चिह्नों का ध्यान रखना चाहिए।',
      },
      highcourt: {
        id: 'highcourt',
        titleEn: '#05 • High Court Legal Passage (100 WPM)',
        titleHi: '#05 • उच्च न्यायालय विधिक श्रुतलेखन (100 WPM)',
        speed: 100,
        en: 'In the matter of Civil Writ Petition heard before the Division Bench, learned counsel for the appellant submitted that documentary evidence placed on record clearly establishes compliance with statutory procedure and merits favourable consideration.',
        hi: 'माननीय खंडपीठ के समक्ष सुनी गई सिविल रिट याचिका में अपीलकर्ता के विद्वान अधिवक्ता ने निवेदन किया कि अभिलेख पर प्रस्तुत दस्तावेजी साक्ष्य वैधानिक प्रक्रिया के अनुपालन को स्पष्ट रूप से प्रमाणित करते हैं।',
      },
    };

    let selectedTrack = TRACKS.parliamentary;
    let selectedLang = 'en';
    let selectedSpeed = 80;
    let elapsedSec = 0;
    const totalSec = 300;
    let timerId = null;
    let isPlaying = false;

    const stenoLangBtns = Array.from(document.querySelectorAll('.steno-lang-btn'));
    const speedBtns = Array.from(document.querySelectorAll('button[data-speed]'));
    const trackBtns = Array.from(document.querySelectorAll('#steno-workspace aside button')).filter((btn) => {
      const txt = (btn.textContent || '').toLowerCase();
      return txt.includes('#01') || txt.includes('#03') || txt.includes('#05');
    });

    function getTrackTitle() {
      return selectedLang === 'hi' ? selectedTrack.titleHi : selectedTrack.titleEn;
    }

    function getTrackText() {
      return selectedLang === 'hi' ? selectedTrack.hi : selectedTrack.en;
    }

    function setPlayingVisual(playingState) {
      isPlaying = playingState;
      if (playIcon) playIcon.textContent = isPlaying ? 'pause' : 'play_arrow';
    }

    function stopSpeech() {
      try {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (_) {}
    }

    function startSpeech() {
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(getTrackText());
          utter.lang = selectedLang === 'hi' ? 'hi-IN' : 'en-IN';
          utter.rate = Math.max(0.7, Math.min(1.4, selectedSpeed / 90));
          utter.onend = () => {
            setPlayingVisual(false);
            if (audioStatusEl) audioStatusEl.textContent = 'Completed • ' + getTrackTitle();
          };
          window.speechSynthesis.speak(utter);
        }
      } catch (_) {}
    }

    function updateStenoStats() {
      const typed = stenoInput.value.trim();
      const typedWords = typed ? typed.split(/\s+/) : [];
      const refWords = getTrackText().split(/\s+/);
      let errors = 0;
      typedWords.forEach((w, i) => {
        if (
          refWords[i] &&
          w.toLowerCase().replace(/[.,;।]/g, '') !== refWords[i].toLowerCase().replace(/[.,;।]/g, '')
        ) {
          errors += 1;
        }
      });
      const accuracy = typedWords.length
        ? Math.max(0, Math.round(((typedWords.length - errors) / typedWords.length) * 1000) / 10)
        : 100;
      const targetWordTotal = Math.max(refWords.length, 400);
      if (wordProgressEl) wordProgressEl.textContent = typedWords.length + ' / ' + targetWordTotal + ' Words';
      if (wordsMetricEl) wordsMetricEl.textContent = typedWords.length + ' / ' + targetWordTotal;
      if (accMetricEl) accMetricEl.textContent = accuracy.toFixed(1) + '%';
      if (errMetricEl) errMetricEl.textContent = errors + (errors === 1 ? ' Error' : ' Errors');
    }

    function syncTrackSidebar() {
      trackBtns.forEach((btn) => {
        const txt = (btn.textContent || '').toLowerCase();
        const isActive =
          (selectedTrack.id === 'general' && txt.includes('#01')) ||
          (selectedTrack.id === 'parliamentary' && txt.includes('#03')) ||
          (selectedTrack.id === 'highcourt' && txt.includes('#05'));
        btn.className = isActive
          ? 'w-full text-left px-3 py-2 rounded-md bg-light-surface-container-low border-2 border-light-primary flex items-center justify-between gap-gutter-xs'
          : 'w-full text-left px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary flex items-center justify-between gap-gutter-xs transition-colors duration-state-change ease-state-change';
        const labelSpan = btn.querySelector('span[data-design-text-token]');
        const iconSpan = btn.querySelector('.material-symbols-outlined');
        if (labelSpan) {
          labelSpan.className = isActive
            ? 'font-label text-label-sm text-light-primary'
            : 'font-label text-label-sm text-light-on-surface';
        }
        if (iconSpan) {
          iconSpan.textContent = isActive ? 'check_circle' : 'chevron_right';
          iconSpan.className = isActive
            ? 'material-symbols-outlined text-body-md text-light-primary'
            : 'material-symbols-outlined text-body-md text-light-on-surface-variant';
        }
      });
    }

    function applyStenoLang(lang) {
      selectedLang = lang === 'hi' ? 'hi' : 'en';
      stenoLangBtns.forEach((b) => {
        const bLang = (b.dataset.stenoLang || b.textContent || '').toLowerCase();
        const isHi = bLang.includes('hi');
        const isActive = (selectedLang === 'hi' && isHi) || (selectedLang === 'en' && !isHi);
        b.className = isActive
          ? 'steno-lang-btn px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm'
          : 'steno-lang-btn px-2.5 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary';
      });
      if (selectedLang === 'hi') {
        stenoInput.classList.add('font-devanagari');
        stenoInput.placeholder = 'श्रुतलेखन सुनकर यहाँ हिंदी अनुवाद टाइप करें...';
      } else {
        stenoInput.classList.remove('font-devanagari');
        stenoInput.placeholder = 'Listen to the dictation and type your shorthand transcription here...';
      }
      stopSpeech();
      setPlayingVisual(false);
      if (audioStatusEl) {
        audioStatusEl.textContent = 'Ready • ' + getTrackTitle() + ' (' + selectedSpeed + ' WPM)';
      }
      updateStenoStats();
    }

    function syncPlaybackState() {
      setPlayingVisual(!isPlaying);
      if (isPlaying) {
        if (audioStatusEl) {
          audioStatusEl.textContent = 'Playing • ' + getTrackTitle() + ' (' + selectedSpeed + ' WPM)';
        }
        startSpeech();
        if (!timerId) {
          timerId = setInterval(() => {
            if (!isPlaying) return;
            elapsedSec += 1;
            const rem = Math.max(0, totalSec - elapsedSec);
            const mm = String(Math.floor(rem / 60)).padStart(2, '0');
            const ss = String(rem % 60).padStart(2, '0');
            if (timerEl) timerEl.textContent = mm + ':' + ss;
            if (progressBar) {
              const pct = Math.min(100, Math.round((elapsedSec / totalSec) * 100));
              progressBar.style.width = pct + '%';
            }
            if (rem <= 0) {
              setPlayingVisual(false);
              clearInterval(timerId);
              timerId = null;
              stopSpeech();
            }
          }, 1000);
        }
      } else {
        if (audioStatusEl) audioStatusEl.textContent = 'Paused • ' + getTrackTitle();
        stopSpeech();
      }
    }

    playBtn.addEventListener('click', syncPlaybackState);
    if (startBtn) startBtn.addEventListener('click', syncPlaybackState);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        setPlayingVisual(false);
        elapsedSec = 0;
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        stopSpeech();
        stenoInput.value = '';
        if (timerEl) timerEl.textContent = '05:00';
        if (progressBar) progressBar.style.width = '0%';
        if (audioStatusEl) audioStatusEl.textContent = 'Ready • ' + getTrackTitle();
        updateStenoStats();
      });
    }

    stenoInput.addEventListener('input', updateStenoStats);

    // Shorthand language buttons (English Pitman / Hindi Rishi)
    stenoLangBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const bLang = (btn.dataset.stenoLang || btn.textContent || '').toLowerCase();
        applyStenoLang(bLang.includes('hi') ? 'hi' : 'en');
      });
    });

    // Speed chips
    speedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSpeed = Number(btn.dataset.speed) || 80;
        speedBtns.forEach((b) => {
          b.className =
            'speed-btn px-2.5 py-1 rounded-sm text-light-on-surface font-label text-label-sm hover:text-light-primary tabular-nums';
        });
        btn.className =
          'speed-btn px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums';
        if (speedMetricEl) speedMetricEl.textContent = selectedSpeed + ' WPM';
        if (audioStatusEl) audioStatusEl.textContent = 'Ready • ' + getTrackTitle() + ' (' + selectedSpeed + ' WPM)';
      });
    });

    // Passage track buttons
    trackBtns.forEach((btn) => {
      const txt = (btn.textContent || '').toLowerCase();
      btn.addEventListener('click', () => {
        stopSpeech();
        setPlayingVisual(false);
        if (txt.includes('#01')) {
          selectedTrack = TRACKS.general;
        } else if (txt.includes('#05')) {
          selectedTrack = TRACKS.highcourt;
          selectedSpeed = 100;
          if (speedMetricEl) speedMetricEl.textContent = '100 WPM';
        } else {
          selectedTrack = TRACKS.parliamentary;
        }
        syncTrackSidebar();
        if (audioStatusEl) audioStatusEl.textContent = 'Loaded • ' + getTrackTitle();
        updateStenoStats();
      });
    });

    // Honor ?lang=hi / ?lang=en on page load
    const stenoParams = new URLSearchParams(window.location.search);
    const urlStenoLang = (stenoParams.get('lang') || '').toLowerCase();
    applyStenoLang(urlStenoLang === 'hi' || urlStenoLang === 'hindi' ? 'hi' : 'en');
    syncTrackSidebar();

    // Save result snapshot when submitting stenography test
    document.querySelectorAll('a[href="/results.html"]').forEach((link) => {
      if ((link.textContent || '').toLowerCase().includes('submit')) {
        link.addEventListener('click', () => {
          stopSpeech();
          try {
            const words = stenoInput.value.trim() ? stenoInput.value.trim().split(/\s+/).length : 0;
            localStorage.setItem(
              'rmvidya_last_result',
              JSON.stringify({
                testType: 'Stenography Test',
                title: getTrackTitle(),
                speed: selectedSpeed + ' WPM',
                wordsTyped: words,
                accuracy: accMetricEl ? accMetricEl.textContent : '100%',
                errors: errMetricEl ? errMetricEl.textContent : '0 Errors',
                completedAt: new Date().toLocaleString(),
              })
            );
          } catch (_) {}
        });
      }
    });
  }

  // 9. Admin CMS Table Responsive Wrapper
  function initResponsiveTables() {
    document.querySelectorAll('table').forEach((table) => {
      if (table.parentElement && !table.parentElement.classList.contains('overflow-x-auto') && !table.parentElement.classList.contains('responsive-table-wrap')) {
        const wrap = document.createElement('div');
        wrap.className = 'responsive-table-wrap';
        table.parentNode.insertBefore(wrap, table);
        wrap.appendChild(table);
      }
    });
  }

  // 10. Results Dashboard: Show subtle latest test summary banner (XSS-safe DOM nodes)
  function initResultsHydration() {
    if (!document.getElementById('review-list')) return;
    try {
      const last = safeParse(localStorage.getItem('rmvidya_last_result'), null);
      if (!last || !last.testType) return;
      const main = document.querySelector('main');
      if (!main || document.getElementById('latest-submission-banner')) return;

      const banner = document.createElement('div');
      banner.id = 'latest-submission-banner';
      banner.className = 'max-w-7xl mx-auto px-page-margin pt-4';

      const card = document.createElement('div');
      card.className =
        'rounded-md bg-light-surface-container-lowest border-2 border-accent-gold px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-sm';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-2 font-body text-body-sm text-light-on-surface';

      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined text-light-tertiary text-title-md';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = 'task_alt';

      const textWrap = document.createElement('span');
      const strong1 = document.createElement('strong');
      strong1.textContent = 'Latest Submission Recorded: ';
      textWrap.appendChild(strong1);
      textWrap.appendChild(
        document.createTextNode(
          String(last.testType) + (last.title ? ' (' + String(last.title) + ')' : '') + ' • Accuracy: '
        )
      );
      const strong2 = document.createElement('strong');
      strong2.textContent = String(last.accuracy || '—');
      textWrap.appendChild(strong2);
      if (last.completedAt) {
        textWrap.appendChild(document.createTextNode(' • ' + String(last.completedAt)));
      }

      left.appendChild(icon);
      left.appendChild(textWrap);

      const dismissBtn = document.createElement('button');
      dismissBtn.type = 'button';
      dismissBtn.id = 'dismiss-latest-banner';
      dismissBtn.className = 'text-label-sm font-label text-light-primary hover:underline';
      dismissBtn.textContent = 'Dismiss';
      dismissBtn.addEventListener('click', () => banner.remove());

      card.appendChild(left);
      card.appendChild(dismissBtn);
      banner.appendChild(card);
      main.insertBefore(banner, main.firstChild);
    } catch (_) {}
  }

  // 10B. Universal Footer Feedback Form Handler (prevents page reload on pages without inline handler)
  function initFeedbackForm() {
    const form = document.getElementById('feedback-form');
    if (!form || form.dataset.feedbackWired === 'true') return;
    form.dataset.feedbackWired = 'true';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let status = document.getElementById('feedback-status');
      if (!status) {
        status = document.createElement('span');
        status.id = 'feedback-status';
        status.setAttribute('role', 'status');
        status.className = 'font-body text-body-sm text-accent-gold';
        status.textContent = 'Thank you! Your feedback has been received.';
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn && submitBtn.parentElement) {
          submitBtn.parentElement.appendChild(status);
        } else {
          form.appendChild(status);
        }
      }
      status.classList.remove('hidden');
      form.reset();
    });
  }

  // 10C. Hydrate active logged-in candidate identity & uploaded photo on portal pages
  function initCandidateProfileHydration() {
    try {
      const cand = safeParse(localStorage.getItem('rmvidya_active_candidate'), null);
      const photo = localStorage.getItem('rmvidya_candidate_photo');
      if (photo && /^data:image\//i.test(photo)) {
        document
          .querySelectorAll('img[src="/assets/images/candidate-avatar-ananya.jpg"]')
          .forEach((img) => {
            if (img.id !== 'admin-cand-preview') img.src = photo;
          });
      }
      if (cand && cand.name) {
        document.querySelectorAll('span, p').forEach((el) => {
          if (el.children.length === 0) {
            const t = (el.textContent || '').trim();
            if (t === 'Ananya Sharma') {
              el.textContent = cand.name;
            } else if (t === 'ID: RMV-2026-1042' && cand.id) {
              el.textContent = 'ID: ' + cand.id;
            }
          }
        });
      }
    } catch (_) {}
  }

  // 11. Front Page Hero CTAs, Course Demo "Try Now" buttons & YouTube button
  function initFrontPageButtons() {
    if (!document.getElementById('courses') || !document.getElementById('home')) return;

    const ROUTE_BY_LABEL = [
      { match: 'join both steno', href: '/register.html?track=all' },
      { match: 'join hindi steno', href: '/register.html?track=stenography&lang=hi' },
      { match: 'join english steno', href: '/register.html?track=stenography&lang=en' },
      { match: 'stenography test', href: '/stenography-test.html?demo=1' },
      { match: 'computer mcq test', href: '/mcq-dashboard.html?demo=1' },
      { match: 'typing test', href: '/typing-test.html?demo=1' },
      { match: 'youtube channel', href: 'https://www.youtube.com/@RM-Vidya', external: true },
    ];

    // Wire Stenography Test expandable sub-parts menu (Hindi, English, Both)
    const stenoGroup = document.getElementById('steno-portal-group');
    const stenoToggle = document.getElementById('steno-subparts-toggle');
    const stenoMenu = document.getElementById('steno-subparts-menu');
    const stenoChevron = document.getElementById('steno-subparts-chevron');
    if (stenoGroup && stenoToggle && stenoMenu) {
      const setStenoOpen = (open) => {
        stenoMenu.classList.toggle('hidden', !open);
        stenoToggle.setAttribute('aria-expanded', String(open));
        if (stenoChevron) {
          stenoChevron.style.transform = open ? 'rotate(180deg)' : '';
        }
      };

      stenoToggle.addEventListener('click', (e) => {
        e.preventDefault();
        const isClosed = stenoMenu.classList.contains('hidden');
        setStenoOpen(isClosed);
      });

      document.addEventListener('click', (e) => {
        if (!stenoGroup.contains(e.target)) {
          setStenoOpen(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          setStenoOpen(false);
        }
      });
    }

    document.querySelectorAll('main button[type="button"]').forEach((btn) => {
      if (btn.dataset.submenuToggle === 'true') return;
      const label = (btn.textContent || '').trim().toLowerCase();

      // Course card "Try Now" buttons
      if (label.includes('try now')) {
        const card = btn.closest('article');
        const heading = (card && card.querySelector('h2,h3,h4') ? card.querySelector('h2,h3,h4').textContent : '').toLowerCase();
        let target = '/mcq-dashboard.html?demo=1';
        if (heading.includes('mcq')) target = '/mcq-dashboard.html?demo=1';
        else if (heading.includes('typing')) target = '/typing-test.html?demo=1';
        else if (heading.includes('english steno')) target = '/stenography-test.html?lang=en&demo=1';
        else if (heading.includes('hindi steno')) target = '/stenography-test.html?lang=hi&demo=1';
        else if (heading.includes('steno')) target = '/stenography-test.html?demo=1';

        btn.addEventListener('click', () => {
          window.location.href = target;
        });
        return;
      }

      for (const item of ROUTE_BY_LABEL) {
        if (label.includes(item.match)) {
          btn.addEventListener('click', () => {
            if (item.external) {
              const a = document.createElement('a');
              a.href = item.href;
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
              document.body.appendChild(a);
              a.click();
              a.remove();
            } else {
              window.location.href = item.href;
            }
          });
          break;
        }
      }
    });
  }

  // 12. MCQ Dashboard demo param forwarding & MCQ Test result saving
  function initMcqEnhancements() {
    const params = new URLSearchParams(window.location.search);
    if (document.getElementById('mcq-grid') && params.get('demo') === '1') {
      document.querySelectorAll('#mcq-grid a[href*="/mcq-test.html"]').forEach((a) => {
        const url = new URL(a.getAttribute('href'), window.location.origin);
        url.searchParams.set('demo', '1');
        a.setAttribute('href', url.pathname + url.search);
      });
    }

    const resultPanel = document.getElementById('result-panel');
    if (resultPanel) {
      const saveMcqResult = () => {
        setTimeout(() => {
          if (resultPanel.classList.contains('hidden')) return;
          try {
            const score = document.getElementById('result-score')?.textContent || '—';
            const acc = document.getElementById('result-accuracy')?.textContent || '—';
            const setLabel = document.getElementById('exam-set-label')?.textContent || 'Computer MCQ Test';
            localStorage.setItem(
              'rmvidya_last_result',
              JSON.stringify({
                testType: 'Computer MCQ Test',
                title: setLabel + ' • Score ' + score,
                accuracy: acc,
                completedAt: new Date().toLocaleString(),
              })
            );
          } catch (_) {}
        }, 120);
      };
      document.getElementById('submit-exam-top')?.addEventListener('click', saveMcqResult);
      document.getElementById('submit-exam-side')?.addEventListener('click', saveMcqResult);
    }
  }

  // 13. Homepage Auto-Sliding Course & Competitive Exam Showcase (Admin CMS synced)
  function initHomeHeroSlider() {
    const slider = document.getElementById('home-hero-slider');
    const track = document.getElementById('home-slider-track');
    const dotsWrap = document.getElementById('home-slider-dots');
    const prevBtn = document.getElementById('home-slider-prev');
    const nextBtn = document.getElementById('home-slider-next');
    if (!slider || !track || !dotsWrap) return;

    const SLIDER_KEY = 'rmvidya_home_slides_v1';
    const DEFAULT_CONFIG = {
      intervalSec: 4,
      slides: [
        {
          id: 'slide-computer',
          category: 'Computer Course',
          title: 'MS Office, Internet & 30-MCQ Mixed Tests',
          image: '/assets/images/slide-computer-course.jpg',
          href: '/mcq-dashboard.html?demo=1',
          active: true,
        },
        {
          id: 'slide-typing',
          category: 'Typing Course',
          title: 'English QWERTY & Hindi Mangal High-Speed Drills',
          image: '/assets/images/slide-typing-course.jpg',
          href: '/typing-test.html?demo=1',
          active: true,
        },
        {
          id: 'slide-steno',
          category: 'Stenography Course',
          title: '60–120 WPM Shorthand Audio Dictation & Transcription',
          image: '/assets/images/slide-stenography-course.jpg',
          href: '/stenography-test.html?demo=1',
          active: true,
        },
        {
          id: 'slide-exams',
          category: 'Competitive Exams',
          title: 'HSSC, SSC, Railway, Banking & High Court + Live Govt. Jobs',
          image: '/assets/images/slide-competitive-exams.jpg',
          href: '/competitive-exams.html',
          active: true,
        },
      ],
    };

    function loadSliderConfig() {
      try {
        const raw = localStorage.getItem(SLIDER_KEY);
        if (!raw) return DEFAULT_CONFIG;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.slides) && parsed.slides.length) {
          const activeSlides = parsed.slides.filter((s) => s && s.active !== false && s.image);
          if (activeSlides.length) {
            return {
              intervalSec: Math.max(2, Math.min(15, Number(parsed.intervalSec) || 4)),
              slides: activeSlides,
            };
          }
        }
      } catch (_) {}
      return DEFAULT_CONFIG;
    }

    function safeHref(rawHref) {
      const h = String(rawHref || '').trim();
      if (h.startsWith('/') || h.startsWith('#') || /^https?:\/\//i.test(h)) return h;
      return '/register.html';
    }

    let currentIdx = 0;
    let slideCount = 0;
    let timerId = null;
    let isPaused = false;
    let intervalMs = 4000;

    function goTo(index) {
      if (slideCount <= 0) return;
      currentIdx = ((index % slideCount) + slideCount) % slideCount;
      track.style.transform = 'translateX(-' + currentIdx * 100 + '%)';
      dotsWrap.querySelectorAll('button').forEach((dot, idx) => {
        const isActive = idx === currentIdx;
        dot.setAttribute('aria-selected', String(isActive));
        dot.className = isActive
          ? 'h-2 w-6 rounded-full bg-accent-gold transition-all duration-300'
          : 'h-2 w-2 rounded-full bg-white/60 hover:bg-white transition-all duration-300';
      });
    }

    function stopAuto() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startAuto() {
      stopAuto();
      if (slideCount <= 1) return;
      timerId = setInterval(() => {
        if (!isPaused) goTo(currentIdx + 1);
      }, intervalMs);
    }

    function renderSlides() {
      const cfg = loadSliderConfig();
      intervalMs = cfg.intervalSec * 1000;
      slideCount = cfg.slides.length;
      track.innerHTML = '';
      dotsWrap.innerHTML = '';

      cfg.slides.forEach((slide, idx) => {
        const link = document.createElement('a');
        link.href = safeHref(slide.href);
        link.className = 'relative block w-full shrink-0 select-none';

        const img = document.createElement('img');
        img.setAttribute('referrerpolicy', 'no-referrer');
        img.src = slide.image;
        img.alt = (slide.category ? slide.category + ' — ' : '') + (slide.title || 'RM-Vidya Course');
        img.className = 'w-full h-56 sm:h-64 lg:h-72 object-cover';
        img.onerror = function () {
          img.src = '/assets/images/students-computer-lab.jpg';
        };

        const overlay = document.createElement('div');
        overlay.className =
          'absolute inset-x-0 bottom-0 bg-gradient-to-t from-footer-parchment/90 via-footer-parchment/55 to-transparent px-4 pt-8 pb-9';

        const badge = document.createElement('span');
        badge.className =
          'inline-block px-2 py-0.5 rounded-sm bg-accent-gold text-on-accent-gold font-label text-[11px] font-bold uppercase tracking-wide mb-1';
        badge.textContent = slide.category || 'RM-Vidya Course';

        const titleP = document.createElement('p');
        titleP.className = 'font-headline text-title-md text-white leading-snug drop-shadow-sm';
        titleP.textContent = slide.title || '';

        overlay.appendChild(badge);
        overlay.appendChild(titleP);
        link.appendChild(img);
        link.appendChild(overlay);
        track.appendChild(link);

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1) + ': ' + (slide.category || 'Course'));
        dot.addEventListener('click', () => {
          goTo(idx);
          startAuto();
        });
        dotsWrap.appendChild(dot);
      });

      const showArrows = slideCount > 1;
      if (prevBtn) prevBtn.classList.toggle('hidden', !showArrows);
      if (nextBtn) nextBtn.classList.toggle('hidden', !showArrows);

      goTo(0);
      startAuto();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        goTo(currentIdx - 1);
        startAuto();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        goTo(currentIdx + 1);
        startAuto();
      });
    }

    slider.addEventListener('mouseenter', () => { isPaused = true; });
    slider.addEventListener('mouseleave', () => { isPaused = false; });
    slider.addEventListener('focusin', () => { isPaused = true; });
    slider.addEventListener('focusout', () => { isPaused = false; });

    // Mobile swipe support
    let touchStartX = 0;
    slider.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    slider.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goTo(dx < 0 ? currentIdx + 1 : currentIdx - 1);
        startAuto();
      }
    }, { passive: true });

    // Sync live if Admin updates slider in another tab
    window.addEventListener('storage', (e) => {
      if (e.key === SLIDER_KEY) renderSlides();
    });

    renderSlides();
  }

  // 14. RM-Vidya Telegram & WhatsApp Business Group Auto-Setup Profile Link Sync (site-wide)
  function initSocialGroupSync() {
    const TELEGRAM_SVG =
      '<svg class="w-5 h-5 sm:w-6 sm:h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"></path>' +
      '</svg>';

    // Ensure every portal page with a header WhatsApp icon also displays the RM-Vidya Telegram Group icon beside it
    const headerWa = document.querySelector('header a[href*="wa.me/"]');
    if (headerWa && headerWa.parentElement && !headerWa.parentElement.querySelector('[data-rmvidya-telegram-link]')) {
      headerWa.setAttribute('data-rmvidya-whatsapp-link', 'true');
      const tgBtn = document.createElement('a');
      tgBtn.setAttribute('data-rmvidya-telegram-link', 'true');
      tgBtn.href = 'https://t.me/RMVidyaOfficial';
      tgBtn.target = '_blank';
      tgBtn.rel = 'noopener noreferrer';
      tgBtn.setAttribute('aria-label', 'Join RM-Vidya Telegram Group');
      tgBtn.title = 'Join RM-Vidya Telegram Group — Auto Govt. Job Alerts';
      tgBtn.className =
        'inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#229ED9] text-white shadow-md hover:-translate-y-0.5 active:translate-y-0.5 transition-transform';
      tgBtn.innerHTML = TELEGRAM_SVG;
      headerWa.parentElement.insertBefore(tgBtn, headerWa);
    }

    fetch('/api/social-groups/config', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.profile) return;
        const p = data.profile;
        const safeHttps = (u) => (typeof u === 'string' && /^https:\/\//i.test(u.trim()) ? u.trim() : '');
        const tgUrl = safeHttps(p.telegramGroupUrl);
        const waUrl = safeHttps(p.whatsappGroupUrl);

        if (tgUrl) {
          document.querySelectorAll('[data-rmvidya-telegram-link]').forEach((a) => {
            a.setAttribute('href', tgUrl);
            a.setAttribute('title', (p.groupDisplayName || 'RM-Vidya') + ' — Telegram Group');
          });
        }
        if (waUrl) {
          document.querySelectorAll('[data-rmvidya-whatsapp-link]').forEach((a) => {
            a.setAttribute('href', waUrl);
            a.setAttribute('title', (p.groupDisplayName || 'RM-Vidya') + ' — WhatsApp Business Group');
          });
        }

        const pill = document.getElementById('group-auto-broadcast-pill');
        if (pill) {
          pill.textContent = p.autoBroadcastEnabled
            ? 'Auto-Send Active • ' + (data.totalAutoDispatched || 0) + ' alerts synced'
            : 'Auto-Send Paused';
        }
      })
      .catch(() => {});
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLanguageDropdown();
    initMenusAndDrawer();
    initGuidanceVideoModal();
    initDemoAccessSupport();
    initLoginEnhancements();
    initRegisterPreselect();
    initTypingEnhancements();
    initStenoEnhancements();
    initResponsiveTables();
    initResultsHydration();
    initFeedbackForm();
    initCandidateProfileHydration();
    initFrontPageButtons();
    initMcqEnhancements();
    initHomeHeroSlider();
    initSocialGroupSync();
  });
})();
