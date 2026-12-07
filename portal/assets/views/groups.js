/* Customer groups — occupation segments, invitation codes and enrollment (onboarding step 3) */
(function () {
  'use strict';
  const P = window.Portal, ui = P.ui, fmt = P.fmt, D = P.data;

  const KEY = 'groups.filters';
  const OCCUPATIONS = ['Transport and delivery', 'Trade and small business', 'Agriculture', 'Manual work and labor',
    'Community and personal services', 'Salaried employment', 'Skilled work', 'Mixed'];

  function filterState() {
    if (!P.state.filters[KEY]) P.filters(KEY, { q: '', partner: '', occupation: '', page: 1 });
    return P.state.filters[KEY];
  }

  function partnerOf(g) {
    return g.partnerId ? D.partners.filter(p => p.id === g.partnerId)[0] : null;
  }

  function partnerName(g) {
    const p = partnerOf(g);
    return p ? p.short : 'Individual · no partner';
  }

  function conversion(g) {
    return g.members ? Math.round((g.enrolled / g.members) * 100) : 0;
  }

  function convTone(pct) {
    return pct >= 50 ? 'success' : pct >= 25 ? 'info' : 'warn';
  }

  function filtered(f) {
    const q = String(f.q || '').trim().toLowerCase();
    return D.groups.filter(function (g) {
      if (q) {
        const hay = [g.name, g.id, g.occupation, g.route, partnerName(g)].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      if (f.partner === 'none') { if (g.partnerId) return false; }
      else if (f.partner && g.partnerId !== f.partner) return false;
      if (f.occupation && g.occupation !== f.occupation) return false;
      return true;
    });
  }

  function nextGroupId() {
    let max = 200;
    D.groups.forEach(function (g) {
      const m = /^GRP-(\d+)$/.exec(g.id);
      if (m) max = Math.max(max, Number(m[1]));
    });
    return 'GRP-' + (max + 1);
  }

  function addDays(iso, n) {
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function inviteCode() {
    let max = 7740;
    D.members.forEach(function (m) {
      const mt = /IP-INV-(\d+)/.exec(m.inviteCode || '');
      if (mt) max = Math.max(max, Number(mt[1]));
    });
    D.audit.forEach(function (a) {
      if (a.action === 'Generated invitation code') {
        const mt = /IP-INV-(\d+)/.exec(a.after || '');
        if (mt) max = Math.max(max, Number(mt[1]));
      }
    });
    return 'IP-INV-' + (max + 1);
  }

  function generatedCodes(g) {
    return D.audit.filter(a => a.action === 'Generated invitation code' && a.entityId === g.id);
  }


  /* ---------- Group avatars --------------------------------------------
     Each group shows a round avatar: a work icon (default picked from the group
     name / occupation) or an uploaded picture. Managed in New / Edit group. */
  const GROUP_ICONS = {
    car:      { label: 'Car / taxi', svg: '<path d="M5 13l1.6-4.3A2 2 0 0 1 8.5 7.4h7a2 2 0 0 1 1.9 1.3L19 13"/><rect x="3.5" y="13" width="17" height="5" rx="1.6"/><circle cx="7.5" cy="18.5" r="1.4"/><circle cx="16.5" cy="18.5" r="1.4"/>' },
    bajaj:    { label: 'Bajaj / three-wheeler', svg: '<path d="M4 16V9a3 3 0 0 1 3-3h6l4 5h2a1.5 1.5 0 0 1 1.5 1.5V16"/><path d="M4 16h16.5"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/><path d="M9 6v5h8"/>' },
    motorbike:{ label: 'Motorbike / delivery', svg: '<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M8.5 16.5h5l2.5-5h-4l-2-3H8"/><path d="M15 8h2.5l1 3"/>' },
    bus:      { label: 'Bus', svg: '<rect x="4" y="4" width="16" height="13" rx="2.5"/><path d="M4 11h16M8 4v7M16 4v7"/><circle cx="8" cy="19" r="1.3"/><circle cx="16" cy="19" r="1.3"/>' },
    boat:     { label: 'Boat', svg: '<path d="M3 16c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M5 13l1-4h12l1 4z"/><path d="M9 9V6h6v3"/>' },
    shirt:    { label: 'Clothing / textile', svg: '<path d="M8 4l-4 2.5 2 3.5 2-1V20h8V9l2 1 2-3.5L16 4c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z"/>' },
    food:     { label: 'Food / spices', svg: '<path d="M7 3v8a2 2 0 0 0 2 2v8"/><path d="M5 3v5a2 2 0 0 0 2 2M9 3v5a2 2 0 0 1-2 2"/><path d="M16 21V3c2 1 3 4 3 7h-3"/>' },
    shop:     { label: 'Shop / trader', svg: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5.5 11.5V20h13v-8.5"/><path d="M10 20v-5h4v5"/>' },
    farmer:   { label: 'Farming / crops', svg: '<path d="M12 21V9"/><path d="M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zM12 13c3 0 5-2 5-5-3 0-5 2-5 5zM12 17c-3 0-5-2-5-5 3 0 5 2 5 5zM12 17c3 0 5-2 5-5-3 0-5 2-5 5z"/>' },
    poultry:  { label: 'Poultry / livestock', svg: '<path d="M9 7a3 3 0 1 1 5.2 2"/><path d="M6 12c0 4 3 7 7 7s6-3 6-6c0-2-1-3.5-3-4l-3 3H8"/><path d="M14 4l1.5-1.5M10 19v2M14 19v2"/>' },
    builder:  { label: 'Construction', svg: '<path d="M4 15a8 8 0 0 1 16 0"/><path d="M3 15h18v2.5H3z"/><path d="M10 7V5h4v2"/><path d="M12 7v5"/>' },
    factory:  { label: 'Factory', svg: '<path d="M3 20V10l5 3v-3l5 3v-3l5 3V4h3v16z"/><path d="M7 16h2M12 16h2M17 16h2"/>' },
    guard:    { label: 'Security', svg: '<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>' },
    clean:    { label: 'Cleaning', svg: '<path d="M14 3l-4 8"/><path d="M6 13h10l2 8H4z"/><path d="M9 17v4M13 17v4"/>' },
    office:   { label: 'Office / salaried', svg: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M4 13h16"/>' },
    tools:    { label: 'Skilled trade', svg: '<path d="M14.5 5.5l4 4-9 9H5.5v-4z"/><path d="M12.5 7.5l4 4"/>' },
    people:   { label: 'People / mixed', svg: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.5A5 5 0 0 1 21 19"/>' }
  };
  const GROUP_LOGOS = ['Bajaj', 'Taxi', 'Delivery', 'Textile', 'Food & spice', 'Crops', 'Poultry', 'Construction', 'Factory', 'Security',
    'Cleaning', 'Office', 'Bus', 'Community', 'Boat', 'Tools'].map((label, i) => ({ label: label, src: 'assets/groups/g' + String(i + 1).padStart(2, '0') + '.webp' }));
  function defaultGroupIcon(g) {
    const t = ((g.name || '') + ' ' + (g.occupation || '')).toLowerCase();
    const rules = [[/bajaj|three-wheel/, 'bajaj'], [/ride|taxi|driver/, 'car'], [/deliver|rider|moto/, 'motorbike'], [/bus/, 'bus'], [/boat|lake/, 'boat'],
      [/textile|cloth|tailor/, 'shirt'], [/food|spice|restaurant/, 'food'], [/poultry|livestock|chicken/, 'poultry'], [/farm|agri|crop/, 'farmer'],
      [/construct|builder|labor/, 'builder'], [/factory/, 'factory'], [/security|guard/, 'guard'], [/clean/, 'clean'],
      [/corporate|staff|salar|office/, 'office'], [/artisan|skilled|technic|mechanic/, 'tools'], [/trade|vendor|shop|market/, 'shop']];
    for (const r of rules) if (r[0].test(t)) return r[1];
    return 'people';
  }
  function groupIconSvg(key) {
    const ic = GROUP_ICONS[key] || GROUP_ICONS.people;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ic.svg + '</svg>';
  }
  function groupAvatar(g, cls) {
    if (g.avatar) return '<span class="grp-av has-img ' + (cls || '') + '"><img src="' + ui.esc(g.avatar) + '" alt=""></span>';
    return '<span class="grp-av ' + (cls || '') + '">' + groupIconSvg(g.icon || defaultGroupIcon(g)) + '</span>';
  }
  // Form field: pick a work icon, or upload a picture (the picture wins when set)
  // Avatar field: choose a ready-made logo or a work icon, or upload a picture (an upload wins)
  function groupAvatarField(prefix, g) {
    const isPreset = g && g.avatar && GROUP_LOGOS.some(l => l.src === g.avatar);
    const cur = isPreset ? 'logo:' + g.avatar : (g && g.avatar ? '' : 'icon:' + ((g && g.icon) || (g && g.name ? defaultGroupIcon(g) : 'people')));
    const opt = (val, title, inner) => '<label class="grp-ic-opt" title="' + ui.esc(title) + '"><input type="radio" name="' + prefix + '-icon" value="' + ui.esc(val) + '"' + (val === cur ? ' checked' : '') + '>' + inner + '</label>';
    return '<div class="full"><label class="lbl" style="display:block;margin-bottom:8px;font-size:12.5px;font-weight:600">Group logo</label>' +
      '<div class="grp-icons" role="radiogroup" aria-label="Group logo">' + GROUP_LOGOS.map(l => opt('logo:' + l.src, l.label, '<span class="grp-av has-img"><img src="' + l.src + '" alt=""></span>')).join('') + '</div>' +
      '<label class="lbl" style="display:block;margin:14px 0 8px;font-size:12.5px;font-weight:600">Or a simple icon</label>' +
      '<div class="grp-icons" role="radiogroup" aria-label="Group icon">' + Object.keys(GROUP_ICONS).map(k => opt('icon:' + k, GROUP_ICONS[k].label, '<span class="grp-av">' + groupIconSvg(k) + '</span>')).join('') + '</div>' +
      '<div style="margin-top:12px">' + ui.imgPick({ id: prefix + '-avatar', label: 'Or upload your own', hint: 'Replaces the choice above · PNG, JPG, SVG or WebP up to 1 MB', src: (g && g.avatar && !isPreset) ? g.avatar : '', name: (g && g.name) || 'Group', round: true }) + '</div></div>';
  }
  function readGroupAvatar(root, prefix) {
    const up = P.pickedImage(root, prefix + '-avatar') || '';
    if (up) return { avatar: up, icon: null };
    const r = root.querySelector('input[name="' + prefix + '-icon"]:checked');
    const v = r ? r.value : '';
    if (v.indexOf('logo:') === 0) return { avatar: v.slice(5), icon: null };
    return { avatar: '', icon: v.indexOf('icon:') === 0 ? v.slice(5) : null };
  }

  /* ---------- Cards & tables ------------------------------------------- */

  function groupCard(g) {
    const pct = conversion(g);
    return '<section class="card pkg-card grp-card">' +
      '<div class="card-head grp-head">' + groupAvatar(g) + '<div style="min-width:0"><h3>' + ui.esc(g.name) + '</h3><small>' + ui.esc(partnerName(g)) + ' · ' + ui.esc(g.occupation) + '</small></div></div>' +
      '<div class="card-body">' +
        '<div class="grp-conv"><b>' + pct + '%</b><span>converted</span></div>' +
        ui.progress(pct) +
        '<div class="pkg-facts">' + [
          ['Members', fmt.num(g.members)],
          ['Enrolled', fmt.num(g.enrolled)],
          ['Avg premium', fmt.etb(g.avgPremium, { decimals: 0 })],
          ['Route', ui.esc(g.route)]
        ].map(f => '<div><small>' + f[0] + '</small><b>' + f[1] + '</b></div>').join('') + '</div>' +
      '</div>' +
      '<div class="card-foot">' +
        '<button type="button" class="btn ghost sm icon-only" title="Invitation code" aria-label="Invitation code for ' + ui.esc(g.name) + '" data-act="groups.code" data-id="' + ui.esc(g.id) + '">' + P.icon('mail') + '</button>' +
        ui.btn('Open', { size: 'sm', icon: 'eye', data: { go: 'groups', id: g.id } }) +
      '</div>' +
      '</section>';
  }

  function list() {
    const f = filterState();
    const rows = filtered(f);
    const layout = P.tab('groups.layout', 'grid');
    const members = D.groups.reduce((s, g) => s + g.members, 0);
    const enrolled = D.groups.reduce((s, g) => s + g.enrolled, 0);
    const best = D.groups.slice().sort((a, b) => conversion(b) - conversion(a))[0];
    const withPartner = D.groups.filter(g => g.partnerId).length;
    const activeFilters = !!(f.q || f.partner || f.occupation);

    const filters = ui.filters({
      key: KEY,
      search: { value: f.q || '', placeholder: 'Search group or route…' },
      selects: [
        {
          key: 'partner', value: f.partner || '',
          options: [{ value: '', label: 'All partners' }, { value: 'none', label: 'Individual · no partner' }]
            .concat(D.partners.map(p => ({ value: p.id, label: p.short })))
        },
        {
          key: 'occupation', value: f.occupation || '',
          options: [{ value: '', label: 'All occupations' }].concat(OCCUPATIONS.map(o => ({ value: o, label: o })))
        }
      ],
      right: activeFilters ? ui.btn('Reset', { variant: 'quiet', size: 'sm', icon: 'refresh', data: { act: 'groups.clearFilters' } }) : ''
    });

    let body;
    if (layout === 'table') {
      body = '<div>' +
        ui.table({
          columns: [
            { label: 'Group' }, { label: 'Partner' }, { label: 'Occupation' }, { label: 'Route / location' },
            { label: 'Members', align: 'right' }, { label: 'Enrolled', align: 'right' },
            { label: 'Conversion', align: 'right' }, { label: 'Avg premium', align: 'right' }
          ],
          rows: rows.map(function (g) {
            const pct = conversion(g);
            return {
              key: g.id,
              cells: [
                { html: ui.cellMain(ui.esc(g.name), ui.esc(g.id)) },
                { html: ui.esc(partnerName(g)) },
                { html: ui.esc(g.occupation) },
                { html: ui.esc(g.route) },
                { html: fmt.num(g.members) },
                { html: fmt.num(g.enrolled) },
                { html: '<b>' + pct + '%</b>' },
                { html: fmt.etb(g.avgPremium, { decimals: 0 }) }
              ]
            };
          }),
          onRow: true,
          emptyTitle: 'No groups match these filters',
          emptyText: 'Try a different search, partner or occupation.'
        }) +
        '<div class="card-foot"><span class="small muted">Route-based groups let partner desks target invitations by location.</span></div>' +
        '</div>';
    } else if (!rows.length) {
      body = ui.empty('No groups match these filters', 'Try a different search, partner or occupation.');
    } else {
      body = '<div class="pkg-grid">' + rows.map(groupCard).join('') + '</div>';
    }

    return '' +
      '<div class="page-head">' +
        '<div><h1>Customer groups</h1><p>Occupation and route-based groups across ' + D.partners.length + ' partner records plus self-registration. Invitations, enrollment and conversion at group level.</p></div>' +
        '<div class="page-actions">' +
          ui.btn('New group', { icon: 'plus', data: { act: 'groups.new' } }) +
        '</div>' +
      '</div>' +

      ui.kpiQuad([
        ui.kpi({ label: 'Customer groups', value: D.groups.length, icon: 'route', tint: 'red', foot: withPartner + ' with a partner · ' + (D.groups.length - withPartner) + ' self-registration' }),
        ui.kpi({ label: 'Members in groups', value: fmt.num(members), icon: 'users', tint: 'blue', foot: 'Sum of group membership' }),
        ui.kpi({ label: 'Enrolled', value: fmt.num(enrolled), icon: 'trending', tint: 'green', foot: Math.round((enrolled / members) * 100) + '% aggregate conversion' }),
        ui.kpi({ label: 'Best conversion', value: conversion(best), unit: '%', icon: 'chart', tint: 'violet', foot: ui.esc(best.name) })
      ], ui.kqBars({ title: 'Top conversion', sub: 'Groups with the highest share of members enrolled',
          rows: D.groups.slice().sort((a, b) => conversion(b) - conversion(a)).slice(0, 5).map(g => ({ label: g.name, value: conversion(g) + '%', pct: conversion(g) })) })) +

      /* One card holds the filters, the layout switch and the groups */
      '<section class="card list-card">' +
        '<div class="card-head"><div><h3>Group register</h3><small>' + rows.length + ' of ' + D.groups.length + ' groups</small></div>' +
          '<div class="spacer">' + ui.seg([{ key: 'grid', label: 'Cards' }, { key: 'table', label: 'Table' }], layout, 'groups.layout') + '</div></div>' +
        '<div class="card-body lc-filters">' + filters + '</div>' +
        '<div class="lc-body">' + body + '</div>' +
      '</section>';
  }

  /* ---------- Detail ---------------------------------------------------- */

  function detail(g) {
    const p = partnerOf(g);
    const members = D.members.filter(m => m.groupId === g.id);
    const codes = generatedCodes(g);
    const pct = conversion(g);
    const headroom = Math.max(0, g.members - g.enrolled);

    const codeList = codes.length
      ? '<div class="list">' + codes.slice(0, 5).map(function (a) {
        return '<div class="list-row"><span class="li-ic">' + ui.icon('lock') + '</span>' +
          '<div class="li-main"><b>' + ui.esc(a.after || '—') + '</b><small>' + ui.esc(a.actor) + ' · ' + fmt.dateTime(a.at) + '</small></div>' +
          '<div class="li-right small muted">Expires ' + fmt.date(addDays(D.TODAY, 14)) + '</div></div>';
      }).join('') + '</div>'
      : '<div class="note">No invitation codes generated for this group yet.</div>';

    const tabs = [
      { key: 'details', label: 'Group details', fn: function () {
        return ui.rdGrid([
          ['Group ID', '<span class="mono">' + ui.esc(g.id) + '</span>'],
          ['Name', ui.esc(g.name)],
          ['Partner', ui.esc(partnerName(g)) + (p ? ' ' + ui.statusBadge(p.status) : '')],
          ['Occupation', ui.esc(g.occupation)],
          ['Route / location', ui.esc(g.route)],
          ['Members', fmt.num(g.members)],
          ['Enrolled', fmt.num(g.enrolled) + ' <span class="muted small">(' + pct + '% conversion)</span>'],
          ['Unenrolled headroom', fmt.num(headroom)],
          ['Average premium', fmt.etb(g.avgPremium, { decimals: 0 }) + ' · monthly'],
          ['Partner type · region', p ? ui.esc(p.type + ' · ' + p.region) : '—']
        ]) +
        ui.rdActions(p ? ui.btn('Open partner', { variant: 'ghost', size: 'sm', icon: 'partners', data: { go: 'partners', id: p.id } }) : '', 'Reference data used for targeting');
      } },
      { key: 'invite', label: 'Invitation &amp; onboarding', count: codes.length, fn: function () {
        return ui.rdGrid([
          ['Unenrolled members', fmt.num(headroom)],
          ['Codes generated', fmt.num(codes.length)],
          ['Enrollment rate', pct + '%'],
          ['Code validity', '14 days · one member each']
        ]) +
        ui.rdActions(
          ui.btn('Generate invitation code', { size: 'sm', icon: 'mail', data: { act: 'groups.code', id: g.id } }) +
          ui.btn('View group members', { variant: 'ghost', size: 'sm', icon: 'users', data: { act: 'groups.viewMembers', id: g.id } }),
          ui.badge(headroom + ' to invite', headroom ? 'info' : 'neutral')) +
        ui.rdSec({
          title: 'Recent codes', sub: 'Codes for this group, logged in the audit trail',
          body: codeList + '<div class="note" style="margin-top:12px">Codes are intended for one member each and expire after 14 days. This prototype records the code and audit entry; it does not enforce redemption or send SMS.</div>'
        });
      } },
      { key: 'members', label: 'Members', count: members.length, fn: function () {
        return ui.rdGrid([
          ['Sample records', fmt.num(members.length)],
          ['Active in sample', fmt.num(members.filter(m => m.status === 'Active').length)],
          ['KYC verified', fmt.num(members.filter(m => m.kyc === 'Verified').length)]
        ]) +
        ui.rdSec({
          title: 'Member sample', sub: members.length + ' member records in this group',
          actions: members.length ? ui.btn('View in members', { variant: 'ghost', size: 'sm', data: { act: 'groups.viewMembers', id: g.id } }) : '',
          body: (members.length
            ? ui.table({
              columns: [
                { label: 'Member' }, { label: 'Package' }, { label: 'KYC' }, { label: 'Cover status' }, { label: 'Joined' }, { label: '' }
              ],
              rows: members.slice(0, 6).map(function (m) {
                return {
                  key: m.id,
                  cells: [
                    { html: ui.cellMain(ui.esc(m.name), ui.esc(m.id + ' · ' + m.phone), { avatar: m.name }) },
                    { html: ui.esc(m.packageName || '—') },
                    { html: ui.statusBadge(m.kyc) },
                    { html: ui.statusBadge(m.status) },
                    { html: fmt.date(m.joined) },
                    { html: ui.btn('Open', { variant: 'quiet', size: 'sm', data: { go: 'members', id: m.id } }) }
                  ]
                };
              })
            })
            : ui.empty('No members in this sample', 'Members appear here once they register through the invitation.')) +
            '<p class="note rd-note">Member records are a working sample; group totals come from the group record.</p>'
        });
      } }
    ];

    return '' +
      '<div class="row" style="margin-bottom:12px">' +
        ui.btn('All groups', { variant: 'quiet', size: 'sm', icon: 'arrowLeft', data: { go: 'groups' } }) +
        '<span class="muted small">' + ui.esc(g.id) + '</span>' +
      '</div>' +

      '<div class="page-head">' +
        '<div><div class="row" style="align-items:flex-start;gap:14px">' +
          ui.av(g.name, { cls: 'lg sq' }) +
          '<div><h1>' + ui.esc(g.name) + '</h1>' +
            '<p>' + (p ? ui.statusBadge(p.status) + ' ' : '') + '<span class="muted">' + ui.esc(partnerName(g) + ' · ' + g.occupation + ' · ' + g.route) + '</span></p></div>' +
        '</div></div>' +
        '<div class="page-actions">' +
          ui.btn('Edit group', { variant: 'ghost', icon: 'edit', data: { act: 'groups.edit', id: g.id } }) +
          ui.btn('Invitation code', { icon: 'mail', data: { act: 'groups.code', id: g.id } }) +
        '</div>' +
      '</div>' +

      (p && p.status === 'Suspended'
        ? '<div style="margin-bottom:18px">' + ui.callout('The partner agreement is suspended. Invitation codes can still be generated for reference, but acquisition is paused.', { tone: 'warn', icon: 'alert', title: 'Partner suspended' }) + '</div>'
        : (!p ? '<div style="margin-bottom:18px">' + ui.callout('This group is self-registration only — members join from the app or USSD without a partner reference.', { tone: 'info', icon: 'info', title: 'No partner attached' }) + '</div>' : '')) +

      ui.record({
        key: 'groups.detail.tab', tabs: tabs,
        statusHtml: p ? ui.statusBadge(p.status) : ui.badge('Self-registration', 'info'),
        tools: p ? [{ icon: 'external', title: 'Open partner', data: { go: 'partners', id: p.id } }] : [],
        more: [
          { label: 'Edit group', icon: 'edit', data: { act: 'groups.edit', id: g.id } },
          { label: 'Generate invitation code', icon: 'mail', data: { act: 'groups.code', id: g.id } },
          { label: 'View group members', icon: 'users', data: { act: 'groups.viewMembers', id: g.id } },
          p ? { label: 'Open partner', icon: 'partners', data: { go: 'partners', id: p.id } } : null
        ],
        profile: {
          name: g.name, id: g.id,
          photo: g.avatar || null, iconHtml: g.avatar ? null : '<span class="rd-grp-ic">' + groupIconSvg(g.icon || defaultGroupIcon(g)) + '</span>',
          statusHtml: ui.badge(fmt.num(g.members) + ' members', 'info'),
          change: { act: 'groups.edit', id: g.id },
          facts: [
            { icon: 'clipboard', label: 'Group ID', value: '<span class="mono">' + ui.esc(g.id) + '</span>' },
            { icon: 'partners', label: 'Partner', value: ui.esc(partnerName(g)) },
            { icon: 'building', label: 'Occupation', value: ui.esc(g.occupation) },
            { icon: 'route', label: 'Route', value: ui.esc(g.route) }
          ],
          buttons: [
            { label: 'Invitation &amp; onboarding', icon: 'mail', tab: 'invite' },
            p ? { label: 'Open partner', icon: 'partners', data: { go: 'partners', id: p.id } } : { label: 'Edit group', icon: 'edit', data: { act: 'groups.edit', id: g.id } }
          ]
        }
      });
  }

  /* ---------- Modals & actions ----------------------------------------- */

  P.action('groups.new', function () {
    const partnerOptions = [{ value: '', label: 'Individual · self-registration (no partner)' }]
      .concat(D.partners.map(p => ({ value: p.id, label: p.short + ' · ' + p.id })));
    P.modal({
      title: 'New customer group', side: true,
      sub: 'Group by occupation and route so invitations and conversion can be tracked together.',
      wide: true,
      body: '<div class="form-grid">' +
        '<div class="full">' + ui.field({ label: 'Group name', id: 'ng-name', placeholder: 'e.g. Bajaj Drivers · Bole' }) + '</div>' +
        ui.field({ label: 'Partner', id: 'ng-partner', options: partnerOptions }) +
        ui.field({ label: 'Occupation', id: 'ng-occupation', options: OCCUPATIONS, value: OCCUPATIONS[0] }) +
        ui.field({ label: 'Route / location', id: 'ng-route', placeholder: 'e.g. Bole · Airport corridor' }) +
        ui.field({ label: 'Members', id: 'ng-members', type: 'number', min: 1, value: 50, hint: 'Expected membership for this group.' }) +
        groupAvatarField('ng', null) +
        '<div class="full">' + ui.callout('Groups do not change partner member totals. They define how invitations, occupation and route are grouped for campaigns.', { tone: 'info', icon: 'info', title: 'How groups are used' }) + '</div>' +
        '</div>',
      footer: '<button type="button" class="btn ghost" data-close="1">Cancel</button>' +
        ui.btn('Create group', { data: { act: 'groups.newSubmit' } })
    });
  });

  P.action('groups.newSubmit', function () {
    const root = document.querySelector('.modal-wrap');
    if (!root) return;
    const name = String((root.querySelector('#ng-name') || {}).value || '').trim();
    const members = Math.round(Number(String((root.querySelector('#ng-members') || {}).value || 0)) || 0);
    if (!name) { P.toast('Enter a group name', 'err'); return; }
    if (members < 1) { P.toast('Members must be at least 1', 'err'); return; }
    const partnerId = String((root.querySelector('#ng-partner') || {}).value || '') || null;
    const id = nextGroupId();
    const record = {
      id: id, partnerId: partnerId, name: name,
      occupation: String((root.querySelector('#ng-occupation') || {}).value || OCCUPATIONS[0]),
      route: String((root.querySelector('#ng-route') || {}).value || '').trim() || '—',
      members: members, enrolled: 0, avgPremium: 150
    };
    Object.assign(record, readGroupAvatar(root, 'ng'));
    P.store.add('groups', record, { action: 'Created customer group', note: 'Group created · ' + id });
    P.closeModal();
    P.go('groups', id);
  });

  P.action('groups.edit', function (d) {
    const g = D.groups.filter(x => x.id === d.id)[0];
    if (!g) return;
    P.modal({
      title: 'Edit ' + g.name, side: true,
      sub: 'Membership totals are managed by the register; this edits the targeting metadata.',
      body: '<div class="form-grid">' +
        '<div class="full">' + ui.field({ label: 'Group name', id: 'eg-name', value: g.name }) + '</div>' +
        ui.field({ label: 'Occupation', id: 'eg-occupation', options: OCCUPATIONS, value: g.occupation }) +
        ui.field({ label: 'Route / location', id: 'eg-route', value: g.route }) +
        groupAvatarField('eg', g) +
        '</div>',
      wide: true,
      footer: '<button type="button" class="btn ghost" data-close="1">Cancel</button>' +
        ui.btn('Save changes', { data: { act: 'groups.editSubmit', id: g.id } })
    });
  });

  P.action('groups.editSubmit', function (d) {
    const root = document.querySelector('.modal-wrap');
    const g = D.groups.filter(x => x.id === d.id)[0];
    if (!root || !g) return;
    const name = String((root.querySelector('#eg-name') || {}).value || '').trim();
    if (!name) { P.toast('Enter a group name', 'err'); return; }
    P.store.patch('groups', g.id, {
      name: name,
      occupation: String((root.querySelector('#eg-occupation') || {}).value || g.occupation),
      route: String((root.querySelector('#eg-route') || {}).value || g.route),
      icon: readGroupAvatar(root, 'eg').icon, avatar: readGroupAvatar(root, 'eg').avatar
    }, {
      action: 'Updated customer group', beforeKey: 'name', after: name, afterKey: 'name',
      note: 'Group details updated'
    });
    P.closeModal();
  });

  P.action('groups.code', function (d) {
    const g = D.groups.filter(x => x.id === d.id)[0];
    if (!g) return;
    const p = partnerOf(g);
    const code = inviteCode();
    P.store.log('Generated invitation code', 'groups', g.id, '', code);
    P.render();
    P.modal({
      title: 'Invitation code · ' + g.name,
      sub: 'Share the code with unenrolled members. Each member redeems it once in the app or USSD flow.',
      body: '<div style="text-align:center;padding:6px 0 18px">' +
          '<div class="small muted" style="font-weight:650;text-transform:uppercase;letter-spacing:.5px">Invitation code</div>' +
          '<div id="invite-code-value" style="font-size:36px;font-weight:700;letter-spacing:2px;margin:10px 0 6px">' + ui.esc(code) + '</div>' +
          ui.badge('Expires in 14 days', 'plain') +
        '</div>' +
        ui.kv([
          ['Group', ui.esc(g.name)],
          ['Partner', ui.esc(partnerName(g))],
          ['Occupation', ui.esc(g.occupation)],
          ['Unenrolled members', fmt.num(Math.max(0, g.members - g.enrolled))],
          ['Expires', fmt.date(addDays(D.TODAY, 14))],
          ['Generated by', ui.esc(P.state.user.name + ' · ' + P.state.user.role)]
        ], 'tight') +
        '<div style="margin-top:14px">' + ui.callout('Prototype: generating a code writes an audit entry. No SMS is sent and codes are not stored on the group record.', { tone: 'info', icon: 'info', title: 'What happens' }) + '</div>' +
        (p && p.status === 'Suspended' ? '<div style="margin-top:12px">' + ui.callout('This partner is suspended. Do not distribute the code until acquisition resumes.', { tone: 'warn', icon: 'alert' }) + '</div>' : ''),
      footer: '<button type="button" class="btn ghost" data-close="1">Close</button>' +
        ui.btn('Generate another', { variant: 'ghost', icon: 'refresh', data: { act: 'groups.code', id: g.id } }) +
        ui.btn('Copy code', { icon: 'clipboard', data: { act: 'groups.codeCopy', code: code } })
    });
  });

  P.action('groups.codeCopy', function (d) {
    const code = d.code || '';
    if (!code) return;
    function fallback() { P.toast('Copy unavailable — select ' + code + ' manually', 'err'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () {
        P.toast('Invitation code copied · ' + code);
      }).catch(fallback);
    } else fallback();
  });

  P.action('groups.viewMembers', function (d) {
    const g = D.groups.filter(x => x.id === d.id)[0];
    if (!g) return;
    P.setFilter('members.filters', { q: g.name, partner: g.partnerId || '', status: '', kyc: '', package: '', page: 1 });
    P.go('members');
  });

  P.action('groups.clearFilters', function () {
    P.setFilter(KEY, { q: '', partner: '', occupation: '', page: 1 });
  });

  /* ---------- View ------------------------------------------------------ */

  function render(ctx) {
    if (ctx && ctx.id) {
      const g = D.groups.filter(x => x.id === ctx.id)[0];
      if (!g) {
        return '<div class="page-head"><div><h1>Group not found</h1><p>No customer group matches ' + ui.esc(ctx.id) + '.</p></div>' +
          '<div class="page-actions">' + ui.btn('All groups', { variant: 'ghost', icon: 'arrowLeft', data: { go: 'groups' } }) + '</div></div>' +
          ui.empty('Unknown group', 'Pick a group from the register to continue.');
      }
      return detail(g);
    }
    return list();
  }

  P.views.groups = {
    title: 'Customer groups',
    render,
    mount(root) {
      root.querySelectorAll('tr[data-row]').forEach(function (tr) {
        tr.addEventListener('click', function (e) {
          if (e.target.closest('button, a, input, select')) return;
          const key = tr.getAttribute('data-row');
          if (key) P.go('groups', key);
        });
      });
    }
  };
})();
