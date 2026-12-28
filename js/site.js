// Pages, music, merch and the inquiry form. All wording and links come from content.js.
{
const S = window.SITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], doc = document.documentElement;
// build elements without ever parsing content as HTML
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) { if (v === undefined || v === null || v === false) continue; if (n === 'class') e.className = v; else if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else e.setAttribute(n, v === true ? '' : v); } e.append(...k.flat().filter(x => x !== null && x !== undefined && x !== false)); return e; };
const web = u => /^https?:\/\//i.test(u || '') ? u : '';
const emblem = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 0 1000 ${CT.emblemBox[1].toFixed(1)}`); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', CT.emblem); s.append(p); return s; };
const ext = (name, url) => web(url) && el('a', { href: url, target: '_blank', rel: 'noopener' }, name);

// ------------------------------------------------------------------ pages
const VIEWS = { home: ['plate', S.artist], music: ['night', `Music | ${S.artist}`], merch: ['paper', `Merch | ${S.artist}`], contact: ['paper', `Bookings and inquiries | ${S.artist}`] };
const paths = !S.preview && /^https?:$/.test(location.protocol);               // real addresses online, #addresses in a preview or opened from a folder
const href = v => paths ? (v === 'home' ? '/' : '/' + v) : '#' + v;
const here = () => { const v = paths ? location.pathname.replace(/^\/|\/$|\.html$/g, '') : location.hash.slice(1); return VIEWS[v] ? v : 'home'; };
let view = '';
for (const a of $$('[data-go]')) a.setAttribute('href', href(a.dataset.go));
function show(v, from, first) {
  if (v === view) return; const was = view; view = v; doc.dataset.view = v; document.title = VIEWS[v][1];
  $('meta[name=theme-color]').content = v === 'music' ? '#070a08' : '#d3c7a8';
  for (const s of $$('.view')) { const on = s.id === 'v-' + v; if (on) { s.hidden = false; s.scrollTop = 0; void s.offsetWidth; } s.classList.toggle('on', on); s.inert = !on; }
  for (const a of $$('.day nav a')) a.dataset.go === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  Plate.go(VIEWS[v][0], from, first); emboss(); if (was === 'music') Player.stop(); if (v === 'home') night(false);
  if (!first) setTimeout(() => $(`#v-${v} h1`)?.focus({ preventScroll: true }), 80);
}
document.addEventListener('click', e => { const a = e.target.closest('a[data-go]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); const r = a.getBoundingClientRect(), v = a.dataset.go; if (v !== view) history.pushState(null, '', href(v)); show(v, { x: (r.x + r.width / 2) / innerWidth, y: (r.y + r.height / 2) / Kit.H }); });
addEventListener('popstate', () => show(here(), { x: .5, y: .4 })); addEventListener('hashchange', () => show(here(), { x: .5, y: .4 }));
addEventListener('keydown', e => { if (e.key === 'Escape' && view !== 'home' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { history.pushState(null, '', href('home')); show('home', { x: .5, y: .4 }); } });
addEventListener('resize', () => { clearTimeout(show.t); show.t = setTimeout(emboss, 200); });
if (window.ResizeObserver) new ResizeObserver(() => { const h = Kit.H; if (Kit.measure() !== h) dispatchEvent(new Event('resize')); }).observe($('#glow'));
const eb = $('.day .emblem'), night = on => { eb.setAttribute('aria-pressed', on); eb.setAttribute('aria-label', on ? 'Turn the plate back to day' : 'Turn the plate to night'); };
eb.addEventListener('click', () => { const r = eb.getBoundingClientRect(); night(Plate.toggleNight({ x: (r.x + r.width / 2) / innerWidth, y: (r.y + r.height * .55) / Kit.H })); });

// ------------------------------------------------------------------ shapes pressed into the paper
function emboss() {
  if (view === 'merch' && !S.merch.open) Plate.emboss((c, w, h) => {
    const port = w / h < 1.24, n = 6, cols = w / h < .8 ? 2 : w < 1000 || port ? 3 : 6, rows = n / cols, top = port ? 84 : 104, H = h - (port ? 330 : 300) - top, cw = Math.min(w * .92, 1500) / cols, ch = H / rows, s = Math.min(cw / 1.16, ch / 1.18) / 200, x0 = w / 2 - cw * (cols - 1) / 2;
    const P = [
      'M62 26 C76 40 124 40 138 26 L184 48 L168 92 L146 84 L146 184 L54 184 L54 84 L32 92 L16 48Z',
      'M66 40 C62 8 138 8 134 40 L176 58 L190 168 L164 172 L150 104 L150 186 L50 186 L50 104 L36 172 L10 168 L24 58Z',
      'M30 118 C30 62 62 40 100 40 C138 40 170 62 170 118 C196 122 200 140 190 146 C160 128 60 126 30 132Z',
      'M100 14 L142 116 L100 186 L58 116Z',
      'M36 16 H164 V184 H36Z',
      'M22 62 L100 24 L178 62 V150 L100 188 L22 150Z'];
    const L = ['M62 26 C76 52 124 52 138 26 M54 84 L52 66 M146 84 L148 66 M54 176 H146', 'M66 40 C78 62 122 62 134 40 M100 58 V92 M92 58 V82 M108 58 V82 M70 130 H130 L138 162 H62Z M50 176 H150', 'M100 40 V122 M66 50 C54 72 52 98 54 122 M134 50 C146 72 148 98 146 122 M30 118 C70 108 130 108 170 118', 'M100 14 V186 M58 116 L100 142 L142 116', 'M50 30 H150 V170 H50Z', 'M22 62 L100 100 L178 62 M100 100 V188 M61 43 L139 81'];
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { c.save(); c.translate(x0 + (i % cols) * cw, top + ch * (Math.floor(i / cols) + .5)); c.scale(s, s); c.translate(-100, -100); const p = new Path2D(P[i]); c.filter = `blur(${2.2 * s}px)`; c.globalAlpha = .62; c.fill(p); c.filter = `blur(${.7 * s}px)`; c.globalAlpha = .9; c.lineWidth = 2.6; c.stroke(p); c.globalAlpha = 1; c.lineWidth = 1.7; c.stroke(new Path2D(L[i])); c.restore(); }
  });
  else if (view === 'contact' && innerWidth > 900 && innerHeight > 700) Plate.emboss((c, w, h) => { const ew = Math.min(w * .30, w > 2200 ? 900 : 460, (h - 520) / .7176 + 60), k = ew / 1000; c.save(); c.translate(Math.max(w / 2 - 620 + 30, w * .034), h - ew * .7176 - Math.max(30, h * .05)); c.scale(k, k); const p = new Path2D(CT.emblem); c.filter = 'blur(.7px)'; c.globalAlpha = .62; c.fill(p); c.globalAlpha = 1; c.lineWidth = 3.2; c.stroke(p); c.restore(); });
  else Plate.emboss(null);
}

// ------------------------------------------------------------------ music
const all = [...S.releases, ...S.extras.map(e => ({ ...e, extra: true }))]; let cur = null;
const disc = r => { // an engraved record: gold grooves cut into black
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), add = (t, a, p = s) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; }; s.setAttribute('viewBox', '0 0 600 600'); s.setAttribute('aria-hidden', 'true');
  add('circle', { cx: 300, cy: 300, r: 299, fill: '#0a0d0b' }); for (let i = 0; i < 46; i++) { const q = 112 + i * 3.98, gap = i % 11 === 10; if (!gap) add('circle', { cx: 300, cy: 300, r: q, fill: 'none', stroke: '#d3b57c', 'stroke-width': (.5 + .5 * Math.abs(Math.sin(i * 1.7))).toFixed(2), opacity: (.20 + .22 * Math.abs(Math.sin(i * .9))).toFixed(2), 'stroke-dasharray': `${200 + (i * 97) % 420} ${3 + (i * 13) % 9}` }); }
  const id = 'lab', d = add('defs', {}), cp = add('clipPath', { id }, d); add('circle', { cx: 300, cy: 300, r: 98 }, cp); add('circle', { cx: 300, cy: 300, r: 100, fill: '#d3b57c' });
  if (r.cover) add('image', { href: r.cover, x: 202, y: 202, width: 196, height: 196, 'clip-path': `url(#${id})`, preserveAspectRatio: 'xMidYMid slice' }); else { add('circle', { cx: 300, cy: 300, r: 97, fill: '#14231c' }); const g = add('g', { transform: 'translate(238 254) scale(.124)' }); add('path', { d: CT.emblem, fill: '#d3b57c' }, g); }
  add('circle', { cx: 300, cy: 300, r: 9, fill: '#070a08', stroke: '#d3b57c' }); return s;
};
const Player = {
  source: '', frame: null, w: null, state: 'idle', timer: 0,
  set(st) { this.state = st; const sl = $('#sleeve'); sl.classList.toggle('playing', st === 'playing'); sl.classList.toggle('loading', st === 'loading'); const b = $('.go'); if (b && S.preview) { $('b', b).textContent = 'Play on SoundCloud'; this.hint('In this preview, music opens on SoundCloud. On the live site it plays right here.'); } else if (b) { b.setAttribute('aria-pressed', st === 'playing' || st === 'loading'); $('b', b).textContent = st === 'playing' ? 'Pause' : st === 'loading' ? 'Starting' : `Play ${cur.title}`; } if (st === 'playing') this.hint(''); for (const e of $$('.entry')) $('.when', e).textContent = e.r === cur && st === 'playing' ? 'Playing' : e.when; },
  hint(...k) { const h = $('.hint'); if (h) h.replaceChildren(...k); },
  // removing the frame is what guarantees silence: there is never more than one player on the page
  stop() { clearTimeout(this.timer); this.w = null; if (this.frame) { this.frame.remove(); this.frame = null; } this.hint(''); if (cur) this.set('idle'); },
  api: () => window.SC?.Widget ? Promise.resolve() : (Player._api ??= new Promise((ok, no) => { const s = el('script', { src: 'https://w.soundcloud.com/player/api.js' }); s.onload = ok; s.onerror = () => { Player._api = null; no(); }; document.head.append(s); })),
  toggle() {
    if (this.state === 'loading') return this.stop();
    if (this.w && this.frame) return this.state === 'playing' ? this.w.pause() : (this.set('loading'), this.w.play());
    this.stop(); this.set('loading'); const mine = cur, q = new URLSearchParams({ url: cur.soundcloud, color: '#14231c', auto_play: 'true', show_artwork: 'false', show_user: 'false', show_comments: 'false', show_playcount: 'false', show_teaser: 'false', hide_related: 'true', buying: 'false', sharing: 'false', download: 'false', visual: 'false' });
    const f = this.frame = el('iframe', { src: 'https://w.soundcloud.com/player/?' + q, title: `SoundCloud player: ${cur.title}`, allow: 'autoplay', scrolling: 'no' }); $('.embed').className = 'embed sc'; $('.embed').replaceChildren(f);
    const tap = () => { if (this.frame === f && this.state === 'loading') { this.set('idle'); this.hint('Press play in the SoundCloud player above to start.'); } };
    this.timer = setTimeout(tap, 6000);
    this.api().then(() => { if (this.frame !== f || cur !== mine) return; const w = this.w = window.SC.Widget(f), E = window.SC.Widget.Events, on = (e, fn) => w.bind(e, () => { if (this.frame === f) fn(); }); on(E.READY, () => w.play()); on(E.PLAY, () => { clearTimeout(this.timer); this.set('playing'); }); on(E.PAUSE, () => this.set('idle')); on(E.FINISH, () => this.set('idle')); on(E.ERROR, () => { this.set('idle'); this.hint('This track could not be loaded. ', ext('Open it on SoundCloud', cur.soundcloud)); }); }).catch(tap);
  },
  use(src) { this.stop(); this.source = src; const e = $('.embed'); e.replaceChildren(); e.className = 'embed'; for (const b of $$('.src button')) b.setAttribute('aria-pressed', b.dataset.s === src); $('.go').hidden = src !== 'SoundCloud';
    if (src === 'Spotify') { const id = (cur.spotify.match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist)\/(\w+)/) || []); if (S.preview || !id[2]) { e.append(el('p', { class: 'hint' }, ext('Open on Spotify', cur.spotify))); return; } const f = this.frame = el('iframe', { src: `https://open.spotify.com/embed/${id[1]}/${id[2]}`, title: `Spotify player: ${cur.title}`, allow: 'encrypted-media; clipboard-write', loading: 'lazy' }); e.classList.add('sp'); e.append(f); } },
};
function tint(r) { // take the room's light from the cover
  if (!r.cover) return doc.style.setProperty('--glow', '120,96,52'); const i = new Image(); i.onload = () => { try { const c = document.createElement('canvas'), n = c.width = c.height = 24, x = c.getContext('2d'); x.drawImage(i, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; let R = 0, G = 0, B = 0, W = 0; for (let k = 0; k < d.length; k += 4) { const mx = Math.max(d[k], d[k + 1], d[k + 2]), mn = Math.min(d[k], d[k + 1], d[k + 2]), w = (mx - mn + 6) * (mx > 28 ? 1 : .1); R += d[k] * w; G += d[k + 1] * w; B += d[k + 2] * w; W += w; } const m = Math.max(R, G, B) / W, z = 150 / m; if (cur === r) doc.style.setProperty('--glow', [R, G, B].map(v => Math.round(v / W * z)).join()); } catch { } }; i.src = r.cover;
}
function pick(r, user) {
  if (cur === r) return; if (cur) Player.stop(); cur = r; tint(r);
  const sl = $('#sleeve'); sl.classList.remove('turn'); void sl.offsetWidth; if (user) sl.classList.add('turn');
  sl.replaceChildren(el('div', { class: 'disc' }, disc(r)), el('div', { class: 'jacket' }, r.cover ? el('img', { src: r.cover, alt: `Cover of ${r.title}`, width: 600, height: 600 }) : emblem()));
  const sources = [web(r.soundcloud) && 'SoundCloud', web(r.spotify) && 'Spotify'].filter(Boolean), meta = [r.type, r.date, r.length].filter(Boolean).join(', ');
  $('#card').replaceChildren(el('h2', {}, r.title), meta && el('p', { class: 'meta' }, meta + (r.explicit ? '. Explicit' : '')), r.note && el('p', { class: 'note' }, r.note),
    el('div', { class: 'player' }, sources.length > 1 && el('div', { class: 'src', role: 'group', 'aria-label': 'Play from' }, sources.map(s => el('button', { type: 'button', 'data-s': s, onclick: () => Player.use(s) }, s))), S.preview ? el('a', { class: 'go', href: web(r.soundcloud), target: '_blank', rel: 'noopener' }, el('i', { 'aria-hidden': 'true' }), el('b')) : el('button', { class: 'go', type: 'button', 'aria-pressed': 'false', onclick: () => Player.toggle() }, el('i', { 'aria-hidden': 'true' }), el('b')), el('div', { class: 'embed' }), el('p', { class: 'hint', role: 'status' })),
    el('p', { class: 'links' }, el('span', {}, 'Open in'), ext('SoundCloud', r.soundcloud), ext('Spotify', r.spotify), ext('Apple Music', r.apple), ext('Bandcamp', r.bandcamp), ext('YouTube', r.youtube)));
  Player.use(sources[0] || 'SoundCloud'); if (!sources.length) $('.player').remove(); else Player.set('idle');
  for (const b of $$('.entry')) b.setAttribute('aria-pressed', b.r === r);
}
{
  // the index: every name readable, with a leader line to its year, as in the contents of an old natural history
  const lim = 14, year = r => (r.date || '').match(/\d{4}/)?.[0] || '', mk = (r, i) => { const b = el('button', { type: 'button', class: 'entry', 'aria-pressed': 'false', onclick: () => { pick(r, true); const v = $('#v-music'); if (v.scrollTop > 90) v.scrollTo({ top: 0, behavior: Kit.reduce.matches ? 'auto' : 'smooth' }); } }, el('span', { class: 'thumb', 'aria-hidden': 'true' }, r.cover ? el('img', { src: r.cover, alt: '', loading: 'lazy', width: 56, height: 56 }) : emblem()), el('span', { class: 'name' }, r.title), el('span', { class: 'dots', 'aria-hidden': 'true' }), el('span', { class: 'when' }, year(r))); b.r = r; b.when = year(r); return el('li', { hidden: i >= lim }, b); };
  $('#releases').append(...S.releases.map(mk)); if (S.releases.length > lim) { const m = $('#more'); m.hidden = false; m.textContent = `Show all ${S.releases.length} releases`; m.onclick = () => { $$('#releases li').forEach(l => l.hidden = false); m.hidden = true; }; }
  if (S.extras.length) { $('#extras').hidden = false; $('#mixes').append(...all.filter(r => r.extra).map(r => mk(r, 0))); }
  $('#profiles').append(...S.profiles.map(p => ext(p.name, p.url)).filter(Boolean)); pick(S.releases.find(r => r.title === S.featured) || S.releases[0]);
}

// ------------------------------------------------------------------ merch
{
  const M = S.merch, box = $('#merch'), items = (M.products || []).filter(p => p && p.name);
  if (!M.open || !items.length) { M.open = false; box.append(el('div', { class: 'soon' }, el('h1', { tabindex: -1 }, M.soonTitle), el('p', {}, M.soonText))); }
  else box.append(el('h1', { tabindex: -1 }, 'Merch'), el('ul', { class: `goods n${Math.min(items.length, 3)}` }, items.map((p, n) => {
    // two ways to sell: "link" opens the product's own page (Printful), or "sizes" with one checkout link each (Shopify)
    const sizes = !p.link && p.sizes?.length ? p.sizes : null, can = s => s.stock > 0 && !!web(s.buy); let sel = sizes?.find(can);
    const buy = el('a', { class: 'buy', target: '_blank', rel: 'noopener' }), say = () => { const to = p.soldOut ? '' : sizes ? sel && sel.buy : web(p.link); if (to) { buy.href = to; buy.textContent = sizes ? 'Buy at secure checkout' : 'Choose options and buy'; buy.removeAttribute('aria-disabled'); } else { buy.removeAttribute('href'); buy.textContent = 'Sold out'; buy.setAttribute('aria-disabled', 'true'); } }; say();
    // a photo is a file name, or { file, label } when it shows a particular color or side
    const pics = (p.images || []).map(s => typeof s === 'string' ? { file: s } : s).filter(s => s?.file), strip = el('div', { class: 'strip' }, pics.map((s, i) => el('img', { src: s.file, alt: `${p.name}, ${s.label || `photo ${i + 1}`}`, width: 900, height: 900, loading: 'lazy' })));
    const thumbs = pics.length > 1 && pics.map((s, i) => el('button', { type: 'button', 'aria-label': `${p.name}: show ${s.label || `photo ${i + 1}`}`, onclick: () => strip.scrollTo({ left: i * strip.clientWidth, behavior: Kit.reduce.matches ? 'auto' : 'smooth' }) }, el('img', { src: s.file, alt: '', width: 900, height: 900, loading: 'lazy' }))), tag = pics.some(s => s.label) && el('p', { class: 'tag', 'aria-hidden': 'true' });
    const mark = () => { const i = Math.min(pics.length - 1, Math.round(strip.scrollLeft / (strip.clientWidth || 1))); thumbs && thumbs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (tag) tag.textContent = pics[i].label || ''; }; if (pics.length) { strip.addEventListener('scroll', mark, { passive: true }); mark(); }
    const cost = v => M.currency + (Number.isInteger(v) ? v : v.toFixed(2));
    return el('li', {}, pics.length > 0 && el('div', { class: 'pics' }, strip, thumbs && el('div', { class: 'thumbs' }, thumbs), tag),
      el('div', { class: 'about' }, el('h2', {}, p.name), el('p', { class: 'row' }, el('span', {}, [p.kind, p.limited].filter(Boolean).join(', ')), p.price > 0 && el('span', {}, `${p.from ? 'From ' : ''}${cost(p.price)}`)), p.note && el('p', {}, p.note),
      sizes && el('fieldset', { class: 'sizes' }, el('legend', { class: 'vh' }, `Size for ${p.name}`), sizes.map(s => { const i = el('input', { type: 'radio', name: 'size-' + n, value: s.label, disabled: !can(s), onchange: () => { sel = s; say(); } }); if (s === sel) i.checked = true; return el('label', {}, i, s.label); })), buy));
  })), M.note && el('p', { class: 'terms' }, M.note), web(M.shop) && el('p', { class: 'whole' }, ext('See the whole shop', M.shop)));
}

// ------------------------------------------------------------------ contact
{
  const F = $('#form'), D = $('#direct'), now = () => Date.now(); let opened = now(), busy = false;
  for (const s of $$('.rule')) s.innerHTML = [[8, 546, 172], [7, 451, 158]].map(([k, a, b]) => `<polygon points="${CT.pieces[k].map(([x, y]) => `${((x - a) * .33 + b).toFixed(1)},${((y - 377) * .09).toFixed(1)}`).join(' ')}"/>`).join('');
  if (S.bookingEmail) D.append(el('a', { class: 'mail', href: 'mailto:' + S.bookingEmail }, S.bookingEmail)); if (S.epk?.file) D.append(el('a', { href: S.epk.file, target: '_blank', rel: 'noopener' }, S.epk.label)); D.append(el('p', {}, S.location), el('div', { class: 'also' }, S.profiles.filter(p => /instagram|soundcloud/i.test(p.name)).map(p => ext(p.name, p.url))));
  const K = CT.pieces[2], x0 = Math.min(...K.map(p => p[0])), y0 = Math.min(...K.map(p => p[1])); // each option is marked with the emblem's own heart shard
  $('#kinds').append(...S.inquiries.map((k, i) => { const l = el('label', {}, el('input', { type: 'radio', name: 'type', value: k.label, id: 'k-' + i, 'data-event': k.event ? 1 : null })); const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 131 312'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'polygon'); p.setAttribute('points', K.map(q => (q[0] - x0).toFixed(1) + ',' + (q[1] - y0).toFixed(1)).join(' ')); p.setAttribute('vector-effect', 'non-scaling-stroke'); p.style.strokeWidth = 1.3; s.append(p); l.append(s, k.label); return l; }));
  const val = n => (F.elements[n]?.value || '').trim(), isEvent = () => !!$('#kinds :checked')?.dataset.event, today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  F.elements.date.min = today();
  F.addEventListener('change', e => { if (e.target.name === 'type') { $('#event').hidden = !isEvent(); for (const n of ['date', 'location']) F.elements[n].required = isEvent(); err('type', ''); } });
  const err = (n, m) => { $('#e-' + n).textContent = m; const f = F.elements[n]; if (f && f.setAttribute) m ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); };
  const check = n => { const v = val(n), m = { type: !v && 'Choose what this is about.', name: !v && 'Enter your name.', email: !v ? 'Enter your email address.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && 'This email address looks incomplete.', date: isEvent() && (!v ? 'Choose the event date.' : v < today() && 'Choose a date that has not passed.'), location: isEvent() && !v && 'Enter the city or venue.', message: !v ? 'Write a short message.' : v.length < 10 && 'Add a little more detail.' }[n] || ''; err(n, m); return !m; };
  for (const n of ['name', 'email', 'date', 'location', 'message']) { F.elements[n].addEventListener('blur', () => { if (val(n)) check(n); }); F.elements[n].addEventListener('input', () => { if ($('#e-' + n).textContent) check(n); }); }
  const say = (m, bad) => { const s = $('#status'); s.className = 'status' + (bad ? ' bad' : ''); s.replaceChildren(...[].concat(m)); }, direct = () => S.bookingEmail ? [' You can also write to ', el('a', { href: 'mailto:' + S.bookingEmail }, S.bookingEmail), '.'] : [];
  // Netlify's own form service: the field names are listed in __forms.html, and the subject becomes the subject of the email
  const forNetlify = d => { const { elapsed, ...f } = d; return new URLSearchParams({ 'form-name': 'inquiry', subject: `${d.type}: ${d.name}${d.location ? `, ${d.location}` : ''}`.slice(0, 180), ...f }).toString(); };
  F.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; const bad = ['type', 'name', 'email', 'date', 'location', 'message'].filter(n => !check(n)); if (bad.length) { say('Check the fields marked above.', true); (bad[0] === 'type' ? $('#k-0') : F.elements[bad[0]]).focus(); return; }
    if (S.preview) { say('Everything is filled in correctly. This preview cannot send messages; the live site delivers them to your inbox.'); return; }
    const data = Object.fromEntries(['type', 'name', 'email', 'organization', 'message', 'website'].map(n => [n, val(n)])); if (isEvent()) for (const n of ['date', 'location', 'budget']) data[n] = val(n); data.elapsed = now() - opened;
    busy = true; $('#send').disabled = true; $('#send').textContent = 'Sending'; say('');
    try { const c = new AbortController(), t = setTimeout(() => c.abort(), 20000), viaNetlify = S.inquiryDelivery !== 'resend';
      const r = await (viaNetlify
        ? fetch('/__forms.html', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: forNetlify(data), signal: c.signal })
        : fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data), signal: c.signal }));
      clearTimeout(t); const j = viaNetlify ? { ok: r.ok } : await r.json().catch(() => ({}));
      if (r.ok && j.ok) { F.hidden = true; const d = $('#sent'); $('p', d).textContent = `Thank you, ${data.name}. The reply will come to ${data.email}.`; d.hidden = false; $('h2', d).focus(); F.reset(); $('#event').hidden = true; say(''); }
      else { for (const [n, m] of Object.entries(j.fields || {})) if ($('#e-' + n)) err(n, m); say([j.error || 'Your message was not sent.', ...direct()], true); }
    } catch { say(['Your message was not sent. Check your connection and try again.', ...direct()], true); }
    busy = false; $('#send').disabled = false; $('#send').textContent = 'Send inquiry';
  });
  $('#again').onclick = () => { $('#sent').hidden = true; F.hidden = false; opened = now(); $('#k-0').focus(); };
}

// ------------------------------------------------------------------ for search engines
$('#about').textContent = S.tagline;
document.head.append(el('script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@type': 'MusicGroup', name: S.artist, description: S.tagline, genre: S.genres, url: paths ? location.origin + '/' : undefined, foundingLocation: { '@type': 'Place', name: S.location }, sameAs: S.profiles.map(p => p.url), album: S.releases.map(r => ({ '@type': 'MusicAlbum', name: r.title, albumReleaseType: 'https://schema.org/SingleRelease', byArtist: { '@type': 'MusicGroup', name: S.artist }, url: web(r.soundcloud) || undefined })) }).replace(/</g, '\\u003c')));
show(here(), null, true);
}
