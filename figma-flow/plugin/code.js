// M-PESA Flow Import (Lehulum): places exported screens as one row per flow.
// Design zips rebuild every screen as editable layers. Text layers are fixed-width,
// auto-height boxes that never re-wrap; shadows are left out unless asked for.
// v5: ticket shapes (a mask layer inside the frame) and tilted cards. v6: PIN pages on or off (ui.html leaves them out).
// v7: Create Design System (colours, text styles and text components on the "Design System" page).
// Row = title card (white: red product name, black flow title) + steps in order.
figma.showUI(__html__, { width: 400, height: 720 });

var W = 390, H = 844, GAP = 48, ROW_GAP = 240;
var WHITE = { r: 1, g: 1, b: 1 };

var RED = { r: 0.996, g: 0.208, b: 0.239 };   // #FE353D
var INK = { r: 0.11, g: 0.11, b: 0.13 };      // #1C1C21
var CARD_FONT = { family: 'Inter', regular: 'Regular', medium: 'Medium' };
function text(chars, size, style, color, opacity) {
  var t = figma.createText();
  t.fontName = { family: CARD_FONT.family, style: style };
  t.characters = chars;
  t.fontSize = size;
  t.fills = [{ type: 'SOLID', color: color, opacity: opacity == null ? 1 : opacity }];
  t.textAlignHorizontal = 'CENTER';
  return t;
}

// Title card: white, small red product name, large black flow title, centred.
function titleCard(product, title) {
  var f = figma.createFrame();
  f.name = product + ' — ' + title;
  f.resize(W, H);
  f.fills = [{ type: 'SOLID', color: WHITE }];
  f.layoutMode = 'VERTICAL';
  f.primaryAxisAlignItems = 'CENTER';
  f.counterAxisAlignItems = 'CENTER';
  f.itemSpacing = 10;
  f.paddingLeft = f.paddingRight = 40;
  f.primaryAxisSizingMode = 'FIXED';
  f.counterAxisSizingMode = 'FIXED';
  f.resize(W, H);
  f.appendChild(text(product.toUpperCase(), 11, CARD_FONT.medium, RED));
  var t = text(title.toUpperCase(), 26, CARD_FONT.regular, INK);
  t.letterSpacing = { value: 1, unit: 'PIXELS' };
  t.lineHeight = { value: 32, unit: 'PIXELS' };
  t.layoutAlign = 'STRETCH';
  t.textAutoResize = 'HEIGHT';
  f.appendChild(t);
  return f;
}

function screen(flowTitle, index, label, bytes, width, height) {
  var f = figma.createFrame();
  f.name = flowTitle + ' · ' + (index < 10 ? '0' : '') + index + ' ' + label;
  f.resize(width || W, height || H);
  f.clipsContent = true;
  var img = figma.createImage(bytes);
  f.fills = [{ type: 'IMAGE', imageHash: img.hash, scaleMode: 'FILL' }];
  return f;
}

// Start under everything already on the page.
function startY() {
  var kids = figma.currentPage.children;
  if (!kids.length) return 0;
  var max = -Infinity;
  for (var i = 0; i < kids.length; i++) max = Math.max(max, kids[i].y + kids[i].height);
  return Math.round(max + ROW_GAP);
}
function startX() {
  var kids = figma.currentPage.children;
  if (!kids.length) return 0;
  var min = Infinity;
  for (var i = 0; i < kids.length; i++) min = Math.min(min, kids[i].x);
  return Math.round(min);
}

var OPTS = { shadows: false };
figma.ui.onmessage = async function (msg) {
  if (msg.type === 'cancel') return figma.closePlugin();
  // Corner handle: drag to make the window (and the flows list) bigger
  if (msg.type === 'resize') { figma.ui.resize(Math.max(320, Math.min(1200, Math.round(msg.w))), Math.max(420, Math.min(1400, Math.round(msg.h)))); return; }
  if (msg.type === 'fonts') {
    // Which of the screens' fonts are missing in this Figma? (they would fall back to Inter and wrap differently)
    await prepareDesign({});
    var missing = (msg.families || []).filter(function (f) { return !FONTS[f]; });
    figma.ui.postMessage({ type: 'fonts', missing: missing });
    return;
  }
  if (msg.type === 'system') {
    try { var r0 = await buildSystem(); figma.ui.postMessage({ type: 'system', colors: r0.colors, texts: r0.texts, comps: r0.comps }); }
    catch (e) { figma.ui.postMessage({ type: 'error', message: String(e && e.message || e) }); }
    return;
  }
  if (msg.type !== 'import') return;
  try {
    OPTS.shadows = !!msg.shadows;
    if (msg.mode === 'design') await prepareDesign(msg.assets || {});
    await prepareDesign(msg.assets || ASSETS || {});
    CARD_FONT = FONTS.Switzer && FONTS.Switzer.Regular && FONTS.Switzer.Medium ? { family: 'Switzer', regular: 'Regular', medium: 'Medium' } : { family: 'Inter', regular: 'Regular', medium: 'Medium' };
    await Promise.all([
      figma.loadFontAsync({ family: CARD_FONT.family, style: CARD_FONT.regular }),
      figma.loadFontAsync({ family: CARD_FONT.family, style: CARD_FONT.medium })
    ]);
    var x0 = startX(), y = startY(), made = [], count = 0;
    for (var r = 0; r < msg.flows.length; r++) {
      var flow = msg.flows[r], x = x0, rowH = H;   /* a tall screen (full receipt) makes its row taller */
      var card = titleCard(msg.product, flow.title);
      card.x = x; card.y = y; figma.currentPage.appendChild(card); made.push(card);
      x += W + GAP;
      for (var s = 0; s < flow.steps.length; s++) {
        var st = flow.steps[s];
        var fr = st.tree ? await designScreen(flow.title, s + 1, st) : screen(flow.title, s + 1, st.label, st.bytes, st.w, st.h);
        fr.x = x; fr.y = y; figma.currentPage.appendChild(fr); made.push(fr);
        rowH = Math.max(rowH, fr.height);
        figma.ui.postMessage({ type: 'progress', text: 'Building ' + flow.title + ' · ' + (s + 1) + '/' + flow.steps.length });
        x += fr.width + GAP; count++;
      }
      if (msg.section) {
        var sec = figma.createSection();
        sec.name = flow.title;
        figma.currentPage.appendChild(sec);
        sec.x = x0 - 60; sec.y = y - 80;
        sec.resizeWithoutConstraints(x - x0 + 120 - GAP, rowH + 140);
        var rowNodes = made.slice(made.length - flow.steps.length - 1);
        for (var k = 0; k < rowNodes.length; k++) {
          var n = rowNodes[k], ax = n.x, ay = n.y;
          sec.appendChild(n); n.x = ax - sec.x; n.y = ay - sec.y;
        }
        made.splice(made.length - rowNodes.length, rowNodes.length, sec);
      }
      y += rowH + ROW_GAP;
    }
    figma.currentPage.selection = made;
    figma.viewport.scrollAndZoomIntoView(made);
    figma.notify('Imported ' + msg.flows.length + ' flow' + (msg.flows.length > 1 ? 's' : '') + ', ' + count + ' screens.');
    figma.ui.postMessage({ type: 'done', flows: msg.flows.length, screens: count });
  } catch (e) {
    figma.ui.postMessage({ type: 'error', message: String(e && e.message || e) });
  }
};

// ---------------------------------------------------------------------------
// Design mode: rebuild a captured screen (figma-capture.js) as editable layers.
// Every icon/image comes from the zip, so nothing is fetched here.
var ASSETS = {}, IMAGE_HASH = {}, FONTS = null, FONT_PICK = {};

async function prepareDesign(assets) {
  ASSETS = assets; IMAGE_HASH = {}; FONT_PICK = {};
  if (!FONTS) {
    FONTS = {};
    var list = await figma.listAvailableFontsAsync();
    list.forEach(function (f) { (FONTS[f.fontName.family] = FONTS[f.fontName.family] || {})[f.fontName.style] = true; });
  }
}

var WEIGHT_NAMES = {
  100: ['Thin', 'Hairline'], 200: ['ExtraLight', 'Extra Light', 'Extralight', 'UltraLight'], 300: ['Light'], 400: ['Regular', 'Normal', 'Book'],
  500: ['Medium'], 600: ['SemiBold', 'Semi Bold', 'Semibold', 'DemiBold'], 700: ['Bold'], 800: ['ExtraBold', 'Extra Bold', 'Extrabold', 'Heavy'], 900: ['Black', 'Heavy']
};
// The app's font is Switzer; if it isn't installed in Figma, Inter stands in.
// Amharic / Tigrinya (Ethiopic script) isn't in Switzer: those runs use Noto Sans Ethiopic (built into Figma).
var ETHIOPIC = /[\u1200-\u139F\u2D80-\u2DDF\uAB00-\uAB2F]/;
function pickFont(f, txt) {
  var eth = ETHIOPIC.test(txt || '');
  var key = f.family + '|' + f.weight + '|' + f.italic + '|' + eth;
  if (FONT_PICK[key]) return FONT_PICK[key];
  var w = Math.min(900, Math.max(100, Math.round(f.weight / 100) * 100));
  var order = [w, w + 100, w - 100, w + 200, w - 200, 400].filter(function (v) { return v >= 100 && v <= 900; });
  var fams = eth ? ['Noto Sans Ethiopic', 'Noto Serif Ethiopic', 'Abyssinica SIL', f.family, 'Inter'] : [f.family, 'Switzer', 'Inter'];
  for (var i = 0; i < fams.length; i++) {
    var styles = FONTS[fams[i]];
    if (!styles) continue;
    for (var j = 0; j < order.length; j++) {
      var names = WEIGHT_NAMES[order[j]];
      for (var k = 0; k < names.length; k++) {
        var st = f.italic ? (order[j] === 400 ? 'Italic' : names[k] + ' Italic') : names[k];
        if (styles[st]) return (FONT_PICK[key] = { family: fams[i], style: st });
      }
    }
  }
  return (FONT_PICK[key] = { family: 'Inter', style: 'Regular' });
}

function rgb(c) { return { r: c.r, g: c.g, b: c.b }; }
function paintsOf(fills) {
  return (fills || []).map(function (f) {
    if (f.type === 'SOLID') return { type: 'SOLID', color: rgb(f.color), opacity: f.color.a };
    if (f.type === 'IMAGE') {
      var a = ASSETS[f.asset];
      if (!a || !a.bytes) return null;
      if (!IMAGE_HASH[f.asset]) IMAGE_HASH[f.asset] = figma.createImage(a.bytes).hash;
      return { type: 'IMAGE', imageHash: IMAGE_HASH[f.asset], scaleMode: 'FILL' };
    }
    // A gradient on a zero-size box comes out with invalid numbers: use its colour flat instead of failing the import.
    var stops = (f.stops || []).filter(function (s) { return s && s.color && isFinite(s.position); });
    var ok = f.transform && f.transform.length === 2 && f.transform.every(function (row) { return row && row.length === 3 && row.every(function (v) { return typeof v === 'number' && isFinite(v); }); });
    if (!stops.length) return null;
    if (!ok || stops.length < 2) { var c = stops[stops.length - 1].color; return { type: 'SOLID', color: rgb(c), opacity: c.a == null ? 1 : c.a }; }
    return { type: f.type, gradientTransform: f.transform, gradientStops: stops.map(function (s) { var c = s.color; return { position: Math.max(0, Math.min(1, s.position)), color: { r: c.r, g: c.g, b: c.b, a: c.a == null ? 1 : c.a } }; }) };
  }).filter(Boolean);
}
function decorate(node, n) {
  if (n.r) { node.topLeftRadius = n.r[0]; node.topRightRadius = n.r[1]; node.bottomRightRadius = n.r[2]; node.bottomLeftRadius = n.r[3]; }
  if (n.stroke) {
    node.strokes = [{ type: 'SOLID', color: rgb(n.stroke.color), opacity: n.stroke.color.a }];
    node.strokeAlign = 'INSIDE';
    var w = n.stroke.w;
    if (w[0] === w[1] && w[1] === w[2] && w[2] === w[3]) node.strokeWeight = w[0];
    else { node.strokeTopWeight = w[0]; node.strokeRightWeight = w[1]; node.strokeBottomWeight = w[2]; node.strokeLeftWeight = w[3]; }
  }
  var fx = (OPTS.shadows ? n.fx || [] : []).map(function (e) {
    return { type: e.type, color: e.color, offset: { x: e.x, y: e.y }, radius: e.blur, spread: e.spread, visible: true, blendMode: 'NORMAL' };
  });
  if (n.bgBlur && OPTS.shadows) fx.push({ type: 'BACKGROUND_BLUR', radius: n.bgBlur, visible: true });   // flat by default: no blur either
  if (fx.length) node.effects = fx;
  if (n.o != null) node.opacity = n.o;
}

async function buildText(n, parent, px, py) {
  var t = figma.createText();
  parent.appendChild(t);
  var fonts = n.runs.map(function (r) { return pickFont(r.style.font, n.chars.slice(r.start, r.end)); });
  var uniq = {};
  fonts.forEach(function (f) { uniq[f.family + '|' + f.style] = f; });
  await Promise.all(Object.keys(uniq).map(function (k) { return figma.loadFontAsync(uniq[k]); }));
  t.fontName = fonts[0];
  t.characters = n.chars;
  n.runs.forEach(function (r, i) {
    if (r.end <= r.start) return;
    t.setRangeFontName(r.start, r.end, fonts[i]);
    t.setRangeFontSize(r.start, r.end, Math.max(1, r.style.size));
    t.setRangeFills(r.start, r.end, [{ type: 'SOLID', color: rgb(r.style.color), opacity: r.style.color.a }]);
    if (r.style.ls) t.setRangeLetterSpacing(r.start, r.end, { value: r.style.ls, unit: 'PIXELS' });
    if (r.style.u || r.style.s) t.setRangeTextDecoration(r.start, r.end, r.style.u ? 'UNDERLINE' : 'STRIKETHROUGH');
  });
  t.lineHeight = { value: n.lh, unit: 'PIXELS' };
  t.textAlignHorizontal = n.align === 'center' ? 'CENTER' : n.align === 'right' ? 'RIGHT' : 'LEFT';
  t.name = n.chars.slice(0, 40);
  // Measure the natural width first (no wrapping), then turn it into a fixed-width,
  // auto-height box at least that wide: lines stay exactly where the browser put them.
  t.textAutoResize = 'WIDTH_AND_HEIGHT';
  var nat = t.width, box = Math.max(nat, n.w), left = n.x - px;
  t.textAutoResize = 'HEIGHT';
  t.resize(Math.max(1, Math.ceil(box + 0.5)), Math.max(1, t.height));
  t.x = n.align === 'center' ? left + n.w / 2 - t.width / 2 : n.align === 'right' ? left + n.w - t.width : left;
  t.y = n.multi ? n.y - py : n.y - py + (n.h - t.height) / 2;
  if (n.o != null && n.o < 1) t.opacity = n.o;
  return t;
}

async function buildNode(n, parent, px, py) {
  if (n.t === 'T') return buildText(n, parent, px, py);
  if (n.t === 'S') {
    var a = ASSETS[n.asset], v = null;
    try { v = a && a.text ? figma.createNodeFromSvg(a.text) : null; } catch (e) { v = null; }
    if (!v) return null;
    parent.appendChild(v);
    v.name = n.n || 'icon';
    v.x = n.x - px; v.y = n.y - py;
    if (Math.abs(v.width - n.w) > 0.5 || Math.abs(v.height - n.h) > 0.5) v.resize(Math.max(0.01, n.w), Math.max(0.01, n.h));
    v.fills = [];
    if (n.clip) v.clipsContent = true;
    if (n.o != null) v.opacity = n.o;
    return v;
  }
  var f = figma.createFrame();
  parent.appendChild(f);
  f.name = n.n || 'frame';
  f.resize(Math.max(0.01, n.w), Math.max(0.01, n.h));
  f.x = n.x - px; f.y = n.y - py;
  f.fills = paintsOf(n.fills);
  f.clipsContent = !!n.clip;
  decorate(f, n);
  // Ticket shape: a mask as the first layer cuts everything above it in this frame
  if (n.mask && ASSETS[n.mask] && ASSETS[n.mask].text) {
    var m = figma.createNodeFromSvg(ASSETS[n.mask].text);
    f.appendChild(m); m.name = 'ticket shape'; m.x = 0; m.y = 0; m.fills = []; m.isMask = true;
  }
  for (var i = 0; i < (n.c || []).length; i++) await buildNode(n.c[i], f, n.x, n.y);
  if (n.tf) {
    if (Math.abs(n.tf.k - 1) > 0.002) f.rescale(n.tf.k);
    var a = n.tf.a * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), hw = f.width / 2, hh = f.height / 2;
    f.relativeTransform = [[co, -si, n.tf.cx - px - co * hw + si * hh], [si, co, n.tf.cy - py - si * hw - co * hh]];
  }
  return f;
}

async function designScreen(flowTitle, index, step) {
  var page = figma.createFrame();
  page.name = flowTitle + ' · ' + (index < 10 ? '0' : '') + index + ' ' + step.label;
  page.resize(step.w || W, step.h || H);
  page.fills = paintsOf(step.tree.fills);
  page.clipsContent = true;
  var kids = step.tree.c || [];
  for (var i = 0; i < kids.length; i++) await buildNode(kids[i], page, 0, 0);
  return page;
}

// ---------------------------------------------------------------------------
// Design system: the app's colours (variables), text styles and one text component per style.
// Everything is found by name first and only added when missing, so running it again never undoes an edit made in Figma.
var DS_PAGE = 'Design System', DS_SET = 'M-PESA Colors', DS_SHEET = 'M-PESA Foundations';
var DS_COLORS = [
  ['Brand/Primary', 'FE353D'], ['Brand/Primary Dark', 'C41520'], ['Brand/Primary Darker', 'A41016'], ['Brand/Primary Tint', 'FFE9EA'], ['Brand/Primary Light', 'FFF1F2'],
  ['Text/Primary', '1C1C21'], ['Text/Secondary', '55555E'], ['Text/Muted', '7C7C87'], ['Text/Disabled', 'A5A5AE'], ['Text/On Primary', 'FFFFFF'],
  ['Surface/Background', 'F5F5F5'], ['Surface/Card', 'FFFFFF'], ['Surface/Field', 'F8F8F9'], ['Surface/Neutral', 'F1F1F4'],
  ['Border/Default', 'E6E6EA'], ['Border/Field', 'EFEFF2'], ['Border/Strong', 'D8D8DE'],
  ['Status/Success', '16A34A'], ['Status/Success Bright', '1FC83B'], ['Status/Success Light', 'E8F9EC'], ['Status/Warning', 'F59E0B'], ['Status/Warning Dark', 'B45309'], ['Status/Warning Light', 'FEF3C7']
];
// name, size, weight, line height %, letter spacing px, colour, sample
var DS_TEXTS = [
  ['Title/Hero', 30, 800, 108, -0.6, 'Text/Primary', 'Activate Term Loan'],
  ['Title/Large', 22, 700, 125, 0, 'Text/Primary', 'You Are Not Eligible'],
  ['Title/Page', 17, 500, 125, 0.3, 'Text/Primary', 'Saving & Credit'],
  ['Title/Card', 17, 700, 125, 0, 'Text/Primary', 'Loan Benefits'],
  ['Title/Section', 15, 600, 125, 0, 'Text/Primary', 'Upcoming Payments'],
  ['Title/List Item', 13.5, 600, 130, 0, 'Text/Primary', '30 Days - Salary Advance'],
  ['Amount/Large', 28, 700, 120, -0.4, 'Text/Primary', '30,000.00'],
  ['Amount/Medium', 16, 700, 125, 0, 'Text/Primary', '5,000.00 ETB'],
  ['Amount/Small', 13.5, 700, 125, 0, 'Text/Primary', '1,530.00 ETB'],
  ['Amount/Row', 12.5, 700, 145, 0, 'Text/Primary', '3,000.00 ETB'],
  ['Body/Large', 14, 400, 130, 0, 'Text/Primary', 'Aster Mequanent'],
  ['Body/Default', 13, 400, 150, 0, 'Text/Secondary', 'Your request is being processed.'],
  ['Body/Small', 12.5, 400, 125, 0, 'Text/Muted', 'Available limit'],
  ['Label/Large', 14, 600, 130, 0, 'Text/Primary', 'Enter Your M-PESA PIN'],
  ['Label/Default', 13, 500, 125, 0, 'Text/Muted', 'Total Savings'],
  ['Label/Menu', 12, 500, 125, 0, 'Text/Primary', 'Term Loan'],
  ['Button/Large', 15, 500, 125, 0, 'Text/On Primary', 'Continue'],
  ['Button/Small', 13, 600, 125, 0, 'Text/On Primary', 'Apply'],
  ['Button/Link', 12.5, 600, 125, 0, 'Brand/Primary', 'See all'],
  ['Button/Keypad', 24, 500, 125, 0, 'Text/Primary', '1234567890'],
  ['Caption/Default', 12, 400, 125, 0, 'Text/Muted', 'Accrued interest'],
  ['Caption/Small', 11, 400, 140, 0, 'Text/Muted', 'Repay in'],
  ['Caption/Badge', 11, 600, 125, 0, 'Brand/Primary', 'Salary Advance']
];
function hexRgb(h) { return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 }; }

async function buildSystem() {
  await prepareDesign({});
  if (!FONTS.Switzer) throw new Error('Switzer is not installed in Figma. Install it (free at fontshare.com), restart Figma and try again.');
  var made = { colors: 0, texts: 0, comps: 0 };

  // Colours
  var sets = await figma.variables.getLocalVariableCollectionsAsync();
  var set = sets.filter(function (c) { return c.name === DS_SET; })[0] || figma.variables.createVariableCollection(DS_SET);
  var vars = {};
  (await figma.variables.getLocalVariablesAsync('COLOR')).forEach(function (v) { if (v.variableCollectionId === set.id) vars[v.name] = v; });
  DS_COLORS.forEach(function (c) {
    if (vars[c[0]]) return;
    var v = vars[c[0]] = figma.variables.createVariable(c[0], set, 'COLOR');
    v.setValueForMode(set.modes[0].modeId, hexRgb(c[1]));
    made.colors++;
  });
  function paint(name) {
    var hex = DS_COLORS.filter(function (c) { return c[0] === name; })[0][1];
    return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: hexRgb(hex) }, 'color', vars[name]);
  }

  // Text styles
  var styles = {};
  (await figma.getLocalTextStylesAsync()).forEach(function (s) { styles[s.name] = s; });
  for (var i = 0; i < DS_TEXTS.length; i++) {
    var d = DS_TEXTS[i], name = 'M-PESA/' + d[0];
    if (styles[name]) { await figma.loadFontAsync(styles[name].fontName); continue; }
    var fn = pickFont({ family: 'Switzer', weight: d[2], italic: false }, '');
    await figma.loadFontAsync(fn);
    var s = styles[name] = figma.createTextStyle();
    s.name = name; s.fontName = fn; s.fontSize = d[1];
    s.lineHeight = { value: d[3], unit: 'PERCENT' };
    s.letterSpacing = { value: d[4], unit: 'PIXELS' };
    made.texts++;
  }

  // The page and its sheet (below whatever is already there)
  var page = figma.root.children.filter(function (p) { return p.name.trim().toLowerCase() === DS_PAGE.toLowerCase(); })[0];
  if (!page) { page = figma.createPage(); page.name = DS_PAGE; }
  await page.loadAsync();
  await figma.setCurrentPageAsync(page);
  var inter = { family: 'Switzer', style: pickFont({ family: 'Switzer', weight: 500, italic: false }, '').style };
  await figma.loadFontAsync(inter);
  function find(parent, name) { return parent.children.filter(function (n) { return n.name === name; })[0]; }
  function box(parent, name, dir, gap) {
    var f = find(parent, name); if (f) return f;
    f = figma.createFrame(); f.name = name; f.fills = [];
    f.layoutMode = dir; f.itemSpacing = gap; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f.clipsContent = false;
    parent.appendChild(f);
    return f;
  }
  function note(parent, chars, size, color) {
    var t = figma.createText(); t.fontName = inter; t.fontSize = size; t.characters = chars; t.fills = [paint(color)];
    t.name = chars; parent.appendChild(t); return t;
  }
  var sheet = find(page, DS_SHEET);
  if (!sheet) {
    var x = startX(), y = startY();
    sheet = box(page, DS_SHEET, 'VERTICAL', 48);
    sheet.fills = [{ type: 'SOLID', color: WHITE }];
    sheet.paddingLeft = sheet.paddingRight = sheet.paddingTop = sheet.paddingBottom = 64; sheet.cornerRadius = 24;
    sheet.x = x; sheet.y = y;
    note(sheet, 'M-PESA Foundations', 32, 'Text/Primary');
  }
  function group(area, name) {
    var a = find(sheet, area) || box(sheet, area, 'VERTICAL', 28);
    if (!find(a, area)) note(a, area, 22, 'Text/Primary');
    var g = find(a, name); if (g) return g;
    g = box(a, name, 'VERTICAL', 14);
    note(g, name, 14, 'Text/Muted');
    return g;
  }

  // Colour swatches, filled with the variables
  DS_COLORS.forEach(function (c) {
    var p = c[0].split('/'), row = box(group('Colors', p[0]), 'Swatches', 'HORIZONTAL', 16);
    if (find(row, p[1])) return;
    var card = box(row, p[1], 'VERTICAL', 6), sw = figma.createRectangle();
    sw.name = 'Swatch'; sw.resize(140, 80); sw.cornerRadius = 14; sw.fills = [paint(c[0])]; sw.strokes = [paint('Border/Default')]; sw.strokeWeight = 1; sw.strokeAlign = 'INSIDE';
    card.appendChild(sw);
    note(card, p[1], 13, 'Text/Primary'); note(card, '#' + c[1], 12, 'Text/Muted');
  });

  // Text components: one per style, with an editable "Text" property
  var have = {};
  page.findAllWithCriteria({ types: ['COMPONENT'] }).forEach(function (n) { have[n.name] = true; });
  for (var j = 0; j < DS_TEXTS.length; j++) {
    var q = DS_TEXTS[j], cname = 'Text/' + q[0];
    if (have[cname]) continue;
    var line = box(group('Typography', q[0].split('/')[0]), q[0].split('/')[1], 'HORIZONTAL', 24);
    line.counterAxisAlignItems = 'CENTER';
    if (!line.children.length) {
      var info = note(line, q[0].split('/')[1] + '  ' + q[1] + ' / ' + q[2], 12, 'Text/Muted');
      info.textAutoResize = 'HEIGHT'; info.resize(170, info.height);
    }
    // white text sits on a red plate so it can be seen
    var host = q[5] === 'Text/On Primary' ? box(line, 'Plate', 'HORIZONTAL', 0) : line;
    if (host !== line) { host.fills = [paint('Brand/Primary')]; host.cornerRadius = 10; host.paddingLeft = host.paddingRight = 16; host.paddingTop = host.paddingBottom = 10; }
    var comp = figma.createComponent();
    comp.name = cname; comp.fills = [];
    comp.layoutMode = 'HORIZONTAL'; comp.primaryAxisSizingMode = 'AUTO'; comp.counterAxisSizingMode = 'AUTO';
    host.appendChild(comp);
    var tx = figma.createText();
    tx.fontName = styles['M-PESA/' + q[0]].fontName; tx.characters = q[6]; tx.name = 'Text';
    comp.appendChild(tx);
    await tx.setTextStyleIdAsync(styles['M-PESA/' + q[0]].id);
    tx.fills = [paint(q[5])];
    tx.componentPropertyReferences = { characters: comp.addComponentProperty('Text', 'TEXT', q[6]) };
    made.comps++;
  }
  figma.currentPage.selection = [sheet];
  figma.viewport.scrollAndZoomIntoView([sheet]);
  figma.notify('Design System ready.');
  return made;
}
