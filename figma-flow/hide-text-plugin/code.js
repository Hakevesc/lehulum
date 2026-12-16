// Hide Text Layers (Lehulum)
// Type a text (e.g. "See all"), search the selection, this page or every page,
// and turn the matching text layers off — without breaking auto layout.
//
// Auto layout: turning a layer off (eye icon) makes its auto-layout parent
// reflow. With "Keep space" on (default), layers that sit in an auto-layout
// flow are made invisible with opacity 0 instead, so nothing around them moves.
// Everything the plugin changes is recorded, so "Show back" restores it exactly.

figma.showUI(__html__, { width: 360, height: 600, themeColors: true });

const REG_KEY = 'hideTextRegistry';   // { nodeId: { how: 'visible'|'opacity', op: number } }

function readReg() {
  try { return JSON.parse(figma.root.getPluginData(REG_KEY) || '{}'); } catch (e) { return {}; }
}
function writeReg(reg) { figma.root.setPluginData(REG_KEY, JSON.stringify(reg)); }

const norm = (s, cs) => {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  return cs ? s : s.toLowerCase();
};

function matcher(terms, mode, cs) {
  const list = terms.map(t => norm(t, cs)).filter(Boolean);
  return (text) => {
    const t = norm(text, cs);
    return list.some(q => mode === 'contains' ? t.includes(q) : t === q);
  };
}

function pageOf(n) { while (n && n.type !== 'PAGE') n = n.parent; return n; }
function framePath(n) {
  const names = [];
  let p = n.parent;
  while (p && p.type !== 'PAGE') { names.unshift(p.name); p = p.parent; }
  return names.slice(0, 1).concat(names.length > 2 ? ['…'] : [], names.length > 1 ? [names[names.length - 1]] : []).join(' › ');
}
function inAutoLayoutFlow(n) {
  const p = n.parent;
  return !!(p && 'layoutMode' in p && p.layoutMode && p.layoutMode !== 'NONE' && n.layoutPositioning !== 'ABSOLUTE');
}

async function collectTextNodes(scope) {
  const out = [];
  if (scope === 'selection') {
    for (const s of figma.currentPage.selection) {
      if (s.type === 'TEXT') out.push(s);
      if ('findAllWithCriteria' in s) out.push(...s.findAllWithCriteria({ types: ['TEXT'] }));
    }
    return out;
  }
  const pages = scope === 'all' ? figma.root.children : [figma.currentPage];
  for (const pg of pages) {
    await pg.loadAsync();
    out.push(...pg.findAllWithCriteria({ types: ['TEXT'] }));
  }
  return out;
}

function center(n) {
  const b = n.absoluteBoundingBox || { x: 0, y: 0, width: 0, height: 0 };
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

// "Only next to": keep just the target that belongs to each anchor text (e.g. the
// "See all" beside "Frequent Transactions"). From the anchor we walk up its own row,
// then its section, … and stop at the first container that holds a target; there we
// take the nearest one. Never crosses the screen (top-level frame) boundary.
function pairWithAnchors(targets, anchors) {
  const anc = new Map(targets.map(t => {
    const ids = new Set(); let p = t.parent;
    while (p && p.type !== 'PAGE') { ids.add(p.id); p = p.parent; }
    return [t.id, ids];
  }));
  const picked = new Map();
  for (const a of anchors) {
    let p = a.parent;
    while (p && p.type !== 'PAGE') {
      const inside = targets.filter(t => t !== a && anc.get(t.id).has(p.id));
      if (inside.length) {
        const c = center(a);
        inside.sort((x, y) => { const cx = center(x), cy = center(y); return Math.hypot(cx.x - c.x, cx.y - c.y) - Math.hypot(cy.x - c.x, cy.y - c.y); });
        picked.set(inside[0].id, inside[0]);
        break;
      }
      if (p.parent && p.parent.type === 'PAGE') break;   // reached the screen: stop
      p = p.parent;
    }
  }
  return [...picked.values()];
}

async function find(opts) {
  const match = matcher(opts.terms, opts.mode, opts.cs);
  const nodes = await collectTextNodes(opts.scope);
  const reg = readReg();
  const txt = n => { try { return n.characters; } catch (e) { return ''; } };
  let hits = nodes.filter(n => match(txt(n)));
  const near = (opts.near || []).filter(Boolean);
  if (near.length) {
    const isAnchor = matcher(near, opts.mode, opts.cs);
    hits = pairWithAnchors(hits, nodes.filter(n => isAnchor(txt(n))));
  }
  // only ever text layers — never frames, groups or the page
  return hits.filter(n => n.type === 'TEXT').map(n => ({ n, hidden: !!reg[n.id] || n.visible === false }));
}

function report(found, extra) {
  const items = found.slice(0, 400).map(({ n, hidden }) => ({
    id: n.id, text: n.characters.slice(0, 60), page: (pageOf(n) || {}).name || '', path: framePath(n), hidden
  }));
  figma.ui.postMessage(Object.assign({ type: 'results', total: found.length, items }, extra || {}));
}

figma.ui.onmessage = async (msg) => {
  try {
    if (msg.type === 'find') {
      figma.ui.postMessage({ type: 'busy', text: 'Searching…' });
      report(await find(msg));
    }

    if (msg.type === 'hide') {
      figma.ui.postMessage({ type: 'busy', text: 'Hiding…' });
      const found = await find(msg);
      const reg = readReg();
      let done = 0, kept = 0;
      for (const { n } of found) {
        if (reg[n.id]) continue;                       // already hidden by this plugin
        if (msg.keepSpace && inAutoLayoutFlow(n)) {
          reg[n.id] = { how: 'opacity', op: n.opacity };
          n.opacity = 0; kept++;
        } else {
          if (n.visible === false) continue;           // already off by hand
          reg[n.id] = { how: 'visible' };
          n.visible = false;
        }
        done++;
      }
      writeReg(reg);
      figma.commitUndo();
      figma.notify(done ? 'Turned off ' + done + ' layer' + (done > 1 ? 's' : '') + (kept ? ' (' + kept + ' kept their auto-layout space)' : '') : 'Nothing new to hide');
      report(await find(msg), { note: done ? 'Turned off ' + done : 'Nothing new to hide' });
    }

    if (msg.type === 'show') {
      figma.ui.postMessage({ type: 'busy', text: 'Restoring…' });
      const reg = readReg();
      let ids = Object.keys(reg);
      if (msg.onlyMatches) {
        // only layers matching the typed text, inside the chosen scope
        const set = new Set((await find(msg)).map(f => f.n.id));
        ids = ids.filter(id => set.has(id));
      } else if (msg.scope !== 'all') {
        // everything this plugin hid, inside the chosen scope
        const set = new Set((await collectTextNodes(msg.scope)).map(n => n.id));
        ids = ids.filter(id => set.has(id));
      }
      let back = 0;
      for (const id of ids) {
        const n = await figma.getNodeByIdAsync(id);
        if (!n) { delete reg[id]; continue; }
        const r = reg[id];
        if (r.how === 'opacity') n.opacity = typeof r.op === 'number' ? r.op : 1;
        else n.visible = true;
        delete reg[id]; back++;
      }
      writeReg(reg);
      figma.commitUndo();
      figma.notify(back ? 'Restored ' + back + ' layer' + (back > 1 ? 's' : '') : 'Nothing to restore');
      if (msg.terms && msg.terms.length) report(await find(msg), { note: 'Restored ' + back });
      else figma.ui.postMessage({ type: 'results', total: 0, items: [], note: 'Restored ' + back });
    }

    if (msg.type === 'goto') {
      const n = await figma.getNodeByIdAsync(msg.id);
      if (!n) return;
      const pg = pageOf(n);
      if (pg && pg !== figma.currentPage) await figma.setCurrentPageAsync(pg);
      figma.currentPage.selection = [n];
      figma.viewport.scrollAndZoomIntoView([n]);
    }

    if (msg.type === 'resize') figma.ui.resize(Math.max(300, msg.w), Math.max(420, msg.h));
  } catch (e) {
    figma.ui.postMessage({ type: 'error', text: String(e && e.message || e) });
  }
};
