/* ===== Study engine core: random numbers, fractions, polynomials, TeX, parsing, checkers, polynomial graphs ===== */

/* ---------- random (seeded so a problem can be rebuilt) ---------- */
let RNG = Math.random;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R = {
  r: () => RNG(),
  int: (a, b) => a + Math.floor(RNG() * (b - a + 1)),
  pick: a => a[Math.floor(RNG() * a.length)],
  shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(RNG() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  nz: (a, b) => { let v; do v = R.int(a, b); while (!v); return v; }
};
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

/* ---------- exact fractions ---------- */
class Q {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; this.n = n / g; this.d = d / g; }
  static of(x) { return x instanceof Q ? x : new Q(x, 1); }
  add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return this.add(Q.of(o).neg()); }
  mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  abs() { return new Q(Math.abs(this.n), this.d); }
  get v() { return this.n / this.d; }
  isZero() { return this.n === 0; }
  sign() { return Math.sign(this.n); }
  eq(o) { o = Q.of(o); return this.n === o.n && this.d === o.d; }
  tex() { return this.d === 1 ? String(this.n) : (this.n < 0 ? '-' : '') + '\\frac{' + Math.abs(this.n) + '}{' + this.d + '}'; }
  txt() { return this.d === 1 ? String(this.n) : this.n + '/' + this.d; }
}

/* ---------- polynomials: arrays of Q, index = power ---------- */
const P = {
  trim(p) { p = p.slice(); while (p.length > 1 && p[p.length - 1].isZero()) p.pop(); return p; },
  add(a, b) { const r = []; for (let i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || new Q(0)).add(b[i] || new Q(0))); return P.trim(r); },
  mul(a, b) { const r = Array.from({ length: a.length + b.length - 1 }, () => new Q(0)); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = r[i + j].add(x.mul(y)); })); return P.trim(r); },
  pow(a, m) { let r = [new Q(1)]; for (let i = 0; i < m; i++) r = P.mul(r, a); return r; },
  ev(a, x) { let s = 0; for (let i = a.length - 1; i >= 0; i--) s = s * x + a[i].v; return s; },
  deg(a) { return a.length - 1; }
};

/* ---------- TeX helpers ---------- */
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const M = t => `<span class="m">${esc(t)}</span>`;
const MD = t => `<span class="m d">${esc(t)}</span>`;
function termTex(c, k, first) {
  const ab = c.abs();
  const body = k === 0 ? ab.tex() : (ab.eq(1) ? '' : ab.tex()) + (k === 1 ? 'x' : 'x^{' + k + '}');
  return first ? (c.sign() < 0 ? '-' : '') + body : (c.sign() < 0 ? ' - ' : ' + ') + body;
}
function polyTex(p, order) {
  order = order || [...p.keys()].reverse();
  let out = '', first = true;
  for (const k of order) { const c = p[k]; if (!c || c.isZero()) continue; out += termTex(c, k, first); first = false; }
  return out || '0';
}
function termTxt(c, k, first) {
  const ab = c.abs();
  const body = k === 0 ? ab.txt() : (ab.eq(1) ? '' : ab.txt()) + (k === 1 ? 'x' : 'x^' + k);
  return first ? (c.sign() < 0 ? '-' : '') + body : (c.sign() < 0 ? ' - ' : ' + ') + body;
}
function polyTxt(p) { let out = '', first = true; for (let k = p.length - 1; k >= 0; k--) { if (p[k].isZero()) continue; out += termTxt(p[k], k, first); first = false; } return out || '0'; }

/* linear factor p·x + q (rev: written q + p·x, e.g. (3 − x)) */
function lin(p, q, rev = false) {
  const co = p === 1 ? '' : p === -1 ? '-' : String(p);
  let tex, txt;
  if (q === 0) { tex = txt = co + 'x'; }
  else if (!rev) { tex = '(' + co + 'x ' + (q < 0 ? '- ' + -q : '+ ' + q) + ')'; txt = '(' + co + 'x' + (q < 0 ? '-' + -q : '+' + q) + ')'; }
  else { const ac = Math.abs(p) === 1 ? '' : Math.abs(p); tex = '(' + q + ' ' + (p < 0 ? '- ' : '+ ') + ac + 'x)'; txt = '(' + q + (p < 0 ? '-' : '+') + ac + 'x)'; }
  return { poly: [new Q(q), new Q(p)], tex, txt, bare: q === 0, p, q, roots: [new Q(-q, p)] };
}
/* quadratic factor (x − r1)(x − r2) written expanded */
function quadF(r1, r2) {
  const poly = P.mul([new Q(-r1), new Q(1)], [new Q(-r2), new Q(1)]);
  return { poly, tex: '(' + polyTex(poly) + ')', txt: '(' + polyTxt(poly) + ')', bare: false, p: 1, quad: true, roots: [new Q(r1), new Q(r2)] };
}
/* factored polynomial {a, fs:[{f, m}]} */
function Fx(a, fs) { return { a: Q.of(a), fs }; }
function Fexpand(F) { let r = [F.a]; for (const { f, m } of F.fs) r = P.mul(r, P.pow(f.poly, m)); return r; }
function Fparts(F, key) {
  return F.fs.map(({ f, m }) => {
    const s = f[key];
    if (m === 1) return s;
    if (f.bare && f.p === 1) return key === 'tex' ? 'x^{' + m + '}' : 'x^' + m;
    if (f.bare) return key === 'tex' ? '(' + s + ')^{' + m + '}' : '(' + s + ')^' + m;
    return key === 'tex' ? s + '^{' + m + '}' : s + '^' + m;
  });
}
function Ftex(F) {
  const a = F.a, parts = Fparts(F, 'tex');
  let pre = a.eq(1) ? '' : a.eq(-1) ? '-' : a.tex();
  return pre + parts.join('');
}
function Ftxt(F) { const a = F.a; const pre = a.eq(1) ? '' : a.eq(-1) ? '-' : a.txt(); return pre + Fparts(F, 'txt').join(''); }
function Froots(F) { const out = []; for (const { f, m } of F.fs) for (const r of f.roots) out.push({ r, m }); return out; }
function Ffn(F) { const p = Fexpand(F); return x => P.ev(p, x); }
function distinctRootVals(F) { const s = []; for (const { r } of Froots(F)) if (!s.some(v => v.eq(r))) s.push(r); return s.sort((a, b) => a.v - b.v); }

/* ---------- graphs ---------- */
const W = { x0: -6, x1: 6, y0: -10, y1: 10 };
function curveFits(fn, rootVals) {
  if (Math.abs(fn(W.x0)) <= 10.5 || Math.abs(fn(W.x1)) <= 10.5) return false;
  let inside = false, pieces = 0;
  for (let i = 0; i <= 1200; i++) { const x = W.x0 + (W.x1 - W.x0) * i / 1200; const inn = Math.abs(fn(x)) <= W.y1; if (inn && !inside) pieces++; inside = inn; }
  if (pieces !== 1) return false;
  const rs = [...new Set(rootVals)].sort((a, b) => a - b);
  for (let i = 0; i + 1 < rs.length; i++) {
    let mx = 0; for (let t = 1; t < 60; t++) mx = Math.max(mx, Math.abs(fn(rs[i] + (rs[i + 1] - rs[i]) * t / 60)));
    if (mx < 1.5 || mx > 9.3) return false;
  }
  return true;
}
const A_MAGS = [[1, 1], [1, 2], [1, 3], [1, 4], [1, 6], [2, 1], [1, 8], [3, 1], [1, 5], [1, 10], [1, 12], [1, 16], [1, 20], [1, 24]];
function rootsFn(roots, a) { return x => roots.reduce((s, { r, m }) => s * Math.pow(x - r, m), a.v); }
function fitA(roots, sign, filter) {
  for (const [n, d] of A_MAGS) {
    const a = new Q(sign * n, d);
    if (filter && !filter(a)) continue;
    if (curveFits(rootsFn(roots, a), roots.map(o => o.r))) return a;
  }
  return null;
}
function genShape({ minDeg = 2, maxDeg = 5, triple = true, avoidZero = false, aFilter, extra } = {}) {
  for (let t = 0; t < 2000; t++) {
    const deg = R.int(minDeg, maxDeg), ms = []; let left = deg;
    while (left > 0) { let m = 1; const u = R.r(); if (u < 0.28 && left >= 2) m = 2; else if (u < 0.36 && left >= 3 && triple) m = 3; ms.push(m); left -= m; }
    if (ms.length < 2) continue;
    const pool = R.shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(v => !(avoidZero && v === 0)));
    const roots = ms.map((m, i) => ({ r: pool[i], m })).sort((u, v) => u.r - v.r);
    if (roots.some((o, i) => i && o.r - roots[i - 1].r < 1)) continue;
    const a = fitA(roots, R.pick([1, -1]), aFilter);
    if (!a) continue;
    if (extra && !extra(roots, a)) continue;
    return { roots, a };
  }
  throw new Error('shape');
}
function shapeF(roots, a) { return Fx(a, roots.map(({ r, m }) => ({ f: lin(1, -r), m }))); }

let SVGN = 0;
function fmtNum(v) { return (v < 0 ? '−' : '') + Math.abs(v); }
function graphSVG(fn, { dots = [], labels = [], small = false } = {}) {
  const id = 'ah' + (++SVGN), sx = 30, sy = 15, Wd = 360, Ht = 300;
  const X = x => (x - W.x0) * sx, Y = y => (W.y1 - y) * sy;
  let g = '';
  for (let x = W.x0; x <= W.x1; x++) g += `<line class="gg" x1="${X(x)}" y1="0" x2="${X(x)}" y2="${Ht}"/>`;
  for (let y = W.y0; y <= W.y1; y++) g += `<line class="gg" x1="0" y1="${Y(y)}" x2="${Wd}" y2="${Y(y)}"/>`;
  g += `<line class="ga" x1="0" y1="${Y(0)}" x2="${Wd}" y2="${Y(0)}"/><line class="ga" x1="${X(0)}" y1="0" x2="${X(0)}" y2="${Ht}"/>`;
  for (const x of [-4, -2, 2, 4]) g += `<text class="gl" x="${X(x)}" y="${Y(0) + 13}" text-anchor="middle">${fmtNum(x)}</text>`;
  for (const y of [-8, -6, -4, -2, 2, 4, 6, 8]) g += `<text class="gl" x="${X(0) - 4}" y="${Y(y) + 3.5}" text-anchor="end">${fmtNum(y)}</text>`;
  const N = 1500, pts = [];
  let prev = null;
  for (let i = 0; i <= N; i++) {
    const x = W.x0 + (W.x1 - W.x0) * i / N, y = fn(x), inn = Math.abs(y) <= W.y1;
    if (inn) {
      if (!pts.length && prev) { const yb = prev.y > 0 ? W.y1 : W.y0, xb = prev.x + (x - prev.x) * (yb - prev.y) / (y - prev.y); pts.push([xb, yb]); }
      pts.push([x, y]);
    } else if (pts.length && prev && Math.abs(prev.y) <= W.y1) { const yb = y > 0 ? W.y1 : W.y0, xb = prev.x + (x - prev.x) * (yb - prev.y) / (y - prev.y); pts.push([xb, yb]); break; }
    prev = { x, y };
  }
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('');
  g += `<path class="gc" d="${d}" marker-start="url(#${id})" marker-end="url(#${id})"/>`;
  for (const [x, y] of dots) g += `<circle class="gd" cx="${X(x)}" cy="${Y(y)}" r="4"/>`;
  for (const [x, y, t] of labels) g += `<text class="gt" x="${X(x) + 8}" y="${Y(y) + (y >= 0 ? -7 : 16)}">${t}</text>`;
  return `<svg class="graph${small ? ' sm' : ''}" viewBox="-2 -2 ${Wd + 4} ${Ht + 4}" role="img" aria-label="graph of a polynomial"><defs><marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path class="gm" d="M0,0 L10,5 L0,10 z"/></marker></defs>${g}</svg>`;
}

/* ---------- parsing student input ---------- */
function clean(s) {
  return String(s).replace(/[−–—]/g, '-').replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/⁵/g, '^5').replace(/⁶/g, '^6').replace(/\*\*/g, '^').replace(/X/g, 'x').replace(/Y/g, 'y');
}
function parseNum(s) {
  s = clean(s).replace(/\s+/g, '').replace(/^x=/, '');
  if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s);
  const m = s.match(/^([+-]?)\(?([+-]?(?:\d+\.?\d*|\.\d+))\)?\/\(?([+-]?(?:\d+\.?\d*|\.\d+))\)?$/);
  if (m) { const v = parseFloat(m[2]) / parseFloat(m[3]); return m[1] === '-' ? -v : v; }
  return NaN;
}
function tokenize(s) {
  s = clean(s).replace(/\[|\{/g, '(').replace(/\]|\}/g, ')').replace(/sqrt|rad/gi, '√').replace(/abs/gi, 'α');
  for (let g = 0; g < 6 && /\|/.test(s); g++) s = s.replace(/\|([^|]*)\|/, 'α($1)');
  if (/\|/.test(s)) throw 'An absolute value bar | is missing its partner.';
  const toks = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if ((t.match(/\./g) || []).length > 1 || t === '.') throw `"${t}" isn't a number I can read.`; toks.push({ t: 'n', v: parseFloat(t) }); i = j; continue; }
    if (c === 'x') { toks.push({ t: 'x' }); i++; continue; }
    if (c === 'y') { toks.push({ t: 'y' }); i++; continue; }
    if (c === '√') { toks.push({ t: 'sqrt' }); i++; continue; }
    if (c === 'α') { toks.push({ t: 'abs' }); i++; continue; }
    if ('+-*/^()'.includes(c)) { toks.push({ t: c }); i++; continue; }
    throw `I don't understand "${c}". Use x, numbers, + − * / ^ and parentheses.`;
  }
  return toks;
}
function parseExpr(s) {
  const toks = tokenize(s); let k = 0;
  if (!toks.length) throw 'Type an answer first.';
  const peek = () => toks[k], eat = t => (toks[k] && toks[k].t === t ? (k++, true) : false);
  function expr() { let n = term(); while (peek() && (peek().t === '+' || peek().t === '-')) { const op = toks[k++].t; n = { t: op, a: n, b: term() }; } return n; }
  function term() {
    let n = unary();
    for (;;) {
      const p = peek(); if (!p) break;
      if (p.t === '*' || p.t === '/') { k++; n = { t: p.t, a: n, b: unary() }; }
      else if (p.t === 'n' || p.t === 'x' || p.t === 'y' || p.t === '(' || p.t === 'sqrt' || p.t === 'abs') n = { t: '*', a: n, b: power(), imp: true };
      else break;
    }
    return n;
  }
  function unary() { if (eat('-')) return { t: 'neg', a: unary() }; if (eat('+')) return unary(); return power(); }
  function power() { const b = atom(); if (eat('^')) return { t: '^', a: b, b: expo() }; return b; }
  function expo() { if (eat('-')) return { t: 'neg', a: expo() }; return atom(); }
  function atom() {
    const p = toks[k];
    if (!p) throw 'Your answer seems to stop in the middle.';
    if (p.t === 'n') { k++; return { t: 'n', v: p.v }; }
    if (p.t === 'x') { k++; return { t: 'x' }; }
    if (p.t === 'y') { k++; return { t: 'y' }; }
    if (p.t === 'sqrt') { k++; return { t: 'sqrt', a: atom() }; }
    if (p.t === 'abs') { k++; return { t: 'abs', a: atom() }; }
    if (p.t === '(') { k++; const e = expr(); if (!eat(')')) throw 'A closing parenthesis ) is missing.'; return { t: 'paren', a: e }; }
    if (p.t === ')') throw 'There is an extra closing parenthesis ).';
    throw `Something is missing before "${p.t}".`;
  }
  const n = expr();
  if (k < toks.length) throw toks[k].t === ')' ? 'There is an extra closing parenthesis ).' : `Something is off near "${toks[k].t}".`;
  return n;
}
function evalN(n, x, y = 0) {
  switch (n.t) {
    case 'n': return n.v; case 'x': return x; case 'y': return y; case 'paren': return evalN(n.a, x, y);
    case '+': return evalN(n.a, x, y) + evalN(n.b, x, y); case '-': return evalN(n.a, x, y) - evalN(n.b, x, y);
    case '*': return evalN(n.a, x, y) * evalN(n.b, x, y); case '/': return evalN(n.a, x, y) / evalN(n.b, x, y);
    case '^': return Math.pow(evalN(n.a, x, y), evalN(n.b, x, y)); case 'neg': return -evalN(n.a, x, y);
    case 'sqrt': return Math.sqrt(evalN(n.a, x, y));
    case 'abs': return Math.abs(evalN(n.a, x, y));
  }
}
function hasX(n) { return n.t === 'x' || (n.a && hasX(n.a)) || (n.b && hasX(n.b)) || false; }
/* float polynomial from AST, or null */
function toPoly(n) {
  const add = (a, b) => { const r = []; for (let i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || 0) + (b[i] || 0)); return r; };
  const mul = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((u, i) => b.forEach((v, j) => { r[i + j] += u * v; })); return r; };
  function go(n) {
    if (!hasX(n)) return [evalN(n, 0)];
    switch (n.t) {
      case 'n': return [n.v]; case 'x': return [0, 1]; case 'paren': return go(n.a);
      case '+': { const a = go(n.a), b = go(n.b); return a && b && add(a, b); }
      case '-': { const a = go(n.a), b = go(n.b); return a && b && add(a, b.map(v => -v)); }
      case 'neg': { const a = go(n.a); return a && a.map(v => -v); }
      case '*': { const a = go(n.a), b = go(n.b); return a && b && mul(a, b); }
      case '/': { if (hasX(n.b)) return null; const a = go(n.a), c = evalN(n.b, 0); return a && c ? a.map(v => v / c) : null; }
      case 'sqrt': case 'abs': return null;
      case '^': { if (hasX(n.b)) return null; const e = evalN(n.b, 0); if (!Number.isInteger(e) || e < 0 || e > 14) return null; const a = go(n.a); if (!a) return null; let r = [1]; for (let i = 0; i < e; i++) r = mul(r, a); return r; }
    }
  }
  const r = go(n); if (!r) return null;
  while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-9) r.pop();
  return r;
}
function nodeTex(n) {
  switch (n.t) {
    case 'n': return String(n.v); case 'x': return 'x'; case 'y': return 'y';
    case 'paren': return '\\left(' + nodeTex(n.a) + '\\right)';
    case '+': return nodeTex(n.a) + '+' + nodeTex(n.b);
    case '-': return nodeTex(n.a) + '-' + nodeTex(n.b);
    case 'neg': return '-' + nodeTex(n.a);
    case 'abs': return '\\left|' + nodeTex(n.a.t === 'paren' ? n.a.a : n.a) + '\\right|';
    case 'sqrt': return '\\sqrt{' + nodeTex(n.a.t === 'paren' ? n.a.a : n.a) + '}';
    case '*': return nodeTex(n.a) + (n.imp ? '' : '\\cdot ') + nodeTex(n.b);
    case '/': { const u = n.a.t === 'paren' ? n.a.a : n.a, v = n.b.t === 'paren' ? n.b.a : n.b; return u.t === 'neg' ? '-\\frac{' + nodeTex(u.a) + '}{' + nodeTex(v) + '}' : '\\frac{' + nodeTex(u) + '}{' + nodeTex(v) + '}'; }
    case '^': { const e = n.b.t === 'paren' ? n.b.a : n.b; return '{' + nodeTex(n.a) + '}^{' + nodeTex(e) + '}'; }
  }
}
const TESTX = [-2.73, -1.31, -0.47, 0.38, 1.17, 1.93, 2.61, 3.42];
function sameFn(f, g) { return TESTX.every(x => { const a = f(x), b = g(x); return isFinite(a) && Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b)); }); }
function factorsOf(n) {
  if (n.t === '*') return [...factorsOf(n.a), ...factorsOf(n.b)];
  if (n.t === 'neg') return [{ t: 'n', v: -1 }, ...factorsOf(n.a)];
  if (n.t === 'paren' && (n.a.t === '*' || n.a.t === 'neg' || n.a.t === 'paren')) return factorsOf(n.a);
  if (n.t === '/' && !hasX(n.b)) return [...factorsOf(n.a), { t: 'n', v: 1 }];
  return [n];
}
/* is this a product of constants, monomials and linear factors with no common factor left? */
function factoredIssue(n) {
  for (let f of factorsOf(n)) {
    if (!hasX(f)) continue;
    let base = f;
    if (base.t === '^' && !hasX(base.b)) base = base.a;
    while (base.t === 'paren') base = base.a;
    const p = toPoly(base);
    if (!p) return 'Write your answer as a product of factors.';
    const d = p.length - 1;
    if (p.slice(0, d).every(c => Math.abs(c) < 1e-9)) continue; // monomial like 3x²
    if (d >= 2) return `${M(nodeTex(base))} can still be factored.`;
    if (d === 1) {
      const [c0, c1] = p;
      if (Number.isInteger(c0) && Number.isInteger(c1) && gcd(c0, c1) > 1) return `${M(nodeTex(base))} still has a common factor of ${gcd(c0, c1)}. Pull it out to the front.`;
    }
  }
  return null;
}
function parseList(s) {
  const items = clean(s).split(/,|;|\bor\b|\band\b/).map(t => t.trim()).filter(Boolean);
  if (!items.length) throw 'Type your answers, separated by commas.';
  return items.map(t => { const v = parseNum(t); if (isNaN(v)) throw `I couldn't read "${t}". Use numbers like -3 or 2/3, separated by commas.`; return v; });
}
function parseIntervals(s) {
  let t = clean(s).replace(/∞|infinity/gi, 'inf').replace(/\s+/g, '');
  if (!t) throw 'Type your answer first.';
  if (/^(allrealnumbers|allreals|r|ℝ)$/i.test(t)) t = '(-inf,inf)';
  const out = [];
  for (const piece of t.split(/∪|U|u/)) {
    const m = piece.match(/^([\(\[])([^,]+),([^\]\)]+)([\)\]])$/);
    if (!m) throw 'Write intervals like (−4, 1] or (−∞, 2) ∪ [5, ∞). Type "inf" for ∞ and "U" for ∪, or use the buttons.';
    const end = e => { if (/^-inf$/.test(e)) return -Infinity; if (/^\+?inf$/.test(e)) return Infinity; const v = parseNum(e); if (isNaN(v)) throw `I couldn't read "${e}".`; return v; };
    const lo = end(m[2]), hi = end(m[3]);
    if ((lo === -Infinity && m[1] === '[') || (hi === Infinity && m[4] === ']') || lo === Infinity || hi === -Infinity) throw '∞ and −∞ always get a parenthesis, never a bracket.';
    if (lo >= hi) throw `In ${piece.replace(/inf/g, '∞')}, the smaller number goes first.`;
    out.push({ lo, hi, loC: m[1] === '[', hiC: m[4] === ']' });
  }
  return out;
}
function inSet(ivs, x) { return ivs.some(v => (x > v.lo || (v.loC && Math.abs(x - v.lo) < 1e-9)) && (x < v.hi || (v.hiC && Math.abs(x - v.hi) < 1e-9))); }
function ivTex(ivs) { const e = v => v === Infinity ? '\\infty' : v === -Infinity ? '-\\infty' : new QD(v).tex(); return ivs.map(v => (v.loC ? '[' : '(') + e(v.lo) + ', ' + e(v.hi) + (v.hiC ? ']' : ')')).join(' \\cup '); }
function ivTxt(ivs) { const e = v => v === Infinity ? 'inf' : v === -Infinity ? '-inf' : String(v); return ivs.map(v => (v.loC ? '[' : '(') + e(v.lo) + ',' + e(v.hi) + (v.hiC ? ']' : ')')).join(' U '); }
/* a decimal that we know is a simple fraction → TeX */
class QD { constructor(v) { for (let d = 1; d <= 60; d++) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) { this.q = new Q(n, d); return; } } this.q = null; this.v = v; } tex() { return this.q ? this.q.tex() : String(this.v); } }

/* ---------- shared answer pieces ---------- */
const OK = { ok: true };
const no = msg => ({ ok: false, msg });
const END_OPTS = [{ v: '+', html: M('\\infty') }, { v: '-', html: M('-\\infty') }];
const endTex = v => v === '+' ? '\\infty' : '-\\infty';
function endsOf(deg, sign) { const right = sign > 0 ? '+' : '-'; const left = deg % 2 === 0 ? right : (right === '+' ? '-' : '+'); return { left, right }; }
function endParts(deg, sign) {
  const e = endsOf(deg, sign);
  return [
    { key: 'L', label: `As ${M('x \\to -\\infty')}, ${M('y \\to')}`, kind: 'choice', options: END_OPTS, ans: e.left,
      check: v => v === e.left ? OK : no(deg % 2 === 0 ? 'Even degree means both ends point the same way.' : 'Odd degree means the two ends point opposite ways.') },
    { key: 'R', label: `As ${M('x \\to \\infty')}, ${M('y \\to')}`, kind: 'choice', options: END_OPTS, ans: e.right,
      check: v => v === e.right ? OK : no('The right end follows the sign of the leading coefficient. Positive goes up to ∞, and negative goes down to −∞.') }
  ];
}
function endSentence(deg, sign) {
  const e = endsOf(deg, sign);
  return `The leading coefficient is ${sign > 0 ? 'positive, so the right end goes up' : 'negative, so the right end goes down'}. The degree is ${deg % 2 ? 'odd, so the left end goes the opposite way' : 'even, so the left end goes the same way'}. As ${M('x \\to -\\infty')}, ${M('y \\to ' + endTex(e.left))}, and as ${M('x \\to \\infty')}, ${M('y \\to ' + endTex(e.right))}.`;
}
function numCheck(target, wrong) {
  return v => { const x = parseNum(v); if (isNaN(x)) return no('Enter a number. Fractions like 3/4 are fine.'); return Math.abs(x - target) < 1e-6 ? OK : no(typeof wrong === 'function' ? wrong(x) : wrong); };
}
function listCheck(targets, extra) {
  const T = []; targets.forEach(t => { if (!T.some(u => Math.abs(u - t) < 1e-9)) T.push(t); });
  return v => {
    let L; try { L = parseList(v); } catch (e) { return no(e); }
    const S = []; L.forEach(t => { if (!S.some(u => Math.abs(u - t) < 1e-6)) S.push(t); });
    const hit = T.filter(t => S.some(s => Math.abs(s - t) < 1e-6)).length;
    const wrong = S.filter(s => !T.some(t => Math.abs(s - t) < 1e-6));
    if (hit === T.length && !wrong.length) return OK;
    if (extra) { const m = extra(S, T, hit, wrong); if (m) return no(m); }
    if (wrong.length && wrong.every(w => T.some(t => Math.abs(t + w) < 1e-6))) return no('Check your signs. The factor (x + 3) is zero when x = −3, not 3.');
    if (!wrong.length) return no(`You have ${hit} of the ${T.length} values. There ${T.length - hit === 1 ? 'is one' : 'are ' + (T.length - hit)} more.`);
    return no(`${wrong.length === 1 ? 'One of your values isn\'t' : 'Some of your values aren\'t'} right. Set each factor equal to 0.`);
  };
}
function exprCheck(targetFn, diagnose) {
  return v => {
    let n; try { n = parseExpr(v); } catch (e) { return no(e); }
    const f = x => evalN(n, x);
    if (sameFn(f, targetFn)) return OK;
    return no(diagnose ? diagnose(n, f) : 'Not quite.');
  };
}
function ineqCheck(target, rootVals) {
  return v => {
    let iv; try { iv = parseIntervals(v); } catch (e) { return no(e); }
    const ends = []; iv.forEach(o => { if (isFinite(o.lo)) ends.push(o.lo); if (isFinite(o.hi)) ends.push(o.hi); });
    const crit = [...new Set([...rootVals, ...ends])].sort((a, b) => a - b);
    const tests = [crit[0] - 1000, crit[crit.length - 1] + 1000];
    crit.forEach((c, i) => { tests.push(c); if (i + 1 < crit.length) tests.push((c + crit[i + 1]) / 2); });
    let atRoot = false, elsewhere = false, opposite = true;
    for (const x of tests) {
      const a = inSet(iv, x), b = inSet(target, x), isRoot = rootVals.some(r => Math.abs(r - x) < 1e-9);
      if (a !== b) { if (isRoot) atRoot = true; else elsewhere = true; }
      if (!isRoot && a === b) opposite = false;
    }
    if (!atRoot && !elsewhere) return OK;
    const badEnd = ends.find(e => !rootVals.some(r => Math.abs(r - e) < 1e-6));
    if (badEnd !== undefined) return no(`The endpoints of your intervals should be zeros of the polynomial. Check whether ${fmtNum(+badEnd.toFixed(4))} really is a zero.`);
    if (!elsewhere) return no('Your intervals are in the right places. Check the brackets: use [ ] when the zeros are included (≤ or ≥), and ( ) when they are not (< or >).');
    if (opposite) return no('Those are the regions with the opposite sign. < 0 means below the x-axis (negative), and > 0 means above it (positive).');
    return no('Not quite. Make a sign chart: mark the zeros, then decide whether the polynomial is positive or negative in each region.');
  };
}
function signChart(fn, rootVals) {
  const rs = [...new Set(rootVals)].sort((a, b) => a - b);
  const mids = [rs[0] - 1, ...rs.slice(1).map((r, i) => (r + rs[i]) / 2), rs[rs.length - 1] + 1];
  let h = '<div class="signs">';
  mids.forEach((m, i) => {
    const s = fn(m) > 0;
    h += `<span class="sg ${s ? 'pos' : 'neg'}">${s ? '+' : '−'}</span>`;
    if (i < rs.length) h += `<span class="sz">${M(new QD(rs[i]).tex())}</span>`;
  });
  return h + '</div>';
}


/* ---------- problem type registry ---------- */
/* Each library file calls addTypes([...]). A type is { id, name, sub, ref, gen }. ids must be unique across the library. */
const TYPES = {};
function addTypes(list) { for (const t of list) { if (TYPES[t.id]) throw new Error('Duplicate problem type id: ' + t.id); TYPES[t.id] = t; } }
function makeProblem(typeId, seed) { RNG = mulberry32(seed); try { return TYPES[typeId].gen(); } finally { RNG = Math.random; } }
