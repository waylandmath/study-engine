/* ===== Study engine: plotting with open/closed dots, function pieces, interval and point checkers ===== */

/* ---------- plotting with open/closed dots ---------- */
const W2 = { x0: -8, x1: 8, y0: -6, y1: 6 };
function fnRun(fn, a, b, win = W2) {
  const lo = Math.max(a, win.x0), hi = Math.min(b, win.x1), N = 600, pts = [];
  let sa = a < win.x0, ea = b > win.x1, prev = null, started = false;
  for (let i = 0; i <= N; i++) {
    const x = lo + (hi - lo) * i / N, y = fn(x), inn = isFinite(y) && y >= win.y0 && y <= win.y1;
    if (inn) {
      if (!started) { started = true; if (prev && isFinite(prev.y)) { const yb = prev.y > win.y1 ? win.y1 : win.y0; pts.push([prev.x + (x - prev.x) * (yb - prev.y) / (y - prev.y), yb]); sa = true; } }
      pts.push([x, y]);
    } else if (started) {
      if (isFinite(y)) { const yb = y > win.y1 ? win.y1 : win.y0; pts.push([prev.x + (x - prev.x) * (yb - prev.y) / (y - prev.y), yb]); ea = true; } else ea = false;
      return { pts, sa, ea, cut: true };
    }
    prev = { x, y };
  }
  return { pts, sa, ea, cut: false };
}
function plotSVG({ runs = [], dots = [], labels = [], small = false, win = W2, under = '', defs = '', over = '' } = {}) {
  const id = 'pa' + (++SVGN), s = 25, Wd = (win.x1 - win.x0) * s, Ht = (win.y1 - win.y0) * s;
  const X = x => (x - win.x0) * s, Y = y => (win.y1 - y) * s;
  let g = '';
  for (let x = win.x0; x <= win.x1; x++) g += `<line class="gg" x1="${X(x)}" y1="0" x2="${X(x)}" y2="${Ht}"/>`;
  for (let y = win.y0; y <= win.y1; y++) g += `<line class="gg" x1="0" y1="${Y(y)}" x2="${Wd}" y2="${Y(y)}"/>`;
  g += (typeof under === 'function' ? under(X, Y, s) : under);
  g += `<line class="ga" x1="0" y1="${Y(0)}" x2="${Wd}" y2="${Y(0)}"/><line class="ga" x1="${X(0)}" y1="0" x2="${X(0)}" y2="${Ht}"/>`;
  for (let x = win.x0 + 2; x < win.x1; x += 2) if (x) g += `<text class="gl" x="${X(x)}" y="${Y(0) + 13}" text-anchor="middle">${fmtNum(x)}</text>`;
  for (let y = win.y0 + 2; y < win.y1; y += 2) if (y) g += `<text class="gl" x="${X(0) - 4}" y="${Y(y) + 3.5}" text-anchor="end">${fmtNum(y)}</text>`;
  for (const r of runs) {
    if (r.pts.length < 2) continue;
    const d = r.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('');
    g += `<path class="gc" d="${d}"${r.sa ? ` marker-start="url(#${id})"` : ''}${r.ea ? ` marker-end="url(#${id})"` : ''}/>`;
  }
  g += (typeof over === 'function' ? over(X, Y, s) : over);
  for (const d of dots) g += `<circle class="${d.open ? 'go' : 'gd'}" cx="${X(d.x)}" cy="${Y(d.y)}" r="${d.r || 4.5}"/>`;
  for (const [x, y, t, below] of labels) g += `<text class="gt" x="${X(x) + 7}" y="${Y(y) + (below ? 17 : -8)}">${t}</text>`;
  return `<svg class="graph${small ? ' sm' : ''}" viewBox="-2 -2 ${Wd + 4} ${Ht + 4}" role="img" aria-label="graph"><defs><marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path class="gm" d="M0,0 L10,5 L0,10 z"/></marker>${typeof defs === 'function' ? defs(X, Y, s) : defs}</defs>${g}</svg>`;
}
const inWin = (x, y, m = 0.5) => x >= W2.x0 + m && x <= W2.x1 - m && y >= W2.y0 + m && y <= W2.y1 - m;

/* ---------- function pieces ---------- */
function mkF(kind, a, h, k) {
  a = Q.of(a);
  const pre = a.eq(1) ? '' : a.eq(-1) ? '-' : a.tex(), preT = a.eq(1) ? '' : a.eq(-1) ? '-' : a.d === 1 ? a.txt() : '(' + a.txt() + ')';
  const kt = k === 0 ? '' : k > 0 ? ' + ' + k : ' - ' + -k, ktT = k === 0 ? '' : k > 0 ? '+' + k : '-' + -k;
  const inT = h === 0 ? 'x' : 'x ' + (h > 0 ? '- ' + h : '+ ' + -h), inTT = h === 0 ? 'x' : 'x' + (h > 0 ? '-' + h : '+' + -h);
  if (kind === 'par') return { kind, a, h, k, fn: x => a.v * (x - h) ** 2 + k, tex: pre + (h === 0 ? 'x^{2}' : '(' + inT + ')^{2}') + kt, txt: preT + (h === 0 ? 'x^2' : '(' + inTT + ')^2') + ktT };
  return { kind, a, h, k, fn: x => a.v * Math.abs(x - h) + k, tex: pre + '|' + inT + '|' + kt, txt: preT + 'abs(' + inTT + ')' + ktT };
}
function mkLin(m, b) { m = Q.of(m); const p = [new Q(b), m]; return { kind: 'lin', m, b, fn: x => m.v * x + b, tex: polyTex(p), txt: polyTxt(p) }; }
function mkRecip(n) { return { kind: 'rec', fn: x => n / x, tex: '\\frac{' + n + '}{x}', txt: n + '/x' }; }
const CMP = { '<': '<', '<=': '\\le', '>': '>', '>=': '\\ge' };
function casesTex(name, rows) { return name + '(x) = \\begin{cases} ' + rows.map(([p, c]) => p.tex + ' & \\text{if } ' + c).join(' \\\\ ') + ' \\end{cases}'; }
const isInt = v => Math.abs(v - Math.round(v)) < 1e-9;
const fmtV = v => fmtNum(Math.round(v * 1e6) / 1e6);

/* ---------- shared checkers ---------- */
function ivCheck(t, alt) {
  const eq = (a, b) => a === b || Math.abs(a - b) < 1e-9;
  return v => {
    let iv; try { iv = parseIntervals(v); } catch (e) { return no(e); }
    if (iv.length > 1) return no('Write one interval here, with no ∪.');
    const s = iv[0];
    const ends = eq(s.lo, t.lo) && eq(s.hi, t.hi);
    if (ends && (s.loC === t.loC || !isFinite(t.lo)) && (s.hiC === t.hiC || !isFinite(t.hi))) return OK;
    if (ends) return no('Right numbers. Check the brackets: a closed dot gets [ ], an open dot gets ( ), and an arrow means ∞ with ( ).');
    if (alt && eq(s.lo, alt.t.lo) && eq(s.hi, alt.t.hi)) return no(alt.msg);
    return no(alt ? alt.generic : 'Not quite.');
  };
}
function pointCheck(tx, ty, msgs = {}) {
  return v => {
    let P; try { P = parsePoints(v); } catch (e) { return no(e); }
    if (P.length > 1) return no('Give just one point.');
    const [x, y] = P[0], ok = (a, b) => Math.abs(a - b) < 1e-6;
    if (ok(x, tx) && ok(y, ty)) return OK;
    if (ok(x, ty) && ok(y, tx)) return no('Write points as (x, y), with x first.');
    if (ok(x, tx)) return no(msgs.y || 'Your x is right. Check y.');
    if (ok(y, ty)) return no(msgs.x || 'Your y is right. Check x.');
    return no(msgs.both || 'Not quite.');
  };
}
/* replace f(...) in a student's answer with the base function */
function subF(str, base) {
  let s = clean(str), out = '', i = 0;
  while (i < s.length) {
    if (s[i] === 'f' && s[i + 1] === '(') {
      let d = 0, j = i + 1;
      for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')' && --d === 0) break; }
      if (j >= s.length) throw 'A closing parenthesis ) is missing.';
      const inner = subF(s.slice(i + 2, j), base);
      out += base === 'abs' ? 'abs(' + inner + ')' : '((' + inner + ')^2)'; i = j + 1;
    } else { out += s[i]; i++; }
  }
  if (/f/.test(out)) throw 'Use f( ) with parentheses, like 3f(x - 4) + 1.';
  return out;
}
