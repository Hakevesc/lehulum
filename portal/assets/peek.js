/* Quick preview: a list row opens a right-side summary panel; "Open full record" goes to the record page */
(function () {
  'use strict';
  const P = window.Portal, ui = P.ui, fmt = P.fmt, D = P.data;

  const find = (list, id) => (D[list] || []).filter(x => x.id === id)[0];
  const etb = v => (v || v === 0) ? fmt.etb(v, { decimals: 0 }) : '—';
  const date = v => (v && v !== '—') ? fmt.date(String(v).slice(0, 10)) : '—';
  const partnerName = id => { const p = find('partners', id); return p ? p.short : 'Individual'; };
  const memberName = id => { const m = find('members', id); return m ? m.name : id || '—'; };
  const pkgName = id => { const p = find('packages', id); return p ? p.name : id || '—'; };

  function facts(rows) {
    return '<div class="pk-facts">' + rows.filter(Boolean).map(r =>
      '<div><small>' + r[0] + '</small><b>' + r[1] + '</b></div>').join('') + '</div>';
  }
  function section(title, html) { return '<div class="pk-sec"><h4>' + title + '</h4>' + html + '</div>'; }
  function act(label, icon, act, id, variant, extra) {
    return '<button type="button" class="btn ' + (variant || 'ghost') + ' sm" data-act="' + act + '" data-id="' + ui.esc(id) + '"' + (extra || '') + '>' + P.icon(icon) + label + '</button>';
  }
  function head(avatarName, title, sub, status) {
    return '<div class="pk-head">' + (avatarName ? ui.av(avatarName) : '') +
      '<div class="pk-hd"><b>' + title + '</b><small>' + sub + '</small></div>' + (status ? ui.statusBadge(status) : '') + '</div>';
  }

  const BUILD = {
    claims(id) {
      const c = find('claims', id); if (!c) return null;
      const open = ['Paid', 'Declined', 'Approved'].indexOf(c.status) < 0;
      const ev = (c.evidence || []).map(e => '<li><span>' + ui.esc(e.name) + '</span>' + ui.statusBadge(e.status) + '</li>').join('');
      return {
        title: ui.esc(c.id), sub: ui.esc(c.type + ' claim'),
        body: head(c.memberName, ui.esc(c.memberName), ui.esc(partnerName(c.partnerId)), c.status) +
          facts([['Benefit', etb(c.benefit)], ['Incident', date(c.incident)], ['Reported', ui.esc(c.reported)], ['Policy', ui.esc(c.policyId)], ['Assessor', ui.esc(c.assessor || '—')], ['Insurer ref', ui.esc(c.insurerRef || '—')]]) +
          (c.progress !== undefined ? '<div class="pk-prog"><span>Progress</span><b>' + c.progress + '%</b></div>' + ui.progress(c.progress) : '') +
          (ev ? section('Evidence', '<ul class="pk-list">' + ev + '</ul>') : ''),
        actions: open ? act('Approve', 'check', 'claims.approve', c.id, 'primary') + act('Decline', 'x', 'claims.decline', c.id) : ''
      };
    },
    enrollments(id) {
      const e = find('enrollments', id); if (!e) return null;
      const m = find('members', e.memberId) || {};
      const open = ['Pending review', 'Info requested'].indexOf(e.status) >= 0;
      return {
        title: ui.esc(e.id), sub: 'Enrollment · ' + ui.esc(pkgName(e.packageId)),
        body: head(m.name, ui.esc(m.name || e.memberId), ui.esc(partnerName(e.partnerId)) + (m.occupation ? ' · ' + ui.esc(m.occupation) : ''), e.status) +
          facts([['KYC', ui.esc(e.kyc)], ['Risk', ui.esc(e.risk)], ['Submitted', ui.esc(e.submitted)], ['SLA', e.sla ? e.sla + 'h left' : '—'], ['Owner', ui.esc(e.owner)], ['Insurer ref', ui.esc(e.insurerRef)]]) +
          (e.note ? section('Underwriting note', '<p class="pk-note">' + ui.esc(e.note) + '</p>') : ''),
        actions: open ? act('Approve', 'check', 'enrollments.approve', e.id, 'primary') + act('Request info', 'mail', 'enrollments.info', e.id) + act('Decline', 'x', 'enrollments.decline', e.id) : ''
      };
    },
    policies(id) {
      const p = find('policies', id); if (!p) return null;
      const kinds = p.status === 'Active' ? [['Renew', 'refresh', 'renew'], ['Move to grace', 'clock', 'grace'], ['Cancel cover', 'x', 'cancel']]
        : p.status === 'Cancelled' ? [] : [['Reinstate', 'checkCircle', 'reinstate'], ['Cancel cover', 'x', 'cancel']];
      return {
        title: ui.esc(p.id), sub: ui.esc((p.packageName || pkgName(p.packageId)) + ' package'),
        body: head(p.memberName, ui.esc(p.memberName), ui.esc(partnerName(p.partnerId)), p.status) +
          facts([['Premium', etb(p.premium) + ' / mo'], ['Sum assured', etb(p.sumAssured)], ['Start', date(p.start)], ['Renewal', date(p.renewalDate)], ['Next due', date(p.nextDue)], ['Auto-pay', p.autoPay ? 'On' : 'Off']]),
        actions: kinds.map((k, i) => '<button type="button" class="btn ' + (i ? 'ghost' : 'primary') + ' sm" data-act="policies.lifecycle" data-kind="' + k[2] + '" data-id="' + ui.esc(p.id) + '">' + P.icon(k[1]) + k[0] + '</button>').join('')
      };
    },
    support(id) {
      const c = find('cases', id); if (!c) return null;
      const msgs = (c.messages || []).slice(-3).map(m => '<li class="pk-msg"><small>' + ui.esc(m.by) + ' · ' + ui.esc(m.at) + '</small><span>' + ui.esc(m.text) + '</span></li>').join('');
      return {
        title: ui.esc(c.id), sub: ui.esc(c.topic),
        body: head(c.memberName, ui.esc(c.memberName), ui.esc(c.channel) + ' · opened ' + ui.esc(c.opened), c.status) +
          facts([['Priority', ui.esc(c.priority)], ['SLA', ui.esc(c.sla)], ['Owner', ui.esc(c.owner)], ['Messages', String((c.messages || []).length)]]) +
          (msgs ? section('Latest messages', '<ul class="pk-list">' + msgs + '</ul>') : ''),
        actions: c.status !== 'Resolved' ? act('Resolve', 'checkCircle', 'support.resolve', c.id, 'primary') + act('Reassign', 'swap', 'support.reassign', c.id) : ''
      };
    },
    members(id) {
      const m = find('members', id); if (!m) return null;
      return {
        title: ui.esc(m.name), sub: ui.esc(m.id + ' · ' + (m.phone || '')),
        body: head(m.name, ui.esc(m.name), ui.esc(m.occupation || '') + ' · ' + ui.esc(partnerName(m.partnerId)), m.status) +
          facts([['Package', ui.esc(m.packageName || pkgName(m.packageId))], ['KYC', ui.esc(m.kyc || '—')], ['Premium', m.premium ? etb(m.premium) + ' / mo' : '—'], ['Sum assured', etb(m.sumAssured)], ['Next due', date(m.nextDue)], ['Policy', ui.esc(m.policyId || '—')], ['Claims', String(m.claims || 0)], ['Rewards', String(m.rewards || 0)]]),
        actions: m.status === 'Application pending' || m.kyc === 'Referral' ? act('Verify membership', 'checkCircle', 'members.verify', m.id, 'primary') : ''
      };
    },
    partners(id) {
      const p = find('partners', id); if (!p) return null;
      const c = p.contact || {};
      return {
        title: ui.esc(p.short || p.name), sub: ui.esc(p.type + ' · ' + p.sector),
        body: head(p.name, ui.esc(p.name), ui.esc(p.region) + ' · ' + ui.esc(p.id), p.status) +
          facts([['Members', fmt.num(p.members)], ['Enrolled', fmt.num(p.enrolled)], ['Conversion', p.conversion + '%'], ['Premium MTD', etb(p.premiumMtd)], ['Agreement ends', date(p.agreementEnd)], ['Channels', ui.esc((p.channels || []).join(' · '))]]) +
          section('Contact', facts([['Name', ui.esc(c.name || '—')], ['Role', ui.esc(c.role || '—')], ['Phone', ui.esc(c.phone || '—')], ['Email', ui.esc(c.email || '—')]])),
        actions: act('Edit', 'edit', 'partners.edit', p.id, 'primary') + (p.status === 'Active' ? act('Suspend', 'clock', 'partners.suspend', p.id) : '')
      };
    }
  };

  function peek(view, id) {
    const b = BUILD[view] && BUILD[view](id);
    if (!b) { P.go(view, id); return; }
    P.drawer({
      title: b.title, sub: b.sub,
      body: '<div class="pk">' + b.body + '</div>',
      footer: '<div class="pk-actions">' + b.actions + '</div><span class="spacer"></span>' +
        '<button type="button" class="btn ghost sm" data-go="' + view + '" data-id="' + ui.esc(id) + '">Open full record' + P.icon('chevron') + '</button>',
      onMount(el) {
        el.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', () => P.closeDrawer()));
        el.querySelectorAll('.pk-actions [data-act]').forEach(a => a.addEventListener('click', () => setTimeout(P.closeDrawer, 0)));
      }
    });
  }
  peek.has = view => !!BUILD[view];
  P.peek = peek;
})();
