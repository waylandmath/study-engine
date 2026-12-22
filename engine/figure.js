/* ===== Study engine: geometry figures, dot grids, exact radicals and simplified-radical checkers ===== */

/* ---------- exact radicals: c·√r with r square-free ---------- */
function sqf(n) { let c = 1, r = n; for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) { r /= k * k; c *= k; } return [c, r]; }
class Rad {
  constructor(c, r = 1) { c = Q.of(c); const [k, s] = sqf(r); this.c = c.mul(k); this.r = s; }
  times(q) { return new Rad(this.c.mul(q), this.r); }            // × rational
  timesSqrt(m) { return new Rad(this.c, this.r * m); }           // × √m
  overSqrt(m) { return new Rad(this.c.div(m), this.r * m); }     // ÷ √m (rationalized)
  get v() { return this.c.v * Math.sqrt(this.r); }
  isInt() { return this.r === 1 && this.c.d === 1; }
  tex() {
    const c = this.c, sg = c.sign() < 0 ? '-' : '', n = Math.abs(c.n);
    if (this.r === 1) return c.tex();
    const top = (n === 1 ? '' : n) + '\\sqrt{' + this.r + '}';
    return sg + (c.d === 1 ? top : '\\frac{' + top + '}{' + c.d + '}');
  }
  txt() {
    const c = this.c, sg = c.sign() < 0 ? '-' : '', n = Math.abs(c.n);
    if (this.r === 1) return c.txt();
    const top = (n === 1 ? '' : n) + 'sqrt(' + this.r + ')';
    return sg + (c.d === 1 ? top : top + '/' + c.d);
  }
  plain() { return this.txt().replace(/sqrt\((\d+)\)/g, '√$1').replace(/-/g, '−'); }
}
/* a sum of radicals { r: Q } → TeX / text, e.g. 4 + 3√2 + 2√5 */
function radSum(terms) { const m = {}; for (const t of terms) m[t.r] = (m[t.r] || new Q(0)).add(t.c); return m; }
function radSumVal(m) { return Object.keys(m).reduce((s, r) => s + m[r].v * Math.sqrt(+r), 0); }
function radSumTex(m) {
  const ks = Object.keys(m).map(Number).filter(r => !m[r].isZero()).sort((a, b) => a - b);
  if (!ks.length) return '0';
  return ks.map((r, i) => { const c = m[r], body = new Rad(c.abs(), r).tex(); return (i ? (c.sign() < 0 ? ' - ' : ' + ') : (c.sign() < 0 ? '-' : '')) + body; }).join('');
}
function radSumTxt(m) {
  const ks = Object.keys(m).map(Number).filter(r => !m[r].isZero()).sort((a, b) => a - b);
  if (!ks.length) return '0';
  return ks.map((r, i) => { const c = m[r], body = new Rad(c.abs(), r).txt(); return (i ? (c.sign() < 0 ? ' - ' : ' + ') : (c.sign() < 0 ? '-' : '')) + body; }).join('');
}

/* ---------- simplified-radical checking ---------- */
function sqrtNodes(n, acc = []) { if (n.t === 'sqrt') acc.push(n); if (n.a) sqrtNodes(n.a, acc); if (n.b) sqrtNodes(n.b, acc); return acc; }
function sqrtInDen(n) { if (n.t === '/' && sqrtNodes(n.b).length) return true; return !!((n.a && sqrtInDen(n.a)) || (n.b && sqrtInDen(n.b))); }
function radTerms(n) {
  const out = [];
  (function go(n, s) {
    if (n.t === '+') { go(n.a, s); go(n.b, s); }
    else if (n.t === '-') { go(n.a, s); go(n.b, -s); }
    else if (n.t === 'neg') go(n.a, -s);
    else if (n.t === 'paren' && ['+', '-', 'neg', 'paren'].includes(n.a.t)) go(n.a, s);
    else out.push(n);
  })(n, 1);
  return out;
}
function radFormIssue(n) {
  if (sqrtInDen(n)) return 'Rationalize the denominator: no square roots in the bottom of a fraction.';
  const seen = {}; let nums = 0;
  for (const t of radTerms(n)) {
    const sq = sqrtNodes(t);
    if (!sq.length) { nums++; continue; }
    if (sq.length > 1) return 'Multiply the square roots into one: √a · √b = √(ab), then simplify.';
    const r = evalN(sq[0].a, 0);
    if (!Number.isInteger(r) || r < 0) return 'Keep a whole number under each square root.';
    const [c, s] = sqf(r);
    if (s === 1) return `√${r} = ${c}. Write it as a whole number.`;
    if (c > 1) return `Simplify √${r} = ${c}√${s}.`;
    if (seen[s]) return `Combine like terms: you have more than one √${s} term.`;
    seen[s] = 1;
  }
  if (nums > 1) return 'Combine the whole-number terms.';
  return null;
}
const sameV = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
/* exact answer in simplified radical form; diag(value) may return a specific message */
function radCheck(target, diag) {
  return v => {
    let n; try { n = parseExpr(v); } catch (e) { return no(e); }
    if (hasX(n) || hasY(n)) return no('Your answer should be a number, like 4√3.');
    const val = evalN(n, 0);
    if (!isFinite(val)) return no('Check what\'s under the square root.');
    if (sameV(val, target)) { const iss = radFormIssue(n); return iss ? no('Right value, but not in simplified radical form. ' + iss) : OK; }
    if (Math.abs(val - target) < 0.011) return no('That\'s a decimal. This one wants the exact answer in simplified radical form, like 4√3.');
    const m = diag && diag(val); return no(m || 'Not quite.');
  };
}
/* decimal rounded to two places */
function decCheck(target, diag) {
  return v => {
    let n; try { n = parseExpr(v); } catch (e) { return no(e); }
    if (hasX(n) || hasY(n)) return no('Your answer should be a number.');
    const val = evalN(n, 0);
    if (sqrtNodes(n).length && sameV(val, target)) return no('Right value! This one asks for a decimal, rounded to two decimal places.');
    if (Math.abs(val - target) <= 0.0051) return OK;
    if (Math.abs(val - target) < 0.06) return no('Close. Round to two decimal places.');
    const m = diag && diag(val); return no(m || 'Not quite.');
  };
}

/* ---------- figures ---------- */
/* F = { pts: {A:[x,y]}, segs: [{ a, b, label, ticks, dash }], right: [[A, V, B]], angles: [{ at, a, b, label }], vlabels: {A:'A'} or {A:['A','NE']} to place a label on one side, rot } */
function figSVG(F, { w = 320, h = 230, small = false, wide = false } = {}) {
  const rot = (F.rot || 0) * Math.PI / 180, ids = Object.keys(F.pts);
  const P = {}; for (const k of ids) { const [x, y] = F.pts[k]; P[k] = [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]; }
  const xs = ids.map(k => P[k][0]), ys = ids.map(k => P[k][1]), pad = 34;
  const sc = Math.min((w - 2 * pad) / ((Math.max(...xs) - Math.min(...xs)) || 1), (h - 2 * pad) / ((Math.max(...ys) - Math.min(...ys)) || 1));
  const ox = (w - sc * (Math.max(...xs) - Math.min(...xs))) / 2 - sc * Math.min(...xs), oy = (h - sc * (Math.max(...ys) - Math.min(...ys))) / 2 + sc * Math.max(...ys);
  const S = k => [ox + sc * P[k][0], oy - sc * P[k][1]];
  const cx = ids.reduce((s, k) => s + S(k)[0], 0) / ids.length, cy = ids.reduce((s, k) => s + S(k)[1], 0) / ids.length;
  const unit = (dx, dy) => { const l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  let g = '';
  for (const s of F.segs) {
    const [x1, y1] = S(s.a), [x2, y2] = S(s.b);
    g += `<line class="fl${s.dash ? ' dash' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    let [nx, ny] = unit(-(y2 - y1), x2 - x1);
    const side = s.side || 0;
    if (s.toward) { const [tx, ty] = S(s.toward); if (nx * (tx - mx) + ny * (ty - my) < 0) { nx = -nx; ny = -ny; } }
    else if (side ? side < 0 : (nx * (mx - cx) + ny * (my - cy) < 0)) { nx = -nx; ny = -ny; }
    if (s.ticks) { const [ux, uy] = unit(x2 - x1, y2 - y1); for (let t = 0; t < s.ticks; t++) { const o = (t - (s.ticks - 1) / 2) * 5, px = mx + ux * o, py = my + uy * o; g += `<line class="ft" x1="${(px - nx * 6).toFixed(1)}" y1="${(py - ny * 6).toFixed(1)}" x2="${(px + nx * 6).toFixed(1)}" y2="${(py + ny * 6).toFixed(1)}"/>`; } }
    if (s.par) { const [ux, uy] = unit(x2 - x1, y2 - y1), t = s.parAt || 0.72, px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t; for (let k = 0; k < s.par; k++) { const qx = px + ux * k * 6, qy = py + uy * k * 6; g += `<path class="fc" d="M${(qx - ux * 6 - nx * 5).toFixed(1)},${(qy - uy * 6 - ny * 5).toFixed(1)} L${qx.toFixed(1)},${qy.toFixed(1)} L${(qx - ux * 6 + nx * 5).toFixed(1)},${(qy - uy * 6 + ny * 5).toFixed(1)}"/>`; } }
    if (s.label) g += `<foreignObject x="${(mx + nx * 20 - 45).toFixed(1)}" y="${(my + ny * 18 - 13).toFixed(1)}" width="90" height="26"><div class="flab">${s.label}</div></foreignObject>`;
  }
  for (const [a, v, b] of F.right || []) {
    const [vx, vy] = S(v), [ax, ay] = S(a), [bx, by] = S(b), [u1, u2] = unit(ax - vx, ay - vy), [w1, w2] = unit(bx - vx, by - vy), q = 11;
    g += `<path class="fr" d="M${(vx + u1 * q).toFixed(1)},${(vy + u2 * q).toFixed(1)} L${(vx + u1 * q + w1 * q).toFixed(1)},${(vy + u2 * q + w2 * q).toFixed(1)} L${(vx + w1 * q).toFixed(1)},${(vy + w2 * q).toFixed(1)}"/>`;
  }
  for (const an of F.angles || []) {
    const [vx, vy] = S(an.at), [ax, ay] = S(an.a), [bx, by] = S(an.b), [u1, u2] = unit(ax - vx, ay - vy), [w1, w2] = unit(bx - vx, by - vy);
    const [bxx, byy] = unit(u1 + w1, u2 + w2), r = 16, half = Math.acos(Math.max(-1, Math.min(1, u1 * w1 + u2 * w2))) / 2, dist = an.dist || (an.wide ? Math.min(95, 24 / Math.max(Math.sin(half), 0.2) + 16) : Math.min(62, 15 / Math.max(Math.sin(half), 0.2) + 8));
    const sweep = (u1 * w2 - u2 * w1) > 0 ? 1 : 0;
    if (an.arc !== false) g += `<path class="fa" d="M${(vx + u1 * r).toFixed(1)},${(vy + u2 * r).toFixed(1)} A${r},${r} 0 0,${sweep} ${(vx + w1 * r).toFixed(1)},${(vy + w2 * r).toFixed(1)}"/>`;
    g += `<foreignObject x="${(vx + bxx * dist - 45).toFixed(1)}" y="${(vy + byy * dist - 12).toFixed(1)}" width="90" height="24"><div class="flab sm">${an.label}</div></foreignObject>`;
  }
  for (const k of ids) { if (F.nodots && F.nodots.includes(k)) continue; const [x, y] = S(k); g += `<circle class="fdot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`; }
  const DIRS = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0], NE: [0.71, -0.71], NW: [-0.71, -0.71], SE: [0.71, 0.71], SW: [-0.71, 0.71] };
  for (let [k, t] of Object.entries(F.vlabels || {})) { let d = null; if (Array.isArray(t)) [t, d] = t; const [x, y] = S(k), [ux, uy] = d ? DIRS[d] : unit(x - cx, y - cy); g += `<text class="fv" x="${(x + ux * 14).toFixed(1)}" y="${(y + uy * 14 + 5).toFixed(1)}" text-anchor="middle">${t}</text>`; }
  return `<svg class="fig${small ? ' sm' : ''}${wide ? ' wide' : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="figure">${g}</svg>`;
}
/* polygon on a dot grid; pts are lattice points */
function dotGridSVG(poly, W = 8, H = 4, { small = false, extra = [] } = {}) {
  const s = 34, pad = 16, X = x => pad + x * s, Y = y => pad + (H - 1 - y) * s;
  let g = '';
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) g += `<circle class="fdot" cx="${X(x)}" cy="${Y(y)}" r="3"/>`;
  g += `<path class="fl" d="${poly.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ',' + Y(p[1])).join('')}Z"/>`;
  for (const [p, q] of extra) g += `<line class="fl" x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}"/>`;
  return `<svg class="fig grid${small ? ' sm' : ''}" viewBox="0 0 ${2 * pad + (W - 1) * s} ${2 * pad + (H - 1) * s}" role="img" aria-label="shape on a dot grid">${g}</svg>`;
}
