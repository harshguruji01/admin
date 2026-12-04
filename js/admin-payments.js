(function () {
  'use strict';

  const API_BASE = 'https://ai.webguruji.online/api/admin/payment-requests';
  const ADMIN_KEY = 'HarshGuruJi@2547277654';

  let state = {
    view: 'overview',
    data: null,
    search: '',
    statusFilter: 'all',
    planFilter: 'all',
    modelFilter: 'all',
    page: 1,
    pageSize: 20,
    selectedOrderId: null,
    checklist: {}
  };

  function getAdminEmail() {
    try {
      return sessionStorage.getItem('admin_apk_email') || localStorage.getItem('admin_apk_email') || 'harshguruji01@gmail.com';
    } catch {
      return 'harshguruji01@gmail.com';
    }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtDate(d) {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    } catch {
      return String(d);
    }
  }

  function statusBadge(status) {
    const s = (status || '').toLowerCase();
    if (s === 'approved' || s === 'active' || s === 'paid' || s === 'sent') {
      return `<span class="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">${esc(s.toUpperCase())}</span>`;
    }
    if (s === 'under_review' || s === 'pending' || s === 'awaiting_utr') {
      return `<span class="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">${esc(s.replace('_', ' ').toUpperCase())}</span>`;
    }
    return `<span class="inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">${esc(s.toUpperCase())}</span>`;
  }

  function showToast(msg, ok = true) {
    const el = document.getElementById('toastBanner');
    el.className = `mx-4 mt-4 rounded-xl border px-4 py-3 text-xs font-semibold sm:mx-6 ${
      ok ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
    }`;
    el.textContent = msg;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 6000);
  }

  async function apiGet() {
    const url = new URL(API_BASE);
    url.searchParams.set('page', String(state.page));
    url.searchParams.set('pageSize', String(state.pageSize));
    if (state.statusFilter !== 'all') url.searchParams.set('status', state.statusFilter);
    if (state.planFilter !== 'all') url.searchParams.set('plan', state.planFilter);
    if (state.modelFilter !== 'all') url.searchParams.set('model', state.modelFilter);
    if (state.search) url.searchParams.set('q', state.search);

    const res = await fetch(url.toString(), {
      headers: {
        'x-admin-key': ADMIN_KEY,
        'x-admin-email': getAdminEmail()
      }
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load admin data');
    return json;
  }

  async function apiPost(payload) {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': ADMIN_KEY,
        'x-admin-email': getAdminEmail()
      },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'Action failed');
    return json;
  }

  window.refreshDashboard = async function () {
    try {
      const data = await apiGet();
      state.data = data;
      document.getElementById('adminProfileEmail').textContent = data.adminEmail || getAdminEmail();
      document.getElementById('navBadgeTotal').textContent = String(data.summary.totalOrders || 0);
      document.getElementById('navBadgePending').textContent = String(data.summary.pending || 0);
      document.getElementById('lastSyncBadge').textContent = 'Synced ' + new Date().toLocaleTimeString('en-IN');
      renderView();
    } catch (err) {
      showToast(err.message, false);
    }
  };

  window.switchView = function (view, presetFilter) {
    state.view = view;
    state.page = 1;
    if (presetFilter) state.statusFilter = presetFilter;
    else if (view === 'pending') state.statusFilter = 'under_review';
    else if (view === 'approved') state.statusFilter = 'approved';
    else if (view === 'rejected') state.statusFilter = 'rejected';
    else if (view === 'requests' || view === 'transactions') state.statusFilter = 'all';

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });
    const titles = {
      overview: 'Overview',
      requests: 'Payment Requests',
      pending: 'Pending Verification',
      approved: 'Approved Payments',
      rejected: 'Rejected Payments',
      transactions: 'All Transactions',
      customers: 'Customers',
      plans: 'Purchased Plans',
      entitlements: 'Model Access Control',
      analytics: 'Revenue Analytics',
      emails: 'Email Notifications',
      audit: 'Audit Logs',
      settings: 'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[view] || 'Control Center';
    toggleSidebar(false);
    refreshDashboard();
  };

  window.toggleSidebar = function (open) {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebarBackdrop');
    if (open) {
      sb.classList.remove('-translate-x-full');
      bd.classList.remove('hidden');
    } else {
      sb.classList.add('-translate-x-full');
      bd.classList.add('hidden');
    }
  };

  window.closeModal = function (id) {
    const el = document.getElementById(id);
    el.classList.add('hidden');
    el.classList.remove('flex');
  };

  function openModal(id) {
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.classList.add('flex');
  }

  function renderView() {
    const main = document.getElementById('mainContent');
    if (!state.data) return;
    const { summary, requests, customers, entitlements, analytics, emailEvents, auditLogs, plans } = state.data;

    if (state.view === 'overview') {
      const cards = [
        { label: 'Total Customers', val: summary.totalCustomers, target: 'customers', color: 'sky' },
        { label: 'Total Purchase Orders', val: summary.totalOrders, target: 'requests', color: 'indigo' },
        { label: 'Pending Payments', val: summary.pending, target: 'pending', color: 'amber' },
        { label: 'Approved Payments', val: summary.approved, target: 'approved', color: 'emerald' },
        { label: 'Rejected Payments', val: summary.rejected, target: 'rejected', color: 'rose' },
        { label: 'Total Verified Revenue', val: `₹${Number(summary.approvedRevenue || 0).toLocaleString('en-IN')}`, target: 'analytics', color: 'emerald' },
        { label: 'Active Premium Users', val: summary.activePremiumUsers, target: 'customers', color: 'violet' },
        { label: 'Active Model Entitlements', val: summary.activeEntitlements, target: 'entitlements', color: 'cyan' }
      ];

      main.innerHTML = `
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          ${cards.map((c) => `
            <button onclick="switchView('${c.target}')" class="glass group rounded-2xl p-5 text-left transition hover:border-sky-400/50 hover:-translate-y-0.5">
              <div class="text-xs font-semibold text-slate-400">${esc(c.label)}</div>
              <div class="mt-2 text-2xl font-extrabold text-white">${esc(c.val)}</div>
              <div class="mt-2 text-[11px] font-semibold text-sky-400 opacity-80 group-hover:opacity-100">Open section →</div>
            </button>
          `).join('')}
        </div>
        <div class="mt-6 glass rounded-2xl p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-bold text-white">Recent Payment Submissions</h2>
            <button onclick="switchView('requests')" class="text-xs font-semibold text-sky-400 hover:underline">View All →</button>
          </div>
          ${renderRequestsTable(requests.slice(0, 8), false)}
        </div>
      `;
      return;
    }

    if (['requests', 'pending', 'approved', 'rejected', 'transactions'].includes(state.view)) {
      main.innerHTML = `
        <div class="glass rounded-2xl p-4 sm:p-5">
          <div class="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input id="searchBox" type="text" value="${esc(state.search)}" placeholder="Search Order ID, UTR, Name, Email..." class="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white lg:col-span-2" />
            <select id="statusBox" class="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white">
              <option value="all" ${state.statusFilter === 'all' ? 'selected' : ''}>All Statuses</option>
              <option value="under_review" ${state.statusFilter === 'under_review' ? 'selected' : ''}>Pending Verification</option>
              <option value="approved" ${state.statusFilter === 'approved' ? 'selected' : ''}>Approved</option>
              <option value="rejected" ${state.statusFilter === 'rejected' ? 'selected' : ''}>Rejected</option>
              <option value="awaiting_utr" ${state.statusFilter === 'awaiting_utr' ? 'selected' : ''}>Awaiting UTR</option>
            </select>
            <select id="planBox" class="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white">
              <option value="all">All Plans</option>
              ${(plans || []).map((p) => `<option value="${esc(p.planId)}" ${state.planFilter === p.planId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
            </select>
            <button onclick="applyFilters()" class="rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400">Apply Filters</button>
          </div>
          ${renderRequestsTable(requests, true)}
        </div>
      `;
      document.getElementById('searchBox').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') applyFilters();
      });
      return;
    }

    if (state.view === 'customers') {
      main.innerHTML = `
        <div class="glass rounded-2xl p-5">
          <h2 class="mb-4 text-sm font-bold text-white">Customers (${customers.length})</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                <tr>
                  <th class="py-3 pr-4">Customer</th>
                  <th class="py-3 pr-4">Registered</th>
                  <th class="py-3 pr-4">Orders</th>
                  <th class="py-3 pr-4">Approved</th>
                  <th class="py-3 pr-4">Active Models</th>
                  <th class="py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/70">
                ${customers.map((c) => `
                  <tr class="hover:bg-slate-900/40">
                    <td class="py-3 pr-4"><div class="font-semibold text-white">${esc(c.name)}</div><div class="text-[11px] text-slate-400">${esc(c.email)}</div></td>
                    <td class="py-3 pr-4 text-slate-400">${fmtDate(c.created_at)}</td>
                    <td class="py-3 pr-4">${c.total_orders}</td>
                    <td class="py-3 pr-4 text-emerald-400 font-semibold">${c.approved_purchases}</td>
                    <td class="py-3 pr-4">${c.purchased_models.length ? c.purchased_models.map((m) => `<span class="mr-1 rounded bg-sky-500/15 px-2 py-0.5 text-[10px] text-sky-300">${esc(m)}</span>`).join('') : '<span class="text-slate-500">Free</span>'}</td>
                    <td class="py-3 text-right"><button onclick="openCustomerProfile('${esc(c.email)}')" class="rounded-lg border border-slate-700 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400">Inspect</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    if (state.view === 'plans') {
      main.innerHTML = `
        <div class="grid gap-4 md:grid-cols-3">
          ${(plans || []).map((p) => {
            const stats = analytics.byPlan[p.name] || { count: 0, revenue: 0 };
            return `
              <div class="glass rounded-2xl p-5">
                <div class="text-xs font-bold uppercase text-sky-400">${esc(p.allowedModels.slice(-1)[0])}</div>
                <div class="mt-1 text-lg font-extrabold text-white">${esc(p.name)}</div>
                <div class="mt-2 text-2xl font-black text-emerald-400">₹${p.priceInr}</div>
                <div class="mt-3 text-xs text-slate-400">Approved Sales: <strong class="text-white">${stats.count}</strong></div>
                <div class="text-xs text-slate-400">Verified Revenue: <strong class="text-emerald-400">₹${stats.revenue}</strong></div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      return;
    }

    if (state.view === 'entitlements') {
      main.innerHTML = `
        <div class="glass rounded-2xl p-5">
          <h2 class="mb-4 text-sm font-bold text-white">MODEL ACCESS CONTROL (${entitlements.length})</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                <tr>
                  <th class="py-3 pr-4">Customer</th>
                  <th class="py-3 pr-4">Plan &amp; Model</th>
                  <th class="py-3 pr-4">UTR / Source</th>
                  <th class="py-3 pr-4">Activated</th>
                  <th class="py-3 pr-4">Expires</th>
                  <th class="py-3 pr-4">Status</th>
                  <th class="py-3 text-right">Override</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/70">
                ${entitlements.map((e) => `
                  <tr>
                    <td class="py-3 pr-4"><div class="font-semibold text-white">${esc(e.customer_name)}</div><div class="text-[11px] text-slate-400">${esc(e.user_email)}</div></td>
                    <td class="py-3 pr-4"><div class="font-semibold text-sky-300">${esc(e.plan_name)}</div><div class="text-[11px] text-slate-400">${esc(e.unlocked_model)}</div></td>
                    <td class="py-3 pr-4 mono text-[11px]">${esc(e.source_payment_id || '—')}</td>
                    <td class="py-3 pr-4 text-slate-400">${fmtDate(e.starts_at || e.created_at)}</td>
                    <td class="py-3 pr-4 text-slate-400">${fmtDate(e.expires_at)}</td>
                    <td class="py-3 pr-4">${statusBadge(e.computed_status)}</td>
                    <td class="py-3 text-right">
                      <button onclick="overrideEntitlement('${esc(e.id)}','${e.computed_status === 'active' ? 'revoked' : 'active'}')" class="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-400">
                        ${e.computed_status === 'active' ? 'Revoke' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    if (state.view === 'analytics') {
      const maxDay = Math.max(1, ...(analytics.dailySeries || []).map((d) => d.revenue));
      main.innerHTML = `
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div class="glass rounded-2xl p-5"><div class="text-xs text-slate-400">Total Approved Revenue</div><div class="mt-2 text-2xl font-black text-emerald-400">₹${analytics.totalApprovedRevenue}</div></div>
          <div class="glass rounded-2xl p-5"><div class="text-xs text-slate-400">Today's Revenue</div><div class="mt-2 text-2xl font-black text-sky-400">₹${analytics.dailyRevenue}</div></div>
          <div class="glass rounded-2xl p-5"><div class="text-xs text-slate-400">Monthly Revenue</div><div class="mt-2 text-2xl font-black text-violet-400">₹${analytics.monthlyRevenue}</div></div>
          <div class="glass rounded-2xl p-5"><div class="text-xs text-slate-400">Pending Verification Amount</div><div class="mt-2 text-2xl font-black text-amber-400">₹${summary.pendingAmount}</div></div>
        </div>
        <div class="mt-6 glass rounded-2xl p-5">
          <h3 class="mb-4 text-sm font-bold text-white">Verified Revenue Over Time (Approved Only)</h3>
          <div class="flex h-44 items-end gap-2">
            ${(analytics.dailySeries || []).length ? analytics.dailySeries.map((d) => `
              <div class="flex flex-1 flex-col items-center gap-1">
                <div class="text-[10px] text-emerald-300">₹${d.revenue}</div>
                <div class="w-full rounded-t-lg bg-gradient-to-t from-sky-500 to-violet-500" style="height:${Math.max(8, Math.round((d.revenue / maxDay) * 120))}px"></div>
                <div class="text-[10px] text-slate-500">${esc(d.date.slice(5))}</div>
              </div>
            `).join('') : '<div class="text-xs text-slate-400">No approved revenue data yet.</div>'}
          </div>
        </div>
      `;
      return;
    }

    if (state.view === 'emails') {
      main.innerHTML = `
        <div class="glass rounded-2xl p-5">
          <h2 class="mb-4 text-sm font-bold text-white">Email Notifications (${emailEvents.length})</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="border-b border-slate-800 text-[11px] uppercase text-slate-400">
                <tr><th class="py-3 pr-4">Type</th><th class="py-3 pr-4">Recipient</th><th class="py-3 pr-4">Order ID</th><th class="py-3 pr-4">Status</th><th class="py-3 pr-4">Time</th><th class="py-3 text-right">Action</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-800/70">
                ${emailEvents.map((ev) => `
                  <tr>
                    <td class="py-3 pr-4 font-semibold text-white">${esc(ev.event_type)}</td>
                    <td class="py-3 pr-4 text-slate-300">${esc(ev.recipient_email)}</td>
                    <td class="py-3 pr-4 mono text-[11px]">${esc(ev.order_id || '—')}</td>
                    <td class="py-3 pr-4">${statusBadge(ev.delivery_status)}</td>
                    <td class="py-3 pr-4 text-slate-400">${fmtDate(ev.created_at)}</td>
                    <td class="py-3 text-right">${ev.delivery_status === 'failed' ? `<button onclick="retryEmail('${esc(ev.id)}')" class="rounded-lg bg-sky-500 px-3 py-1 text-[11px] font-bold text-slate-950">Retry</button>` : '—'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    if (state.view === 'audit') {
      main.innerHTML = `
        <div class="glass rounded-2xl p-5">
          <h2 class="mb-4 text-sm font-bold text-white">Security &amp; Payment Audit Logs</h2>
          <div class="space-y-2 text-xs">
            ${auditLogs.map((l) => `
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5">
                <div><span class="font-bold text-sky-300">${esc(l.action)}</span> · <span class="mono text-slate-300">${esc(l.payment_id || '')}</span></div>
                <div class="text-slate-400">${esc(l.previous_status || '—')} → <strong class="text-white">${esc(l.new_status || '—')}</strong> · ${fmtDate(l.created_at)}</div>
              </div>
            `).join('') || '<div class="text-slate-400">No audit entries yet.</div>'}
          </div>
        </div>
      `;
      return;
    }

    main.innerHTML = `
      <div class="glass rounded-2xl p-6 space-y-3 text-xs">
        <h2 class="text-sm font-bold text-white">Control Center Settings</h2>
        <p class="text-slate-400">Connected Backend: <span class="mono text-sky-300">${esc(API_BASE)}</span></p>
        <p class="text-slate-400">Official Sender: <span class="text-white">info@webguruji.online</span> | Admin Alert Email: <span class="text-white">totalearthshorts2024@gmail.com</span></p>
      </div>
    `;
  }

  function renderRequestsTable(list, showPaging) {
    if (!list.length) {
      return '<div class="py-10 text-center text-xs text-slate-400">No matching payment records found.</div>';
    }
    const pag = state.data.pagination || { page: 1, pageSize: 20, total: list.length };
    const totalPages = Math.max(1, Math.ceil(pag.total / pag.pageSize));
    return `
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-slate-800 text-[11px] uppercase text-slate-400">
            <tr>
              <th class="py-3 pr-4">Order ID</th>
              <th class="py-3 pr-4">Customer</th>
              <th class="py-3 pr-4">Plan &amp; Model</th>
              <th class="py-3 pr-4">Amount</th>
              <th class="py-3 pr-4">UTR Number</th>
              <th class="py-3 pr-4">Submitted</th>
              <th class="py-3 pr-4">Status</th>
              <th class="py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/70">
            ${list.map((r) => `
              <tr class="hover:bg-slate-900/40">
                <td class="py-3 pr-4 mono text-[11px] text-sky-300">${esc(r.order_id)}</td>
                <td class="py-3 pr-4"><div class="font-semibold text-white">${esc(r.customer_name)}</div><div class="text-[11px] text-slate-400">${esc(r.customer_email)}</div></td>
                <td class="py-3 pr-4"><div class="font-semibold text-slate-200">${esc(r.plan_name)}</div><div class="text-[11px] text-violet-300">${esc(r.ai_model)}</div></td>
                <td class="py-3 pr-4 font-bold text-white">₹${esc(r.amount)}</td>
                <td class="py-3 pr-4 mono text-[11px] text-amber-300">${esc(r.normalized_utr || '—')}</td>
                <td class="py-3 pr-4 text-slate-400">${fmtDate(r.submitted_at)}</td>
                <td class="py-3 pr-4">${statusBadge(r.submission_status)}</td>
                <td class="py-3 text-right">
                  <button onclick="openDetailModal('${esc(r.order_id)}')" class="rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/20">Verify / Inspect</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ${showPaging ? `
        <div class="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
          <span>Page ${pag.page} of ${totalPages} (${pag.total} records)</span>
          <div class="flex gap-2">
            <button ${pag.page <= 1 ? 'disabled' : ''} onclick="changePage(${pag.page - 1})" class="rounded-lg border border-slate-700 px-3 py-1 disabled:opacity-40">Prev</button>
            <button ${pag.page >= totalPages ? 'disabled' : ''} onclick="changePage(${pag.page + 1})" class="rounded-lg border border-slate-700 px-3 py-1 disabled:opacity-40">Next</button>
          </div>
        </div>` : ''}
    `;
  }

  window.applyFilters = function () {
    state.search = document.getElementById('searchBox')?.value.trim() || '';
    state.statusFilter = document.getElementById('statusBox')?.value || 'all';
    state.planFilter = document.getElementById('planBox')?.value || 'all';
    state.page = 1;
    refreshDashboard();
  };

  window.changePage = function (p) {
    state.page = Math.max(1, p);
    refreshDashboard();
  };

  window.openDetailModal = function (orderId) {
    const req = (state.data?.requests || []).find((r) => r.order_id === orderId);
    if (!req) return;
    state.selectedOrderId = orderId;
    state.checklist = {};
    document.getElementById('detailOrderId').textContent = req.order_id;
    const checks = [
      'Correct UTR?',
      'Transaction exists?',
      'Transaction successful?',
      'Correct merchant?',
      'Correct amount?',
      'Correct order?',
      'Transaction not previously credited?'
    ];
    document.getElementById('detailBody').innerHTML = `
      <div class="grid gap-4 md:grid-cols-3 text-xs">
        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-1.5">
          <div class="font-bold text-sky-400">Customer Information</div>
          <div>Name: <strong class="text-white">${esc(req.customer_name)}</strong></div>
          <div>Email: <strong class="text-white">${esc(req.customer_email)}</strong></div>
          <div>Account ID: <span class="mono text-slate-300">${esc(req.customer_id || 'Guest/Email')}</span></div>
          <div>Verified: ${req.email_verified ? 'Yes' : 'Pending'}</div>
        </div>
        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-1.5">
          <div class="font-bold text-violet-400">Purchase Information</div>
          <div>Plan: <strong class="text-white">${esc(req.plan_name)}</strong></div>
          <div>AI Model: <strong class="text-violet-300">${esc(req.ai_model)}</strong></div>
          <div>Price: <strong class="text-emerald-400">₹${esc(req.amount)} ${esc(req.currency)}</strong></div>
          <div>Duration: ${esc(req.duration_days)} days</div>
        </div>
        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-1.5">
          <div class="font-bold text-amber-400">Transaction Information</div>
          <div>Submitted UTR: <span class="mono text-white">${esc(req.submitted_utr || '—')}</span></div>
          <div>Normalized UTR: <span class="mono text-amber-300">${esc(req.normalized_utr || '—')}</span></div>
          <div>Submitted At: ${fmtDate(req.submitted_at)}</div>
          <div>Status: ${statusBadge(req.submission_status)}</div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div class="mb-3 text-xs font-bold text-white">Administrative Verification Checklist (Manual Check Required)</div>
        <div class="grid gap-2 sm:grid-cols-2">
          ${checks.map((label, idx) => `
            <label class="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 cursor-pointer">
              <input type="checkbox" onchange="toggleCheck(${idx}, this.checked)" class="rounded border-slate-600" />
              <span>${esc(label)}</span>
            </label>
          `).join('')}
        </div>
      </div>

      <div class="flex flex-wrap justify-end gap-3 pt-2">
        ${req.submission_status === 'rejected' ? `<button onclick="returnToPending('${esc(req.order_id)}')" class="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-300">RETURN TO PENDING</button>` : ''}
        ${req.submission_status === 'under_review' ? `
          <button onclick="openRejectModal('${esc(req.order_id)}')" class="rounded-xl bg-rose-500/20 border border-rose-500/40 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/30">REJECT PAYMENT</button>
          <button onclick="openApproveModal('${esc(req.order_id)}')" class="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400">APPROVE PAYMENT</button>
        ` : ''}
      </div>
    `;
    openModal('detailModal');
  };

  window.toggleCheck = function (idx, val) {
    state.checklist[idx] = val;
  };

  window.openApproveModal = function (orderId) {
    const req = (state.data?.requests || []).find((r) => r.order_id === orderId);
    if (!req) return;
    state.selectedOrderId = orderId;
    document.getElementById('approveSummary').innerHTML = `
      <div>Customer: <strong class="text-white">${esc(req.customer_name)}</strong> (${esc(req.customer_email)})</div>
      <div>Order ID: <span class="mono text-sky-300">${esc(req.order_id)}</span></div>
      <div>Plan &amp; Model: <strong class="text-white">${esc(req.plan_name)}</strong> → <strong class="text-violet-300">${esc(req.ai_model)}</strong></div>
      <div>Amount: <strong class="text-emerald-400">₹${esc(req.amount)}</strong> | UTR: <span class="mono text-amber-300">${esc(req.normalized_utr)}</span></div>
    `;
    openModal('approveModal');
  };

  window.executeApprove = async function () {
    const btn = document.getElementById('confirmApproveBtn');
    btn.disabled = true;
    btn.textContent = 'Activating...';
    try {
      await apiPost({ action: 'approve', orderId: state.selectedOrderId, checklist: state.checklist });
      closeModal('approveModal');
      closeModal('detailModal');
      showToast('PAYMENT APPROVED SUCCESSFULLY! The customer\'s purchased AI model is now activated.');
      refreshDashboard();
    } catch (err) {
      showToast(err.message, false);
    } finally {
      btn.disabled = false;
      btn.textContent = 'CONFIRM PAYMENT & ACTIVATE PLAN';
    }
  };

  window.openRejectModal = function (orderId) {
    const req = (state.data?.requests || []).find((r) => r.order_id === orderId);
    if (!req) return;
    state.selectedOrderId = orderId;
    document.getElementById('rejectSummary').innerHTML = `
      <div>Customer: <strong class="text-white">${esc(req.customer_email)}</strong></div>
      <div>Order ID: <span class="mono text-sky-300">${esc(req.order_id)}</span> | UTR: <span class="mono text-amber-300">${esc(req.normalized_utr)}</span></div>
      <div>Plan: ${esc(req.plan_name)} (${esc(req.ai_model)}) — ₹${esc(req.amount)}</div>
    `;
    openModal('rejectModal');
  };

  window.executeReject = async function () {
    const base = document.getElementById('rejectReasonSelect').value;
    const extra = document.getElementById('rejectReasonExtra').value.trim();
    const reason = extra ? `${base}: ${extra}` : base;
    const btn = document.getElementById('confirmRejectBtn');
    btn.disabled = true;
    try {
      await apiPost({ action: 'reject', orderId: state.selectedOrderId, reason, checklist: state.checklist });
      closeModal('rejectModal');
      closeModal('detailModal');
      showToast('Payment rejected and UTR permanently reserved.');
      refreshDashboard();
    } catch (err) {
      showToast(err.message, false);
    } finally {
      btn.disabled = false;
    }
  };

  window.returnToPending = async function (orderId) {
    const reason = prompt('Enter mandatory audit reason to return this request to pending:');
    if (!reason || !reason.trim()) return;
    try {
      await apiPost({ action: 'return_to_pending', orderId, reason: reason.trim() });
      closeModal('detailModal');
      showToast('Order returned to pending review.');
      refreshDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  };

  window.overrideEntitlement = async function (entitlementId, newStatus) {
    const reason = prompt(`Enter mandatory audit reason to set entitlement to ${newStatus.toUpperCase()}:`);
    if (!reason || !reason.trim()) return;
    try {
      await apiPost({ action: 'update_entitlement', entitlementId, newStatus, reason: reason.trim() });
      showToast(`Entitlement updated to ${newStatus.toUpperCase()}.`);
      refreshDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  };

  window.retryEmail = async function (emailEventId) {
    try {
      await apiPost({ action: 'retry_email', emailEventId });
      showToast('Email notification retried.');
      refreshDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  };

  window.openCustomerProfile = function (email) {
    const c = (state.data?.customers || []).find((x) => x.email === email);
    if (!c) return;
    const orders = (state.data?.requests || []).filter((r) => r.customer_email === email);
    document.getElementById('customerModalName').textContent = `${c.name} (${c.email})`;
    document.getElementById('customerModalBody').innerHTML = `
      <div class="grid gap-3 sm:grid-cols-3 text-xs">
        <div class="rounded-xl bg-slate-900/70 p-3">Total Orders: <strong class="text-white">${c.total_orders}</strong></div>
        <div class="rounded-xl bg-slate-900/70 p-3">Approved: <strong class="text-emerald-400">${c.approved_purchases}</strong></div>
        <div class="rounded-xl bg-slate-900/70 p-3">Verified Spend: <strong class="text-sky-400">₹${c.total_spent}</strong></div>
      </div>
      <div class="text-xs font-bold text-white">Order &amp; UTR History</div>
      ${renderRequestsTable(orders, false)}
    `;
    openModal('customerModal');
  };

  window.exportRequestsCsv = function () {
    const rows = state.data?.requests || [];
    if (!rows.length) return showToast('No records to export', false);
    const headers = ['order_id', 'customer_name', 'customer_email', 'plan_name', 'ai_model', 'amount', 'normalized_utr', 'submission_status', 'submitted_at'];
    const csv = [headers.join(',')]
      .concat(rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `guruai-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  refreshDashboard();
  setInterval(() => {
    if (document.visibilityState === 'visible') refreshDashboard();
  }, 15000);
})();
