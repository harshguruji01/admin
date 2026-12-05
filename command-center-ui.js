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
