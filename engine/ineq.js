/* ===== Study engine: linear and circle inequalities, shaded graphs, relation parser ===== */

function hasY(n) { return n.t === 'y' || (n.a && hasY(n.a)) || (n.b && hasY(n.b)) || false; }
const W3 = { x0: -8, x1: 8, y0: -8, y1: 8 };
const FLIP = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' };
const DASH = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' };
const OPTEX = { '<': '<', '<=': '\\le', '>': '>', '>=': '\\ge' };
const OPTXT = { '<': '<', '<=': '<=', '>': '>', '>=': '>=' };
const strictOp = op => op === '<' || op === '>';
function satOp(v, op) { return op === '<' ? v < -1e-9 : op === '<=' ? v <= 1e-9 : op === '>' ? v > 1e-9 : v >= -1e-9; }

/* ---------- linear and circle inequalities ---------- */
/* line: A x + B y + C (op) 0 ; circle: (x-h)^2 + (y-k)^2 - r2 (op) 0 */
function IL(A, B, C, op, tex, txt) { return { type: 'line', A, B, C, op, tex, txt, g: (x, y) => A * x + B * y + C }; }
function IC(h, k, r2, op) {
  const sq = (v, c) => v === 0 ? c + '^{2}' : '(' + c + (v > 0 ? ' - ' + v : ' + ' + -v) + ')^{2}';
  const sqT = (v, c) => v === 0 ? c + '^2' : '(' + c + (v > 0 ? '-' + v : '+' + -v) + ')^2';
  return { type: 'circ', h, k, r2, op, g: (x, y) => (x - h) ** 2 + (y - k) ** 2 - r2,
    tex: sq(h, 'x') + ' + ' + sq(k, 'y') + ' ' + OPTEX[op] + ' ' + r2, txt: sqT(h, 'x') + '+' + sqT(k, 'y') + OPTXT[op] + r2 };
}
const withOp = (I, op) => I.type === 'line' ? Object.assign({}, I, { op }) : IC(I.h, I.k, I.r2, op);
function clipPoly(poly, val) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const c = poly[i], p = poly[(i + poly.length - 1) % poly.length], cv = val(c), pv = val(p);
    const at = () => [p[0] + (c[0] - p[0]) * pv / (pv - cv), p[1] + (c[1] - p[1]) * pv / (pv - cv)];
    if (cv <= 0) { if (pv > 0) out.push(at()); out.push(c); } else if (pv <= 0) out.push(at());
  }
  return out;
}
function lineInWin(I, win) {
  const C = [[win.x0, win.y0], [win.x1, win.y0], [win.x1, win.y1], [win.x0, win.y1]], pts = [];
  for (let i = 0; i < 4; i++) {
    const p = C[i], q = C[(i + 1) % 4], gp = I.g(...p), gq = I.g(...q);
    if (gp === gq) continue;
    if (gp * gq <= 0) { const t = gp / (gp - gq), r = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; if (!pts.some(u => Math.hypot(u[0] - r[0], u[1] - r[1]) < 1e-6)) pts.push(r); }
  }
  return pts.slice(0, 2);
}
function ineqSVG(list, { small = false, win = W3, dots = [], labels = [] } = {}) {
  const id = 'iq' + (++SVGN);
  const defs = (X, Y, s) => list.map((I, i) => {
    if (I.type === 'line') {
      const dir = (I.op === '<' || I.op === '<=') ? 1 : -1;
      const poly = clipPoly([[win.x0, win.y0], [win.x1, win.y0], [win.x1, win.y1], [win.x0, win.y1]], p => dir * I.g(p[0], p[1]));
      return `<clipPath id="${id}c${i}"><path d="${poly.map((p, j) => (j ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('')}Z"/></clipPath>`;
    }
    const cx = X(I.h), cy = Y(I.k), r = Math.sqrt(I.r2) * s;
    if (I.op === '<' || I.op === '<=') return `<clipPath id="${id}c${i}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
    const W = X(win.x1), H = Y(win.y0);
    return `<clipPath id="${id}c${i}"><path clip-rule="evenodd" d="M0,0H${W}V${H}H0Z M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z"/></clipPath>`;
  }).join('') + `<clipPath id="${id}win"><rect x="0" y="0" width="${X(win.x1)}" height="${Y(win.y0)}"/></clipPath>`;
  const under = (X, Y) => { let g = `<rect class="sh" x="0" y="0" width="${X(win.x1)}" height="${Y(win.y0)}"/>`; for (let i = list.length - 1; i >= 0; i--) g = `<g clip-path="url(#${id}c${i})">${g}</g>`; return g; };
  const over = (X, Y, s) => `<g clip-path="url(#${id}win)">` + list.map(I => {
    const cls = 'gb' + (strictOp(I.op) ? ' dash' : '');
    if (I.type === 'circ') return `<circle class="${cls}" cx="${X(I.h)}" cy="${Y(I.k)}" r="${Math.sqrt(I.r2) * s}"/>`;
    const e = lineInWin(I, win); if (e.length < 2) return '';
    return `<line class="${cls}" x1="${X(e[0][0])}" y1="${Y(e[0][1])}" x2="${X(e[1][0])}" y2="${Y(e[1][1])}"/>`;
  }).join('') + '</g>';
  return plotSVG({ win, small, dots, labels, defs, under, over });
}
/* a fingerprint of the shaded region + boundary styles, for telling graphs apart */
function regionSig(list) {
  let s = '';
  for (let x = -7.75; x < 8; x += 0.5) for (let y = -7.75; y < 8; y += 0.5) s += list.every(I => satOp(I.g(x, y), I.op)) ? '1' : '0';
  return s + '|' + list.map(I => strictOp(I.op) ? 'd' : 's').join('');
}
const regionArea = list => (regionSig(list).split('|')[0].match(/1/g) || []).length;
function sigDiff(a, b) { const [ra, da] = a.split('|'), [rb, db] = b.split('|'); let n = 0; for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) n++; return n >= 6 || da !== db; }

/* parse "y < 2x + 1", "x^2 + y^2 >= 9", "x >= 5" */
function parseRel(s) {
  s = clean(s).replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/=</g, '<=').replace(/=>/g, '>=');
  const m = s.match(/<=|>=|<|>|=/g);
  if (!m || m.length !== 1) throw m && m.length > 1 ? 'Write one inequality at a time, like y < 2x + 1.' : 'Use an inequality sign: <, >, <= or >=.';
  const op = m[0]; if (op === '=') throw 'That\'s an equation. Use <, >, <= or >=.';
  const [L, Rr] = s.split(op);
  const a = parseExpr(L), b = parseExpr(Rr);
  return { op, g: (x, y) => evalN(a, x, y) - evalN(b, x, y), hasY: hasY(a) || hasY(b), hasX: hasX(a) || hasX(b) };
}
