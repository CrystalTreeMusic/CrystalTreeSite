// The living plate: a copperplate engraving drawn as real line geometry.
// Every hatch line carries a surface normal, so its thickness answers to a moving light, as a burin line would.
{
const $ = s => document.querySelector(s), { PI, sin, cos, abs, min, max, hypot, sqrt, floor, exp } = Math;
let seed = 7; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd(), mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const h1 = n => { const s = sin(n * 127.1) * 43758.5453; return s - floor(s); };
const vn = (x, s = 0) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(h1(i + s * 57.3), h1(i + 1 + s * 57.3), u) * 2 - 1; };

// ---------------------------------------------------------------- mesh
const F = 12; let vb = new Float32Array(F * 200000), nv = 0, ib = new Uint32Array(600000), ni = 0, hidStart = 0;
const vert = (x, y, ox, oy, w, nx, ny, nz, g, s, ink, tint) => { if ((nv + 1) * F > vb.length) { const b = new Float32Array(vb.length * 2); b.set(vb); vb = b; } vb.set([x, y, ox, oy, w, nx, ny, nz, g, s, ink, tint], nv * F); return nv++; };
const tri = (a, b, c) => { if (ni + 3 > ib.length) { const b2 = new Uint32Array(ib.length * 2); b2.set(ib); ib = b2; } ib[ni++] = a; ib[ni++] = b; ib[ni++] = c; };
// stroke through pts [[x,y],...]; o: w, n(i,t)->normal, g0,g1 growth, s(t) sway, ink, taper
const FLAT = [0, 0, -9];
function stroke(P, o) {
  const n = P.length; if (n < 2) return; let pa = -1, pb = -1; const g0 = o.g0 ?? 0, g1 = o.g1 ?? g0, ink = o.ink ?? 1;
  for (let i = 0; i < n; i++) {
    const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = hypot(dx, dy) || 1; dx /= l; dy /= l;
    const t = i / (n - 1); let w = o.w; if (o.taper) w *= o.taper === 2 ? sqrt(max(0, 1 - (2 * t - 1) ** 2)) * .9 + .1 : 1 - t * .85;
    const N = o.n ? o.n(i, t, dx, dy) : FLAT, g = mix(g0, g1, t), s = o.s ? o.s(t) : 0;
    const A = vert(P[i][0], P[i][1], -dy, dx, w, N[0], N[1], N[2], g, s, ink, -1), B = vert(P[i][0], P[i][1], dy, -dx, w, N[0], N[1], N[2], g, s, ink, -1);
    if (i) { tri(pa, pb, A); tri(pb, B, A); } pa = A; pb = B;
  }
}
const fv = (p, g, s, t) => vert(p[0], p[1], 0, 0, 0, 0, 0, -9, g, s, 0, t);
function strip(L, R, g0, g1, sf, tint) { let a = -1, b = -1; for (let i = 0; i < L.length; i++) { const t = i / (L.length - 1), g = mix(g0, g1, t), s = sf ? sf(t) : 0, A = fv(L[i], g, s, tint), B = fv(R[i], g, s, tint); if (i) { tri(a, b, A); tri(b, B, A); } a = A; b = B; } }
function fan(P, g, s, tint) { const c = fv([P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length], g, s, tint), I = P.map(p => fv(p, g, s, tint)); I.forEach((v, i) => tri(c, v, I[(i + 1) % I.length])); }
function ear(P, g, tint) { // concave fill
  const I = P.map(p => fv(p, g, 0, tint)); let ix = P.map((_, i) => i), A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0) ix.reverse();
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 0;
  while (ix.length > 3 && guard++ < 9000) { let done = 0; for (let i = 0; i < ix.length; i++) { const a = ix[(i + ix.length - 1) % ix.length], b = ix[i], c = ix[(i + 1) % ix.length]; if (cr(P[a], P[b], P[c]) <= 1e-9) continue; let ok = 1; for (const k of ix) { if (k === a || k === b || k === c) continue; const p = P[k]; if (cr(P[a], P[b], p) >= 0 && cr(P[b], P[c], p) >= 0 && cr(P[c], P[a], p) >= 0) { ok = 0; break; } } if (ok) { tri(I[a], I[b], I[c]); ix.splice(i, 1); done = 1; break; } } if (!done) break; }
  if (ix.length === 3) tri(I[ix[0]], I[ix[1]], I[ix[2]]);
}

// ---------------------------------------------------------------- organisms
function tube(P, R, o) { // rounded limb with cross-contour lines
  const n = P.length, L = [], Q = [], T = []; for (let i = 0; i < n; i++) { const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; T.push([dx, dy]); L.push([P[i][0] - dy * R[i], P[i][1] + dx * R[i]]); Q.push([P[i][0] + dy * R[i], P[i][1] - dx * R[i]]); }
  const g0 = o.g0, g1 = o.g1; strip(L, Q, g0, g1, o.s, o.tint ?? 0);
  const mode = o.mode ?? 1, f = o.s;
  if (mode === 1) {
    const rm = R[floor(n * .1)] || R[0], K = max(1, floor(rm / 2.5));
    for (let k = -K; k <= K; k++) { const v = k / (K + .55); let a = floor(rr(0, 8)); while (a < n - 4) { const b = min(n - 1, a + floor(rr(7, 30))), Pn = []; let ok = true; for (let q = a; q <= b; q++) { if (R[q] * (1 - abs(v)) < .55 || R[q] < 2.2) { ok = Pn.length > 4; break; } const th = v * 1.35, off = R[q] * sin(th) + vn(q * .21 + k * 3.7, o.k) * R[q] * .10; Pn.push([P[q][0] - T[q][1] * off, P[q][1] + T[q][0] * off]); } if (Pn.length > 4) stroke(Pn, { w: .58, taper: 2, g0: mix(g0, g1, a / n), g1: mix(g0, g1, b / n), n: (q2) => { const t = T[min(n - 1, a + q2)], sv = sin(v * 1.35); return [-t[1] * sv, t[0] * sv, cos(v * 1.35)]; } }); if (!ok) break; a = b + floor(rr(1, 5)); } }
    for (const side of [-1, 1]) { let acc = 0; for (let q = 2; q < n - 2; q++) { acc += hypot(P[q][0] - P[q - 1][0], P[q][1] - P[q - 1][1]); const r = R[q]; if (acc < 2.3 + max(0, 5 - r) * .5 || r < 2.2) continue; acc = 0; const [tx, ty] = T[q], l = r * rr(.45, .95), nx = -ty * side, ny = tx * side, k = []; for (let z = 0; z <= 4; z++) { const u = z / 4, d = r - l * u; k.push([P[q][0] + nx * d + tx * l * u * .42, P[q][1] + ny * d + ty * l * u * .42]); } stroke(k, { w: min(.76, .22 + r * .062), taper: 1, g0: mix(g0, g1, q / n), n: () => [nx * 1.25, ny * 1.25, .16] }); } }
  } else { let acc = 0; for (let i = 1; i < n - 1; i++) { acc += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (acc < (o.sp ?? 3)) continue; acc = 0; const r = R[i], [tx, ty] = T[i], nx = -ty, ny = tx, k = []; for (let j = 0; j < 7; j++) { const th = -1.38 + 2.76 * j / 6; k.push([P[i][0] + nx * r * sin(th) + tx * cos(th) * r * .3, P[i][1] + ny * r * sin(th) + ty * cos(th) * r * .3]); } stroke(k, { w: o.hw ?? .5, g0: mix(g0, g1, i / n), n: (q, t) => { const th = -1.38 + 2.76 * t; return [nx * sin(th), ny * sin(th), cos(th)]; } }); } }
  const ol = o.ol ?? .85; stroke(L, { w: ol, g0, g1, s: o.s, ink: o.ink, n: (i) => [-T[i][1], T[i][0], .25] }); stroke(Q, { w: ol, g0, g1, s: o.s, ink: o.ink, n: (i) => [T[i][1], -T[i][0], .25] });
}
function frond(x, y, ang, len, bend, sc, g, tint, det) {
  const n = det > 1 ? 34 : 24, P = [], st = len / n; let a = ang, px = x, py = y; for (let i = 0; i <= n; i++) { P.push([px, py]); a += bend * (.35 + i / n) / n; px += sin(a) * st; py -= cos(a) * st; }
  const ph = t => 9 * sc * t * t; const g1 = g + .3; const order = [];
  for (let i = 2; i < n; i++) { const t = i / n, l = len * .25 * Math.pow(t, .55) * Math.pow(1 - t, .8) * 1.75 + 1.2; const A = P[i - 1], B = P[i + 1], dx = B[0] - A[0], dy = B[1] - A[1], q = hypot(dx, dy), tx = dx / q, ty = dy / q;
    for (const s of [-1, 1]) { const ca = .28 + .22 * t, ux = -ty * s * cos(ca) + tx * sin(ca), uy = tx * s * cos(ca) + ty * sin(ca), wx = -uy, wy = ux, L = l * rr(.92, 1.06), W = st * .36; const E = [], G = [], M = []; const m = 6; for (let k = 0; k <= m; k++) { const u = k / m, w = W * sin(PI * Math.pow(u * .93 + .07, .55)), cx = P[i][0] + ux * L * u + tx * u * u * L * .12, cy = P[i][1] + uy * L * u + ty * u * u * L * .12 + u * u * L * .05; M.push([cx, cy]); E.push([cx + wx * w, cy + wy * w]); G.push([cx - wx * w, cy - wy * w]); }
      const gg = g + .3 * t, sw = () => ph(t); strip(E, G, gg, gg, sw, tint); const up = s * (wx * tx + wy * ty) > 0 ? 1 : -1; const nA = [wx * .55, wy * .55, .62], nB = [-wx * .55, -wy * .55, .62];
      stroke(E, { w: .50, g0: gg, g1: gg + .03, s: sw, n: () => nA }); stroke(G, { w: .50, g0: gg, g1: gg + .03, s: sw, n: () => nB }); stroke(M, { w: .42, g0: gg, g1: gg + .03, s: sw, taper: 1 });
      if (det > 1 && L > 9) { const h = min(7, floor(L / 6)); for (let k = 1; k <= h; k++) { const u = k / (h + 1), v = min(m - 1, floor(u * m)), f = u * m - v, e = k2 => [mix(M[v][0], M[v + 1][0], f) + ux * 2, mix(M[v][1], M[v + 1][1], f) + uy * 2], ex = X => [mix(X[v][0], X[v + 1][0], f) + ux * 3.4, mix(X[v][1], X[v + 1][1], f) + uy * 3.4]; stroke([[mix(M[v][0], M[v + 1][0], f), mix(M[v][1], M[v + 1][1], f)], ex(E)], { w: .38, g0: gg + .02, s: sw, n: () => nA }); stroke([[mix(M[v][0], M[v + 1][0], f), mix(M[v][1], M[v + 1][1], f)], ex(G)], { w: .38, g0: gg + .02, s: sw, n: () => nB }); } }
    } }
  stroke(P, { w: 1.25 * sc, taper: 1, g0: g, g1, s: ph });
}
function fern(x, y, S, nf, spread, g, det = 2) { const F2 = []; for (let i = 0; i < nf; i++) { const u = nf > 1 ? i / (nf - 1) * 2 - 1 : 0; F2.push([u, rr(.78, 1.05) * (1 - .28 * u * u)]); } F2.sort((a, b) => abs(b[0]) - abs(a[0])); F2.forEach(([u, l], i) => frond(x + u * 7 * S / 200, y, u * spread * .72 + rr(-.06, .06), S * l, u * 1.55 * spread + rr(-.2, .2), S / 260, g + i * .025, 1 + (i % 2), det)); }
function shroom(x, y, h, r, lean, g) {
  const n = 12, P = [], R = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push([x + lean * h * t * t, y - h * t]); R.push(r * (.2 + .06 * (1 - t) ** 3 - .03 * t)); } tube(P, R, { g0: g, g1: g + .08, sp: 3.4, mode: 2, hw: .46 });
  const [cx, cy] = P[n], G = [], ry = r * .24; for (let i = 0; i <= 24; i++) { const a = i / 24 * 2 * PI; G.push([cx + cos(a) * r * .97, cy + sin(a) * ry + r * .02]); } fan(G, g + .06, 0, 0); stroke(G, { w: .7, g0: g + .06 }); for (let k = 0; k < 26; k++) { const a = k / 26 * PI + .06; stroke([[cx + cos(a) * r * .24, cy + sin(a) * ry * .25], [cx + cos(a) * r * .93, cy + sin(a) * ry * .93]], { w: .48, g0: g + .08 }); }
  const C = [], hgt = r * .92; for (let i = 0; i <= 26; i++) { const a = PI + i / 26 * PI; C.push([cx + cos(a) * r * (1 + .03 * sin(a * 3)), cy + sin(a) * hgt]); } const B = []; for (let i = 1; i < 26; i++) { const a = i / 26 * PI; B.push([cx + cos(a) * r, cy + sin(a) * ry * .35]); } fan(C.concat(B), g + .07, 0, 4);
  for (let k = -9; k <= 9; k++) { const u = k / 9.6, L = []; for (let i = 0; i <= 12; i++) { const v = i / 12 * 1.5; L.push([cx + r * u * sin(v) * 1.0, cy - hgt * cos(v) + ry * .33 * sin(v) * sqrt(1 - u * u) * .9]); } stroke(L, { w: r / 9.6 * .33, g0: g + .08, g1: g + .13, n: (i, t) => { const v = t * 1.5; return [u * sin(v), -cos(v) * .9, sqrt(max(.05, 1 - u * u * sin(v) ** 2)) * .75]; } }); }
  stroke(C, { w: 1.0, g0: g + .07, g1: g + .12, n: (i, t) => { const a = PI + t * PI; return [cos(a), sin(a), .15]; } }); stroke([C[26], ...B, C[0]], { w: .8, g0: g + .1 });
}
function crystal(x, y, ang, L, r, g, tint) { // three visible faces and a pointed cap, each ruled in its own direction
  const c = cos(ang), s = sin(ang), pt = (u, v) => [x + u * c + v * s, y + u * s - v * c], N = (a, z) => [a * c, a * s, z], f1 = rr(-.45, -.2), f2 = rr(.25, .55), sh = L * rr(.72, .82), tip = pt(r * rr(-.15, .2), L), k1 = sh + r * rr(-.2, .2), k2 = sh + r * rr(-.3, .25), k3 = sh - r * .1, k0 = sh - r * .15;
  const e = [[-1, k0], [f1, k1], [f2, k2], [1, k3]].map(([u, v]) => [pt(u * r, 0), pt(u * r, v)]); fan([e[0][0], e[0][1], tip, e[3][1], e[3][0]], g, 0, tint);
  const nr = [N(-.8, .45), N(-.02, 1), N(.75, .5)]; for (let q = 0; q < 3; q++) { const A = e[q], B = e[q + 1], m = max(5, floor(L / 3.3)); for (let i = 1; i < m; i++) { const t = i / m, sl = .10 * (q - 1); const a = [mix(A[0][0], A[1][0], cl(t + sl)), mix(A[0][1], A[1][1], cl(t + sl))], b = [mix(B[0][0], B[1][0], t), mix(B[0][1], B[1][1], t)]; const br = q === 1 && h1(i * 3.1 + x) < .45 ? .55 : 1; stroke([a, [mix(a[0], b[0], br * .5), mix(a[1], b[1], br * .5)], [mix(a[0], b[0], br), mix(a[1], b[1], br)]], { w: q === 1 ? .42 : .60, g0: g + .04 + t * .05, n: () => nr[q] }); }
    const mm = max(4, floor((L - sh) / 2.6)); for (let i = 1; i < mm; i++) { const t = i / mm; stroke([[mix(A[1][0], tip[0], t), mix(A[1][1], tip[1], t)], [mix(B[1][0], tip[0], t), mix(B[1][1], tip[1], t)]], { w: .50, g0: g + .1, n: () => { const z = nr[q]; return [z[0] * .8 + s * .5, z[1] * .8 - c * .5, z[2] * .7]; } }); } }
  e.forEach(([a, b], q) => { stroke([a, b], { w: q % 3 ? .62 : 1.05, g0: g, g1: g + .06 }); stroke([b, tip], { w: q % 3 ? .62 : 1.0, g0: g + .06, g1: g + .1 }); if (q) stroke([e[q - 1][1], b], { w: .6, g0: g + .06 }); });
}
function cluster(x, y, S, n, tilt, g, tint) { const C = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; C.push([u, i === (n >> 1) ? 1 : rr(.42, .8)]); } C.sort((a, b) => a[1] - b[1]); C.forEach(([u, k], i) => crystal(x + u * S * .30, y + abs(u) * S * .05, tilt + u * .62 + rr(-.08, .08), S * k, S * k * rr(.095, .135), g + i * .02, tint)); }

// ---------------------------------------------------------------- plate
let W = 1600, H = 1000, E = null, labels = [];
function plate(w, h) {
  seed = 11; nv = ni = 0; H = 1000; W = 1000 * w / h; const port = innerWidth / innerHeight < 1.24, hw = W / 2;
  const ew = port ? min(W * .84, 440) : min(640, W * .46), ek = ew / 1000, eh = CT.emblemBox[1] * ek, ey = port ? 225 : 158, gy = ey + eh * (port ? .90 : .895); E = { w: ew, h: eh, y: ey, gy, port };
  const tipY = ey + eh, edge = x => abs(x) / hw;

  // distant redwoods, lightly bitten
  const far = port ? [[-.86, 34], [.84, 40], [-.60, 15], [.62, 17]] : [[-.985, 78], [.975, 88], [-.835, 40], [.825, 44], [-.905, 17], [.895, 19], [-.765, 14], [.752, 15], [-.555, 9], [.545, 10], [-.508, 6], [.60, 6]];
  far.sort((a, b) => a[1] - b[1]).forEach(([u, r], k) => { const x = u * hw, m = max(5, floor(r / 1.7)), base = gy - 14 + r * .32, top = -30; const q = port ? .5 : .62; const Lp = [], Rp = []; for (let j = 0; j <= 30; j++) { const t = j / 30, y = mix(top, base, t), rad = r * (.86 + .1 * t + .55 * exp(-(1 - t) * 13)); Lp.push([x - rad, y]); Rp.push([x + rad, y]); } strip(Lp, Rp, 0, 0, null, 0);
    for (let i = 0; i <= m; i++) { const v = i / m * 2 - 1, P = []; for (let j = 0; j <= 64; j++) { const t = j / 64, y = mix(top, base, t), rad = r * (.86 + .1 * t + .55 * exp(-(1 - t) * 13)); P.push([x + rad * sin(v * 1.45) + vn(t * 16 + i * 5, k) * r * .035 + vn(t * 5 + i * 2, k + 9) * r * .03, y]); } const cut = h1(i * 7 + k); let a = 0; while (a < 64) { const b = min(64, a + floor(rr(6, 22))); if (b - a > 2) stroke(P.slice(a, b + 1), { w: (.34 + r * .0045) * (i % m ? 1 : 1.3), taper: 2, ink: q * (r > 30 ? 1 : .8), g0: .05 + .2 * (1 - b / 64), n: () => [sin(v * 1.45) * .8, .1, .9] }); a = b + floor(rr(1, 2.6)); } } });

  // soil: broken strata and stipple
  for (let y = gy + 7, row = 0; y < (port ? 903 : 1012); row++) { const d = (y - gy) / (1000 - gy); let x = -hw - 20 - rnd() * 30; while (x < hw + 10) { const l = rr(30, 150), P = [], m = max(3, floor(l / 9)); const tone = cl(.16 + d * .95 + .34 * vn(x * .006 + 3, floor(row / 7)) + .25 * (abs(x) / hw - .4)); for (let i = 0; i <= m; i++) { const xx = x + l * i / m; P.push([xx, y + 12 * vn(xx * .0065, 3) + 4 * vn(xx * .021 + y * .004, 5) + .7 * vn(xx * .12, row)]); } if (rnd() < .30 + tone * .9) stroke(P, { w: .30 + .78 * tone, taper: 2, ink: .74, g0: .10 + d * .3 + rnd() * .08 }); x += l + rr(1, 14) * (1.5 - tone); } y += mix(6.2, 4.3, d); }
  const dots = port ? 500 : 1100; for (let i = 0; i < dots; i++) { const d = Math.pow(rnd(), .7), x = rr(-hw, hw), y = mix(gy + 8, port ? 900 : 1000, d), r = rr(.4, 1.15); stroke([[x - r * .7, y], [x + r * .7, y]], { w: r, ink: .8, g0: .15 + d * .35 }); }
  for (let i = 0; i < (port ? 12 : 30); i++) { const x = rr(-hw, hw), y = rr(gy + 60, port ? 880 : 985), r = rr(4, 11), P = []; for (let k = 0; k <= 14; k++) { const a = k / 14 * 2 * PI; P.push([x + cos(a) * r * (1.25 + .2 * vn(k, i)), y + sin(a) * r * (.78 + .1 * vn(k + 3, i))]); } P[14] = P[0]; fan(P.slice(0, 14), .3, 0, 0); stroke(P, { w: .7, g0: .3, n: (q, t) => [cos(t * 2 * PI), sin(t * 2 * PI), .3] }); for (let k = 1; k < 4; k++) stroke([[x - r * .2 + k * 3, y + r * .55 - k], [x + r * .75, y + r * (.42 - k * .22)]], { w: .5, g0: .32 }); }
  // horizon
  { let x = -hw - 10; while (x < hw + 10) { const l = rr(40, 160), P = []; for (let i = 0; i <= 12; i++) { const xx = x + l * i / 12; P.push([xx, gy + 5 * vn(xx * .01, 2) + 2 * vn(xx * .05, 4)]); } stroke(P, { w: 1.0, taper: 2, g0: .08 + edge(x) * .12 }); x += l * rr(.82, 1.02); } for (let i = 0; i < (port ? 160 : 420); i++) { const x = rr(-hw, hw), y = gy + 5 * vn(x * .01, 2) + rr(-1, 4), l = rr(3, 12), a = rr(-.55, .55); if (abs(x) < 60) continue; stroke([[x, y], [x + a * l * .4, y - l * .6], [x + a * l, y - l]], { w: .62, taper: 1, g0: .16 + edge(x) * .12, s: t => t * 1.2 }); } }

  // roots
  const roots = [], tips = [];
  // Each main root starts hidden behind the emblem's lowest points, leaves as part of one fluted crown,
  // then bends out to its own heading. Nothing ever turns back up, so the whole mass reads as pulled by gravity.
  const hairs = [];
  const grow = (x, y, a, to, L, r, g, dep, u) => {
    const st = 5, n = floor(L / st), P = [], R = [], k = rnd() * 99, au = abs(u), k0 = ew / 640, b0 = (dep ? 0 : mix(52, 6, au)) * k0, bl = (dep ? 60 : mix(150, 92, au)) * k0, a1 = a; let wob = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, d = i * st, bend = dep ? cl(d / bl) : cl((d - b0) / bl), e = bend * bend * (3 - 2 * bend); P.push([x, y]);
      const flare = dep ? 1 + .55 * exp(-d / 11) : 1 + .20 * exp(-Math.pow((d - 30 * k0) / (34 * k0), 2));
      R.push(max(.42, r * (.66 * Math.pow(1 - t, 1.25) + .34 * Math.pow(1 - t, .55)) * flare * (1 + .13 * vn(i * .15, k) * cl(d / 60))));
      wob += (.050 * vn(i * .085, k) + .070 * vn(i * .24, k + 4)) * cl(d / 70); wob *= .965; const lim = 1.53 - .10 * t;
      const h = cl(mix(a1, to, e) + wob * (1 + .5 * t), -lim, lim) * (1 - .16 * t * (dep ? 1.4 : 1)); x += sin(h) * st; y += cos(h) * st;
      if (dep < 3 && i > (dep ? 3 : 14 * k0) && i < n - 4 && rnd() < [.088, .055, .022][dep]) { const sd = rnd() < (h > 0 ? .62 : .38) ? 1 : -1; grow(x, y, h, cl(h + sd * rr(.34, .88), -1.5, 1.5), L * (1 - t) * rr(.30, .62) + 24, R[i] * rr(.40, .62), g + .34 * t * (dep ? .6 : 1), dep + 1, u); }
      if (dep < 3 && i > 16 && rnd() < .20) { const sd = rnd() < .5 ? 1 : -1, ha = h + sd * rr(.7, 1.35), hl = rr(5, 19) * (1 - .4 * t), hx = x + cos(h) * sd * R[i] * .8, fall = abs(cos(ha)) * hl; hairs.push([[[hx, y], [hx + sin(ha) * hl * .55, y + fall * .45 + 1], [hx + sin(ha) * hl, y + fall + 2]], g + .36 * t]); }
    }
    roots.push({ P, R, g, g1: g + .34 * L / 500, dep, au }); tips.push([x, y]);
  };
  const nr = port ? 7 : 9, sy = ey + eh * .872; for (let i = 0; i < nr; i++) { const u = i / (nr - 1) * 2 - 1, au = abs(u), sg = Math.sign(u); const to = sg * (1.47 * Math.pow(au, .78)) + rr(-.07, .07); grow(u * ew * .050, sy + au * 6 * ek * 1.5, u * .10, to, (port ? 350 : 455) + (port ? 70 : hw * .60) * Math.pow(au, 1.4) + rr(-30, 30), mix(13.5, 10.2, au) * (port ? .72 : 1) * rr(.93, 1.07), .15 + .04 * rnd(), 0, u); }
  for (const [h, g] of hairs) stroke(h, { w: .42, taper: 1, g0: g, g1: g + .05, ink: .9 });
  roots.sort((a, b) => b.dep - a.dep || (a.dep ? a.R[0] - b.R[0] : b.au - a.au)).forEach((r, i) => { if (r.R[0] > 1.7) tube(r.P, r.R, { g0: r.g, g1: r.g1, k: i, ol: .42 + min(.46, r.R[2] * .05) }); else stroke(r.P, { w: max(.45, r.R[0] * .7), taper: 1, g0: r.g, g1: r.g1 }); });
  // the soil line gathers against the crown
  for (const sd of [-1, 1]) for (let q = 0; q < 9; q++) { const x0 = sd * (ew * .068 + rr(0, 7)), l = rr(14, 46), yy = gy + 1 + q * 2.1, P = []; for (let z = 0; z <= 6; z++) { const v = z / 6; P.push([x0 + sd * l * v, yy - 5 * (1 - v) * (1 - v) + 2 * vn(v * 3, q)]); } stroke(P, { w: .7, taper: 1, g0: .2 }); }

  // minerals in the soil
  const C = port ? [[-.60, 868, 96, 7, -.12, 3], [.64, 846, 84, 6, .16, 5], [.06, 886, 58, 6, .05, 3]] : [[-.70, 905, 150, 8, -.12, 3], [.715, 925, 165, 9, .10, 3], [-.33, 962, 84, 7, .1, 5], [.36, 945, 78, 6, -.14, 5], [.045, 985, 74, 6, .04, 3], [-.93, 800, 66, 5, .2, 5], [.95, 760, 60, 5, -.2, 3]];
  C.forEach(([u, y, S, n, t, c], i) => cluster(u * hw, y, S, n, t, .42 + i * .04, c));

  if (port) { fan([[-hw - 9, 903], [hw + 9, 903], [hw + 9, 1010], [-hw - 9, 1010]], 0, 0, 0); stroke([[-hw, 903], [0, 903.4], [hw, 903]], { w: .8, g0: .1, g1: .3 }); }
  // above ground
  if (port) { fern(-hw * .80, gy + 10, 200, 7, 1.15, .3); fern(hw * .84, gy + 12, 176, 7, 1.15, .34); shroom(-hw * .42, gy + 12, 34, 14, -.1, .5); shroom(-hw * .335, gy + 14, 22, 10, .16, .53); shroom(hw * .43, gy + 12, 28, 13, .12, .52); }
  else { const ff = cl((W - 420) / 1150, .7, 1); fern(-hw * .985, gy + 22, 215, 7, 1.0, .32, 1); fern(hw * .99, gy + 26, 225, 7, 1.0, .34, 1); fern(-hw * .735, gy + 20, 252 * ff, 9, 1.15, .28); fern(hw * .75, gy + 22, 240 * ff, 9, 1.15, .31);
    const sx = min(hw * .47, ew * .5 + 58); shroom(-sx - 22, gy + 8, 58, 25, -.12, .5); shroom(-sx + 14, gy + 14, 34, 16, .2, .54); shroom(-sx - 56, gy + 16, 26, 13, -.2, .56); shroom(sx + 6, gy + 12, 44, 20, .14, .52); shroom(sx + 40, gy + 16, 27, 13, .22, .56); fern(-sx - 86, gy + 16, 84, 6, 1.1, .45, 1); fern(sx + 86, gy + 16, 90, 6, 1.1, .46, 1); }

  // the emblem: official outline, ruled with lines that run parallel to its own edges
  CT.pieces.forEach((p, k) => { const Q = p.map(([x, y]) => [(x - 500) * ek, ey + y * ek]); const kite = k === 0 || false; const cx = Q.reduce((a, q) => a + q[0], 0) / Q.length; ear(Q, .02, abs(cx) < 5 && Q.length < 60 && min(...Q.map(q => q[1])) < ey + eh * .3 ? 3 : 0);
    let ar = 0; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; ar += a[0] * b[1] - b[0] * a[1]; }); 
    CT.iso[k].forEach((I, li) => { const L = []; for (let i = 0; i < I.length; i += 2) L.push([(I[i] - 500) * ek, ey + I[i + 1] * ek]); let a2 = 0; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; a2 += a[0] * b[1] - b[0] * a[1]; } const o = a2 > 0 ? 1 : -1; const D = []; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], m = max(1, floor(hypot(b[0] - a[0], b[1] - a[1]) / 7)); for (let j = 0; j < m; j++) D.push([mix(a[0], b[0], j / m), mix(a[1], b[1], j / m)]); } D.push(L[L.length - 1]); const g = .06 + .12 * h1(li + k * 3); stroke(D, { w: .78 * (ew / 640), g0: g, g1: g + .16, n: (i, t, dx, dy) => [dy * o * .82, -dx * o * .82, .56] }); });
    const O = Q.concat([Q[0], Q[1]]); stroke(O, { w: port ? .95 : 1.25, g0: 0, g1: .16 }); });

  // leader lines to the annotations
  labels = []; const fs = port ? 0 : 1; if (!port) { const lx = min(hw - 30 - 118 / (h / 1000), ew * .5 + 250), S = (u, v) => [(u - .5) * ew, ey + v * eh]; const spec = [['home', -1, .10, S(.336, .035)], ['music', -1, .335, S(.112, .478)], ['merch', 1, .10, S(.664, .035)], ['contact', 1, .335, S(.888, .478)]];
    for (const [id, s, v, tg] of spec) { const y = ey + eh * v, x0 = s * lx; labels.push({ id, s, x: x0, y }); if (Kit.q.has('plain')) continue; const P = [[x0 - s * 6, y], [tg[0] + s * 54, y], [tg[0] + s * 9, tg[1] + (y < tg[1] ? -1 : 1) * 0]]; stroke([P[0], [mix(P[0][0], P[1][0], .5), y], P[1]], { w: .5, g0: .5, g1: .56 }); stroke([P[1], P[2]], { w: .5, g0: .56, g1: .6 }); const c = []; for (let i = 0; i <= 14; i++) c.push([tg[0] + s * 5 + cos(i / 14 * 2 * PI) * 3.2, tg[1] + sin(i / 14 * 2 * PI) * 3.2]); stroke(c, { w: .5, g0: .6 }); } }

  // ------------------------------------------------ seen only at night
  hidStart = ni; const kx = 0, ky = ey + eh * (936 / 2388);
  for (const [r, w] of [[.0705, .5], [.182, .45], [.294, .5], [.4755, .4], [.77, .4]]) { const P = [], R = r * ew, m = 160; for (let i = 0; i <= m; i++) { const a = i / m * 2 * PI - PI / 2; P.push([kx + cos(a) * R, ky + sin(a) * R]); } stroke(P, { w, g0: .0 }); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI - PI / 2, r0 = .0705 * ew, r1 = (i % 3 ? .4755 : .77) * ew; stroke([[kx + cos(a) * r0, ky + sin(a) * r0], [kx + cos(a) * r1, ky + sin(a) * r1]], { w: .3 }); }
  const hy = (x, y, a, L, d) => { const P = [[x, y]], n = floor(L / 6), k = rnd() * 99; for (let i = 0; i < n; i++) { a += .42 * vn(i * .33, k) + rr(-.12, .12); x += sin(a) * 6; y += cos(a) * 6; if (y < gy + 6) { a = PI - a; y = gy + 6; } P.push([x, y]); if (d < 3 && rnd() < .11) hy(x, y, a + rr(-1, 1), L * rr(.3, .6), d + 1); if (rnd() < .035) { const c = []; for (let j = 0; j <= 8; j++) c.push([x + cos(j / 4 * PI) * 1.7, y + sin(j / 4 * PI) * 1.7]); stroke(c, { w: 1.0 }); } } stroke(P, { w: .62 - .1 * d, taper: 1 }); };
  for (const t of tips) if (rnd() < .34) hy(t[0], t[1], rr(-PI, PI), rr(40, 150), 1);
  for (let i = 0; i < (port ? 12 : 30); i++) hy(rr(-hw, hw), rr(gy + 30, 990), rr(-PI, PI), rr(90, 240), 0);
  // a moth, resting where nobody looks by day
  { const mx = port ? hw * .62 : hw * .545, my = port ? 150 : 118, s = port ? .62 : .95, q = (a, b, c, d, n = 14) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; P.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } return P; };
    for (const m of [-1, 1]) { const X = P => P.map(([x, y]) => [mx + m * x * s, my + y * s]), D = (P, w = .8) => stroke(X(P), { w }); D(q([3, -8], [30, -46], [66, -54], [84, -44])); D(q([84, -44], [80, -22], [66, -4], [52, 8])); D(q([52, 8], [34, 10], [16, 8], [4, 4])); D(q([4, 4], [24, 14], [50, 22], [46, 40])); D(q([46, 40], [42, 58], [26, 78], [22, 66])); D(q([22, 66], [18, 44], [10, 26], [3, 14])); for (let i = 1; i < 8; i++) { const t = i / 8; D(q([5, -5], [22, -20 + 10 * t], [44, -34 + 34 * t], [mix(83, 54, t), mix(-42, 6, t)], 8), .4); D(q([5, 8], [14, 16 + 8 * t], [26, 24 + 16 * t], [mix(47, 24, t), mix(30, 64, t)], 8), .4); } for (const [ex, ey2, er] of [[50, -26, 5.5], [30, 38, 5]]) for (const k of [1, .62, .25]) { const c = []; for (let i = 0; i <= 16; i++) c.push([ex + cos(i / 8 * PI) * er * k, ey2 + sin(i / 8 * PI) * er * k]); D(c, .6); } D(q([2, -14], [8, -26], [16, -32], [24, -30]), .6); }
    const b = [], r = []; for (let i = 0; i <= 16; i++) { b.push([mx, my + (-14 + 44 * i / 16) * s]); r.push(4.4 * s * sin(PI * (i + 1.5) / 19)); } for (let i = 1; i < 16; i++) stroke([[mx - r[i], b[i][1]], [mx + r[i], b[i][1]]], { w: .8 }); }
}

// ---------------------------------------------------------------- drawing
const cv = $('#c'); let gl, P1, P2, vao, vbo, ebo, msaa, msT, inkT, inkF, washT, washF, pw = 0, ph = 0, ready = false;
const VS = `layout(location=0)in vec2 p;layout(location=1)in vec2 o;layout(location=2)in float w;layout(location=3)in vec3 n;layout(location=4)in vec4 m;// g,s,ink,tint
uniform vec2 R;uniform float px,T,G;uniform vec3 L;uniform vec2 Lp;uniform int pass;out float a,k;flat out int tn;
void main(){tn=int(m.w+.5*sign(m.w+.01));k=m.z;a=smoothstep(m.x-.001,m.x+.035,G);vec2 q=p;
 float ph=p.x*.006+p.y*.004;q.x+=m.y*(sin(T*.42+ph)+.45*sin(T*.93+ph*2.7));q.y+=m.y*.35*sin(T*.55+ph*1.6);
 float hw=w;if(n.z>-2.){vec3 l=normalize(vec3(Lp-p,260.)*.0024+L);float s=1.-max(dot(normalize(n),l),0.);hw*=mix(.10,1.45,smoothstep(.06,.92,s));}
 if(m.w<-.5){float e=hw*px;float mn=.42;if(e<mn){a*=max(e/mn,0.);e=mn;}q+=o*(e+.35)/px;if(pass==1)q=vec2(1e6);}
 gl_Position=vec4(q.x/R.x*2.,1.-q.y/R.y*2.,0,1);}`;
const FS = `in float a,k;flat in int tn;uniform int pass;uniform vec3 wash[6];out vec4 c;void main(){if(pass==1){c=vec4(wash[max(tn,0)],a);return;}c=vec4(k,k,0,a);}`;
const CS = `in vec2 uv;out vec4 c;uniform sampler2D ink,wsh;uniform vec2 R;uniform sampler2D emb;uniform float T,asp,night,rad,px,dim,ek;uniform vec2 lp,fo,ld;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec2 u=vec2(uv.x,1.-uv.y),q=vec2((u.x-.5)*asp,u.y)*1000.;vec2 t=texture(ink,uv).rg;
 // paper: mould lines, fibre, foxing, handled edges
 float f1=fb(q*.0042),f2=fb(q*.021+9.),fi=vn(vec2(q.x*.9+q.y*.35,q.y*.055-q.x*.02))*.5+vn(vec2(q.x*.05,q.y*1.1))*.5,gr=h(floor(q*px)+.5);
 vec3 pa=mix(vec3(.800,.748,.625),vec3(.882,.842,.734),smoothstep(.25,.72,f1));pa*=.955+.06*f2+.035*(fi-.5)+.028*(gr-.5);
 float fx=smoothstep(.735,.82,fb(q*.012+31.))*.5+smoothstep(.80,.9,vn(q*.05+3.))*smoothstep(.55,.7,f1)*.35;pa=mix(pa,vec3(.66,.52,.34),fx*.42);
 vec2 e=min(vec2((u.x)*asp,u.y),vec2((1.-u.x)*asp,1.-u.y))*1000.;float ed=min(e.x,e.y)+26.*(f2-.5)+14.*(f1-.5);pa*=mix(vec3(.70,.60,.44),vec3(1),smoothstep(-8.,120.,ed+18.));
 // plate mark
 float pm=min(e.x,e.y)-22.;pa*=1.-.09*exp(-pm*pm/3.)+.05*exp(-(pm-3.)*(pm-3.)/3.);
 vec3 ws=textureLod(wsh,uv+(vec2(f2,fi)-.5)*.006,1.).rgb;float gran=smoothstep(.25,.75,fb(q*.03+5.));pa*=mix(vec3(1),ws,.62+.38*gran);
 float ik=t.r*(.90+.10*smoothstep(.2,.5,f2))*(1.-.16*step(.93,gr));vec3 day=mix(pa,pa*vec3(.060,.110,.088)+vec3(.012,.020,.016),ik);
 // blind embossing: shapes pressed into the sheet without ink, visible only by the light across them
 if(ek>.002){vec2 e1=vec2(1.6/1000./asp,0.),e2=vec2(0.,1.6/1000.);vec2 g=vec2(texture(emb,uv+e1).r-texture(emb,uv-e1).r,texture(emb,uv+e2).r-texture(emb,uv-e2).r);vec2 g2=vec2(texture(emb,uv+e1*3.).r-texture(emb,uv-e1*3.).r,texture(emb,uv+e2*3.).r-texture(emb,uv-e2*3.).r);vec2 l=normalize(vec2(ld.x,-ld.y)+1e-4);float sh=dot(g*1.0+g2*.55,l);float hh=texture(emb,uv).r;day*=1.+ek*(-clamp(sh*.62,-.20,.34)+.030*hh);}
 // night: the press kit's black stock and gold
 vec2 d=(u-lp)*vec2(asp,1.);float nz=(fb(q*.009+T*.02)-.5)*.13+(f2-.5)*.05;float m=smoothstep(rad+.004,rad-.018,length(d)+nz);
 vec2 d2=(u-fo)*vec2(asp,1.);float fl=night*(asp+1.6)-.35;float m2=smoothstep(fl+.02,fl-.10,length(d2)+nz*2.2);m=max(m,m2);
 if(m>.001){float sp=step(.9965,h(floor(q*.8)))*(.3+.7*h(floor(q*.8)+4.));vec3 bk=vec3(.026,.033,.029)*(.65+.7*f1)+vec3(.55,.40,.20)*sp*.35;
  float g1=textureLod(ink,uv,2.).g,g2=textureLod(ink,uv,4.).g,g3=textureLod(ink,uv,5.6).g;float pl=.72+.28*sin(T*.5+q.x*.006+f1*7.);
  float fade=mix(1.,.10,dim);vec3 gold=mix(vec3(.60,.46,.26),vec3(.86,.73,.50),f2);
  vec3 hid=mix(vec3(.46,.74,.56),vec3(.86,.62,.32),smoothstep(.35,.65,fb(q*.004+2.)));
  vec3 n=bk+gold*pow(t.r,2.4)*.92*fade+(hid*t.g*.62+hid*(g1*.30+g2*.42+g3*.50)*.42*pl)*mix(1.,.26,dim);
  float rim=m*(1.-m)*4.;day=mix(day,day*vec3(.45,.36,.25),rim*.55);day=mix(day,n,m);}
 day+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)*.014;c=vec4(day,1);}`;
const WASH = [1, 1, 1, .80, .86, .66, .72, .82, .62, .80, .73, .86, .93, .74, .52, .90, .84, .70];

function setup() {
  gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: Kit.still }); if (!gl) throw new Error('no webgl2');
  P1 = Kit.program(gl, VS, FS); P2 = Kit.program(gl, Kit.QUAD, CS); vao = gl.createVertexArray(); vbo = gl.createBuffer(); ebo = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo); let o = 0; [2, 2, 1, 3, 4].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, F * 4, o); o += n * 4; });
}
const pathD = (d, vb2) => `<svg viewBox="0 0 ${vb2[0]} ${vb2[1].toFixed(1)}" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
$('.day .word').innerHTML = pathD(CT.word, CT.wordBox);
const night = $('.day').cloneNode(true); night.className = 'layer night'; night.setAttribute('aria-hidden', 'true'); night.querySelectorAll('a').forEach(a => { a.tabIndex = -1; a.removeAttribute('data-go'); }); $('.day').after(night);
// section rule: two of the emblem's own branches, laid flat
for (const s of document.querySelectorAll('.rule')) { const p = CT.pieces[8].map(([x, y]) => `${((x - 546) * .33 + 172).toFixed(1)},${((y - 377) * .09).toFixed(1)}`).join(' '), q = CT.pieces[7].map(([x, y]) => `${((x - 451) * .33 + 158).toFixed(1)},${((y - 377) * .09).toFixed(1)}`).join(' '); s.innerHTML = `<polygon points="${p}"/><polygon points="${q}"/>`; }

function layout() {
  const w = innerWidth, h = Kit.measure(), dpr = min(devicePixelRatio || 1, 2, sqrt(9e6 / (w * h))) * Kit.scale; pw = cv.width = Math.round(w * dpr); ph = cv.height = Math.round(h * dpr); plate(w, h);
  const s = h / 1000; for (const L of document.querySelectorAll('.layer')) { const wd = L.querySelector('.word'), em = L.querySelector('.emblem'); const ww = E.port ? min(210, w * .5) : cl(218 * s, 150, 300); wd.style.cssText = `width:${ww}px;top:${E.port ? h * .088 : 40 * s}px`; em.style.cssText = `left:${w / 2 - E.w * s / 2}px;top:${E.y * s}px;width:${E.w * s}px;height:${E.h * s}px`;
    L.querySelectorAll('nav a').forEach((a, i) => { if (E.port) { const k = [.125, .375, .625, .875][i]; a.style.cssText = `left:${k * 100}%;translate:-50% 0;bottom:calc(var(--badge,0px) + max(18px,env(safe-area-inset-bottom)))`; } else { const l = labels[i], x = w / 2 + l.x * s; a.style.cssText = l.s < 0 ? `right:${w - x + 2}px;top:${l.y * s - 23}px` : `left:${x + 2}px;top:${l.y * s - 23}px`; } }); }
  if (!gl) return;
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, vb.subarray(0, nv * F), gl.STATIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ib.subarray(0, ni), gl.STATIC_DRAW);
  for (const t of [inkT, washT]) if (t) gl.deleteTexture(t); for (const f of [inkF, washF, msaa]) if (f) gl.deleteFramebuffer(f); if (msT) gl.deleteRenderbuffer(msT);
  inkT = Kit.tex(gl, pw, ph, { i: gl.RG8, f: gl.RG, min: gl.LINEAR_MIPMAP_LINEAR }); inkF = Kit.fbo(gl, inkT); washT = Kit.tex(gl, pw >> 1, ph >> 1, { min: gl.LINEAR_MIPMAP_LINEAR }); washF = Kit.fbo(gl, washT);
  msaa = gl.createFramebuffer(); msT = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, msaa); gl.bindRenderbuffer(gl.RENDERBUFFER, msT); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RG8, pw, ph); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msT); ready = true;
}
let flood = 0, floodTo = 0, dim = 0, dimTo = 0, G = Kit.still || Kit.reduce.matches ? 2 : 0, GTo = 2, ek = 0, ekTo = 0, home = true, from = [.5, .35], lx = .5, ly = .3, embT = null, embFn = null; const doc = document.documentElement;
const ec = document.createElement('canvas'), ex = ec.getContext('2d', { willReadFrequently: false });
function paintEmboss() {
  if (!gl || !embFn) return; const w = innerWidth, h = Kit.H, k = min(1, 1400 / w); ec.width = Math.round(w * k); ec.height = Math.round(h * k); ex.setTransform(1, 0, 0, 1, 0, 0); ex.fillStyle = '#000'; ex.fillRect(0, 0, ec.width, ec.height); ex.setTransform(k, 0, 0, k, 0, 0); ex.fillStyle = ex.strokeStyle = '#fff'; embFn(ex, w, h);
  if (!embT) embT = Kit.tex(gl, 1, 1); gl.bindTexture(gl.TEXTURE_2D, embT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, ec); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
}
function draw(T, dt) {
  Kit.ease(dt, 4); const p = Kit.ptr, red = Kit.reduce.matches, now = red || Kit.still; const sp = now ? 1 : 1 - exp(-dt * (floodTo > flood ? 1.35 : 2.9)); flood += (floodTo - flood) * sp; if (abs(floodTo - flood) < .002) flood = floodTo; dim += (dimTo - dim) * (now ? 1 : 1 - exp(-dt * 1.9)); ek += (ekTo - ek) * (now ? 1 : 1 - exp(-dt * (ekTo ? 1.3 : 4)));
  if (now) G = GTo; else if (G < GTo) G = min(GTo, G + dt * (T < 7 && !Plate.moved ? .182 : .55)); else if (G > GTo) G = max(GTo, min(G, 1.05) - dt * 1.15);
  const wander = p.seen ? 0 : p.idle; const tx = mix(p.x, .5 + .37 * sin(T * .083 + 1.1), wander), ty = mix(p.y, .50 + .33 * sin(T * .117 + .4), wander); lx = red ? (p.last ? p.tx : .73) : tx; ly = red ? (p.last ? p.ty : .74) : ty; if (Kit.q.has('lx')) { lx = +Kit.q.get('lx'); ly = +Kit.q.get('ly'); }
  const vis = cl((G - .75) * 2), rad = (E.port ? .115 : .165) * vis * (1 + .03 * sin(T * .7)) * (floodTo ? 1 - flood : 1) * (home ? 1 : 0), R = [W, 1000], w = innerWidth, h = Kit.H;
  const fr = (flood * (w / h + 1.6) - .35) * h, near = flood > .02 && fr > rad * h; night.style.setProperty('--x', (near ? from[0] : lx) * w + 'px'); night.style.setProperty('--y', (near ? from[1] : ly) * h + 'px'); night.style.setProperty('--r', max(0, near ? fr : rad * h * .98) + 'px');
  if (!ready) return;
  gl.bindVertexArray(vao); gl.useProgram(P1.p); const u = P1.u; gl.uniform2f(u.R, ...R); gl.uniform1f(u.px, ph / 1000); gl.uniform1f(u.T, red ? 0 : T); const a = red ? .8 : T * .11; gl.uniform3f(u.L, cos(a) * .5 - .25, -.55 + .2 * sin(a * 1.3), .62); gl.uniform2f(u.Lp, (lx - .5) * W, ly * 1000); gl.uniform3fv(u.wash, WASH); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindFramebuffer(gl.FRAMEBUFFER, washF); gl.viewport(0, 0, pw >> 1, ph >> 1); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1i(u.pass, 1); gl.uniform1f(u.G, G); gl.drawElements(gl.TRIANGLES, hidStart, gl.UNSIGNED_INT, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, msaa); gl.viewport(0, 0, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1i(u.pass, 0); gl.colorMask(true, false, false, false); gl.drawElements(gl.TRIANGLES, hidStart, gl.UNSIGNED_INT, 0); gl.colorMask(false, true, false, false); gl.uniform1f(u.G, min(2, G + 1)); gl.drawElements(gl.TRIANGLES, ni - hidStart, gl.UNSIGNED_INT, hidStart * 4); gl.colorMask(true, true, true, true);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, inkF); gl.blitFramebuffer(0, 0, pw, ph, 0, 0, pw, ph, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(P2.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, inkT); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, washT); gl.generateMipmap(gl.TEXTURE_2D);
  const c = P2.u; if (!embT) embT = Kit.tex(gl, 1, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, embT); gl.uniform1i(c.emb, 2); gl.uniform1f(c.ek, ek); { const m = p.seen ? 1 - p.idle : 0, q = red ? .8 : T * .16; gl.uniform2f(c.ld, mix(cos(q) * .8 - .3, (p.x - .5) * 2.2, m), mix(-.75 + .2 * sin(q * 1.3), (p.y - .5) * 2.2, m)); } gl.uniform1i(c.ink, 0); gl.uniform1i(c.wsh, 1); gl.uniform1f(c.T, T); gl.uniform1f(c.asp, w / h); gl.uniform1f(c.px, ph / 1000); gl.uniform1f(c.night, flood); gl.uniform1f(c.dim, dim); gl.uniform1f(c.rad, rad > .002 ? rad : -1); gl.uniform2f(c.lp, lx, ly); gl.uniform2f(c.fo, ...from); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
try { setup(); } catch (e) { Kit.fail(e); gl = null; }
layout(); Kit.rescale = layout; let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); paintEmboss(); Kit.kick && Kit.kick(); }, 160); });
// what the site can ask of the plate
window.Plate = {
  moved: false, night: false, W: () => W,
  // tone: 'plate' (home), 'night' (gold on black) or 'paper' (the engraving withdraws and leaves the sheet)
  go(tone, f, instant) {
    this.moved = this.moved || !instant; home = tone === 'plate'; if (home) this.night = false; if (f) from = [f.x, f.y];
    floodTo = tone === 'night' ? 1 : 0; dimTo = tone === 'night' ? 1 : 0; GTo = tone === 'paper' ? -.1 : 2;
    if (instant) { flood = floodTo; dim = dimTo; if (!home) G = GTo; } Kit.kick && Kit.kick();
  },
  toggleNight(f) { if (!home) return; this.night = !this.night; from = [f.x, f.y]; floodTo = this.night ? 1 : 0; Kit.kick && Kit.kick(); return this.night; },
  emboss(fn) { ekTo = fn ? 1 : 0; if (fn) { embFn = fn; paintEmboss(); } Kit.kick && Kit.kick(); },
};
Kit.loop(draw);
}
