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
    { domain: 'webguruji.online', key: 'webguruji.online/*', label: 'ALL Pages (Entire webguruji.online)', url: 'https://webguruji.online/' },
    { domain: 'webguruji.online', key: 'webguruji.online/about.html', label: 'about.html', url: 'https://webguruji.online/about.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/admin.html', label: 'admin.html', url: 'https://webguruji.online/admin.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/adminapkupload.html', label: 'adminapkupload.html', url: 'https://webguruji.online/adminapkupload.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/adminbooks.html', label: 'adminbooks.html', url: 'https://webguruji.online/adminbooks.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/admin-chatbase.html', label: 'admin-chatbase.html', url: 'https://webguruji.online/admin-chatbase.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/admin-contacts.html', label: 'admin-contacts.html', url: 'https://webguruji.online/admin-contacts.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/admincontributors.html', label: 'admincontributors.html', url: 'https://webguruji.online/admincontributors.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/admin-requests.html', label: 'admin-requests.html', url: 'https://webguruji.online/admin-requests.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/ads.html', label: 'ads.html', url: 'https://webguruji.online/ads.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/ai.html', label: 'ai.html', url: 'https://webguruji.online/ai.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/ai-hub.html', label: 'ai-hub.html', url: 'https://webguruji.online/ai-hub.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/app.html', label: 'app.html', url: 'https://webguruji.online/app.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/appearance.html', label: 'appearance.html', url: 'https://webguruji.online/appearance.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/apply-contributor.html', label: 'apply-contributor.html', url: 'https://webguruji.online/apply-contributor.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/best.html', label: 'best.html', url: 'https://webguruji.online/best.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/books.html', label: 'books.html', url: 'https://webguruji.online/books.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/chat.html', label: 'chat.html', url: 'https://webguruji.online/chat.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/chat-app.html', label: 'chat-app.html', url: 'https://webguruji.online/chat-app.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/contact.html', label: 'contact.html', url: 'https://webguruji.online/contact.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/contributor.html', label: 'contributor.html', url: 'https://webguruji.online/contributor.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/cookie.html', label: 'cookie.html', url: 'https://webguruji.online/cookie.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/daily-life.html', label: 'daily-life.html', url: 'https://webguruji.online/daily-life.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/daily-special.html', label: 'daily-special.html', url: 'https://webguruji.online/daily-special.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/dashboard.html', label: 'dashboard.html', url: 'https://webguruji.online/dashboard.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/disclaimer.html', label: 'disclaimer.html', url: 'https://webguruji.online/disclaimer.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/education.html', label: 'education.html', url: 'https://webguruji.online/education.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/explore.html', label: 'explore.html', url: 'https://webguruji.online/explore.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/forgot-password.html', label: 'forgot-password.html', url: 'https://webguruji.online/forgot-password.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/free-tools.html', label: 'free-tools.html', url: 'https://webguruji.online/free-tools.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/gallery.html', label: 'gallery.html', url: 'https://webguruji.online/gallery.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/gaming.html', label: 'gaming.html', url: 'https://webguruji.online/gaming.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/gaming-hub.html', label: 'gaming-hub.html', url: 'https://webguruji.online/gaming-hub.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/', label: 'Homepage (index.html)', url: 'https://webguruji.online/' },
    { domain: 'webguruji.online', key: 'webguruji.online/insights.html', label: 'insights.html', url: 'https://webguruji.online/insights.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/join-contributor.html', label: 'join-contributor.html', url: 'https://webguruji.online/join-contributor.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/learning.html', label: 'learning.html', url: 'https://webguruji.online/learning.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/learning-hub.html', label: 'learning-hub.html', url: 'https://webguruji.online/learning-hub.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/login.html', label: 'login.html', url: 'https://webguruji.online/login.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/owner.html', label: 'owner.html', url: 'https://webguruji.online/owner.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/payment.html', label: 'payment.html', url: 'https://webguruji.online/payment.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/pendant-lamp-rail.html', label: 'pendant-lamp-rail.html', url: 'https://webguruji.online/pendant-lamp-rail.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/privacy-policy.html', label: 'privacy-policy.html', url: 'https://webguruji.online/privacy-policy.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/reset-password.html', label: 'reset-password.html', url: 'https://webguruji.online/reset-password.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/settings.html', label: 'settings.html', url: 'https://webguruji.online/settings.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/showcase.html', label: 'showcase.html', url: 'https://webguruji.online/showcase.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/signup.html', label: 'signup.html', url: 'https://webguruji.online/signup.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/store.html', label: 'store.html', url: 'https://webguruji.online/store.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/store-detail.html', label: 'store-detail.html', url: 'https://webguruji.online/store-detail.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/technology.html', label: 'technology.html', url: 'https://webguruji.online/technology.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/terms-and-conditions.html', label: 'terms-and-conditions.html', url: 'https://webguruji.online/terms-and-conditions.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/tools.html', label: 'tools.html', url: 'https://webguruji.online/tools.html' },
    { domain: 'webguruji.online', key: 'webguruji.online/verify-contributor.html', label: 'verify-contributor.html', url: 'https://webguruji.online/verify-contributor.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/*', label: 'ALL Pages (Entire store.webguruji.online)', url: 'https://store.webguruji.online/' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/admin.html', label: 'admin.html', url: 'https://store.webguruji.online/admin.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/adminapkupload.html', label: 'adminapkupload.html', url: 'https://store.webguruji.online/adminapkupload.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/app.html', label: 'app.html', url: 'https://store.webguruji.online/app.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/dashboard.html', label: 'dashboard.html', url: 'https://store.webguruji.online/dashboard.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/forgot-password.html', label: 'forgot-password.html', url: 'https://store.webguruji.online/forgot-password.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/', label: 'Homepage (index.html)', url: 'https://store.webguruji.online/' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/login.html', label: 'login.html', url: 'https://store.webguruji.online/login.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/owner.html', label: 'owner.html', url: 'https://store.webguruji.online/owner.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/reset-password.html', label: 'reset-password.html', url: 'https://store.webguruji.online/reset-password.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/settings.html', label: 'settings.html', url: 'https://store.webguruji.online/settings.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/signup.html', label: 'signup.html', url: 'https://store.webguruji.online/signup.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/store.html', label: 'store.html', url: 'https://store.webguruji.online/store.html' },
    { domain: 'store.webguruji.online', key: 'store.webguruji.online/store-detail.html', label: 'store-detail.html', url: 'https://store.webguruji.online/store-detail.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/*', label: 'ALL Pages (Entire ai.webguruji.online)', url: 'https://ai.webguruji.online/' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/404.html', label: '404.html', url: 'https://ai.webguruji.online/404.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/about.html', label: 'about.html', url: 'https://ai.webguruji.online/about.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/admin.html', label: 'admin.html', url: 'https://ai.webguruji.online/admin.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/contact.html', label: 'contact.html', url: 'https://ai.webguruji.online/contact.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/dashboard.html', label: 'dashboard.html', url: 'https://ai.webguruji.online/dashboard.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/disclaimer.html', label: 'disclaimer.html', url: 'https://ai.webguruji.online/disclaimer.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/', label: 'Homepage (index.html)', url: 'https://ai.webguruji.online/' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/login.html', label: 'login.html', url: 'https://ai.webguruji.online/login.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/privacy.html', label: 'privacy.html', url: 'https://ai.webguruji.online/privacy.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/privacy-policy.html', label: 'privacy-policy.html', url: 'https://ai.webguruji.online/privacy-policy.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/terms.html', label: 'terms.html', url: 'https://ai.webguruji.online/terms.html' },
    { domain: 'ai.webguruji.online', key: 'ai.webguruji.online/terms-and-conditions.html', label: 'terms-and-conditions.html', url: 'https://ai.webguruji.online/terms-and-conditions.html' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/*', label: 'ALL Pages (Entire books.webguruji.online)', url: 'https://books.webguruji.online/' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/admin.html', label: 'admin.html', url: 'https://books.webguruji.online/admin.html' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/adminbooks.html', label: 'adminbooks.html', url: 'https://books.webguruji.online/adminbooks.html' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/books.html', label: 'books.html', url: 'https://books.webguruji.online/books.html' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/', label: 'Homepage (index.html)', url: 'https://books.webguruji.online/' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/login.html', label: 'login.html', url: 'https://books.webguruji.online/login.html' },
    { domain: 'books.webguruji.online', key: 'books.webguruji.online/owner.html', label: 'owner.html', url: 'https://books.webguruji.online/owner.html' },
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/*', label: 'ALL Pages (Entire login.webguruji.online)', url: 'https://login.webguruji.online/' },
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/forgot-password.html', label: 'forgot-password.html', url: 'https://login.webguruji.online/forgot-password.html' },
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/', label: 'Homepage (index.html)', url: 'https://login.webguruji.online/' },
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/login.html', label: 'login.html', url: 'https://login.webguruji.online/login.html' },
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/reset-password.html', label: 'reset-password.html', url: 'https://login.webguruji.online/reset-password.html' },
    { domain: 'login.webguruji.online', key: 'login.webguruji.online/signup.html', label: 'signup.html', url: 'https://login.webguruji.online/signup.html' },
    { domain: 'chat.webguruji.online', key: 'chat.webguruji.online/*', label: 'ALL Pages (Entire chat.webguruji.online)', url: 'https://chat.webguruji.online/' },
    { domain: 'chat.webguruji.online', key: 'chat.webguruji.online/404.html', label: '404.html', url: 'https://chat.webguruji.online/404.html' },
    { domain: 'chat.webguruji.online', key: 'chat.webguruji.online/', label: 'Homepage (index.html)', url: 'https://chat.webguruji.online/' },
    { domain: 'chat.webguruji.online', key: 'chat.webguruji.online/template.html', label: 'template.html', url: 'https://chat.webguruji.online/template.html' },
    { domain: 'music.webguruji.online', key: 'music.webguruji.online/*', label: 'ALL Pages (Entire music.webguruji.online)', url: 'https://music.webguruji.online/' },
    { domain: 'music.webguruji.online', key: 'music.webguruji.online/404.html', label: '404.html', url: 'https://music.webguruji.online/404.html' },
    { domain: 'music.webguruji.online', key: 'music.webguruji.online/', label: 'Homepage (index.html)', url: 'https://music.webguruji.online/' },
    { domain: 'payment.webguruji.online', key: 'payment.webguruji.online/*', label: 'ALL Pages (Entire payment.webguruji.online)', url: 'https://payment.webguruji.online/' },
    { domain: 'payment.webguruji.online', key: 'payment.webguruji.online/', label: 'Homepage (index.html)', url: 'https://payment.webguruji.online/' },
    { domain: 'payment.webguruji.online', key: 'payment.webguruji.online/payment.html', label: 'payment.html', url: 'https://payment.webguruji.online/payment.html' },
    { domain: 'youtube.webguruji.online', key: 'youtube.webguruji.online/*', label: 'ALL Pages (Entire youtube.webguruji.online)', url: 'https://youtube.webguruji.online/' },
    { domain: 'youtube.webguruji.online', key: 'youtube.webguruji.online/', label: 'Homepage (index.html)', url: 'https://youtube.webguruji.online/' }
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
    if (typeof window.populateMaintenancePageDropdown === 'function') window.populateMaintenancePageDropdown();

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

  window.populateMaintenancePageDropdown = function () {
    var domEl = document.getElementById('maint-select-domain');
    var pageEl = document.getElementById('maint-select-page');
    if (!domEl || !pageEl) return;
    var dom = domEl.value;
    var now = Date.now();
    var items = ECOSYSTEM_PAGES.filter(function (p) { return p.domain === dom; });
    pageEl.innerHTML = items.map(function (p) {
      var entry = maintState.map[p.key];
      var isDown = entry && entry.shutdown_until > now;
      var tag = isDown ? ' [🚧 SHUTDOWN]' : ' [● Live]';
      return '<option value="' + p.key + '">' + p.label + ' — ' + p.url + tag + '</option>';
    }).join('');
  };

  window.shutdownSelectedFromDropdown = async function () {
    var pageEl = document.getElementById('maint-select-page');
    if (!pageEl || !pageEl.value) return;
    var item = ECOSYSTEM_PAGES.find(function (p) { return p.key === pageEl.value; });
    await window.shutdownPage24h(pageEl.value, item ? item.label : pageEl.value);
    window.populateMaintenancePageDropdown();
  };

  window.restoreSelectedFromDropdown = async function () {
    var pageEl = document.getElementById('maint-select-page');
    if (!pageEl || !pageEl.value) return;
    await window.restorePageLive(pageEl.value);
    window.populateMaintenancePageDropdown();
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.populateMaintenancePageDropdown();    // Mirror 30-min countdown to Fernly big clock widget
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

/* ==========================================================================
   ADMIN DONATIONS VERIFICATION & SETTINGS CONTROLLER (donate.webguruji.online)
   ========================================================================== */
(function () {
  'use strict';

  var DON_LEDGER_EMAIL = 'admin_donate_ledger@webguruji.online';
  var DON_SETTINGS_EMAIL = 'admin_donate_settings@webguruji.online';
  var donState = { list: [], filter: 'ALL' };

  window.loadAdminDonations = async function (toastFlag) {
    try {
      if (!window.supabaseClient) return;
      var res = await window.supabaseClient.from('user_ai_limits').select('plan_name').eq('email', DON_LEDGER_EMAIL).maybeSingle();
      if (res && res.data && res.data.plan_name) {
        donState.list = JSON.parse(res.data.plan_name) || [];
      }
      var resSet = await window.supabaseClient.from('user_ai_limits').select('plan_name').eq('email', DON_SETTINGS_EMAIL).maybeSingle();
      if (resSet && resSet.data && resSet.data.plan_name) {
        var cfg = JSON.parse(resSet.data.plan_name) || {};
        if (cfg.payeeName && document.getElementById('adm-don-cfg-payee')) document.getElementById('adm-don-cfg-payee').value = cfg.payeeName;
        if (cfg.upiId && document.getElementById('adm-don-cfg-upi')) document.getElementById('adm-don-cfg-upi').value = cfg.upiId;
        if (cfg.heading && document.getElementById('adm-don-cfg-heading')) document.getElementById('adm-don-cfg-heading').value = cfg.heading;
      }
      if (toastFlag && window.showMasterToast) window.showMasterToast('Donations ledger synced!', 'info');
    } catch (e) {}
    window.renderAdminDonations();
  };

  window.filterAdminDonations = function (f, btn) {
    donState.filter = f || 'ALL';
    document.querySelectorAll('#adm-don-filters .filter-chip').forEach(function (el) {
      el.classList.toggle('active', el === btn);
    });
    window.renderAdminDonations();
  };

  window.renderAdminDonations = function () {
    var tbody = document.getElementById('adm-don-tbody');
    if (!tbody) return;
    var list = donState.list || [];

    var verified = list.filter(function (x) { return x.status === 'Verified'; });
    var pending = list.filter(function (x) { return x.status === 'Pending Verification'; });
    var rejected = list.filter(function (x) { return x.status === 'Rejected'; });
    var verifiedSum = verified.reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0);

    var eAmt = document.getElementById('adm-don-verified-amt');
    var ePen = document.getElementById('adm-don-pending-cnt');
    var eVer = document.getElementById('adm-don-verified-cnt');
    var eRej = document.getElementById('adm-don-rejected-cnt');
    if (eAmt) eAmt.textContent = '₹' + verifiedSum.toLocaleString('en-IN');
    if (ePen) ePen.textContent = String(pending.length);
    if (eVer) eVer.textContent = String(verified.length);
    if (eRej) eRej.textContent = String(rejected.length);

    var q = (document.getElementById('adm-don-search')?.value || '').trim().toLowerCase();
    var filtered = list.filter(function (x) {
      if (donState.filter !== 'ALL' && x.status !== donState.filter) return false;
      if (q) {
        var hay = ((x.txRef || '') + ' ' + (x.utr || '') + ' ' + (x.donorName || '') + ' ' + (x.donorEmail || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--cc-muted);">No donation records found.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (x) {
      var donor = x.anonymous ? 'Anonymous Supporter' : (x.donorName || x.donorEmail || 'Guest Supporter');
      var stColor = x.status === 'Verified' ? 'var(--cc-success)' : (x.status === 'Rejected' ? 'var(--cc-danger)' : 'var(--cc-warning)');
      var safeRef = String(x.txRef || '').replace(/'/g, "\\'");
      var shotBtn = x.screenshot ? '<button type="button" onclick="viewDonationShot(\'' + safeRef + '\')" style="background:var(--cc-surface);color:var(--cc-text);">🖼️ Shot</button>' : '';
      var isFinalized = (x.status === 'Verified' || x.status === 'Rejected');
      var actionControls = isFinalized
        ? '<span style="font-size:0.74rem;font-weight:700;color:' + stColor + ';padding:4px 8px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);">' + (x.status === 'Verified' ? '✓ Approved' : '✕ Rejected') + '</span>'
        : '<button type="button" onclick="updateAdminDonationStatus(\'' + safeRef + '\',\'Verified\')" style="background:var(--cc-success-soft);color:var(--cc-success);border:1px solid var(--cc-success-border);">✓ Verify</button>' +
          '<button type="button" onclick="updateAdminDonationStatus(\'' + safeRef + '\',\'Rejected\')" style="background:var(--cc-danger-soft);color:var(--cc-danger);border:1px solid var(--cc-danger-border);">✕ Reject</button>';
      return '<tr>' +
        '<td style="font-family:JetBrains Mono,monospace;font-size:0.78rem;">' + (x.txRef || '—') + '</td>' +
        '<td>' + donor + '</td>' +
        '<td><strong>₹' + Number(x.amount || 0).toLocaleString('en-IN') + '</strong></td>' +
        '<td style="font-family:JetBrains Mono,monospace;font-size:0.78rem;">' + (x.utr || '—') + '</td>' +
        '<td><strong style="color:' + stColor + ';font-size:0.78rem;">' + x.status + '</strong></td>' +
        '<td style="text-align:right;white-space:nowrap;">' +
          shotBtn +
          actionControls +
        '</td>' +
      '</tr>';
    }).join('');
  };

  window.viewDonationShot = function (txRef) {
    var item = (donState.list || []).find(function (x) { return x.txRef === txRef; });
    if (!item || !item.screenshot) return;
    var modal = document.getElementById('modal-audit-photo-preview');
    var img = document.getElementById('audit-photo-modal-img');
    var meta = document.getElementById('audit-photo-modal-meta');
    if (img) img.src = item.screenshot;
    if (meta) meta.textContent = 'Donation Screenshot • ' + txRef + ' • ₹' + item.amount;
    if (modal) modal.style.display = 'flex';
  };

  window.updateAdminDonationStatus = async function (txRef, newStatus) {
    var existingItem = (donState.list || []).find(function (x) { return x.txRef === txRef; });
    if (existingItem && (existingItem.status === 'Verified' || existingItem.status === 'Rejected')) {
      if (window.showMasterToast) {
        window.showMasterToast('Donation ' + txRef + ' is already finalized (' + existingItem.status + ').', 'warning');
      } else {
        alert('Donation ' + txRef + ' is already ' + existingItem.status + ' and cannot be modified again.');
      }
      return;
    }
    if (newStatus === 'Verified') {
      var ok1 = confirm(
        '4-Point Manual Verification Checklist for ' + txRef + ':\n\n' +
        '1. Incoming payment found in actual UPI/bank records\n' +
        '2. Received amount matches the donation amount\n' +
        '3. UTR / reference matches\n' +
        '4. Transaction not already verified elsewhere\n\n' +
        'Click OK only if ALL 4 checks are confirmed.'
      );
      if (!ok1) return;
    } else if (!confirm('Confirm marking donation ' + txRef + ' as ' + newStatus + '?')) {
      return;
    }
    var note = prompt('Optional internal audit note for ' + txRef + ':', '') || '';
    var updated = (donState.list || []).map(function (x) {
      if (x.txRef === txRef) {
        x.status = newStatus;
        x.verifiedAt = new Date().toISOString();
        x.verifiedBy = 'Harsh Patel (Master Admin)';
        if (note.trim()) x.adminNote = note.trim();
      }
      return x;
    });
    donState.list = updated;
    if (window.supabaseClient) {
      await window.supabaseClient.from('user_ai_limits').upsert({
        email: DON_LEDGER_EMAIL,
        plan_name: JSON.stringify(updated),
        max_requests: updated.length,
        context_limit: 9999,
        is_active: true,
        updated_at: new Date().toISOString()
      }, { onConflict: 'email' });
    }
    if (window.showMasterToast) window.showMasterToast('Donation ' + txRef + ' marked ' + newStatus + '!', 'success');
    window.renderAdminDonations();
  };

  window.saveAdminDonateSettings = async function () {
    var cfg = {
      payeeName: (document.getElementById('adm-don-cfg-payee')?.value || 'HarshGuruJi').trim(),
      upiId: (document.getElementById('adm-don-cfg-upi')?.value || '7525912141@fam').trim(),
      heading: (document.getElementById('adm-don-cfg-heading')?.value || 'Choose Your Donation Amount').trim(),
      updatedAt: new Date().toISOString()
    };
    if (window.supabaseClient) {
      await window.supabaseClient.from('user_ai_limits').upsert({
        email: DON_SETTINGS_EMAIL,
        plan_name: JSON.stringify(cfg),
        max_requests: 9999,
        context_limit: 9999,
        is_active: true,
        updated_at: new Date().toISOString()
      }, { onConflict: 'email' });
    }
    if (window.showMasterToast) window.showMasterToast('Donation UPI & Page settings saved!', 'success');
  };

  /* ==========================================================================
     GURUMUSIC AD-FREE SUBSCRIPTIONS DESK (music.webguruji.online)
     ========================================================================== */
  var GM_ADFREE_LEDGER_EMAIL = 'gm_adfree_ledger@webguruji.online';
  var gmAdFreeList = [];

  window.loadAdminMusicAdFree = async function (toastFlag) {
    try {
      if (!window.supabaseClient) return;
      var res = await window.supabaseClient.from('user_ai_limits').select('plan_name').eq('email', GM_ADFREE_LEDGER_EMAIL).maybeSingle();
      if (res && res.data && res.data.plan_name) {
        gmAdFreeList = JSON.parse(res.data.plan_name) || [];
      }
      if (toastFlag && window.showMasterToast) window.showMasterToast('GuruMusic Ad-Free orders synced!', 'info');
    } catch (e) {}
    window.renderAdminMusicAdFree();
  };

  window.renderAdminMusicAdFree = function () {
    var tbody = document.getElementById('adm-gm-adfree-tbody');
    if (!tbody) return;
    if (!gmAdFreeList.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:1.25rem;color:var(--cc-muted);">No GuruMusic Ad-Free purchases yet.</td></tr>';
      return;
    }
    tbody.innerHTML = gmAdFreeList.map(function (x) {
      var stColor = x.status === 'Active' ? 'var(--cc-success)' : (x.status === 'Rejected' ? 'var(--cc-danger)' : 'var(--cc-warning)');
      var safeRef = String(x.txRef || '').replace(/'/g, "\\'");
      var isFinalized = (x.status === 'Active' || x.status === 'Rejected');
      var actions = isFinalized
        ? '<span style="font-size:0.74rem;font-weight:700;color:' + stColor + ';padding:4px 8px;border-radius:8px;background:rgba(255,255,255,0.04);">' + (x.status === 'Active' ? '✓ Active' : '✕ Rejected') + '</span>'
        : '<button type="button" onclick="updateAdminMusicAdFreeStatus(\'' + safeRef + '\',\'Active\')" style="background:var(--cc-success-soft);color:var(--cc-success);border:1px solid var(--cc-success-border);">✓ Approve</button>' +
          '<button type="button" onclick="updateAdminMusicAdFreeStatus(\'' + safeRef + '\',\'Rejected\')" style="background:var(--cc-danger-soft);color:var(--cc-danger);border:1px solid var(--cc-danger-border);">✕ Reject</button>';
      return '<tr>' +
        '<td style="font-family:JetBrains Mono,monospace;font-size:0.78rem;">' + (x.txRef || '—') + '</td>' +
        '<td>' + (x.email || '—') + '</td>' +
        '<td><strong>₹' + Number(x.amount || 0) + '</strong> (' + (x.durationLabel || '') + ')</td>' +
        '<td style="font-family:JetBrains Mono,monospace;font-size:0.78rem;">' + (x.utr || '—') + '</td>' +
        '<td><strong style="color:' + stColor + ';font-size:0.78rem;">' + x.status + '</strong></td>' +
        '<td style="text-align:right;white-space:nowrap;">' + actions + '</td>' +
      '</tr>';
    }).join('');
  };

  window.updateAdminMusicAdFreeStatus = async function (txRef, newStatus) {
    var target = gmAdFreeList.find(function (x) { return x.txRef === txRef; });
    if (!target) return;
    if (target.status === 'Active' || target.status === 'Rejected') {
      if (window.showMasterToast) window.showMasterToast('Order ' + txRef + ' is already finalized (' + target.status + ').', 'warning');
      return;
    }
    if (!confirm('Mark GuruMusic Ad-Free order ' + txRef + ' (' + target.email + ') as ' + newStatus + '?')) return;

    var now = new Date();
    var exp = new Date(now.getTime() + (Number(target.days) || 28) * 86400000).toISOString();
    target.status = newStatus;
    if (newStatus === 'Active') {
      target.activatedAt = now.toISOString();
      target.expiresAt = exp;
    }

    if (window.supabaseClient) {
      await window.supabaseClient.from('user_ai_limits').upsert({
        email: 'gm_adfree:' + String(target.email || '').trim().toLowerCase(),
        plan_name: JSON.stringify(target),
        max_requests: Number(target.days) || 28,
        context_limit: Number(target.amount) || 99,
        is_active: newStatus === 'Active',
        updated_at: now.toISOString()
      }, { onConflict: 'email' });

      await window.supabaseClient.from('user_ai_limits').upsert({
        email: GM_ADFREE_LEDGER_EMAIL,
        plan_name: JSON.stringify(gmAdFreeList),
        max_requests: gmAdFreeList.length,
        context_limit: 9999,
        is_active: true,
        updated_at: now.toISOString()
      }, { onConflict: 'email' });
    }
    window.renderAdminMusicAdFree();
    if (window.showMasterToast) window.showMasterToast('GuruMusic Ad-Free order ' + txRef + ' marked ' + newStatus + '!', 'success');
  };

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      window.loadAdminDonations(false);
      window.loadAdminMusicAdFree(false);
    }, 1100);
  });
})();
