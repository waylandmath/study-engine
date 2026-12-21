/* ===== Study engine: more checkers (exact radicals, points, tolerances) ===== */

/* ---------- extra checkers ---------- */
function dedupe(a, tol = 1e-6) { const o = []; a.forEach(v => { if (!o.some(u => Math.abs(u - v) < tol)) o.push(v); }); return o; }
function splitPM(t) { t = t.replace(/\+\/-|\+-|-\+|±/g, '±'); if (!t.includes('±')) return [t]; return [t.replace('±', '+'), t.replace('±', '-')]; }
function hasDecimal(n) { return (n.t === 'n' && !Number.isInteger(n.v)) || (n.a && hasDecimal(n.a)) || (n.b && hasDecimal(n.b)) || false; }
function radicalNote(n) {
  if (n.t === 'sqrt') {
    const v = evalN(n.a, 0);
    if (Number.isInteger(v)) for (let s = Math.floor(Math.sqrt(v)); s > 1; s--) if (v % (s * s) === 0) return `You can simplify √${v} = ${s}√${v / (s * s)}.`;
  }
  return (n.a && radicalNote(n.a)) || (n.b && radicalNote(n.b)) || null;
}
const EXACT_MSG = 'Those are close, but give exact answers. Use sqrt( ) and fractions, not rounded decimals.';
function exactListCheck(targets) {
  const T = dedupe(targets);
  return v => {
    const items = clean(v).split(/,|;|\bor\b|\band\b/).map(t => t.trim().replace(/^x\s*=\s*/, '')).filter(Boolean);
    if (!items.length) return no('Type your answers, separated by commas.');
    const vals = []; let note = null;
    for (const it of items) for (const e of splitPM(it)) {
      let n; try { n = parseExpr(e); } catch (err) { return no(err); }
      if (hasX(n)) return no('Your answers should be numbers, with no x in them.');
      note = note || radicalNote(n);
      vals.push(evalN(n, 0));
    }
    if (vals.some(x => !isFinite(x))) return no('One of your answers isn\'t a real number. Check what\'s under the square root.');
    const S = dedupe(vals);
    const match = tol => T.every(t => S.some(s => Math.abs(s - t) < tol)) && S.every(s => T.some(t => Math.abs(s - t) < tol));
    if (match(1e-7)) return note ? { ok: true, msg: note } : OK;
    if (match(0.011)) return no(EXACT_MSG);
    if (S.length < T.length && S.every(s => T.some(t => Math.abs(s - t) < 0.011))) return no('There are two solutions. Remember the ± in the formula.');
    return no('Not quite. Check your a, b and c, then b² − 4ac, then the signs in −b ± √(b² − 4ac).');
  };
}
function parsePoints(s) {
  s = clean(s); const re = /\(\s*([^(),]+?)\s*,\s*([^(),]+?)\s*\)/g; const pts = []; let m;
  while ((m = re.exec(s))) { const x = parseNum(m[1]), y = parseNum(m[2]); if (isNaN(x) || isNaN(y)) throw `I couldn't read (${m[1]}, ${m[2]}).`; pts.push([x, y]); }
  if (!pts.length) throw 'Write points with parentheses, like (2, -3).';
  return pts;
}
function pointsCheck(targets, { single = false, swapMsg = true, xMsg } = {}) {
  return v => {
    let P; try { P = parsePoints(v); } catch (e) { return no(e); }
    const eq = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6;
    const S = []; P.forEach(p => { if (!S.some(q => eq(p, q))) S.push(p); });
    if (S.length === targets.length && targets.every(t => S.some(p => eq(p, t)))) return OK;
    if (single && S.length > 1) return no('Give just one point, the vertex.');
    if (swapMsg && targets.every(t => S.some(p => eq(p, [t[1], t[0]])))) return no('Write points as (x, y), with x first.');
    const xsRight = targets.every(t => S.some(p => Math.abs(p[0] - t[0]) < 1e-6));
    if (xsRight && S.length === targets.length) return no(xMsg || 'Your x-values are right. Plug each one back into an equation to get its y-value.');
    if (S.length < targets.length && S.every(p => targets.some(t => eq(p, t)))) return no(`There ${targets.length - S.length === 1 ? 'is another point' : 'are more points'}.`);
    if (single && targets.some(t => S.some(p => Math.abs(p[0] + t[0]) < 1e-6 && t[0] !== 0))) return no('Check the sign of your x-coordinate. x = −b/(2a): watch the negative.');
    return no(single ? 'Not quite. Find x with −b/(2a), then plug it in to get y.' : 'Not quite. Set the two equations equal to each other and solve for x first.');
  };
}
function numCheckTol(target, tol, wrong) {
  return v => { const x = parseNum(v); if (isNaN(x)) return no('Enter a number.'); return Math.abs(x - target) <= tol ? OK : no(typeof wrong === 'function' ? wrong(x) : wrong); };
}
function listCheckTol(targets, tol, extra) {
  return v => {
    let L; try { L = parseList(v); } catch (e) { return no(e); }
    const S = dedupe(L, tol);
    if (S.length === targets.length && targets.every(t => S.some(s => Math.abs(s - t) <= tol))) return OK;
    const m = extra && extra(S); if (m) return no(m);
    return no('Not quite. Set the equation equal to that value, move everything to one side, and use the quadratic formula.');
  };
}
const UPDOWN = [{ v: 'up', html: 'up' }, { v: 'down', html: 'down' }];
const MAXMIN = [{ v: 'max', html: 'max' }, { v: 'min', html: 'min' }];
const qpoly = (a, b, c) => [new Q(c), new Q(b), Q.of(a)];
function vertexTex(a, h, k) {
  a = Q.of(a);
  const pre = a.eq(1) ? '' : a.eq(-1) ? '-' : a.tex();
  const inner = h === 0 ? 'x^{2}' : '(x ' + (h > 0 ? '- ' + h : '+ ' + -h) + ')^{2}';
  return pre + inner + (k === 0 ? '' : k > 0 ? ' + ' + k : ' - ' + -k);
}
function vertexTxt(a, h, k) {
  a = Q.of(a);
  const pre = a.eq(1) ? '' : a.eq(-1) ? '-' : a.d === 1 ? a.txt() : '(' + a.txt() + ')';
  const inner = h === 0 ? 'x^2' : '(x' + (h > 0 ? '-' + h : '+' + -h) + ')^2';
  return pre + inner + (k === 0 ? '' : k > 0 ? '+' + k : '-' + -k);
}
const pt = (x, y) => `(${new QD(x).tex()}, ${new QD(y).tex()})`;
