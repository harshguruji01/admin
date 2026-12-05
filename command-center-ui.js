/* ==========================================================================
   HARSHGURUJI ADMIN COMMAND CENTER — UI-ONLY SHELL CONTROLLER
   Handles theme switching, collapsible sidebar, mobile drawer & quick jump.
   Zero modification to existing admin business logic, APIs, or handlers.
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'hg_admin_theme';
  var SIDEBAR_KEY = 'hg_admin_sidebar_collapsed';
  var ACCENT_KEY = 'hg_admin_accent';
  var ACCENTS = [
    { name: 'Fernly Teal', hex: '#1F9E8F' },
    { name: 'Logo Blue', hex: '#1070F0' },
    { name: 'Logo Purple', hex: '#7030D0' },
    { name: 'Logo Green', hex: '#30B050' },
    { name: 'Logo Gold', hex: '#D97706' }
  ];

  function applyAccent(hex) {
    var val = hex || ACCENTS[0].hex;
    document.documentElement.style.setProperty('--fy-a', val);
    try { localStorage.setItem(ACCENT_KEY, val); } catch (e) {}
    var dot = document.getElementById('cc-accent-dot');
    if (dot) dot.style.background = val;
  }

  window.ccCycleAccent = function () {
    var cur = '';
    try { cur = localStorage.getItem(ACCENT_KEY) || ACCENTS[0].hex; } catch (e) { cur = ACCENTS[0].hex; }
    var idx = ACCENTS.findIndex(function (a) { return a.hex.toLowerCase() === cur.toLowerCase(); });
    var next = ACCENTS[(idx + 1) % ACCENTS.length];
    applyAccent(next.hex);
  };

  function applyTheme(theme) {
    var t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    var icon = document.getElementById('cc-theme-icon');
    var label = document.getElementById('cc-theme-label');
    if (icon) icon.textContent = t === 'light' ? '🌙' : '☀️';
    if (label) label.textContent = t === 'light' ? 'Dark' : 'Light';
  }

  window.ccToggleTheme = function () {
    var cur = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  };

  window.ccToggleSidebarDesktop = function () {
    var sb = document.getElementById('cc-sidebar');
    if (!sb) return;
    var collapsed = sb.classList.toggle('collapsed');
    try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0'); } catch (e) {}
  };

  window.ccToggleSidebarMobile = function (forceOpen) {
    var sb = document.getElementById('cc-sidebar');
    var bd = document.getElementById('cc-sidebar-backdrop');
    if (!sb) return;
    var open = typeof forceOpen === 'boolean' ? forceOpen : !sb.classList.contains('mobile-open');
    sb.classList.toggle('mobile-open', open);
    if (bd) bd.classList.toggle('open', open);
  };

  window.ccToggleNavGroup = function (btn) {
    var grp = btn && btn.closest('.cc-nav-group');
    if (grp) grp.classList.toggle('is-collapsed');
  };

  window.ccSetActiveNav = function (key, titleText) {
    document.querySelectorAll('.cc-nav-item[data-cc-nav]').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-cc-nav') === key);
    });
    var titleEl = document.getElementById('cc-current-page-title');
    var crumbEl = document.getElementById('cc-current-breadcrumb');
    if (titleEl && titleText) titleEl.textContent = titleText;
    if (crumbEl && titleText) crumbEl.textContent = titleText;
    if (window.innerWidth <= 1024) {
      window.ccToggleSidebarMobile(false);
    }
  };

  window.ccScrollToSection = function (id, navKey, titleText) {
    var target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (navKey) window.ccSetActiveNav(navKey, titleText);
  };

  window.ccOpenPaymentView = function (view, navKey, titleText) {
    if (typeof window.switchView === 'function') {
      window.switchView(view || 'overview');
    }
    window.ccScrollToSection('sector-payment-center', navKey || 'payments', titleText || 'Payment Control Center');
  };

  function setupGlobalJumpSearch() {
    var input = document.getElementById('cc-global-search-input');
    var results = document.getElementById('cc-global-search-results');
    if (!input || !results) return;

    var items = [
      { label: 'Dashboard Overview', icon: '📊', action: function () { window.ccScrollToSection('cc-welcome-region', 'dashboard', 'Dashboard'); } },
      { label: 'Payment Control Center (Overview)', icon: '💳', action: function () { window.ccOpenPaymentView('overview', 'payments', 'Payment Control Center'); } },
      { label: 'Payments — Pending Verification', icon: '⏳', action: function () { window.ccOpenPaymentView('pending', 'payments-pending', 'Pending Verification'); } },
      { label: 'Payments — All Transactions', icon: '📑', action: function () { window.ccOpenPaymentView('transactions', 'payments-tx', 'All Transactions'); } },
      { label: 'Payments — Customers & Plans', icon: '👥', action: function () { window.ccOpenPaymentView('customers', 'payments-customers', 'Payment Customers'); } },
      { label: 'Payments — AI Model Entitlements', icon: '🔐', action: function () { window.ccOpenPaymentView('entitlements', 'payments-entitlements', 'AI Model Entitlements'); } },
      { label: 'Payments — Revenue Analytics', icon: '📈', action: function () { window.ccOpenPaymentView('analytics', 'payments-analytics', 'Revenue Analytics'); } },
      { label: 'GuruAI Studio & Limits', icon: '🤖', action: function () { if (window.openMasterModal) window.openMasterModal('guruai'); } },
      { label: 'AI Live Operations Box', icon: '⚡', action: function () { window.ccScrollToSection('ai-control-box-section', 'ai-live', 'AI Usage & Limits'); } },
      { label: 'Store Studio (APK / EXE)', icon: '🎮', action: function () { if (window.openMasterModal) window.openMasterModal('store'); } },
      { label: 'Publish New APK / App', icon: '➕', action: function () { if (window.openAppPublishModal) window.openAppPublishModal(); } },
      { label: 'NCERT Books Studio', icon: '📚', action: function () { if (window.openMasterModal) window.openMasterModal('books'); } },
      { label: 'ChatBase Studio', icon: '💬', action: function () { if (window.openMasterModal) window.openMasterModal('chatbase'); } },
      { label: 'Site & Announcements Studio', icon: '🌐', action: function () { if (window.openMasterModal) window.openMasterModal('site'); } },
      { label: 'User Inquiries & Messages', icon: '📬', action: function () { if (window.openMasterModal) window.openMasterModal('messages'); } },
      { label: 'Contributor Applications', icon: '👥', action: function () { if (window.openMasterModal) window.openMasterModal('contributors'); } },
      { label: 'Golden Tick Verification', icon: '⭐', action: function () { if (window.openMasterModal) window.openMasterModal('goldentick'); } },
      { label: 'Premium Request Verification', icon: '👑', action: function () { if (window.openMasterModal) window.openMasterModal('premium-requests'); } },
      { label: 'Subadmin Delegation & Audit Logs', icon: '🛡️', action: function () { window.ccScrollToSection('sec-subadmins-headline', 'audit', 'Subadmins & Audit Logs'); } }
    ];

    function render(q) {
      var query = (q || '').trim().toLowerCase();
      var matches = query
        ? items.filter(function (i) { return i.label.toLowerCase().indexOf(query) !== -1; })
        : items.slice(0, 6);
      results.innerHTML = '';
      if (!matches.length) {
        results.innerHTML = '<div style="padding:8px 10px;font-size:0.78rem;color:var(--cc-muted);">No matching admin module found.</div>';
      } else {
        matches.forEach(function (m) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cc-search-result-btn';
          btn.innerHTML = '<span>' + m.icon + ' ' + m.label + '</span><span style="color:var(--cc-muted);font-size:0.72rem;">Jump →</span>';
          btn.addEventListener('click', function () {
            results.classList.remove('open');
            input.value = '';
            m.action();
          });
          results.appendChild(btn);
        });
      }
      results.classList.add('open');
    }

    input.addEventListener('focus', function () { render(input.value); });
    input.addEventListener('input', function () { render(input.value); });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.cc-topbar-search')) {
        results.classList.remove('open');
      }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
      }
      if (e.key === 'Escape') {
        results.classList.remove('open');
        window.ccToggleSidebarMobile(false);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    try {
      applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
      applyAccent(localStorage.getItem(ACCENT_KEY) || ACCENTS[0].hex);
      if (localStorage.getItem(SIDEBAR_KEY) === '1') {
        var sb = document.getElementById('cc-sidebar');
        if (sb) sb.classList.add('collapsed');
      }
    } catch (e) {
      applyTheme('dark');
    }

    setupGlobalJumpSearch();

    // Place Master Studios inside the single-page Studios Sector slot
    var studioSlot = document.getElementById('sector-studios-slot');
    var studioModal = document.getElementById('master-control-modal');
    if (studioSlot && studioModal) {
      studioModal.classList.add('cc-inline-studios');
      studioSlot.appendChild(studioModal);
    }

    // Mirror session email into sidebar profile card if updated
    var sessionDisplay = document.getElementById('admin-session-display');
    var sidebarEmail = document.getElementById('cc-sidebar-email');
    if (sessionDisplay && sidebarEmail) {
      var syncEmail = function () {
        var txt = (sessionDisplay.textContent || '').replace(/^Authenticated:\s*/i, '').trim();
        if (txt) sidebarEmail.textContent = txt;
      };
      syncEmail();
      if (window.MutationObserver) {
        new MutationObserver(syncEmail).observe(sessionDisplay, { childList: true, characterData: true, subtree: true });
      }
    }
  });
})();

/* ==========================================================================
   24-HOUR PAGE & SUBDOMAIN MAINTENANCE CONTROLLER + SESSION CLOCK MIRROR
   ========================================================================== */
(function () {
  'use strict';

  var MAINT_EMAIL_KEY = 'admin_page_maintenance@webguruji.online';
  var MAINT_STORAGE_KEY = 'hg_page_maintenance';
  var TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

  var ECOSYSTEM_PAGES = [
    // Main Site (webguruji.online)
    { domain: 'webguruji.online', key: 'webguruji.online/*', label: 'ALL Main Site Pages (Entire webguruji.online)', url: 'https://webguruji.online/' },
    { domain: 'webguruji.online', key: 'webguruji.online/', label: 'Homepage (index.html)', url: 'https://webguruji.online/' },
    { domain: 'webguruji.online', key: 'webguruji.online/best.html', label: 'Best of HarshGuruJi', url: 'https://webguruji.online/best.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/explore.html', label: 'Explore Directory', url: 'https://webguruji.online/explore.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/daily-special.html', label: 'Daily Special', url: 'https://webguruji.online/daily-special.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/daily-life.html', label: 'Daily Life Guides', url: 'https://webguruji.online/daily-life.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/insights.html', label: 'Tech Insights', url: 'https://webguruji.online/insights.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/about.html', label: 'About HarshGuruJi', url: 'https://webguruji.online/about.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/owner.html', label: 'Founder Profile', url: 'https://webguruji.online/owner.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/contact.html', label: 'Contact & Support', url: 'https://webguruji.online/contact.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/dashboard.html', label: 'User Dashboard', url: 'https://webguruji.online/dashboard.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/tools.html', label: 'Free Tools Suite', url: 'https://webguruji.online/tools.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/education.html', label: 'Education Hub', url: 'https://webguruji.online/education.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/gaming-hub.html', label: 'Gaming Hub', url: 'https://webguruji.online/gaming-hub.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/contributor.html', label: 'Contributors Team', url: 'https://webguruji.online/contributor.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/apply-contributor.html', label: 'Apply Contributor', url: 'https://webguruji.online/apply-contributor.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/verify-contributor.html', label: 'Golden Tick Verification', url: 'https://webguruji.online/verify-contributor.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/ads.html', label: 'Partner Ads', url: 'https://webguruji.online/ads.html' },

    // AI Subdomain (ai.webguruji.online)
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/*', label: 'ALL AI Pages (Entire ai.webguruji.online)', url: 'https://ai.webguruji.online/' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/', label: 'GuruAI Chat Studio', url: 'https://ai.webguruji.online/' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/dashboard.html', label: 'GuruAI User Dashboard', url: 'https://ai.webguruji.online/dashboard.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/contact.html', label: 'GuruAI Contact', url: 'https://ai.webguruji.online/contact.html' },

    // Books Subdomain (books.webguruji.online)
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/*', label: 'ALL Books Pages (Entire books.webguruji.online)', url: 'https://books.webguruji.online/' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/', label: 'NCERT Books Home', url: 'https://books.webguruji.online/' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/learning-hub.html', label: 'Learning Hub', url: 'https://books.webguruji.online/learning-hub.html' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/pdf-library.html', label: 'PDF Library', url: 'https://books.webguruji.online/pdf-library.html' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/gk-quiz.html', label: 'GK Quiz', url: 'https://books.webguruji.online/gk-quiz.html' },

    // Store Subdomain (store.webguruji.online)
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/*', label: 'ALL Store Pages (Entire store.webguruji.online)', url: 'https://store.webguruji.online/' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/', label: 'App Store Catalog', url: 'https://store.webguruji.online/' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/store-detail.html', label: 'App Detail & Download', url: 'https://store.webguruji.online/store-detail.html' },

    // ChatBase Subdomain (chat.webguruji.online)
    { domain: 'chat.webguruji.online', key: 'chat.webguruji.online/*', label: 'ALL ChatBase Pages (Entire chat.webguruji.online)', url: 'https://chat.webguruji.online/' },
    { domain: 'chat.webguruji.online', key: 'chat.webguruji.online/', label: 'ChatBase Live App', url: 'https://chat.webguruji.online/' },

    // Music Subdomain (music.webguruji.online)
    { domain: 'music.webguruji.online', key: 'music.webguruji.online/*', label: 'ALL Music Pages (Entire music.webguruji.online)', url: 'https://music.webguruji.online/' },
    { domain: 'music.webguruji.online', key: 'music.webguruji.online/', label: 'HarshGuruJi Music Hub', url: 'https://music.webguruji.online/' },

    // Payment Subdomain (payment.webguruji.online)
    { domain: 'payment.webguruji.online', key: 'payment.webguruji.online/*', label: 'ALL Payment Pages (Entire payment.webguruji.online)', url: 'https://payment.webguruji.online/' },
    { domain: 'payment.webguruji.online', key: 'payment.webguruji.online/', label: 'Payment Checkout Portal', url: 'https://payment.webguruji.online/' },

    // Login Subdomain (login.webguruji.online)
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/*', label: 'ALL Auth Pages (Entire login.webguruji.online)', url: 'https://login.webguruji.online/' },
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/login.html', label: 'Sign In Page', url: 'https://login.webguruji.online/login.html' },
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/signup.html', label: 'Sign Up Page', url: 'https://login.webguruji.online/signup.html' },

    // YouTube Subdomain (youtube.webguruji.online)
    { domain: 'youtube.webguruji.online', key: 'youtube.webguruji.online/*', label: 'ALL YouTube Pages (Entire youtube.webguruji.online)', url: 'https://youtube.webguruji.online/' },
    { domain: 'youtube.webguruji.online', key: 'youtube.webguruji.online/', label: 'HP Tube / Video Hub', url: 'https://youtube.webguruji.online/' }
  ];

  var maintState = { map: {}, domain: 'ALL' };

  function readLocalMaint() {
    try {
      var raw = localStorage.getItem(MAINT_STORAGE_KEY);
      if (raw) return JSON.parse(raw) || {};
    } catch (e) {}
    return {};
  }

  function writeLocalMaint(map) {
    try {
      var json = JSON.stringify(map);
      localStorage.setItem(MAINT_STORAGE_KEY, json);
      var dom = window.location.hostname.includes('webguruji.online') ? '; domain=.webguruji.online' : '';
      document.cookie = MAINT_STORAGE_KEY + '=' + encodeURIComponent(json) + '; path=/; max-age=86400' + dom + '; SameSite=Lax';
    } catch (e) {}
  }

  async function saveMaintToSupabase(map) {
    maintState.map = map;
    writeLocalMaint(map);
    renderMaintenanceCatalog();
    try {
      if (window.supabaseClient) {
        await window.supabaseClient.from('user_ai_limits').upsert({
          email: MAINT_EMAIL_KEY,
          plan_name: JSON.stringify(map),
          max_requests: 9999,
          context_limit: 9999,
          is_active: true,
          updated_at: new Date().toISOString()
        }, { onConflict: 'email' });
      }
      if (window.showMasterToast) window.showMasterToast('Maintenance status updated across ecosystem!', 'success');
    } catch (e) {
      console.warn('Maintenance sync error:', e);
    }
  }

  window.loadMaintenanceMap = async function (showToastFlag) {
    maintState.map = readLocalMaint();
    try {
      if (window.supabaseClient) {
        var res = await window.supabaseClient.from('user_ai_limits').select('plan_name').eq('email', MAINT_EMAIL_KEY).maybeSingle();
        if (res && res.data && res.data.plan_name) {
          maintState.map = JSON.parse(res.data.plan_name) || {};
          writeLocalMaint(maintState.map);
        }
      }
      if (showToastFlag && window.showMasterToast) window.showMasterToast('Maintenance status synced!', 'info');
    } catch (e) {}
    renderMaintenanceCatalog();
  };

  window.shutdownPage24h = async function (key, label) {
    var map = Object.assign({}, maintState.map);
    map[key] = {
      shutdown_until: Date.now() + TWENTY_FOUR_HOURS_MS,
      label: label,
      message: 'Page under maintenance. Page need to Update!',
      updated_at: new Date().toISOString()
    };
    await saveMaintToSupabase(map);
  };

  window.restorePageLive = async function (key) {
    var map = Object.assign({}, maintState.map);
    delete map[key];
    await saveMaintToSupabase(map);
  };

  window.restoreAllPagesLive = async function () {
    await saveMaintToSupabase({});
  };

  window.filterMaintenanceCatalog = function (dom, btn) {
    maintState.domain = dom || 'ALL';
    document.querySelectorAll('#maint-domain-filters .filter-chip').forEach(function (el) {
      el.classList.toggle('active', el === btn || el.getAttribute('data-dom') === maintState.domain);
    });
    renderMaintenanceCatalog();
  };

  window.renderMaintenanceCatalog = function () {
    var tbody = document.getElementById('maint-pages-tbody');
    var badge = document.getElementById('maint-active-count-badge');
    if (!tbody) return;

    var now = Date.now();
    var q = (document.getElementById('maint-search-input')?.value || '').trim().toLowerCase();
    var activeCount = 0;

    Object.keys(maintState.map).forEach(function (k) {
      if (maintState.map[k] && maintState.map[k].shutdown_until > now) activeCount++;
    });
    if (badge) badge.textContent = activeCount + ' Shut Down';

    var list = ECOSYSTEM_PAGES.filter(function (p) {
      if (maintState.domain !== 'ALL' && p.domain !== maintState.domain) return false;
      if (q && p.label.toLowerCase().indexOf(q) === -1 && p.key.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:1.5rem;color:var(--cc-muted);">No matching pages found.</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(function (p) {
      var entry = maintState.map[p.key];
      var isDown = entry && entry.shutdown_until > now;
      var remHrs = isDown ? Math.max(1, Math.ceil((entry.shutdown_until - now) / 3600000)) : 0;
      var statusHtml = isDown
        ? '<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;background:var(--fy-rose-bg);color:var(--fy-rose);font-size:0.74rem;font-weight:700;">🚧 Shutdown (' + remHrs + 'h left)</span>'
        : '<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;background:var(--fy-soft);color:var(--fy-text);font-size:0.74rem;font-weight:700;">● Live</span>';

      var safeKey = p.key.replace(/'/g, "\\'");
      var safeLabel = p.label.replace(/'/g, "\\'");
      var actionBtn = isDown
        ? '<button type="button" onclick="restorePageLive(\'' + safeKey + '\')" style="background:var(--cc-success-soft);color:var(--cc-success);border:1px solid var(--cc-success-border);">✅ Restore Live</button>'
        : '<button type="button" onclick="shutdownPage24h(\'' + safeKey + '\',\'' + safeLabel + '\')" style="background:var(--cc-danger-soft);color:var(--cc-danger);border:1px solid var(--cc-danger-border);">⛔ Shutdown 24h</button>';

      return '<tr>' +
        '<td><strong style="color:var(--cc-text);font-size:0.8rem;">' + p.domain + '</strong></td>' +
        '<td><div style="font-weight:600;color:var(--cc-text);font-size:0.84rem;">' + p.label + '</div><div style="font-size:0.72rem;color:var(--cc-muted);font-family:JetBrains Mono,monospace;">' + p.url + '</div></td>' +
        '<td>' + statusHtml + '</td>' +
        '<td style="text-align:right;white-space:nowrap;">' +
          actionBtn +
          '<a href="' + p.url + '" target="_blank" rel="noopener noreferrer" style="background:var(--cc-surface);color:var(--cc-text);text-decoration:none;">Open ↗</a>' +
        '</td>' +
      '</tr>';
    }).join('');
  };

  document.addEventListener('DOMContentLoaded', function () {
    // Mirror 30-min countdown to Fernly big clock widget
    var smallClock = document.getElementById('session-countdown');
    var bigClock = document.getElementById('fy-session-big-clock');
    if (smallClock && bigClock && window.MutationObserver) {
      var syncClk = function () { bigClock.textContent = smallClock.textContent; };
      syncClk();
      new MutationObserver(syncClk).observe(smallClock, { childList: true, characterData: true, subtree: true });
    }
    setTimeout(function () { window.loadMaintenanceMap(false); }, 800);
  });
})();
