/* Partners — associations, agreements and performance (FR-01, onboarding steps 1–2) */
(function () {
  'use strict';
  const P = window.Portal, ui = P.ui, fmt = P.fmt, D = P.data;

  const KEY = 'partners.filters';
  const CHANNELS = ['App', 'USSD', 'Assisted'];
  const TYPES = ['Association', 'Company', 'Cooperative'];
  const SECTORS = D.partners.map(p => p.sector).filter((s, i, a) => a.indexOf(s) === i).sort();
  const STATUSES = D.partners.map(p => p.status).filter((s, i, a) => a.indexOf(s) === i);

  function filterState() {
    if (!P.state.filters[KEY]) P.filters(KEY, { q: '', type: '', sector: '', status: '', page: 1 });
    return P.state.filters[KEY];
  }

  function filtered(f) {
    const q = String(f.q || '').trim().toLowerCase();
    return D.partners.filter(function (p) {
      if (q) {
        const hay = [p.name, p.short, p.id, p.region, p.sector, p.owner, p.contact.name, p.contact.email].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      if (f.type && p.type !== f.type) return false;
      if (f.sector && p.sector !== f.sector) return false;
      if (f.status && p.status !== f.status) return false;
      return true;
    });
  }

  function daysTo(iso) {
    if (!iso) return 0;
    return Math.round((new Date(iso + 'T00:00:00') - new Date(D.TODAY + 'T00:00:00')) / 86400000);
  }

  function agreementState(p) {
    if (p.status === 'Suspended') return { label: 'Suspended', tone: 'danger' };
    if (p.status === 'Onboarding') return { label: 'Not signed', tone: 'info' };
    if (p.agreementEnd && p.agreementEnd < D.TODAY) return { label: 'Expired', tone: 'danger' };
    if (p.renewalDue && daysTo(p.renewalDue) <= 60) return { label: 'Renewal due', tone: 'warn' };
    return { label: 'Current', tone: 'success' };
  }

  function memberStatusBadge(status) {
    const tone = {
      Active: 'success', Grace: 'warn', Lapsed: 'danger', Cancelled: 'neutral',
      Invited: 'info', 'Application pending': 'warn'
    }[status] || 'neutral';
    return ui.badge(status, tone);
  }

  function nextPartnerId() {
    let max = 1041;
    D.partners.forEach(function (p) {
      const m = /^PT-(\d+)$/.exec(p.id);
      if (m) max = Math.max(max, Number(m[1]));
    });
    return 'PT-' + (max + 1);
  }

  function channelBoxes(selected) {
    return '<div class="field full"><label>Permitted acquisition channels</label>' +
      '<div class="check-chips">' + CHANNELS.map(function (ch) {
        return '<label class="check chip-check"><input type="checkbox" data-channel="' + ch + '"' +
          (selected && selected.indexOf(ch) >= 0 ? ' checked' : '') + '> ' + ch + '</label>';
      }).join('') + '</div>' +
      '<small>Channels this partner is approved to acquire members through.</small></div>';
  }

  function partnerFields(prefix, p) {
    const c = p.contact || {};
    return '<div class="form-grid">' +
      '<div class="full">' + ui.imgPick({ id: prefix + '-logo', label: 'Company logo', hint: 'Shown as a round logo · PNG, JPG, SVG or WebP up to 1 MB', src: p.logo || '', name: p.short || p.name || 'New partner', round: true }) + '</div>' +
      '<div class="span2">' + ui.field({ label: 'Partner name', id: prefix + '-name', value: p.name || '', placeholder: 'e.g. Addis Ride-Hailing Drivers Association' }) + '</div>' +
      ui.field({ label: 'Type', id: prefix + '-type', options: TYPES, value: p.type || 'Association' }) +
      ui.field({ label: 'Sector', id: prefix + '-sector', options: SECTORS, value: p.sector || SECTORS[0] }) +
      ui.field({ label: 'Region', id: prefix + '-region', value: p.region || '', placeholder: 'e.g. Addis Ababa' }) +
      ui.field({ label: 'Commission', id: prefix + '-commission', value: p.commission || '', placeholder: 'e.g. 10% of first premium' }) +
      ui.field({ label: 'Contact name', id: prefix + '-contact', value: c.name || '' }) +
      ui.field({ label: 'Contact role', id: prefix + '-role', value: c.role || '' }) +
      ui.field({ label: 'Contact phone', id: prefix + '-phone', value: c.phone || '', placeholder: '+251 9…' }) +
      ui.field({ label: 'Contact email', id: prefix + '-email', type: 'email', value: c.email || '' }) +
      ui.field({ label: 'Agreement start', id: prefix + '-start', type: 'date', value: p.agreementStart || D.TODAY }) +
      ui.field({ label: 'Agreement end', id: prefix + '-end', type: 'date', value: p.agreementEnd || '' }) +
      channelBoxes(p.channels || []) +
      '</div>';
  }

  function readChannels(root) {
    const out = [];
    root.querySelectorAll('[data-channel]:checked').forEach(function (el) { out.push(el.getAttribute('data-channel')); });
    return out;
  }

  function fieldValue(root, id) {
    const el = root.querySelector('#' + id);
    return el ? String(el.value || '').trim() : '';
  }

  /* ---------- List ------------------------------------------------------ */

  function list() {
    const f = filterState();
    const rows = filtered(f);
    const active = D.partners.filter(p => p.status === 'Active');
    const members = D.partners.reduce((s, p) => s + p.members, 0);
    const enrolled = D.partners.reduce((s, p) => s + p.enrolled, 0);
    const policies = D.partners.reduce((s, p) => s + p.activePolicies, 0);
    const associations = D.partners.filter(p => p.type === 'Association').length;
    const companies = D.partners.filter(p => p.type === 'Company').length;
    const cooperatives = D.partners.filter(p => p.type === 'Cooperative').length;
    const conversion = members ? Math.round((enrolled / members) * 100) : 0;
    const activeFilters = !!(f.q || f.type || f.sector || f.status);

    const filters = ui.filters({
      key: KEY,
      search: { value: f.q || '', placeholder: 'Search partner or contact…' },
      selects: [
        { key: 'type', value: f.type || '', options: [{ value: '', label: 'All types' }].concat(TYPES.map(t => ({ value: t, label: t }))) },
        { key: 'sector', value: f.sector || '', options: [{ value: '', label: 'All sectors' }].concat(SECTORS.map(s => ({ value: s, label: s }))) },
        { key: 'status', value: f.status || '', options: [{ value: '', label: 'All statuses' }].concat(STATUSES.map(s => ({ value: s, label: s }))) }
      ],
      right: activeFilters ? ui.btn('Reset', { variant: 'quiet', size: 'sm', icon: 'refresh', data: { act: 'partners.clearFilters' } }) : ''
    });

    const table = ui.table({
      columns: [
        { label: 'Partner' }, { label: 'Type / sector' },
        { label: 'Members', align: 'right' }, { label: 'Enrolled', align: 'right' },
        { label: 'Active policies', align: 'right' }, { label: 'Conversion', align: 'right' },
        { label: 'Agreement end' }, { label: 'Status' }, { label: 'Owner' }
      ],
      rows: rows.map(function (p) {
        return {
          key: p.id,
          cells: [
            { html: ui.cellMain(ui.esc(p.name), ui.esc(p.id + ' · ' + p.region), { avatar: p.short, avatarCls: 'sq' }) },
            { html: '<b style="font-weight:600">' + ui.esc(p.type) + '</b><small class="muted" style="display:block">' + ui.esc(p.sector) + '</small>' },
            { html: fmt.num(p.members) },
            { html: fmt.num(p.enrolled) },
            { html: fmt.num(p.activePolicies) },
            { html: '<b>' + p.conversion + '%</b><small class="muted" style="display:block">' + fmt.num(p.enrolled) + ' of ' + fmt.num(p.members) + '</small>' },
            { html: fmt.date(p.agreementEnd) + '<small class="muted" style="display:block">Renewal ' + fmt.rel(p.renewalDue) + '</small>' },
            { html: ui.statusBadge(p.status) },
            { html: '<span class="small">' + ui.esc(p.owner) + '</span>' }
          ]
        };
      }),
      onRow: true,
      emptyTitle: 'No partners match these filters',
      emptyText: 'Try a different search, type, sector or status.'
    });

    return '' +
      '<div class="page-head">' +
        '<div><h1>Partners &amp; associations</h1><p>' + ui.esc(D.insurer.name) + ' partner estate · ' + D.partners.length + ' agreements, ' + fmt.num(members) + ' members reached and ' + fmt.num(policies) + ' active policies. Agreement terms, permitted channels and performance in one place.</p></div>' +
        '<div class="page-actions">' +
          ui.btn('Export CSV', { variant: 'ghost', icon: 'download', data: { act: 'export.csv', entity: 'partners' } }) +
          ui.btn('New partner', { icon: 'plus', data: { act: 'partners.new' } }) +
        '</div>' +
      '</div>' +

      ui.kpiQuad([
        ui.kpi({ label: 'Active partners', value: active.length, icon: 'partners', tint: 'red', foot: (D.partners.length - active.length) + ' not active · ' + D.partners.length + ' total' }),
        ui.kpi({ label: 'Associations vs companies', value: associations, unit: 'vs ' + companies, icon: 'building', tint: 'blue', foot: cooperatives + ' cooperative · ' + D.partners.length + ' agreements' }),
        ui.kpi({ label: 'Members reached', value: fmt.num(members), icon: 'users', tint: 'green', foot: fmt.num(enrolled) + ' enrolled · ' + conversion + '% conversion' }),
        ui.kpi({ label: 'Portfolio conversion', value: conversion, unit: '%', icon: 'trending', tint: 'violet', foot: 'Enrolled ÷ members across all partners' })
      ], '<div class="kq-head"><div><h3>Members and enrolled</h3><small>By partner · members reached vs enrolled in cover</small></div>' +
          ui.legend([{ label: 'Members', color: '#1E1E22' }, { label: 'Enrolled', color: '#FE353D' }]) + '</div>' +
        ui.barChart({ height: 220, labels: D.partners.map(p => p.short.split(' ')[0]), series: [
          { name: 'Members', values: D.partners.map(p => p.members), color: '#1E1E22' },
          { name: 'Enrolled', values: D.partners.map(p => p.enrolled), color: '#FE353D' }] })) +

      '<section class="card" style="margin-top:18px">' +
        '<div class="card-head"><div><h3>Partner register</h3><small>' + rows.length + ' of ' + D.partners.length + ' partners shown</small></div>' +
          '<div class="spacer">' + ui.btn('Customer groups', { variant: 'ghost', size: 'sm', icon: 'route', data: { go: 'groups' } }) + '</div></div>' +
        '<div class="card-body" style="padding-bottom:4px">' + filters + '</div>' +
        table +
        '<div class="card-foot"><span class="small muted">Agreement end drives renewal warnings. Suspended partners keep servicing but pause acquisition.</span></div>' +
      '</section>';
  }

  /* ---------- Detail ---------------------------------------------------- */

  function detail(p) {
    const gs = D.groups.filter(g => g.partnerId === p.id);
    const ms = D.members.filter(m => m.partnerId === p.id);
    const audit = D.audit.filter(a => a.entity === p.id || a.entityId === p.id).slice(0, 7);
    const conv = p.members ? Math.round((p.enrolled / p.members) * 100) : 0;
    const ag = agreementState(p);
    const renewalIn = daysTo(p.renewalDue);
    const renewalCell = fmt.date(p.renewalDue) +
      (renewalIn < 0 ? ' ' + ui.badge('Overdue', 'danger') : (renewalIn <= 60 ? ' <span class="muted small">(in ' + renewalIn + ' days)</span>' : ''));
    const activePartners = D.partners.filter(x => x.status === 'Active');
    const avgBase = Math.max(1, activePartners.length);
    const benchmark = [
      Math.round(activePartners.reduce((s, x) => s + x.members, 0) / avgBase),
      Math.round(activePartners.reduce((s, x) => s + x.invited, 0) / avgBase),
      Math.round(activePartners.reduce((s, x) => s + x.enrolled, 0) / avgBase),
      Math.round(activePartners.reduce((s, x) => s + x.activePolicies, 0) / avgBase)
    ];

    const headerActions = (function () {
      let h = ui.btn('Edit', { variant: 'ghost', icon: 'edit', data: { act: 'partners.edit', id: p.id } });
      if (p.status === 'Active') {
        h += ui.btn('Suspend', { variant: 'ghost', icon: 'lock', data: { act: 'partners.suspend', id: p.id } });
        h += ui.btn('Bulk invite', { icon: 'mail', data: { act: 'partners.bulkInvite', id: p.id } });
      } else {
        h += ui.btn(p.status === 'Suspended' ? 'Reactivate' : 'Activate partner', { icon: 'refresh', data: { act: 'partners.activate', id: p.id } });
      }
      return h;
    })();

    let alertHtml = '';
    if (p.status === 'Suspended') {
      alertHtml = ui.callout('Acquisition is paused and new invitations are blocked. Servicing continues for ' + fmt.num(p.activePolicies) + ' active policies. Reactivate once the agreement is resolved.', { tone: 'warn', icon: 'alert', title: 'Partner suspended' });
    } else if (p.status === 'Onboarding') {
      alertHtml = ui.callout('Agreement is awaiting signature and commercial approval. No members can be invited until the partner is activated.', { tone: 'info', icon: 'clock', title: 'Onboarding in progress' });
    } else if (ag.label === 'Expired') {
      alertHtml = ui.callout('The agreement ended on ' + fmt.date(p.agreementEnd) + '. Renew it before the next acquisition run.', { tone: 'warn', icon: 'alert', title: 'Agreement expired' });
    }

    const groupRows = gs.map(function (g) {
      return {
        key: g.id,
        cells: [
          { html: ui.cellMain(ui.esc(g.name), ui.esc(g.occupation)) },
          { html: ui.esc(g.route) },
          { html: fmt.num(g.members) },
          { html: fmt.num(g.enrolled) },
          { html: '<b>' + (g.members ? Math.round((g.enrolled / g.members) * 100) : 0) + '%</b>' },
          { html: fmt.etb(g.avgPremium, { decimals: 0 }) }
        ]
      };
    });

    const memberPreview = ms.slice(0, 6).map(function (m) {
      return '<div class="list-row">' + ui.av(m.name) +
        '<div class="li-main"><b>' + ui.esc(m.name) + '</b><small>' + ui.esc(m.groupName) + ' · ' + ui.esc(m.packageName || '—') + '</small></div>' +
        '<div class="li-right">' + memberStatusBadge(m.status) + ' ' +
        ui.btn('Open', { variant: 'quiet', size: 'sm', data: { go: 'members', id: m.id } }) + '</div></div>';
    }).join('');

    const auditList = audit.length
      ? '<div class="list">' + audit.map(function (a) {
        return '<div class="list-row"><span class="li-ic">' + ui.icon('book') + '</span>' +
          '<div class="li-main"><b>' + ui.esc(a.action) + '</b><small>' + ui.esc(a.actor) + ' · ' + fmt.dateTime(a.at) + '</small></div>' +
          '<div class="li-right small muted">' + ui.esc((a.before || '—') + ' → ' + (a.after || '—')) + '</div></div>';
      }).join('') + '</div>'
      : ui.empty('No audit entries yet', 'Actions on this partner will appear here and in the audit trail.');
    const channels = '<span class="tag-list">' + (p.channels && p.channels.length ? p.channels.map(ch => ui.badge(ch, 'plain')).join('') : '<span class="muted">None approved</span>') + '</span>';

    const tabs = [
      { key: 'overview', label: 'Partner overview', fn: function () {
        return ui.rdGrid([
          ['Partner ID', '<span class="mono">' + ui.esc(p.id) + '</span>'],
          ['Name', ui.esc(p.name)],
          ['Status', ui.statusBadge(p.status)],
          ['Type', ui.esc(p.type)],
          ['Sector', ui.esc(p.sector)],
          ['Region', ui.esc(p.region)],
          ['Members reached', fmt.num(p.members)],
          ['Invited', fmt.num(p.invited)],
          ['Enrolled', fmt.num(p.enrolled) + ' <span class="muted small">(' + conv + '% conversion)</span>'],
          ['Active policies', fmt.num(p.activePolicies)],
          ['Premium collected · MTD', fmt.etb(p.premiumMtd, { decimals: 0 })],
          ['Growth', (p.growth > 0 ? '+' : '') + p.growth + '%'],
          ['Customer groups', fmt.num(gs.length)],
          ['Partner owner', ui.esc(p.owner)]
        ]) +
        ui.rdSec({
          title: 'Performance', sub: 'Partner numbers vs the average active partner at each stage',
          actions: ui.legend([{ label: p.short, color: '#FE353D' }, { label: 'Portfolio average', color: '#FFB3B6' }]),
          body: ui.barChart({
            labels: ['Members reached', 'Invited', 'Enrolled', 'Active policies'],
            series: [
              { name: p.short, values: [p.members, p.invited, p.enrolled, p.activePolicies] },
              { name: 'Portfolio average', values: benchmark }
            ],
            height: 226
          }) +
          '<div class="note" style="margin-top:8px">Enrolled members are policies activated; active policies are those still in good standing. Portfolio average covers the ' + activePartners.length + ' active partners.</div>'
        });
      } },
      { key: 'agreement', label: 'Agreement', fn: function () {
        return ui.rdGrid([
          ['Agreement status', ui.badge(ag.label, ag.tone)],
          ['Agreement start', fmt.date(p.agreementStart)],
          ['Agreement end', fmt.date(p.agreementEnd)],
          ['Renewal due', renewalCell],
          ['Commission', ui.esc(p.commission)],
          ['Onboarded', p.onboarded && p.onboarded !== '—' ? fmt.date(p.onboarded) : '—'],
          ['Permitted channels', channels],
          ['Documents', ui.esc(p.docs)],
          ['Partner owner', ui.esc(p.owner)]
        ]) +
        ui.rdActions(ui.btn('Record document', { variant: 'ghost', size: 'sm', icon: 'upload', data: { act: 'partners.doc', id: p.id } }), 'Versioned agreement evidence');
      } },
      { key: 'groups', label: 'Customer groups', count: gs.length, fn: function () {
        return ui.rdGrid([
          ['Groups', fmt.num(gs.length)],
          ['Members in groups', fmt.num(gs.reduce((s, g) => s + (g.members || 0), 0))],
          ['Enrolled in groups', fmt.num(gs.reduce((s, g) => s + (g.enrolled || 0), 0))]
        ]) +
        ui.rdSec({
          title: 'Customer groups', sub: gs.length + ' groups attached to this partner',
          actions: ui.btn('Manage groups', { variant: 'ghost', size: 'sm', icon: 'route', data: { go: 'groups' } }),
          body: gs.length
            ? ui.table({
              columns: [
                { label: 'Group' }, { label: 'Route / location' },
                { label: 'Members', align: 'right' }, { label: 'Enrolled', align: 'right' },
                { label: 'Conversion', align: 'right' }, { label: 'Avg premium', align: 'right' }
              ],
              rows: groupRows, onRow: true,
              emptyTitle: 'No groups match'
            })
            : ui.empty('No groups yet', 'Groups define occupation and route for invitation campaigns.')
        });
      } },
      { key: 'members', label: 'Members', count: ms.length, fn: function () {
        return ui.rdGrid([
          ['Members reached', fmt.num(p.members)],
          ['Sample records', fmt.num(ms.length)],
          ['Active in sample', fmt.num(ms.filter(m => m.status === 'Active').length)]
        ]) +
        ui.rdSec({
          title: 'Members preview', sub: ms.length > 6 ? 'Showing 6 of ' + ms.length + ' sample records' : 'Working sample of ' + ms.length + ' member records',
          actions: ms.length ? ui.btn('View members', { variant: 'ghost', size: 'sm', data: { act: 'partners.members', id: p.id } }) : '',
          body: (ms.length ? '<div class="list">' + memberPreview + '</div>' : ui.empty('No members yet', 'Invite the first members once the partner is active.')) +
            '<p class="note rd-note">The members directory is a working sample; partner totals are the portfolio counts.</p>'
        });
      } },
      { key: 'contact', label: 'Contact &amp; notes', fn: function () {
        return ui.rdGrid([
          ['Contact', ui.esc(p.contact.name)],
          ['Role', ui.esc(p.contact.role)],
          ['Phone', ui.esc(p.contact.phone)],
          ['Email', ui.esc(p.contact.email)],
          ['Owner', ui.esc(p.owner)]
        ]) +
        '<div class="rd-sec">' + ui.callout(ui.esc(p.notes), { tone: 'info', icon: 'info', title: 'Partner note' }) + '</div>';
      } },
      { key: 'audit', label: 'Audit', count: audit.length, fn: function () {
        return ui.rdGrid([
          ['Recent entries', fmt.num(audit.length)],
          ['Last action', audit[0] ? ui.esc(audit[0].action) : '—'],
          ['Last actor', audit[0] ? ui.esc(audit[0].actor) : '—']
        ]) +
        ui.rdSec({
          title: 'Audit preview', sub: 'Recent actions on this partner',
          actions: ui.btn('Open audit', { variant: 'ghost', size: 'sm', icon: 'book', data: { go: 'audit' } }),
          body: auditList
        });
      } }
    ];

    return '' +
      '<div class="row" style="margin-bottom:12px">' +
        ui.btn('All partners', { variant: 'quiet', size: 'sm', icon: 'arrowLeft', data: { go: 'partners' } }) +
        '<span class="muted small">' + ui.esc(p.id) + '</span>' +
      '</div>' +

      '<div class="page-head">' +
        '<div><div class="row" style="align-items:flex-start;gap:14px">' +
          ui.av(p.short, { cls: 'lg sq' }) +
          '<div><h1>' + ui.esc(p.name) + '</h1>' +
            '<p>' + ui.statusBadge(p.status) + ' <span class="muted">' + ui.esc(p.type + ' · ' + p.sector + ' · ' + p.region) + '</span></p></div>' +
        '</div></div>' +
        '<div class="page-actions">' + headerActions + '</div>' +
      '</div>' +

      (alertHtml ? '<div style="margin-bottom:18px">' + alertHtml + '</div>' : '') +

      ui.record({
        key: 'partners.detail.tab', tabs: tabs, status: p.status,
        tools: [{ icon: 'external', title: 'View partner members', data: { act: 'partners.members', id: p.id } }],
        more: [
          { label: 'Edit partner', icon: 'edit', data: { act: 'partners.edit', id: p.id } },
          { label: 'Record document', icon: 'upload', data: { act: 'partners.doc', id: p.id } },
          p.status === 'Active' ? { label: 'Bulk invite', icon: 'mail', data: { act: 'partners.bulkInvite', id: p.id } } : null,
          p.status === 'Active' ? { label: 'Suspend', icon: 'lock', data: { act: 'partners.suspend', id: p.id } } : { label: p.status === 'Suspended' ? 'Reactivate' : 'Activate partner', icon: 'refresh', data: { act: 'partners.activate', id: p.id } },
          { label: 'Open audit', icon: 'book', data: { go: 'audit' } }
        ],
        profile: {
          name: p.short, initials: fmt.initials(p.short), logo: p.logo || null, id: p.id, status: p.status,
          change: { act: 'partners.edit', id: p.id },
          facts: [
            { icon: 'clipboard', label: 'Partner ID', value: '<span class="mono">' + ui.esc(p.id) + '</span>' },
            { icon: 'building', label: 'Type', value: ui.esc(p.type) },
            { icon: 'pin', label: 'Region', value: ui.esc(p.region) },
            { icon: 'user', label: 'Contact', value: ui.esc(p.contact ? p.contact.name : '—') }
          ],
          buttons: [
            { label: 'Contact &amp; notes', icon: 'phone', tab: 'contact' },
            { label: 'View members', icon: 'users', data: { act: 'partners.members', id: p.id } }
          ]
        }
      });
  }

  /* ---------- Modals & actions ----------------------------------------- */

  function openPartnerModal(title, sub, p, prefix, submitAct) {
    P.modal({
      title: title,
      sub: sub,
      side: true,
      body: partnerFields(prefix, p || {}),
      footer: '<button type="button" class="btn ghost" data-close="1">Cancel</button>' +
        ui.btn(p ? 'Save changes' : 'Create partner', { data: { act: submitAct } })
    });
  }

  P.action('partners.new', function () {
    openPartnerModal('New partner', 'Register an association, company or cooperative. The partner starts in onboarding until activated.', {}, 'np', 'partners.newSubmit');
  });

  P.action('partners.newSubmit', function () {
    const root = document.querySelector('.modal-wrap');
    if (!root) return;
    const name = fieldValue(root, 'np-name');
    const contact = fieldValue(root, 'np-contact');
    const start = fieldValue(root, 'np-start');
    const end = fieldValue(root, 'np-end');
    if (!name) { P.toast('Enter the partner name', 'err'); return; }
    if (!contact) { P.toast('Enter a primary contact name', 'err'); return; }
    if (!start || !end) { P.toast('Set the agreement start and end dates', 'err'); return; }
    if (end < start) { P.toast('Agreement end must be after the start date', 'err'); return; }
    const id = nextPartnerId();
    const record = {
      id: id, name: name, short: name, type: fieldValue(root, 'np-type'), sector: fieldValue(root, 'np-sector'),
      region: fieldValue(root, 'np-region') || '—', status: 'Onboarding', health: 'watch',
      members: 0, invited: 0, enrolled: 0, activePolicies: 0, premiumMtd: 0, conversion: 0, growth: 0,
      agreementStart: start, agreementEnd: end, renewalDue: end,
      channels: readChannels(root), commission: fieldValue(root, 'np-commission') || 'Pending commercial approval',
      contact: {
        name: contact, role: fieldValue(root, 'np-role'), phone: fieldValue(root, 'np-phone'),
        email: fieldValue(root, 'np-email')
      },
      owner: P.state.user.name + ' · ' + P.state.user.role,
      onboarded: D.TODAY, docs: 'Awaiting signature', logo: P.pickedImage(root, 'np-logo') || '',
      notes: 'Created in the portal on ' + fmt.date(D.TODAY) + '. Agreement awaiting signature.'
    };
    P.store.add('partners', record, { action: 'Created partner record', note: 'Partner created · ' + id });
    P.closeModal();
    P.go('partners', id);
  });

  P.action('partners.edit', function (d) {
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p) return;
    openPartnerModal('Edit partner', 'Update the profile, commercial terms and permitted acquisition channels.', p, 'ep', 'partners.editSubmit');
  });

  P.action('partners.editSubmit', function () {
    const root = document.querySelector('.modal-wrap');
    if (!root) return;
    const p = D.partners.filter(x => x.id === P.state.route.id)[0];
    if (!p) return;
    const name = fieldValue(root, 'ep-name');
    const contact = fieldValue(root, 'ep-contact');
    if (!name) { P.toast('Enter the partner name', 'err'); return; }
    if (!contact) { P.toast('Enter a primary contact name', 'err'); return; }
    P.store.patch('partners', p.id, {
      name: name, type: fieldValue(root, 'ep-type'), sector: fieldValue(root, 'ep-sector'),
      region: fieldValue(root, 'ep-region') || p.region,
      commission: fieldValue(root, 'ep-commission') || p.commission,
      channels: readChannels(root),
      logo: P.pickedImage(root, 'ep-logo') || '',
      contact: {
        name: contact, role: fieldValue(root, 'ep-role'),
        phone: fieldValue(root, 'ep-phone'), email: fieldValue(root, 'ep-email'),
        photo: (p.contact || {}).photo
      }
    }, { action: 'Updated partner profile', note: 'Partner profile updated' });
    P.closeModal();
  });

  P.action('partners.suspend', function (d) {
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p) return;
    P.modal({
      title: 'Suspend ' + p.short,
      sub: 'Acquisition stops immediately. Existing policies stay in servicing and members can still pay and claim.',
      body: '<div class="stack" style="gap:14px">' +
        ui.field({
          label: 'Reason', id: 'sp-reason', options: ['Agreement expired', 'Compliance review', 'Commercial dispute', 'At partner request', 'Other']
        }) +
        ui.field({ label: 'Internal note', id: 'sp-note', type: 'textarea', placeholder: 'Recorded on the partner and in the audit trail.' }) +
        ui.callout('This does not cancel member policies. It only blocks new invitations and enrollments for this partner.', { tone: 'warn', icon: 'alert', title: 'Before you continue' }) +
        '</div>',
      footer: '<button type="button" class="btn ghost" data-close="1">Cancel</button>' +
        ui.btn('Suspend partner', { variant: 'danger', data: { act: 'partners.suspendNow', id: p.id } })
    });
  });

  P.action('partners.suspendNow', function (d) {
    const root = document.querySelector('.modal-wrap');
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p || !root) return;
    const reason = fieldValue(root, 'sp-reason');
    const note = fieldValue(root, 'sp-note');
    P.store.patch('partners', p.id, {
      status: 'Suspended', health: 'risk',
      notes: 'Suspended on ' + fmt.date(D.TODAY) + ' — ' + reason + (note ? ' (' + note + ')' : '') + '. ' + p.notes
    }, {
      action: 'Suspended partner', beforeKey: 'status', after: 'Suspended', afterKey: 'status',
      note: 'Partner suspended · acquisition paused'
    });
    P.closeModal();
  });

  P.action('partners.activate', function (d) {
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p) return;
    const label = p.status === 'Suspended' ? 'Reactivate' : 'Activate';
    P.modal({
      title: label + ' ' + p.short,
      sub: p.status === 'Onboarding' ? 'Confirm the agreement is signed and commercial terms are approved.' : 'Acquisition resumes immediately and invitations can be issued again.',
      body: '<div class="stack" style="gap:14px">' +
        ui.callout('Status will change from ' + p.status + ' to Active. The audit trail records the actor, time and before/after status.', { tone: 'info', icon: 'info' }) +
        (p.agreementEnd && p.agreementEnd < D.TODAY
          ? ui.callout('The agreement ended on ' + fmt.date(p.agreementEnd) + '. Reactivating restores acquisition status but does not renew the agreement — record the renewal first.', { tone: 'warn', icon: 'alert', title: 'Agreement expired' })
          : '') +
        ui.field({ label: 'Note', id: 'pt-note', type: 'textarea', placeholder: 'Optional context for the audit trail.' }) +
        '</div>',
      footer: '<button type="button" class="btn ghost" data-close="1">Cancel</button>' +
        ui.btn(label + ' partner', { data: { act: 'partners.activateNow', id: p.id } })
    });
  });

  P.action('partners.activateNow', function (d) {
    const root = document.querySelector('.modal-wrap');
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p) return;
    const note = root ? fieldValue(root, 'pt-note') : '';
    P.store.patch('partners', p.id, {
      status: 'Active', health: 'watch',
      notes: 'Activated on ' + fmt.date(D.TODAY) + (note ? ' — ' + note : '') + '. ' + p.notes
    }, {
      action: 'Activated partner', beforeKey: 'status', after: 'Active', afterKey: 'status',
      note: 'Partner activated · acquisition resumed'
    });
    P.closeModal();
  });

  P.action('partners.bulkInvite', function (d) {
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p) return;
    const gs = D.groups.filter(g => g.partnerId === p.id);
    if (!gs.length) { P.toast('Create a customer group before inviting members', 'err'); return; }
    const options = gs.map(function (g) {
      const headroom = Math.max(0, g.members - g.enrolled);
      return { value: g.id, label: g.name + ' · ' + headroom + ' to invite' };
    });
    P.modal({
      title: 'Bulk invite · ' + p.short,
      sub: 'Queue invitations for unenrolled members of one group.',
      body: '<div class="stack" style="gap:14px">' +
        ui.field({ label: 'Customer group', id: 'bi-group', options: options, value: gs[0].id }) +
        '<div class="form-grid">' +
          ui.field({ label: 'Invitations', id: 'bi-count', type: 'number', min: 1, value: Math.max(1, Math.min(gs[0].members - gs[0].enrolled, 50)) }) +
          ui.field({ label: 'Channel', id: 'bi-channel', options: (p.channels && p.channels.length ? p.channels : ['App']) }) +
        '</div>' +
        ui.field({ label: 'Message', id: 'bi-message', type: 'textarea', value: 'You are invited to activate M-PESA Income Protection through ' + p.short + '.' }) +
        ui.callout('Prototype behaviour: this records an invitation run, updates the invited counter and writes an audit entry. No SMS is dispatched from this build.', { tone: 'info', icon: 'info', title: 'What happens' }) +
        '</div>',
      footer: '<button type="button" class="btn ghost" data-close="1">Cancel</button>' +
        ui.btn('Queue invitations', { icon: 'mail', data: { act: 'partners.inviteNow', id: p.id } })
    });
  });

  P.action('partners.inviteNow', function (d) {
    const root = document.querySelector('.modal-wrap');
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p || !root) return;
    const g = D.groups.filter(x => x.id === fieldValue(root, 'bi-group'))[0];
    const count = Math.max(0, Math.round(Number(fieldValue(root, 'bi-count')) || 0));
    if (!g) { P.toast('Choose a customer group', 'err'); return; }
    if (!count) { P.toast('Enter the number of invitations', 'err'); return; }
    const headroom = Math.max(0, g.members - g.enrolled);
    if (count > headroom) { P.toast('Only ' + headroom + ' unenrolled members in this group', 'err'); return; }
    const channel = fieldValue(root, 'bi-channel') || 'App';
    P.store.patch('partners', p.id, { invited: p.invited + count }, {
      action: 'Bulk invitation issued', beforeKey: 'invited', after: p.invited + count, afterKey: 'invited',
      note: count + ' invitations queued · ' + g.name + ' · ' + channel
    });
    P.store.log('Invitation run · ' + g.name, 'groups', g.id, '', count + ' invitations via ' + channel);
    P.render();
    P.closeModal();
  });

  P.action('partners.doc', function (d) {
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p) return;
    P.modal({
      title: 'Record agreement document',
      sub: 'Attach evidence to the partner agreement record. Prototype: the reference is recorded; no file is uploaded.',
      body: '<div class="stack" style="gap:14px">' +
        ui.field({ label: 'Document type', id: 'doc-type', options: ['Signed agreement', 'Addendum', 'Renewal letter', 'Compliance certificate', 'Other'] }) +
        ui.field({ label: 'Reference', id: 'doc-ref', placeholder: 'e.g. NYL-PT-1042-2026' }) +
        ui.callout('The attachment count and audit entry update, but the document itself is not stored by this prototype.', { tone: 'info', icon: 'info', title: 'Prototype boundary' }) +
        '</div>',
      footer: '<button type="button" class="btn ghost" data-close="1">Cancel</button>' +
        ui.btn('Record document', { icon: 'upload', data: { act: 'partners.docNow', id: p.id } })
    });
  });

  P.action('partners.docNow', function (d) {
    const root = document.querySelector('.modal-wrap');
    const p = D.partners.filter(x => x.id === d.id)[0];
    if (!p || !root) return;
    const type = fieldValue(root, 'doc-type');
    const ref = fieldValue(root, 'doc-ref');
    const m = /(\d+)\s+attachment/.exec(p.docs || '');
    const n = (m ? Number(m[1]) : 0) + 1;
    let base = 'Signed';
    if (p.docs.indexOf('Awaiting') === 0) base = 'Draft';
    else if (p.docs.indexOf('Expired') === 0) base = 'Renewal requested';
    P.store.patch('partners', p.id, { docs: base + ' · ' + n + ' attachment' + (n === 1 ? '' : 's') }, {
      action: 'Recorded agreement document',
      beforeKey: 'docs', after: base + ' · ' + n + ' attachment' + (n === 1 ? '' : 's'), afterKey: 'docs',
      note: type + (ref ? ' · ' + ref : '') + ' recorded'
    });
    P.closeModal();
  });

  P.action('partners.members', function (d) {
    P.setFilter('members.filters', { q: '', partner: d.id, status: '', kyc: '', package: '', page: 1 });
    P.go('members');
  });

  P.action('partners.clearFilters', function () {
    P.setFilter(KEY, { q: '', type: '', sector: '', status: '', page: 1 });
  });

  /* ---------- View ------------------------------------------------------ */

  function render(ctx) {
    if (ctx && ctx.id) {
      const p = D.partners.filter(x => x.id === ctx.id)[0];
      if (!p) {
        return '<div class="page-head"><div><h1>Partner not found</h1><p>No partner record matches ' + ui.esc(ctx.id) + '.</p></div>' +
          '<div class="page-actions">' + ui.btn('All partners', { variant: 'ghost', icon: 'arrowLeft', data: { go: 'partners' } }) + '</div></div>' +
          ui.empty('Unknown partner', 'Pick a partner from the register to continue.');
      }
      return detail(p);
    }
    return list();
  }

  P.views.partners = {
    title: 'Partners & associations',
    render,
    mount(root) {
      root.querySelectorAll('tr[data-row]').forEach(function (tr) {
        tr.addEventListener('click', function (e) {
          if (e.target.closest('button, a, input, select')) return;
          const key = tr.getAttribute('data-row');
          if (key && key.indexOf('GRP-') === 0) P.go('groups', key);
          else if (key) (P.peek ? P.peek('partners', key) : P.go('partners', key));
        });
      });
    }
  };
})();
