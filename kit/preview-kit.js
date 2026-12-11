/*!
 * Preview Kit 1.0.0
 * Try fonts, colors, corner radius, spacing and text size on any page, live.
 * Opens only with ?preview in the address (or after it was opened once in this tab).
 * One file, no dependencies. Fonts you try load from Google Fonts while the panel is open.
 * https://github.com/Gatori-ai/preview-kit  MIT license. Brought to you by Gatori.ai
 */
(function () {
  'use strict';
  if (window.__previewKit) return;

  var VERSION = '1.0.0';
  var params = new URLSearchParams(location.search);
  var ON_KEY = 'preview-kit:on';
  var STATE_KEY = 'preview-kit:state:' + location.host;
  var wantsOn = params.has('preview') || params.has('pk');
  var wasOn = false;
  try { wasOn = sessionStorage.getItem(ON_KEY) === '1'; } catch (e) {}
  if (params.get('preview') === 'off') {
    try { sessionStorage.removeItem(ON_KEY); sessionStorage.removeItem(STATE_KEY); } catch (e) {}
    return;
  }
  if (!wantsOn && !wasOn && !window.PREVIEW_KIT_FORCE) return;
  try { sessionStorage.setItem(ON_KEY, '1'); } catch (e) {}

  window.__previewKit = { version: VERSION };

  /* ------------------------------------------------------------------ */
  /* Catalog                                                             */
  /* ------------------------------------------------------------------ */

  // [family, category, weights for the Google Fonts request]
  var FONTS = [
    ['Fraunces', 'serif', '400;600;700;900'],
    ['Space Grotesk', 'sans-serif', '400;500;700'],
    ['DM Serif Display', 'serif', '400'],
    ['Plus Jakarta Sans', 'sans-serif', '400;600;700;800'],
    ['Playfair Display', 'serif', '400;600;700;900'],
    ['Cormorant Garamond', 'serif', '400;600;700'],
    ['Instrument Serif', 'serif', '400'],
    ['Archivo', 'sans-serif', '400;600;700;900'],
    ['Sora', 'sans-serif', '400;600;700;800'],
    ['IBM Plex Serif', 'serif', '400;600;700'],
    ['Libre Caslon Text', 'serif', '400;700'],
    ['Outfit', 'sans-serif', '400;600;700;800'],
    ['Unbounded', 'sans-serif', '400;600;700;900'],
    ['Young Serif', 'serif', '400'],
    ['EB Garamond', 'serif', '400;600;700'],
    ['Bodoni Moda', 'serif', '400;600;700;900'],
    ['Familjen Grotesk', 'sans-serif', '400;600;700'],
    ['Schibsted Grotesk', 'sans-serif', '400;600;700;900'],
    ['Lora', 'serif', '400;600;700'],
    ['JetBrains Mono', 'monospace', '400;700'],
    ['Gloock', 'serif', '400'],
    ['Manrope', 'sans-serif', '400;600;700;800'],
    ['DM Sans', 'sans-serif', '400;500;700'],
    ['Instrument Sans', 'sans-serif', '400;600;700'],
    ['Libre Baskerville', 'serif', '400;700'],
    ['Libre Franklin', 'sans-serif', '400;600;700'],
    ['Newsreader', 'serif', '400;600'],
    ['IBM Plex Sans', 'sans-serif', '400;600;700'],
    ['Work Sans', 'sans-serif', '400;600;700'],
    ['Literata', 'serif', '400;600;700'],
    ['Figtree', 'sans-serif', '400;600;700'],
    ['Albert Sans', 'sans-serif', '400;600;700'],
    ['Karla', 'sans-serif', '400;600;700'],
    ['Jost', 'sans-serif', '400;600;700'],
    ['Spectral', 'serif', '400;600;700'],
    ['Source Serif 4', 'serif', '400;600;700'],
    ['Public Sans', 'sans-serif', '400;600;700'],
    ['Hanken Grotesk', 'sans-serif', '400;600;700']
  ];
  var FONT_INFO = {};
  FONTS.forEach(function (f) { FONT_INFO[f[0]] = { cat: f[1], weights: f[2] }; });

  // [heading, body]
  var PAIRS = [
    ['Fraunces', 'DM Sans'],
    ['Plus Jakarta Sans', 'Instrument Sans'],
    ['Space Grotesk', 'DM Sans'],
    ['DM Serif Display', 'Instrument Sans'],
    ['Instrument Serif', 'Instrument Sans'],
    ['Playfair Display', 'Libre Franklin'],
    ['Cormorant Garamond', 'Manrope'],
    ['Archivo', 'Newsreader'],
    ['Sora', 'IBM Plex Sans'],
    ['IBM Plex Serif', 'IBM Plex Sans'],
    ['Libre Caslon Text', 'Work Sans'],
    ['Outfit', 'Literata'],
    ['Unbounded', 'Figtree'],
    ['Young Serif', 'Albert Sans'],
    ['EB Garamond', 'Karla'],
    ['Bodoni Moda', 'Jost'],
    ['Familjen Grotesk', 'Spectral'],
    ['Schibsted Grotesk', 'Source Serif 4'],
    ['Lora', 'Public Sans'],
    ['Gloock', 'Hanken Grotesk'],
    ['Manrope', 'Fraunces'],
    ['JetBrains Mono', 'IBM Plex Sans']
  ];

  var ROLES = ['bg', 'surface', 'text', 'muted', 'accent', 'accent2', 'border', 'onAccent'];
  var ROLE_LABEL = {
    bg: 'Background', surface: 'Surface', text: 'Text', muted: 'Muted text',
    accent: 'Accent', accent2: 'Second accent', border: 'Border', onAccent: 'Text on accent'
  };

  // Each palette: name, light [bg, surface, text, muted, accent, accent2, border], dark [...]
  var PALETTES = [
    ['Paper and Ink', ['#f7f3ea', '#fffdf8', '#1d1b16', '#5c574c', '#c2410c', '#1e3a5f', '#e2dccd'], ['#15130f', '#1f1c17', '#f5efe3', '#b8ae9c', '#f97316', '#93c5fd', '#34302a']],
    ['Forest', ['#f3f5f0', '#ffffff', '#17211b', '#4e5b52', '#2f6b4f', '#b4862b', '#d9e0d6'], ['#0f1712', '#18231c', '#eef3ec', '#a7b5aa', '#5fbf8e', '#e0b75a', '#2a3830']],
    ['Harbor', ['#f4f6f9', '#ffffff', '#0f1c2e', '#4f5d70', '#e4572e', '#1d4e89', '#dbe1ea'], ['#0b1422', '#142033', '#eef2f8', '#a9b4c4', '#ff7a50', '#7fb0ff', '#26344a']],
    ['Terracotta', ['#fbf4ee', '#fffaf6', '#2a1a12', '#6b5345', '#b5492b', '#3f6b5c', '#ecdcd0'], ['#1a120e', '#251a14', '#f8ece4', '#c4ab9c', '#e9734f', '#7fbfa9', '#3a2b22']],
    ['Monochrome', ['#ffffff', '#f5f5f4', '#111111', '#57534e', '#111111', '#78716c', '#e7e5e4'], ['#0a0a0a', '#171717', '#fafafa', '#a8a29e', '#fafafa', '#a8a29e', '#292524']],
    ['Pearl and Lavender', ['#faf8fc', '#ffffff', '#1f1a2b', '#5e566e', '#7c5cbf', '#a8841f', '#e8e2f0'], ['#141019', '#1e1826', '#f4f0fa', '#b3a9c4', '#b9a0f0', '#e6c65a', '#2f2738']],
    ['Gold on Black', ['#fbf9f3', '#ffffff', '#16140f', '#5b564a', '#94701a', '#2c2c2c', '#e9e3d3'], ['#0c0b09', '#17150f', '#f6f1e4', '#b5ab95', '#d4a937', '#e8e2d2', '#2b271e']],
    ['Clay and Sage', ['#f6f2ec', '#fffdf9', '#2b2622', '#6a625a', '#5f6f34', '#b0573a', '#e5ddd2'], ['#161411', '#211e1a', '#f2ede6', '#b5aca1', '#b3c582', '#e08c6a', '#36312b']],
    ['Ocean', ['#f2f8f9', '#ffffff', '#0d2326', '#4a6366', '#0e6f78', '#c7801d', '#d3e5e7'], ['#081a1c', '#0f2629', '#e9f5f6', '#9fbcbf', '#3cc3cf', '#f6b860', '#1f3a3d']],
    ['Signal Red', ['#fafafa', '#ffffff', '#141414', '#555555', '#c62a1e', '#141414', '#e5e5e5'], ['#111111', '#1b1b1b', '#f5f5f5', '#a3a3a3', '#ff5a4e', '#f5f5f5', '#2e2e2e']],
    ['Rose', ['#fdf6f7', '#ffffff', '#2a1519', '#6e555a', '#be3455', '#2f5d62', '#f0dde1'], ['#1a0f12', '#26171b', '#f9ecef', '#c5a9b0', '#f0708f', '#7cc3c9', '#3a2429']],
    ['Electric Lime', ['#f7f8f3', '#ffffff', '#16180f', '#565a4a', '#4d7c0f', '#1f2937', '#e3e6d8'], ['#101210', '#191c18', '#f1f5ec', '#a9b1a0', '#b5f23d', '#e5e7eb', '#2a2f27']],
    ['Sand and Sky', ['#f8f5ef', '#ffffff', '#1c232b', '#5a636d', '#2a68ad', '#b87a22', '#e6e0d4'], ['#12161b', '#1b2128', '#eef2f6', '#a7b1bc', '#6aa8f0', '#f0b35a', '#2a323b']]
  ];

  /* ------------------------------------------------------------------ */
  /* Color helpers                                                       */
  /* ------------------------------------------------------------------ */

  var probeCanvas = document.createElement('canvas');
  probeCanvas.width = probeCanvas.height = 1;
  var probeCtx = probeCanvas.getContext('2d', { willReadFrequently: true });

  function hex2(n) { var s = Math.round(n).toString(16); return s.length === 1 ? '0' + s : s; }
  function rgbToHex(r, g, b) { return '#' + hex2(r) + hex2(g) + hex2(b); }

  // Any CSS color string -> {hex, a} or null. Uses canvas so oklch, lab, named colors all work.
  function toHex(value) {
    if (!value) return null;
    var v = String(value).trim();
    if (!v || v === 'transparent' || v === 'none') return null;
    var m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
    if (m) {
      var a = m[4] == null ? 1 : (m[4].slice(-1) === '%' ? parseFloat(m[4]) / 100 : parseFloat(m[4]));
      return { hex: rgbToHex(+m[1], +m[2], +m[3]), a: a };
    }
    if (!window.CSS || !CSS.supports('color', v)) return null;
    probeCtx.clearRect(0, 0, 1, 1);
    probeCtx.fillStyle = '#000';
    probeCtx.fillStyle = v;
    probeCtx.fillRect(0, 0, 1, 1);
    var d = probeCtx.getImageData(0, 0, 1, 1).data;
    if (d[3] === 0) return null;
    return { hex: rgbToHex(d[0], d[1], d[2]), a: d[3] / 255 };
  }

  function hexToRgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function luminance(h) {
    var c = hexToRgb(h).map(function (x) {
      x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  function saturation(h) {
    var c = hexToRgb(h), mx = Math.max.apply(0, c), mn = Math.min.apply(0, c);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function distance(a, b) {
    var x = hexToRgb(a), y = hexToRgb(b);
    return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]);
  }
  function hexToHsl(h) {
    var c = hexToRgb(h).map(function (x) { return x / 255; });
    var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    var l = (mx + mn) / 2, s = 0, hue = 0, d = mx - mn;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === c[0]) hue = (c[1] - c[2]) / d + (c[1] < c[2] ? 6 : 0);
      else if (mx === c[1]) hue = (c[2] - c[0]) / d + 2;
      else hue = (c[0] - c[1]) / d + 4;
      hue *= 60;
    }
    return [Math.round(hue * 10) / 10, Math.round(s * 1000) / 10, Math.round(l * 1000) / 10];
  }
  function hslToHex(hh, ss, ll) {
    var s = ss / 100, l = ll / 100, k = function (n) { return (n + hh / 30) % 12; };
    var a = s * Math.min(l, 1 - l);
    var f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
  }
  function onAccentFor(accent) {
    return contrast(accent, '#ffffff') >= contrast(accent, '#111111') ? '#ffffff' : '#111111';
  }

  // HSL triplets such as "220 14% 96%", the way many component themes write colors
  var TRIPLET = /^(-?[\d.]+)(?:deg)?\s+([\d.]+)%\s+([\d.]+)%$/;

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */

  var DEFAULT_STATE = {
    head: '', body: '', headWeight: 0, textScale: 1,
    palette: -1, dark: false, colors: {}, radius: 1, space: 1
  };
  var state = JSON.parse(JSON.stringify(DEFAULT_STATE));

  var SAFE_FONT = /^[A-Za-z0-9 ]{1,40}$/;
  var SAFE_HEX = /^#[0-9a-f]{6}$/;
  var SAFE_KEY = /^(--[A-Za-z0-9_-]{1,80}|#[0-9a-f]{6})$/;

  function clamp(n, lo, hi, dflt) {
    n = Number(n);
    if (!isFinite(n)) return dflt;
    return Math.min(hi, Math.max(lo, n));
  }

  function sanitize(raw) {
    var s = JSON.parse(JSON.stringify(DEFAULT_STATE));
    if (!raw || typeof raw !== 'object') return s;
    if (typeof raw.head === 'string' && SAFE_FONT.test(raw.head)) s.head = raw.head;
    if (typeof raw.body === 'string' && SAFE_FONT.test(raw.body)) s.body = raw.body;
    s.headWeight = Math.round(clamp(raw.headWeight, 0, 900, 0) / 100) * 100;
    s.textScale = clamp(raw.textScale, 0.8, 1.3, 1);
    s.palette = Math.round(clamp(raw.palette, -1, PALETTES.length - 1, -1));
    s.dark = raw.dark === true;
    s.radius = clamp(raw.radius, 0, 2.5, 1);
    s.space = clamp(raw.space, 0.5, 1.8, 1);
    if (raw.colors && typeof raw.colors === 'object') {
      Object.keys(raw.colors).slice(0, 200).forEach(function (k) {
        var v = String(raw.colors[k]).toLowerCase();
        if (SAFE_KEY.test(k) && SAFE_HEX.test(v)) s.colors[k] = v;
      });
    }
    return s;
  }

  function encodeState(s) {
    var json = JSON.stringify(s);
    return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeState(str) {
    try {
      str = str.replace(/-/g, '+').replace(/_/g, '/');
      while (str.length % 4) str += '=';
      return sanitize(JSON.parse(decodeURIComponent(escape(atob(str)))));
    } catch (e) { return null; }
  }

  function loadState() {
    if (params.get('pk')) {
      var fromUrl = decodeState(params.get('pk'));
      if (fromUrl) return fromUrl;
    }
    try {
      var saved = sessionStorage.getItem(STATE_KEY);
      if (saved) return sanitize(JSON.parse(saved));
    } catch (e) {}
    return sanitize({});
  }
  function saveState() {
    try { sessionStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /* Page scan                                                           */
  /* ------------------------------------------------------------------ */

  var host; // panel host element, excluded from scans
  var scan = {
    mode: 'remap',      // 'vars' when the page defines color variables, else 'remap'
    vars: [],           // [{name, selectors, format, original, role}]
    colors: [],         // remap mode: [{hex, weight, kinds, role}]
    headFamily: '', bodyFamily: '', sameFamily: false, bodyPx: 16,
    spaceVars: [], radiusVars: []
  };

  function ownNode(el) { return host && (el === host || host.contains(el)); }

  function primaryFamily(stack) {
    return (stack || '').split(',')[0].replace(/["']/g, '').trim();
  }

  function eachStyleRule(cb) {
    var sheets = Array.prototype.slice.call(document.styleSheets);
    function walk(rules) {
      for (var i = 0; i < rules.length; i++) {
        var r = rules[i];
        if (r.style && r.selectorText) cb(r);
        if (r.cssRules) { try { walk(r.cssRules); } catch (e) {} }
      }
    }
    sheets.forEach(function (sh) {
      if (sh.ownerNode && sh.ownerNode.id === 'preview-kit-style') return;
      try { walk(sh.cssRules); } catch (e) { /* cross-origin sheet */ }
    });
  }

  function guessRole(name) {
    var n = name.toLowerCase();
    if (/(primary|accent|brand|cta).*(foreground|fg|text|contrast|ink)|on-(primary|accent|brand)/.test(n)) return 'onAccent';
    if (/border|line|rule|divider|stroke|outline|input|ring|hairline/.test(n)) return 'border';
    if (/muted|subtle|secondary-text|text-2|text-secondary|dim|soft|faint|gray|grey|meta/.test(n)) return 'muted';
    if (/surface|card|panel|elevated|popover|sheet|raised|bg-2|bg-alt|alt-bg|well/.test(n)) return 'surface';
    if (/secondary|tertiary|accent-?2|highlight-2/.test(n)) return 'accent2';
    if (/accent|primary|brand|highlight|cta|link|gold|signal/.test(n)) return 'accent';
    if (/foreground|text|fg|ink|copy|heading|title|body-color|^--color$/.test(n)) return 'text';
    if (/(^|-)(bg|background|base|canvas|paper|page|backdrop)(-|$)/.test(n)) return 'bg';
    return '';
  }

  function scanVars() {
    var found = {};
    eachStyleRule(function (rule) {
      var st = rule.style;
      for (var i = 0; i < st.length; i++) {
        var prop = st[i];
        if (prop.indexOf('--') !== 0) continue;
        var raw = st.getPropertyValue(prop).trim();
        if (!found[prop]) found[prop] = { name: prop, selectors: [], raw: raw };
        if (found[prop].selectors.indexOf(rule.selectorText) < 0 && found[prop].selectors.length < 12) {
          found[prop].selectors.push(rule.selectorText);
        }
      }
    });
    var rootStyle = getComputedStyle(document.documentElement);
    var bodyStyle = getComputedStyle(document.body);
    Object.keys(found).forEach(function (name) {
      var v = found[name];
      var value = (rootStyle.getPropertyValue(name) || bodyStyle.getPropertyValue(name) || v.raw).trim();
      var lname = name.toLowerCase();
      var tm = value.match(TRIPLET);
      if (tm) {
        var hx = hslToHex(+tm[1], +tm[2], +tm[3]);
        scan.vars.push({ name: name, selectors: v.selectors, format: 'triplet', original: hx, role: guessRole(name) });
        return;
      }
      var c = value.indexOf('var(') < 0 ? toHex(value) : null;
      if (c && !/shadow|gradient/.test(lname)) {
        scan.vars.push({ name: name, selectors: v.selectors, format: 'color', original: c.hex, alpha: c.a, role: guessRole(name) });
        return;
      }
      var len = value.match(/^(-?[\d.]+)(px|rem|em)$/);
      if (len) {
        if (/radius|rounded|corner/.test(lname)) scan.radiusVars.push({ name: name, selectors: v.selectors, n: +len[1], unit: len[2] });
        else if (/space|spacing|gap|gutter|pad|section|^--s-?\d|^--sp-/.test(lname)) scan.spaceVars.push({ name: name, selectors: v.selectors, n: +len[1], unit: len[2] });
      }
    });
    if (scan.vars.length >= 3) scan.mode = 'vars';
  }

  // Walks the page once, records original fonts, sizes, radius, spacing and colors,
  // and tags elements with data attributes the kit stylesheet targets.
  var colorIndex = {};
  function colorSlot(hex, weight, kind) {
    var key = hex;
    if (colorIndex[key] == null) {
      // merge near-identical colors
      for (var i = 0; i < scan.colors.length; i++) {
        if (distance(scan.colors[i].hex, hex) <= 6) { colorIndex[key] = i; break; }
      }
      if (colorIndex[key] == null) {
        colorIndex[key] = scan.colors.length;
        scan.colors.push({ hex: hex, weight: 0, kinds: {}, role: '' });
      }
    }
    var slot = scan.colors[colorIndex[key]];
    slot.weight += weight;
    slot.kinds[kind] = (slot.kinds[kind] || 0) + weight;
    return colorIndex[key];
  }

  function hasOwnText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
    }
    return false;
  }

  var MAX_ELEMENTS = 6000;
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, META: 1, LINK: 1, HEAD: 1, TITLE: 1, svg: 1, SVG: 1, PATH: 1, path: 1 };
  var SECTION_SEL = 'section, header, footer, main > div, [class*="section"], [class*="hero"]';

  function detectFamilies() {
    var bodyCs = getComputedStyle(document.body);
    scan.bodyFamily = bodyCs.fontFamily;
    scan.bodyPx = parseFloat(bodyCs.fontSize) || 16;
    var p = document.querySelector('main p, article p, p');
    if (p && !ownNode(p)) scan.bodyFamily = getComputedStyle(p).fontFamily;
    var h = document.querySelector('h1, h2, h3');
    scan.headFamily = h ? getComputedStyle(h).fontFamily : scan.bodyFamily;
    scan.sameFamily = scan.headFamily === scan.bodyFamily;
  }

  function tagElement(el, collect) {
    if (SKIP_TAGS[el.tagName] || ownNode(el) || el.closest('svg')) return;
    var cs = getComputedStyle(el);
    if (cs.display === 'none') return;
    var fam = cs.fontFamily;
    var isMono = /mono|courier|consolas|menlo/i.test(primaryFamily(fam));
    var isIcon = /icon|symbol|awesome|material/i.test(fam) || /icon|fa-|material-symbols/i.test(el.className && el.className.baseVal == null ? el.className : '');
    var text = hasOwnText(el);

    if (!isMono && !isIcon) {
      var isHeadingTag = /^H[1-6]$/.test(el.tagName);
      if (scan.sameFamily) {
        if (fam === scan.bodyFamily) {
          var big = parseFloat(cs.fontSize) >= Math.max(24, scan.bodyPx * 1.5) && text;
          el.setAttribute('data-pk-f', isHeadingTag || big ? 'h' : 'b');
        }
      } else if (fam === scan.headFamily) {
        el.setAttribute('data-pk-f', 'h');
      } else if (fam === scan.bodyFamily) {
        el.setAttribute('data-pk-f', 'b');
      }
    }

    if (text) el.setAttribute('data-pk-s', String(Math.round(parseFloat(cs.fontSize) * 2) / 2));

    var rad = parseFloat(cs.borderTopLeftRadius);
    if (rad > 0 && cs.borderTopLeftRadius.indexOf('%') < 0) el.setAttribute('data-pk-r', String(Math.round(rad)));

    if (el.matches && el.matches(SECTION_SEL)) {
      var pt = Math.round(parseFloat(cs.paddingTop)), pb = Math.round(parseFloat(cs.paddingBottom));
      if (pt >= 16 || pb >= 16) el.setAttribute('data-pk-p', pt + '-' + pb);
    }

    if (scan.mode === 'remap') {
      var rect = el.getBoundingClientRect();
      var area = Math.min(rect.width * rect.height, 2000000);
      var bg = toHex(cs.backgroundColor);
      if (bg && bg.a > 0.5) {
        var bi = collect ? colorSlot(bg.hex, area / 1000 + 1, 'bg') : findSlot(bg.hex);
        if (bi != null) el.setAttribute('data-pk-bg', String(bi));
      }
      if (text) {
        var fg = toHex(cs.color);
        if (fg) {
          var len = 0;
          for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) len += n.nodeValue.trim().length;
          var fi = collect ? colorSlot(fg.hex, len / 4 + 1, 'text') : findSlot(fg.hex);
          if (fi != null) el.setAttribute('data-pk-c', String(fi));
        }
      }
      if (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0) {
        var bd = toHex(parseFloat(cs.borderTopWidth) > 0 ? cs.borderTopColor : cs.borderBottomColor);
        if (bd && bd.a > 0.3) {
          var di = collect ? colorSlot(bd.hex, 2, 'border') : findSlot(bd.hex);
          if (di != null) el.setAttribute('data-pk-bd', String(di));
        }
      }
    }
  }

  function findSlot(hex) {
    if (colorIndex[hex] != null) return colorIndex[hex];
    for (var i = 0; i < scan.colors.length; i++) if (distance(scan.colors[i].hex, hex) <= 6) return i;
    return null;
  }

  function tagTree(root, collect) {
    var count = 0;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    var el = root.nodeType === 1 ? root : walker.nextNode();
    while (el && count < MAX_ELEMENTS) {
      tagElement(el, collect);
      count++;
      el = walker.nextNode();
    }
  }

  function assignRemapRoles() {
    // Remap mode: keep the 10 most used colors and give each a role by how it is used
    // and how it contrasts with the page background.
    var list = scan.colors.map(function (c, i) { c.index = i; return c; });
    list.sort(function (a, b) { return b.weight - a.weight; });
    var top = list.slice(0, 10);
    var mainKind = function (c) {
      return Object.keys(c.kinds).sort(function (a, b) { return c.kinds[b] - c.kinds[a]; })[0];
    };
    var bgs = top.filter(function (c) { return c.kinds.bg; }).sort(function (a, b) { return b.kinds.bg - a.kinds.bg; });
    var bg = bgs[0];
    if (bg) bg.role = 'bg';
    var bgHex = bg ? bg.hex : '#ffffff';
    var accents = 0;
    top.forEach(function (c) {
      if (c === bg) return;
      var kind = mainKind(c);
      var cr = contrast(c.hex, bgHex);
      if (saturation(c.hex) > 0.35 && luminance(c.hex) > 0.01) {
        c.role = accents === 0 ? 'accent' : (accents === 1 ? 'accent2' : '');
        accents++;
      } else if (kind === 'text') {
        c.role = cr >= 7 ? 'text' : (cr >= 2 ? 'muted' : '');
      } else if (kind === 'bg') {
        c.role = cr < 1.6 ? 'surface' : '';
      } else if (kind === 'border') {
        c.role = 'border';
      }
    });
    scan.visibleColors = top.sort(function (a, b) { return a.index - b.index; });
  }

  function runScan() {
    scanVars();
    detectFamilies();
    tagElement(document.documentElement, true);
    tagTree(document.body, true);
    if (scan.mode === 'remap') assignRemapRoles();
  }

  /* ------------------------------------------------------------------ */
  /* Apply                                                               */
  /* ------------------------------------------------------------------ */

  var styleEl, fontLink;

  function fontStack(name) {
    var info = FONT_INFO[name];
    var cat = info ? info.cat : 'sans-serif';
    return "'" + name + "', " + cat;
  }

  function fontHref(names) {
    var fams = [], seen = {};
    names.forEach(function (n) {
      if (!n || seen[n]) return;
      seen[n] = 1;
      var info = FONT_INFO[n];
      fams.push('family=' + n.replace(/ /g, '+') + (info ? ':wght@' + info.weights : ''));
    });
    if (!fams.length) return '';
    return 'https://fonts.googleapis.com/css2?' + fams.join('&') + '&display=swap';
  }

  function loadFonts(names, id) {
    var href = fontHref(names);
    var link = document.getElementById(id);
    if (!href) { if (link) link.remove(); return; }
    if (!link) {
      link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.getAttribute('href') !== href) link.setAttribute('href', href);
  }

  // Resolved color for each key after palette + manual overrides.
  function resolvedColors() {
    var out = {};
    var pal = state.palette >= 0 ? PALETTES[state.palette][state.dark ? 2 : 1] : null;
    var roleColor = function (role) {
      if (!pal) return null;
      var idx = ROLES.indexOf(role);
      if (role === 'onAccent') return onAccentFor(pal[4]);
      return idx >= 0 && idx < 7 ? pal[idx] : null;
    };
    if (scan.mode === 'vars') {
      scan.vars.forEach(function (v) {
        var c = state.colors[v.name] || roleColor(v.role);
        if (c && c !== v.original) out[v.name] = c;
      });
    } else {
      (scan.visibleColors || []).forEach(function (c) {
        var nc = state.colors[c.hex] || roleColor(c.role);
        if (nc && nc !== c.hex) out[c.hex] = nc;
      });
    }
    return out;
  }

  function cssFor(forExport) {
    var css = [];
    var imp = '!important';
    // Fonts
    if (state.head) {
      css.push('[data-pk-f="h"], [data-pk-f="h"]::before, [data-pk-f="h"]::after { font-family: ' + fontStack(state.head) + ' ' + imp + '; }');
    }
    if (state.body) {
      css.push('[data-pk-f="b"], [data-pk-f="b"]::before, [data-pk-f="b"]::after { font-family: ' + fontStack(state.body) + ' ' + imp + '; }');
    }
    if (state.headWeight) css.push('[data-pk-f="h"] { font-weight: ' + state.headWeight + ' ' + imp + '; }');

    // Text size
    if (state.textScale !== 1) {
      var sizes = {};
      document.querySelectorAll('[data-pk-s]').forEach(function (el) { sizes[el.getAttribute('data-pk-s')] = 1; });
      Object.keys(sizes).forEach(function (s) {
        css.push('[data-pk-s="' + s + '"] { font-size: ' + (Math.round(parseFloat(s) * state.textScale * 10) / 10) + 'px ' + imp + '; }');
      });
    }

    // Radius
    if (state.radius !== 1) {
      var radii = {};
      document.querySelectorAll('[data-pk-r]').forEach(function (el) { radii[el.getAttribute('data-pk-r')] = 1; });
      Object.keys(radii).forEach(function (r) {
        var n = +r;
        if (n >= 400) return; // pills stay pills
        css.push('[data-pk-r="' + r + '"] { border-radius: ' + Math.round(n * state.radius) + 'px ' + imp + '; }');
      });
      scan.radiusVars.forEach(function (v) {
        css.push(v.selectors.join(', ') + ' { ' + v.name + ': ' + (Math.round(v.n * state.radius * 100) / 100) + v.unit + ' ' + imp + '; }');
      });
    }

    // Section spacing
    if (state.space !== 1) {
      var pads = {};
      document.querySelectorAll('[data-pk-p]').forEach(function (el) { pads[el.getAttribute('data-pk-p')] = 1; });
      Object.keys(pads).forEach(function (p) {
        var parts = p.split('-');
        css.push('[data-pk-p="' + p + '"] { padding-top: ' + Math.round(+parts[0] * state.space) + 'px ' + imp + '; padding-bottom: ' + Math.round(+parts[1] * state.space) + 'px ' + imp + '; }');
      });
      scan.spaceVars.forEach(function (v) {
        css.push(v.selectors.join(', ') + ' { ' + v.name + ': ' + (Math.round(v.n * state.space * 100) / 100) + v.unit + ' ' + imp + '; }');
      });
    }

    // Colors
    var cols = resolvedColors();
    if (scan.mode === 'vars') {
      var bySel = {};
      scan.vars.forEach(function (v) {
        if (!cols[v.name]) return;
        var val = cols[v.name];
        if (v.format === 'triplet') { var hsl = hexToHsl(val); val = hsl[0] + ' ' + hsl[1] + '% ' + hsl[2] + '%'; }
        v.selectors.concat([':root']).forEach(function (sel) {
          (bySel[sel] = bySel[sel] || []).push(v.name + ': ' + val + ' ' + imp);
        });
      });
      Object.keys(bySel).forEach(function (sel) {
        var seen = {};
        var decls = bySel[sel].filter(function (d) { if (seen[d]) return false; seen[d] = 1; return true; });
        css.push(sel + ' { ' + decls.join('; ') + '; }');
      });
    } else {
      (scan.visibleColors || []).forEach(function (c) {
        var nc = cols[c.hex];
        if (!nc) return;
        var i = c.index;
        css.push('[data-pk-bg="' + i + '"] { background-color: ' + nc + ' ' + imp + '; }');
        css.push('[data-pk-c="' + i + '"] { color: ' + nc + ' ' + imp + '; }');
        css.push('[data-pk-bd="' + i + '"] { border-color: ' + nc + ' ' + imp + '; }');
      });
    }
    return css.join('\n');
  }

  var applyQueued = false;
  function apply() {
    if (applyQueued) return;
    applyQueued = true;
    requestAnimationFrame(function () {
      applyQueued = false;
      loadFonts([state.head, state.body], 'preview-kit-fonts');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'preview-kit-style';
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = cssFor(false);
      saveState();
      if (ui) ui.refresh();
    });
  }

  function setOriginal(on) {
    if (styleEl) styleEl.disabled = on;
    if (host) host.classList.toggle('pk-comparing', on);
  }

  /* ------------------------------------------------------------------ */
  /* Exports                                                             */
  /* ------------------------------------------------------------------ */

  function shareUrl() {
    var u = new URL(location.href);
    u.searchParams.delete('pk');
    u.searchParams.set('preview', '');
    u.searchParams.set('pk', encodeState(state));
    return u.toString().replace('preview=&', 'preview&');
  }

  function pageAddress() { return location.href.split(/[?#]/)[0]; }

  function exportCss() {
    var lines = ['/* Preview Kit choices for ' + pageAddress() + ' */'];
    var href = fontHref([state.head, state.body]);
    if (href) lines.push('/* Add to <head>: <link rel="stylesheet" href="' + href + '"> */');
    if (state.head) lines.push('h1, h2, h3, h4, h5, h6 { font-family: ' + fontStack(state.head) + ';' + (state.headWeight ? ' font-weight: ' + state.headWeight + ';' : '') + ' }');
    else if (state.headWeight) lines.push('h1, h2, h3, h4, h5, h6 { font-weight: ' + state.headWeight + '; }');
    if (state.body) lines.push('body { font-family: ' + fontStack(state.body) + '; }');
    var cols = resolvedColors();
    if (scan.mode === 'vars') {
      var decl = scan.vars.filter(function (v) { return cols[v.name]; }).map(function (v) {
        var val = cols[v.name];
        if (v.format === 'triplet') { var hsl = hexToHsl(val); val = hsl[0] + ' ' + hsl[1] + '% ' + hsl[2] + '%'; }
        return '  ' + v.name + ': ' + val + ';';
      });
      if (decl.length) lines.push(':root {\n' + decl.join('\n') + '\n}');
    } else {
      Object.keys(cols).forEach(function (k) { lines.push('/* replace ' + k + ' with ' + cols[k] + ' */'); });
    }
    if (state.radius !== 1) lines.push('/* corner radius: multiply every border-radius by ' + state.radius + ' */');
    if (state.space !== 1) lines.push('/* section spacing: multiply section padding by ' + state.space + ' */');
    if (state.textScale !== 1) lines.push('/* text size: multiply every font-size by ' + state.textScale + ' */');
    return lines.join('\n');
  }

  function exportNote() {
    var out = [
      'Preview Kit settings for ' + pageAddress(),
      'Make these permanent in the source of this page. The steps are in AGENTS.md in the Preview Kit folder, under "Make the look permanent".'
    ];
    var first = out.length;
    if (state.head) out.push('- Heading font: ' + state.head + ' (Google Fonts), replacing ' + primaryFamily(scan.headFamily) + '.');
    if (state.headWeight) out.push('- Heading weight: ' + state.headWeight + '.');
    if (state.body) out.push('- Body font: ' + state.body + ' (Google Fonts), replacing ' + primaryFamily(scan.bodyFamily) + '.');
    if (state.palette >= 0) out.push('- Palette: ' + PALETTES[state.palette][0] + ' (' + (state.dark ? 'dark' : 'light') + ').');
    var cols = resolvedColors();
    if (scan.mode === 'vars') {
      scan.vars.forEach(function (v) { if (cols[v.name]) out.push('- ' + v.name + ': ' + cols[v.name] + ' (was ' + v.original + ').'); });
    } else {
      Object.keys(cols).forEach(function (k) { out.push('- Color ' + k + ' becomes ' + cols[k] + '.'); });
    }
    if (state.textScale !== 1) out.push('- Text size: ' + Math.round(state.textScale * 100) + '% of the current sizes.');
    var scaled = function (v, k) { return v.name + ': ' + (Math.round(v.n * k * 100) / 100) + v.unit + ' (was ' + v.n + v.unit + ')'; };
    if (state.radius !== 1) {
      out.push('- Corner radius: ' + Math.round(state.radius * 100) + '% of the current radius.');
      scan.radiusVars.forEach(function (v) { out.push('  - ' + scaled(v, state.radius) + '.'); });
    }
    if (state.space !== 1) {
      out.push('- Section spacing: ' + Math.round(state.space * 100) + '% of the current padding.');
      scan.spaceVars.forEach(function (v) { out.push('  - ' + scaled(v, state.space) + '.'); });
    }
    if (out.length === first) out.push('- No changes yet.');
    out.push('Preview link: ' + shareUrl());
    return out.join('\n');
  }

  function copy(text, btn) {
    var done = function () {
      var old = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(function () { btn.textContent = old; }, 1400);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  /* ------------------------------------------------------------------ */
  /* Panel                                                               */
  /* ------------------------------------------------------------------ */

  var ui = null;

  var PANEL_CSS = [
    ':host { all: initial; }',
    '* { box-sizing: border-box; }',
    '.pk { position: fixed; right: 16px; bottom: 16px; width: 340px; max-height: min(640px, calc(100vh - 32px)); display: flex; flex-direction: column;',
    '  background: #16161a; color: #ececf1; border: 1px solid #2c2c33; border-radius: 14px; box-shadow: 0 18px 50px rgba(0,0,0,.45);',
    '  font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; overflow: hidden; z-index: 2147483647; }',
    '.pk.min { width: auto; max-height: none; }',
    '.pk.min .body, .pk.min .tabs { display: none; }',
    '.head { display: flex; align-items: center; gap: 6px; padding: 10px 10px 10px 14px; border-bottom: 1px solid #2c2c33; cursor: move; user-select: none; }',
    '.title { font-weight: 700; flex: 1; font-size: 14px; letter-spacing: .01em; }',
    'button { font: inherit; color: inherit; background: #24242b; border: 1px solid #34343c; border-radius: 8px; padding: 6px 10px; cursor: pointer; }',
    'button:hover { background: #2e2e36; }',
    'button.primary { background: #ececf1; color: #16161a; border-color: #ececf1; font-weight: 600; }',
    'button.icon { padding: 4px 9px; }',
    '.tabs { display: flex; gap: 4px; padding: 8px 10px 0; }',
    '.tabs button { flex: 1; border-radius: 8px 8px 0 0; border-bottom: none; background: transparent; color: #b4b4be; }',
    '.tabs button.on { background: #24242b; color: #fff; }',
    '.body { overflow: auto; padding: 12px 14px 16px; border-top: 1px solid #2c2c33; }',
    'label { display: block; font-size: 12px; font-weight: 600; color: #c4c4ce; margin: 12px 0 6px; }',
    'label:first-child { margin-top: 0; }',
    'select, input[type=text] { width: 100%; font: inherit; color: #ececf1; background: #1e1e24; border: 1px solid #34343c; border-radius: 8px; padding: 7px 8px; }',
    'input[type=range] { width: 100%; accent-color: #ececf1; }',
    '.row { display: flex; gap: 8px; align-items: center; }',
    '.row > * { flex: 1; }',
    '.val { flex: 0 0 52px; text-align: right; color: #c4c4ce; font-variant-numeric: tabular-nums; }',
    '.pairs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }',
    '.pair { text-align: left; padding: 8px 9px; line-height: 1.2; }',
    '.pair .h { font-size: 17px; display: block; }',
    '.pair .b { font-size: 11px; color: #b4b4be; display: block; margin-top: 3px; }',
    '.pair.on, .pal.on { outline: 2px solid #ececf1; outline-offset: -2px; }',
    '.pals { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }',
    '.pal { text-align: left; padding: 7px 8px; font-size: 12px; }',
    '.dots { display: flex; gap: 3px; margin-bottom: 5px; }',
    '.dots i { width: 16px; height: 16px; border-radius: 50%; border: 1px solid rgba(255,255,255,.18); display: block; }',
    '.seg { display: flex; gap: 4px; }',
    '.seg button { flex: 1; }',
    '.seg button.on { background: #ececf1; color: #16161a; }',
    '.swatch { display: flex; align-items: center; gap: 8px; padding: 5px 0; border-bottom: 1px solid #24242b; }',
    '.swatch input[type=color] { width: 34px; height: 26px; padding: 0; border: 1px solid #34343c; border-radius: 6px; background: none; cursor: pointer; flex: 0 0 34px; }',
    '.swatch .nm { flex: 1; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.swatch select { flex: 0 0 108px; width: 108px; font-size: 12px; padding: 4px 6px; }',
    '.note { font-size: 12px; color: #a9a9b4; margin: 8px 0 0; }',
    '.stack > button { width: 100%; margin-top: 8px; text-align: left; }',
    '.hold.on { background: #ececf1; color: #16161a; }',
    '.foot { padding: 10px 14px; border-top: 1px solid #2c2c33; display: flex; gap: 8px; align-items: center; }',
    '.foot button { flex: 0 0 auto; }',
    '.foot span { font-size: 12px; color: #a9a9b4; line-height: 1.3; }',
    '.pk.min .foot { display: none; }',
    ':host(.pk-comparing) .pk { opacity: .35; }',
    '@media (max-width: 600px) { .pk { left: 8px; right: 8px; bottom: 8px; width: auto; max-height: 62vh; } }'
  ].join('\n');

  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') el.textContent = attrs[k];
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), attrs[k]);
      else if (k === 'style') el.style.cssText = attrs[k];
      else el.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }

  function buildPanel() {
    host = document.createElement('preview-kit');
    host.setAttribute('data-preview-kit', VERSION);
    var root = host.attachShadow({ mode: 'open' });
    root.appendChild(h('style', { text: PANEL_CSS }));

    var tab = 'fonts';
    var body = h('div', { class: 'body' });
    var tabsEl = h('div', { class: 'tabs' });
    var panel = h('div', { class: 'pk', role: 'dialog', 'aria-label': 'Preview Kit' });

    var holdBtn = h('button', { class: 'hold', title: 'Hold to see the original page', text: 'Original' });
    var startHold = function (e) { e.preventDefault(); setOriginal(true); holdBtn.classList.add('on'); };
    var endHold = function () { setOriginal(false); holdBtn.classList.remove('on'); };
    holdBtn.addEventListener('pointerdown', startHold);
    holdBtn.addEventListener('pointerup', endHold);
    holdBtn.addEventListener('pointerleave', endHold);

    var minBtn = h('button', { class: 'icon', title: 'Minimize', text: '_', onclick: function () {
      panel.classList.toggle('min');
      minBtn.textContent = panel.classList.contains('min') ? '+' : '_';
    } });
    var closeBtn = h('button', { class: 'icon', title: 'Close Preview Kit and restore the page', text: 'x', onclick: close });

    var headEl = h('div', { class: 'head' }, [h('div', { class: 'title', text: 'Preview Kit' }), holdBtn, minBtn, closeBtn]);
    panel.appendChild(headEl);
    panel.appendChild(tabsEl);
    panel.appendChild(body);
    var copyBtn = h('button', { class: 'primary copy-settings', title: 'Copy every change as a note for your AI assistant', text: 'Copy settings' });
    copyBtn.addEventListener('click', function () { copy(exportNote(), copyBtn); });
    panel.appendChild(h('div', { class: 'foot' }, [copyBtn, h('span', { text: 'Paste them to your AI assistant to keep this look.' })]));
    root.appendChild(panel);
    document.documentElement.appendChild(host);

    // Drag by header
    var drag = null;
    headEl.addEventListener('pointerdown', function (e) {
      if (e.target.tagName === 'BUTTON') return;
      var r = panel.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      headEl.setPointerCapture(e.pointerId);
    });
    headEl.addEventListener('pointermove', function (e) {
      if (!drag) return;
      panel.style.left = Math.max(0, Math.min(innerWidth - 80, e.clientX - drag.dx)) + 'px';
      panel.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - drag.dy)) + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    });
    headEl.addEventListener('pointerup', function () { drag = null; });

    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { panel.classList.add('min'); minBtn.textContent = '+'; }
    });

    var TABS = [['fonts', 'Fonts'], ['colors', 'Colors'], ['shape', 'Shape'], ['share', 'Share']];
    function renderTabs() {
      tabsEl.innerHTML = '';
      TABS.forEach(function (t) {
        tabsEl.appendChild(h('button', { class: tab === t[0] ? 'on' : '', text: t[1], onclick: function () { tab = t[0]; render(); } }));
      });
    }

    var previewFontsLoaded = false;
    function render() {
      renderTabs();
      body.innerHTML = '';
      if (tab === 'fonts') renderFonts();
      else if (tab === 'colors') renderColors();
      else if (tab === 'shape') renderShape();
      else renderShare();
    }

    function slider(label, min, max, step, value, fmt, onInput) {
      var out = h('span', { class: 'val', text: fmt(value) });
      var input = h('input', { type: 'range', min: min, max: max, step: step, value: value });
      input.addEventListener('input', function () { out.textContent = fmt(+input.value); onInput(+input.value); });
      return [h('label', { text: label }), h('div', { class: 'row' }, [input, out])];
    }

    function fontSelect(current, onChange) {
      var sel = h('select');
      sel.appendChild(h('option', { value: '', text: 'Original' }));
      FONTS.slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (f) {
        sel.appendChild(h('option', { value: f[0], text: f[0] }));
      });
      if (current && !FONT_INFO[current]) sel.appendChild(h('option', { value: current, text: current + ' (custom)' }));
      sel.value = current || '';
      sel.addEventListener('change', function () { onChange(sel.value); });
      return sel;
    }

    function customFont(onSet) {
      var input = h('input', { type: 'text', placeholder: 'Any Google Font name, then Enter' });
      input.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        var v = input.value.trim().replace(/\s+/g, ' ');
        if (SAFE_FONT.test(v)) onSet(v);
      });
      return input;
    }

    function renderFonts() {
      if (!previewFontsLoaded) {
        // One request for every font in the catalog, regular weight only, for the pairing buttons.
        var fams = FONTS.map(function (f) { return 'family=' + f[0].replace(/ /g, '+'); });
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?' + fams.join('&') + '&display=swap';
        document.head.appendChild(link);
        previewFontsLoaded = true;
      }
      body.appendChild(h('label', { text: 'Pairings' }));
      var grid = h('div', { class: 'pairs' });
      grid.appendChild(h('button', { class: 'pair' + (!state.head && !state.body ? ' on' : ''), onclick: function () { state.head = ''; state.body = ''; apply(); render(); } }, [
        h('span', { class: 'h', text: primaryFamily(scan.headFamily) || 'Original', style: 'font-family:' + scan.headFamily }),
        h('span', { class: 'b', text: 'Original' })
      ]));
      PAIRS.forEach(function (p) {
        var on = state.head === p[0] && state.body === p[1];
        grid.appendChild(h('button', { class: 'pair' + (on ? ' on' : ''), title: p[0] + ' with ' + p[1], onclick: function () {
          state.head = p[0]; state.body = p[1]; apply(); render();
        } }, [
          h('span', { class: 'h', text: p[0], style: 'font-family:' + fontStack(p[0]) }),
          h('span', { class: 'b', text: p[1], style: 'font-family:' + fontStack(p[1]) })
        ]));
      });
      body.appendChild(grid);
      body.appendChild(h('label', { text: 'Heading font' }));
      body.appendChild(fontSelect(state.head, function (v) { state.head = v; apply(); render(); }));
      body.appendChild(customFont(function (v) { state.head = v; apply(); render(); }));
      body.appendChild(h('label', { text: 'Body font' }));
      body.appendChild(fontSelect(state.body, function (v) { state.body = v; apply(); render(); }));
      body.appendChild(customFont(function (v) { state.body = v; apply(); render(); }));
      slider('Heading weight', 0, 900, 100, state.headWeight, function (v) { return v ? String(v) : 'Original'; }, function (v) {
        state.headWeight = v < 100 ? 0 : v; apply();
      }).forEach(function (n) { body.appendChild(n); });
      slider('Text size', 0.8, 1.3, 0.05, state.textScale, function (v) { return Math.round(v * 100) + '%'; }, function (v) {
        state.textScale = v; apply();
      }).forEach(function (n) { body.appendChild(n); });
      body.appendChild(h('p', { class: 'note', text: 'Headings use ' + primaryFamily(scan.headFamily) + ' and body text uses ' + primaryFamily(scan.bodyFamily) + ' on the original page.' }));
    }

    function renderColors() {
      body.appendChild(h('label', { text: 'Palettes' }));
      var grid = h('div', { class: 'pals' });
      grid.appendChild(h('button', { class: 'pal' + (state.palette < 0 ? ' on' : ''), onclick: function () { state.palette = -1; state.colors = {}; apply(); render(); } }, [
        h('div', { class: 'dots' }, currentSwatches().map(function (c) { return h('i', { style: 'background:' + c }); })),
        'Original'
      ]));
      PALETTES.forEach(function (p, i) {
        var set = p[state.dark ? 2 : 1];
        grid.appendChild(h('button', { class: 'pal' + (state.palette === i ? ' on' : ''), onclick: function () {
          state.palette = i; state.colors = {}; apply(); render();
        } }, [
          h('div', { class: 'dots' }, [set[0], set[2], set[4], set[5]].map(function (c) { return h('i', { style: 'background:' + c }); })),
          p[0]
        ]));
      });
      body.appendChild(grid);

      body.appendChild(h('label', { text: 'Mode' }));
      body.appendChild(h('div', { class: 'seg' }, [
        h('button', { class: !state.dark ? 'on' : '', text: 'Light', onclick: function () { state.dark = false; apply(); render(); } }),
        h('button', { class: state.dark ? 'on' : '', text: 'Dark', onclick: function () { state.dark = true; apply(); render(); } })
      ]));
      if (state.palette < 0) body.appendChild(h('p', { class: 'note', text: 'Light and dark apply to the palettes. Pick a palette to see the difference.' }));

      var cols = resolvedColors();
      var items = scan.mode === 'vars' ? scan.vars : (scan.visibleColors || []);
      body.appendChild(h('label', { text: scan.mode === 'vars' ? 'Color variables on this page (' + items.length + ')' : 'Colors used on this page (' + items.length + ')' }));
      items.forEach(function (it) {
        var key = scan.mode === 'vars' ? it.name : it.hex;
        var orig = scan.mode === 'vars' ? it.original : it.hex;
        var now = cols[key] || orig;
        var picker = h('input', { type: 'color', value: now, title: 'Was ' + orig });
        picker.addEventListener('input', function () { state.colors[key] = picker.value.toLowerCase(); apply(); });
        var roleSel = h('select', { title: 'Which palette color this one follows' });
        roleSel.appendChild(h('option', { value: '', text: 'Keep' }));
        ROLES.forEach(function (r) { roleSel.appendChild(h('option', { value: r, text: ROLE_LABEL[r] })); });
        roleSel.value = it.role || '';
        roleSel.addEventListener('change', function () { it.role = roleSel.value; delete state.colors[key]; apply(); render(); });
        body.appendChild(h('div', { class: 'swatch' }, [picker, h('span', { class: 'nm', text: scan.mode === 'vars' ? it.name : orig, title: key }), roleSel]));
      });
      if (!items.length) body.appendChild(h('p', { class: 'note', text: 'No colors found on this page.' }));
    }

    function currentSwatches() {
      if (scan.mode === 'vars') {
        var pick = ['bg', 'text', 'accent', 'accent2'].map(function (r) {
          var v = scan.vars.filter(function (x) { return x.role === r; })[0];
          return v ? v.original : null;
        }).filter(Boolean);
        return pick.length ? pick : scan.vars.slice(0, 4).map(function (v) { return v.original; });
      }
      return (scan.visibleColors || []).slice(0, 4).map(function (c) { return c.hex; });
    }

    function renderShape() {
      slider('Corner radius', 0, 2.5, 0.05, state.radius, function (v) { return v === 0 ? 'Square' : Math.round(v * 100) + '%'; }, function (v) {
        state.radius = v; apply();
      }).forEach(function (n) { body.appendChild(n); });
      slider('Section spacing', 0.5, 1.8, 0.05, state.space, function (v) { return Math.round(v * 100) + '%'; }, function (v) {
        state.space = v; apply();
      }).forEach(function (n) { body.appendChild(n); });
      body.appendChild(h('p', { class: 'note', text: 'Corner radius scales every rounded corner on the page. Section spacing scales the top and bottom padding of sections, headers and footers.' }));
    }

    function renderShare() {
      var stack = h('div', { class: 'stack' });
      var b2 = h('button', { class: 'primary', text: 'Copy settings for your AI assistant' });
      b2.addEventListener('click', function () { copy(exportNote(), b2); });
      var b1 = h('button', { text: 'Copy link with this look' });
      b1.addEventListener('click', function () { copy(shareUrl(), b1); });
      var b3 = h('button', { text: 'Copy CSS' });
      b3.addEventListener('click', function () { copy(exportCss(), b3); });
      var b4 = h('button', { text: 'Reset everything', onclick: function () {
        state = sanitize({}); apply(); render();
      } });
      [b2, b1, b3, b4].forEach(function (b) { stack.appendChild(b); });
      body.appendChild(stack);
      body.appendChild(h('p', { class: 'note', text: 'The settings list every change, so your AI assistant can write the look into the page for good. The link opens this page with the same look, for anyone who has the address.' }));
      body.appendChild(h('p', { class: 'note', text: 'Preview Kit ' + VERSION + '. Choices stay with you while you browse this site in this tab. Visitors without ?preview see the original page.' }));
    }

    render();
    return { refresh: function () {}, rerender: render };
  }

  function close() {
    try { sessionStorage.removeItem(ON_KEY); } catch (e) {}
    if (observer) observer.disconnect();
    if (styleEl) styleEl.remove();
    var f = document.getElementById('preview-kit-fonts');
    if (f) f.remove();
    if (host) host.remove();
    document.querySelectorAll('[data-pk-f],[data-pk-s],[data-pk-r],[data-pk-p],[data-pk-bg],[data-pk-c],[data-pk-bd]').forEach(function (el) {
      ['data-pk-f', 'data-pk-s', 'data-pk-r', 'data-pk-p', 'data-pk-bg', 'data-pk-c', 'data-pk-bd'].forEach(function (a) { el.removeAttribute(a); });
    });
    window.__previewKit = null;
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */

  var observer = null;
  function watchNewNodes() {
    var pending = [];
    var timer = null;
    observer = new MutationObserver(function (records) {
      records.forEach(function (r) {
        r.addedNodes.forEach(function (n) { if (n.nodeType === 1 && !ownNode(n) && n.id !== 'preview-kit-style') pending.push(n); });
      });
      if (pending.length && !timer) {
        timer = setTimeout(function () {
          var batch = pending.splice(0, 200);
          timer = null;
          var changed = false;
          batch.forEach(function (n) { if (n.isConnected) { tagTree(n, false); changed = true; } });
          if (changed && (state.textScale !== 1 || state.radius !== 1 || state.space !== 1)) apply();
        }, 120);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    state = loadState();
    runScan();
    ui = buildPanel();
    apply();
    watchNewNodes();
    window.__previewKit = {
      version: VERSION,
      scan: scan,
      getState: function () { return JSON.parse(JSON.stringify(state)); },
      setState: function (s) { state = sanitize(s); apply(); ui.rerender(); },
      shareUrl: shareUrl,
      exportCss: exportCss,
      exportNote: exportNote,
      close: close
    };
  }

  function whenReady() {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(boot, boot);
    } else boot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenReady);
  else whenReady();
})();
