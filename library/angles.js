/* =================== Library: geometry — parallel lines, transversals and angles =================== */

/* Angle positions around an intersection of a "flat" line (left/right rays) and a transversal (up/down rays). */
const POS = ['TL', 'TR', 'BR', 'BL'];
const OPP = { TL: 'BR', TR: 'BL', BR: 'TL', BL: 'TR' };
const RAYS = { TL: ['left', 'up'], TR: ['up', 'right'], BR: ['right', 'down'], BL: ['down', 'left'] };
const consistent = (p, q) => q === p || q === OPP[p];   // equal if the lines are parallel; otherwise supplementary
const xTex = (a, b) => (a === 1 ? '' : a === -1 ? '-' : a) + 'x' + (b ? (b > 0 ? ' + ' + b : ' - ' + -b) : '') + '^{\\circ}';
const vec = (a, b) => [b[0] - a[0], b[1] - a[1]], add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
function norm(v) { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }
/* two linear expressions a·x + b with value A at x (A in degrees) */
function exprFor(A, x, used = []) { for (let t = 0; t < 50; t++) { const a = R.int(2, 7); if (used.includes(a)) continue; return [a, A - a * x]; } return [1, A - x]; }

/* Two (nearly) parallel lines cut by a transversal. Returns points and a helper to label sectors. */
function transBase({ slope = R.pick([-0.18, -0.08, 0.08, 0.2]), tilt = R.pick([50, 58, 65, 120, 128]) } = {}) {
  const d = norm([1, slope]), t = [Math.cos(tilt * Math.PI / 180), Math.sin(tilt * Math.PI / 180)];
  const X1 = [0, 1.3], X2 = add(X1, t, -1.3 / t[1]);
  const pts = { A1: add(X1, d, -1.6), B1: add(X1, d, 1.6), A2: add(X2, d, -1.6), B2: add(X2, d, 1.6), Tu: add(X1, t, 0.55 / t[1]), Td: add(X2, t, -0.55 / t[1]), X1, X2 };
  const ray = { X1: { left: 'A1', right: 'B1', up: 'Tu', down: 'X2' }, X2: { left: 'A2', right: 'B2', up: 'X1', down: 'Td' } };
  const sector = (X, p, label, o = {}) => ({ at: X, a: ray[X][RAYS[p][0]], b: ray[X][RAYS[p][1]], label, arc: false, dist: o.dist || 26 });
  const segs = (par = 2) => [{ a: 'A1', b: 'X1' }, { a: 'X1', b: 'B1', par }, { a: 'A2', b: 'X2' }, { a: 'X2', b: 'B2', par }, { a: 'Tu', b: 'X1' }, { a: 'X1', b: 'X2' }, { a: 'X2', b: 'Td' }];
  return { pts, sector, segs };
}

/* ---------- 1. angle pair vocabulary ---------- */
const NUM = { 1: ['X1', 'TL'], 2: ['X1', 'TR'], 3: ['X1', 'BR'], 4: ['X1', 'BL'], 5: ['X2', 'TL'], 6: ['X2', 'TR'], 7: ['X2', 'BR'], 8: ['X2', 'BL'] };
function pairName(i, j) {
  let [Xi, p] = NUM[i], [Xj, q] = NUM[j];
  if (Xi === Xj) return q === OPP[p] ? 'vertical' : 'linear';
  if (Xi === 'X2') [p, q] = [q, p];                  // p at the top intersection, q at the bottom
  if (p === q) return 'corr';
  const inT = ['BR', 'BL'].includes(p), inB = ['TL', 'TR'].includes(q);
  if (inT && inB) return q === OPP[p] ? 'altint' : 'ssint';
  if (!inT && !inB) return q === OPP[p] ? 'altext' : 'ssext';
  return null;
}
const PAIRS = { corr: 'Corresponding angles', altint: 'Alternate interior angles', altext: 'Alternate exterior angles', ssint: 'Same-side interior angles', vertical: 'Vertical angles', linear: 'Linear pair' };
const PAIR_WHY = { corr: 'They\'re in the same position at each intersection.', altint: 'They\'re between the parallel lines, on opposite sides of the transversal.', altext: 'They\'re outside the parallel lines, on opposite sides of the transversal.', ssint: 'They\'re between the parallel lines, on the same side of the transversal.', vertical: 'They\'re across from each other at the same intersection.', linear: 'They\'re next to each other at the same intersection and make a straight line.' };
function genGVocab() {
  for (;;) {
    const B = transBase(), k1 = R.int(1, 8), k2 = R.int(1, 8);
    const cong = [1, 2, 3, 4, 5, 6, 7, 8].filter(j => j !== k1 && consistent(NUM[k1][1], NUM[j][1]));
    const supp = [1, 2, 3, 4, 5, 6, 7, 8].filter(j => !consistent(NUM[k2][1], NUM[j][1]));
    const pairs = []; const tried = new Set();
    while (pairs.length < 2 && tried.size < 60) { const i = R.int(1, 8), j = R.int(1, 8); if (i === j) continue; const key = Math.min(i, j) + '-' + Math.max(i, j); tried.add(key); const nm = pairName(i, j); if (nm && PAIRS[nm] && !pairs.some(p => p.nm === nm)) pairs.push({ i, j, nm }); }
    if (pairs.length < 2) continue;
    const fig = figSVG({ pts: B.pts, segs: B.segs(2), angles: Object.entries(NUM).map(([n, [X, p]]) => B.sector(X, p, M(n), { dist: 15 })), nodots: ['X1', 'X2'] }, { w: 340, h: 250 });
    const opts = Object.entries(PAIRS).map(([v, html]) => ({ v, html }));
    const strip = s => s.replace(/∠|angles?/gi, '');
    return {
      prompt: 'The diagram shows two parallel lines and a transversal, with eight numbered angles.',
      graph: fig,
      parts: [
        { key: 'c', label: `Angles congruent to ${M('\\angle ' + k1)}`, hint: 'numbers, separated by commas', kind: 'list', ans: cong.join(', '), check: v => listCheck(cong, (S, T, hit, wrong) => wrong.includes(k1) ? `Don't list ∠${k1} itself.` : null)(strip(v)) },
        { key: 's', label: `Angles supplementary to ${M('\\angle ' + k2)}`, hint: 'numbers, separated by commas', kind: 'list', ans: supp.join(', '), check: v => listCheck(supp)(strip(v)) },
        ...pairs.map((p, n) => ({ key: 'n' + n, label: `${M('\\angle ' + p.i)} and ${M('\\angle ' + p.j)} are`, kind: 'choice', options: opts, ans: p.nm, check: v => v === p.nm ? OK : no(`Not ${PAIRS[v].toLowerCase()}. ${PAIR_WHY[p.nm]}`) }))
      ],
      hints: ['With parallel lines, each angle is either congruent or supplementary to every other angle.', 'Angles that look the same size (both sharp or both wide) are congruent; a sharp one and a wide one are supplementary.', 'Corresponding: same position at each intersection. Interior: between the parallel lines. Alternate: opposite sides of the transversal.'],
      sol: `<p>Congruent to ${M('\\angle ' + k1)}: ${M(cong.map(n => '\\angle ' + n).join(',\\ '))}</p><p>Supplementary to ${M('\\angle ' + k2)}: ${M(supp.map(n => '\\angle ' + n).join(',\\ '))}</p>${pairs.map(p => `<p>${M('\\angle ' + p.i)} and ${M('\\angle ' + p.j)}: ${PAIRS[p.nm].toLowerCase()}. ${PAIR_WHY[p.nm]}</p>`).join('')}`
    };
  }
}

/* ---------- 2. angle equations with parallel lines ---------- */
function genGAngEq() {
  for (;;) {
    const B = transBase(), p = R.pick(POS), x = R.int(3, 18);
    const q = R.pick(POS);
    const equal = consistent(p, q);
    const A1 = R.int(35, 145); if (Math.abs(A1 - 90) < 8) continue;
    const A2 = equal ? A1 : 180 - A1;
    const [a1, b1] = exprFor(A1, x), [a2, b2] = exprFor(A2, x, [a1]);
    if (a1 === a2 || Math.abs(b1) > 60 || Math.abs(b2) > 60 || b1 === 0 || b2 === 0) continue;
    const wrongX = equal ? (180 - b1 - b2) / (a1 + a2) : (b2 - b1) / (a1 - a2);
    const fig = figSVG({ pts: B.pts, segs: B.segs(2), angles: [B.sector('X1', p, M(xTex(a1, b1)), { dist: 40 }), B.sector('X2', q, M(xTex(a2, b2)), { dist: 40 })], nodots: ['X1', 'X2'] }, { w: 360, h: 260 });
    const rel = equal ? 'congruent' : 'supplementary';
    return {
      prompt: 'The two lines with arrows are parallel. Write an equation and solve for x.',
      graph: fig,
      parts: [
        { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, v => Math.abs(v - wrongX) < 1e-6 ? `These angles are ${rel}, so ${equal ? 'set them equal to each other' : 'add them and set the sum equal to 180'}.` : `Set up ${equal ? 'the two expressions equal to each other' : 'the two expressions adding to 180'}, then solve.`) },
        { key: 'a', label: `Measure of the angle ${M(xTex(a1, b1))}`, hint: 'degrees', kind: 'num', ans: String(A1), check: numCheck(A1, `Plug your x back into ${xTex(a1, b1).replace(/\^\{\\circ\}/, '°')}.`) }
      ],
      hints: ['First decide: are these two angles congruent or supplementary?', 'Both sharp or both wide → congruent (corresponding, alternate interior or exterior). One sharp and one wide → supplementary.', equal ? `They're congruent: ${M(xTex(a1, b1).replace('^{\\circ}', '') + ' = ' + xTex(a2, b2).replace('^{\\circ}', ''))}.` : `They're supplementary: ${M('(' + xTex(a1, b1).replace('^{\\circ}', '') + ') + (' + xTex(a2, b2).replace('^{\\circ}', '') + ') = 180')}.`],
      sol: `<p>The angles are ${rel}.</p><p>${M(equal ? xTex(a1, b1).replace('^{\\circ}', '') + ' = ' + xTex(a2, b2).replace('^{\\circ}', '') : '(' + xTex(a1, b1).replace('^{\\circ}', '') + ') + (' + xTex(a2, b2).replace('^{\\circ}', '') + ') = 180')}, so ${M('x = ' + x)}.</p><p>The angle is ${M(a1 + '(' + x + ')' + (b1 > 0 ? ' + ' + b1 : ' - ' + -b1) + ' = ' + A1 + '^{\\circ}')}.</p>`
    };
  }
}

/* ---------- 3. triangle angle sum ---------- */
function triPts(al, be) { const a = al * Math.PI / 180, b = be * Math.PI / 180, t = Math.sin(b) / Math.sin(a + b); return { A: [0, 0], B: [1, 0], C: [t * Math.cos(a), t * Math.sin(a)] }; }
function genGTriSum() {
  for (;;) {
    const x = R.int(4, 16), A1 = R.int(30, 95), A2 = R.int(30, 95), A3 = 180 - A1 - A2;
    if (A3 < 25 || A3 > 110) continue;
    const used = [], ex = [A1, A2, A3].map(A => { const e = exprFor(A, x, used); used.push(e[0]); return e; });
    if (ex.some(([a, b]) => Math.abs(b) > 40) || new Set(ex.map(e => e[0])).size < 3) continue;
    const P = triPts(A1, A2), names = R.pick([['A', 'B', 'C'], ['D', 'E', 'F'], ['P', 'Q', 'R']]);
    const fig = figSVG({ pts: P, segs: [{ a: 'A', b: 'B' }, { a: 'B', b: 'C' }, { a: 'C', b: 'A' }], angles: [{ at: 'A', a: 'B', b: 'C', label: M(xTex(...ex[0])), wide: true }, { at: 'B', a: 'A', b: 'C', label: M(xTex(...ex[1])), wide: true }, { at: 'C', a: 'A', b: 'B', label: M(xTex(...ex[2])), wide: true }], vlabels: { A: names[0], B: names[1], C: names[2] }, rot: R.pick([0, 180, 20, 200, 340]) }, { w: 380, h: 300 });
    const sa = ex.reduce((s, e) => s + e[0], 0), sb = ex.reduce((s, e) => s + e[1], 0);
    return {
      prompt: 'Solve for x. Then find the measure of each angle. (Check: the three angles should add to 180°.)',
      graph: fig,
      parts: [
        { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, `Add all three expressions and set the sum equal to 180: ${sa}x ${sb < 0 ? '− ' + -sb : '+ ' + sb} = 180.`) },
        { key: 'a', label: 'The three angles', hint: 'degrees, separated by commas', kind: 'list', ans: [A1, A2, A3].join(', '), check: listCheck([A1, A2, A3]) }
      ],
      hints: ['The angles of a triangle add to 180°.', `Add the expressions: ${M(sa + 'x' + (sb < 0 ? ' - ' + -sb : ' + ' + sb) + ' = 180')}.`, 'Solve for x, then plug it into each expression.'],
      sol: `<p>${M(sa + 'x' + (sb < 0 ? ' - ' + -sb : ' + ' + sb) + ' = 180')}, so ${M('x = ' + x)}.</p><p>Angles: ${M(A1 + '^{\\circ},\\ ' + A2 + '^{\\circ},\\ ' + A3 + '^{\\circ}')}, and ${A1} + ${A2} + ${A3} = 180 ✓</p>`
    };
  }
}

/* ---------- 4. are the lines parallel? ---------- */
function genGParQ() {
  for (;;) {
    const B = transBase(), p = R.pick(POS), vert = R.r() < 0.5, p2 = vert ? OPP[p] : R.pick(POS.filter(z => z !== p && z !== OPP[p]));
    const x = R.int(4, 15), V1 = R.int(35, 140); if (Math.abs(V1 - 90) < 10) continue;
    const V2 = vert ? V1 : 180 - V1;
    const [a1, b1] = exprFor(V1, x), [a2, b2] = exprFor(V2, x, [a1]);
    if (a1 === a2 || [b1, b2].some(b => !b || Math.abs(b) > 60)) continue;
    const r = R.pick(POS), parallel = R.r() < 0.5, need = consistent(p, r) ? V1 : 180 - V1;
    const V3 = parallel ? need : need + R.pick([-8, -6, -4, -3, 3, 4, 6, 8]);
    const [a3, b3] = exprFor(V3, x, [a1, a2]);
    if (!b3 || Math.abs(b3) > 60) continue;
    const fig = figSVG({ pts: B.pts, segs: B.segs(0), angles: [B.sector('X2', p, M(xTex(a1, b1)), { dist: 40 }), B.sector('X2', p2, M(xTex(a2, b2)), { dist: 40 }), B.sector('X1', r, M(xTex(a3, b3)), { dist: 40 })], vlabels: { B1: 'm', B2: 'n' }, nodots: ['X1', 'X2'] }, { w: 360, h: 260 });
    const yes = [{ v: 'yes', html: `Yes, ${M('m \\parallel n')}` }, { v: 'no', html: 'No, they are not parallel' }];
    return {
      prompt: 'Lines m and n look like they might be parallel, but we\'re not sure. Use algebra to decide.',
      graph: fig,
      parts: [
        { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, `The two angles at line n are ${vert ? 'vertical angles, so they\'re equal' : 'a linear pair, so they add to 180°'}. Use them to find x.`) },
        { key: 'm', label: `Angle at line m`, hint: 'degrees', kind: 'num', ans: String(V3), check: numCheck(V3, 'Plug x into the expression at line m.') },
        { key: 'p', label: 'Are m and n parallel?', kind: 'choice', options: yes, ans: parallel ? 'yes' : 'no', check: v => (v === 'yes') === parallel ? OK : no(parallel ? `Compare: the angle at m is ${V3}°, and if m ∥ n it should be ${need}°. It is, so they're parallel.` : `If m ∥ n, the angle at m would have to be ${need}°, but it's ${V3}°. So they're not parallel.`) }
      ],
      hints: [`Start at line n. Those two angles are ${vert ? 'vertical angles (equal)' : 'a linear pair (they add to 180°)'}. Solve for x.`, 'Use x to find the angle at line m and the angles at line n.', `Compare. If the lines were parallel, the angle at m would be ${consistent(p, r) ? 'congruent' : 'supplementary'} to the angle ${M(xTex(a1, b1))} at n.`],
      sol: `<p>${M(vert ? xTex(a1, b1).replace('^{\\circ}', '') + ' = ' + xTex(a2, b2).replace('^{\\circ}', '') : '(' + xTex(a1, b1).replace('^{\\circ}', '') + ') + (' + xTex(a2, b2).replace('^{\\circ}', '') + ') = 180')}, so ${M('x = ' + x)}.</p><p>Angles at n: ${V1}° and ${V2}°. Angle at m: ${V3}°.</p><p>For m ∥ n it would need to be ${need}°. ${parallel ? 'It is, so m ∥ n.' : 'It isn\'t, so m and n are not parallel.'}</p>`
    };
  }
}

/* ---------- 5. crooked transversal ---------- */
function genGCrook() {
  for (;;) {
    const al = R.int(25, 75), be = R.int(25, 75), H = 1.6, yb = R.r() * 0.6 + 0.5, flipT = R.r() < 0.5, flipB = R.r() < 0.4;
    const Bn = [0, yb], ra = al * Math.PI / 180, rb = be * Math.PI / 180;
    const T = [Bn[0] - Math.cos(ra) * (H - yb) / Math.sin(ra), H], U = [Bn[0] - Math.cos(rb) * yb / Math.sin(rb), 0];
    const minx = Math.min(T[0], U[0]) - 0.9, maxx = Math.max(T[0], U[0], 0) + 0.9;
    const pts = { L1: [minx, H], R1: [maxx, H], L2: [minx, 0], R2: [maxx, 0], T, U, B: Bn };
    const angs = [
      flipT ? { at: 'T', a: 'L1', b: 'B', label: M((180 - al) + '^{\\circ}') } : { at: 'T', a: 'R1', b: 'B', label: M(al + '^{\\circ}') },
      flipB ? { at: 'U', a: 'L2', b: 'B', label: M((180 - be) + '^{\\circ}') } : { at: 'U', a: 'R2', b: 'B', label: M(be + '^{\\circ}') },
      { at: 'B', a: 'T', b: 'U', label: M('x^{\\circ}') }
    ];
    const fig = figSVG({ pts, segs: [{ a: 'L1', b: 'T' }, { a: 'T', b: 'R1', par: 2, parAt: 0.75 }, { a: 'L2', b: 'U' }, { a: 'U', b: 'R2', par: 2, parAt: 0.75 }, { a: 'T', b: 'B' }, { a: 'B', b: 'U' }], angles: angs, rot: R.pick([0, 180]) }, { w: 340, h: 230 });
    const x = al + be;
    return {
      prompt: 'The transversal has a crook (a bend) in it. The lines with arrows are parallel. Find x.',
      graph: fig,
      parts: [{ key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, v => Math.abs(v - ((flipT ? 180 - al : al) + (flipB ? 180 - be : be))) < 1e-9 && (flipT || flipB) ? 'Close: use the angles on the same side as the bend. If a given angle is on the other side, subtract it from 180° first.' : 'Draw a third line through the bend, parallel to the other two. Then x splits into two alternate interior angles.') }],
      hints: ['Draw a line through the bend, parallel to the two given lines.', 'That line splits x into two pieces. Each piece is an alternate interior angle with one of the given angles.', `${flipT || flipB ? 'If a given angle opens away from the bend, use its supplement (180° minus it). ' : ''}Then x is the sum of the two pieces.`],
      sol: `<p>Angle at the top line on the bend side: ${M(al + '^{\\circ}')}${flipT ? ` (180° − ${180 - al}°)` : ''}. At the bottom line: ${M(be + '^{\\circ}')}${flipB ? ` (180° − ${180 - be}°)` : ''}.</p><p>${M('x = ' + al + ' + ' + be + ' = ' + x)}</p>`
    };
  }
}

/* ---------- 6. trapezoid: x and y ---------- */
function genGTrap() {
  for (;;) {
    const y = R.int(8, 24), c1 = R.int(1, 4), c2 = R.int(2, 5), Aa = 180 - (c1 + c2) * y;
    if (Aa < 30 || Aa > 65 || c1 === c2 || c2 * y < 55 || c2 * y > 110 || c1 * y < 25) continue;
    const x = R.int(3, 14), [a1, b1] = exprFor(Aa, x), [a2, b2] = exprFor(Aa, x, [a1]);
    if (a1 === a2 || !b1 || !b2 || Math.abs(b1) > 50 || Math.abs(b2) > 50) continue;
    const T = triPts(c2 * y, Aa);    // B at origin, A at (1,0), C up top
    const Cc = T.C, D = [Math.max(Cc[0] + 0.45, 0.75), Cc[1]];
    const pts = { B: [0, 0], A: [1, 0], C: Cc, D };
    const cy = c1 === 1 ? 'y' : c1 + 'y', by = c2 + 'y';
    const fig = figSVG({ pts, segs: [{ a: 'C', b: 'D', par: 1, parAt: 0.5 }, { a: 'B', b: 'A', par: 1, parAt: 0.5 }, { a: 'B', b: 'C' }, { a: 'D', b: 'A' }, { a: 'C', b: 'A' }],
      angles: [{ at: 'C', a: 'D', b: 'A', label: M(xTex(a1, b1)), wide: true }, { at: 'A', a: 'B', b: 'C', label: M(xTex(a2, b2)), wide: true }, { at: 'C', a: 'B', b: 'A', label: M(cy + '^{\\circ}'), wide: true }, { at: 'B', a: 'A', b: 'C', label: M(by + '^{\\circ}'), wide: true }],
      vlabels: { A: 'A', B: 'B', C: 'C', D: 'D' } }, { w: 400, h: 280 });
    return {
      prompt: `The diagram shows a trapezoid with ${M('\\overline{CD} \\parallel \\overline{BA}')}. Find x and y.`,
      graph: fig,
      parts: [
        { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, 'The diagonal is a transversal of the parallel sides, so the two x-angles are alternate interior angles: set them equal.') },
        { key: 'y', label: 'y =', kind: 'num', ans: String(y), check: numCheck(y, 'Use triangle ABC: its three angles add to 180°. (Or: the angles at C and B are same-side interior, so they add to 180°.)') }
      ],
      hints: ['The diagonal CA crosses the two parallel sides. Which angles are alternate interior angles?', `${M(xTex(a1, b1).replace('^{\\circ}', '') + ' = ' + xTex(a2, b2).replace('^{\\circ}', ''))}. Solve for x.`, `Triangle ABC: ${M(cy + ' + ' + by + ' + ' + Aa + ' = 180')}.`],
      sol: `<p>Alternate interior angles: ${M(xTex(a1, b1).replace('^{\\circ}', '') + ' = ' + xTex(a2, b2).replace('^{\\circ}', ''))}, so ${M('x = ' + x)} and each is ${Aa}°.</p><p>Triangle ABC: ${M((c1 + c2) + 'y + ' + Aa + ' = 180')}, so ${M('y = ' + y)}.</p>`
    };
  }
}

/* ---------- 7. four lines diagram ---------- */
/* intersections: P1 = m∩a (1–4), P2 = m∩b (5–8), P3 = n∩b (9–12), P4 = n∩a (13–16); positions TL, TR, BR, BL */
const FL = {}; ['P1', 'P2', 'P3', 'P4'].forEach((P, k) => POS.forEach((p, j) => { FL[k * 4 + j + 1] = [P, p]; }));
const FL_LINES = { P1: ['m', 'a'], P2: ['m', 'b'], P3: ['n', 'b'], P4: ['n', 'a'] };
function flEval(i, j, type) {
  const [I, p] = FL[i], [J, q] = FL[j];
  if (I === J) return { res: 'none', why: 'Both angles are at the same intersection, so they say nothing about parallel lines.' };
  const T = FL_LINES[I].find(l => FL_LINES[J].includes(l));
  if (!T) return { res: 'none', why: 'These angles aren\'t on a shared transversal, so they can\'t prove anything.' };
  const pair = ['m', 'n'].includes(T) ? 'ab' : 'mn', pairTxt = pair === 'ab' ? 'a and b' : 'm and n';
  const cons = consistent(p, q), proves = (type === 'cong') === cons;
  return proves
    ? { res: pair, why: `Both angles are on transversal ${T}, so they're about lines ${pairTxt}. ${type === 'cong' ? 'Congruent corresponding or alternate angles' : 'Supplementary same-side angles'} prove ${pairTxt} parallel.` }
    : { res: 'none', why: `They're on transversal ${T}, but if ${pairTxt} were parallel these angles would be ${cons ? 'congruent' : 'supplementary'}, not ${type === 'cong' ? 'congruent' : 'supplementary'}. So this proves nothing.` };
}
function genGFourLines() {
  for (;;) {
    const rows = [], seen = new Set();
    for (let t = 0; t < 200 && rows.length < 4; t++) {
      const i = R.int(1, 16), j = R.int(1, 16); if (i === j) continue;
      const type = R.r() < 0.6 ? 'cong' : 'supp', key = Math.min(i, j) + '-' + Math.max(i, j);
      if (seen.has(key)) continue;
      const ev = flEval(i, j, type);
      const chain = type === 'cong' && R.r() < 0.25;
      let tex;
      if (chain) { const [P, p] = FL[j], k = +Object.keys(FL).find(n => FL[n][0] === P && FL[n][1] === OPP[p]); tex = `\\angle ${i} \\cong \\angle ${j} \\cong \\angle ${k}`; }
      else tex = type === 'cong' ? `\\angle ${i} \\cong \\angle ${j}` : `\\angle ${i} \\text{ and } \\angle ${j} \\text{ are supplementary}`;
      if (rows.filter(r => r.ev.res === ev.res).length >= 2) continue;
      seen.add(key); rows.push({ tex, ev });
    }
    if (rows.length < 4 || new Set(rows.map(r => r.ev.res)).size < 3) continue;
    // figure: m and n nearly flat, a and b steep
    const mL = [-1, 2.05], mR = [4.6, 2.17], nL = [-1.2, 0], nR = [4.2, -0.07];
    const lineAt = (P0, P1, x) => P0[1] + (P1[1] - P0[1]) * (x - P0[0]) / (P1[0] - P0[0]);
    const aDir = norm([0.55, 1]), bDir = norm([0.7, 1]);
    const inter = (base, dir, L0, L1) => { for (let s = -5, prev = null; s <= 5; s += 0.001) { const P = add(base, dir, s), d = P[1] - lineAt(L0, L1, P[0]); if (prev !== null && prev * d <= 0) return P; prev = d; } return base; };
    const a0 = [0.3, 0], b0 = [2.3, 0];
    const P1 = inter(a0, aDir, mL, mR), P4 = inter(a0, aDir, nL, nR), P2 = inter(b0, bDir, mL, mR), P3 = inter(b0, bDir, nL, nR);
    const pts = { mL, mR, nL, nR, P1, P2, P3, P4, aT: add(P1, aDir, 0.8), aB: add(P4, aDir, -0.6), bT: add(P2, bDir, 0.8), bB: add(P3, bDir, -0.6) };
    const ray = { P1: { left: 'mL', right: 'P2', up: 'aT', down: 'P4' }, P2: { left: 'P1', right: 'mR', up: 'bT', down: 'P3' }, P3: { left: 'P4', right: 'nR', up: 'P2', down: 'bB' }, P4: { left: 'nL', right: 'P3', up: 'P1', down: 'aB' } };
    const angles = Object.entries(FL).map(([n, [P, p]]) => ({ at: P, a: ray[P][RAYS[p][0]], b: ray[P][RAYS[p][1]], label: `<span style="font-size:12px">${n}</span>`, arc: false, dist: 15 }));
    const fig = figSVG({ pts, segs: [{ a: 'mL', b: 'mR' }, { a: 'nL', b: 'nR' }, { a: 'aB', b: 'aT' }, { a: 'bB', b: 'bT' }], angles, vlabels: { mL: 'm', nL: 'n', aT: 'a', bT: 'b' }, nodots: ['P1', 'P2', 'P3', 'P4'] }, { w: 380, h: 260 });
    const opts = [{ v: 'ab', html: M('a \\parallel b') }, { v: 'mn', html: M('m \\parallel n') }, { v: 'none', html: 'Neither' }];
    const L = ['A', 'B', 'C', 'D'];
    return {
      prompt: 'Four lines cross. Lines a and b look parallel, and so do m and n, but are they really? For each fact, choose what it proves.',
      graph: fig,
      parts: rows.map((r, k) => ({ key: 'r' + k, label: `${L[k]}. ${M(r.tex)}`, kind: 'choice', options: opts, ans: r.ev.res, check: v => v === r.ev.res ? OK : no(r.ev.why) })),
      hints: ['Find the two intersections the angles are at. Which line do they share? That line is the transversal.', 'If the transversal is m or n, the fact is about a and b. If the transversal is a or b, it\'s about m and n.', 'Congruent corresponding or alternate angles prove parallel; so do supplementary same-side angles. Angles at the same intersection prove nothing.'],
      sol: rows.map((r, k) => `<p><b>${L[k]}.</b> ${M(r.tex)}: ${r.ev.res === 'ab' ? M('a \\parallel b') : r.ev.res === 'mn' ? M('m \\parallel n') : 'neither'}. ${r.ev.why}</p>`).join('')
    };
  }
}

/* ---------- 8. multiple choice ---------- */
function genGTMC() {
  const L = ['A', 'B', 'C', 'D'];
  const finish = (prompt, graph, opts, ci, whys, sol, hints) => {
    const fixed = opts[3] && opts[3].fixed, ord = fixed ? [...R.shuffle([0, 1, 2]), 3] : R.shuffle([0, 1, 2, 3]);
    const options = ord.map((i, j) => ({ v: L[j], html: `${L[j]}) ${opts[i].html}` })), ans = L[ord.indexOf(ci)];
    return { prompt, graph, parts: [{ key: 'mc', label: 'Answer', kind: 'choice', options, ans, check: v => v === ans ? OK : no(whys[ord[L.indexOf(v)]] || 'Not quite.') }], hints, sol: `<p>The answer is ${ans}. ${sol}</p>` };
  };
  const kind = R.pick(['trap', 'trap', 'perim', 'ratio']);
  if (kind === 'trap') {
    for (;;) {
      const g = R.int(98, 125), e = R.int(60, 82), h2 = R.int(60, 95), Ht = 180 - e, a2 = Ht - h2, a1 = a2, a3 = 180 - g - a1;
      if (a2 < 15 || a3 < 15) continue;
      const P = { F: [0, 0], E: [2.6, 0] };
      P.G = [1 / Math.tan((180 - g) * Math.PI / 180), 1];
      const ex = 2.6 - 1 / Math.tan(e * Math.PI / 180); P.H = [ex, 1];
      if (P.H[0] - P.G[0] < 0.8) continue;
      const fig = figSVG({ pts: P, segs: [{ a: 'G', b: 'H', par: 2, parAt: 0.55 }, { a: 'F', b: 'E', par: 2, parAt: 0.55 }, { a: 'F', b: 'G' }, { a: 'H', b: 'E' }, { a: 'F', b: 'H' }],
        angles: [{ at: 'G', a: 'F', b: 'H', label: M(g + '^{\\circ}'), arc: false, dist: 26 }, { at: 'H', a: 'G', b: 'F', label: M('2'), arc: false, dist: 30 }, { at: 'H', a: 'F', b: 'E', label: M(h2 + '^{\\circ}'), arc: false, dist: 30 }, { at: 'E', a: 'F', b: 'H', label: M(e + '^{\\circ}'), arc: false, dist: 26 }, { at: 'F', a: 'E', b: 'H', label: M('1'), arc: false, dist: 34 }, { at: 'F', a: 'H', b: 'G', label: M('3'), arc: false, dist: 26 }],
        vlabels: { F: 'F', E: 'E', G: 'G', H: 'H' } }, { w: 360, h: 210 });
      const T = [{ t: `\\angle 2 + \\angle 3 = ${180 - g}^{\\circ}`, why: `Triangle FGH: ∠2 + ∠3 + ${g}° = 180°.` }, { t: `\\angle 1 + \\angle 3 + ${g}^{\\circ} = 180^{\\circ}`, why: `∠1 + ∠3 is the whole angle at F, and it's same-side interior with the ${g}° angle.` }, { t: '\\angle 2 = \\angle 1', why: '∠2 and ∠1 are alternate interior angles.' }, { t: `\\angle 2 = ${a2}^{\\circ}`, why: `The whole angle at H is 180° − ${e}° = ${Ht}°, so ∠2 = ${Ht}° − ${h2}° = ${a2}°.` }, { t: `\\angle 3 = ${a3}^{\\circ}`, why: `∠3 = 180° − ${g}° − ${a1}° = ${a3}°.` }];
      const F = [{ t: `\\angle 2 = ${a2 + R.pick([-6, -4, 4, 6])}^{\\circ}`, why: `∠2 = ${Ht}° − ${h2}° = ${a2}°.` }, { t: `\\angle 3 = \\angle 1`, why: `∠3 = ${a3}° and ∠1 = ${a1}°.` }, { t: `\\angle 2 + \\angle 3 = ${g}^{\\circ}`, why: `In triangle FGH, ∠2 + ∠3 = 180° − ${g}° = ${180 - g}°.` }, { t: `\\angle 1 + ${h2}^{\\circ} = 180^{\\circ}`, why: `∠1 = ${a1}°, so ∠1 + ${h2}° = ${a1 + h2}°.` }].filter(s => !(s.t === '\\angle 3 = \\angle 1' && a3 === a1));
      const allTrue = R.r() < 0.5, tr = R.shuffle(T), fl = R.shuffle(F);
      const st = allTrue ? tr.slice(0, 3).map(s => ({ ...s, ok: true })) : R.shuffle([{ ...tr[0], ok: true }, { ...fl[0], ok: false }, { ...fl[1], ok: false }]);
      const opts = [...st.map(s => ({ html: M(s.t) })), { html: 'All of the above statements are true.', fixed: true }];
      const ci = allTrue ? 3 : st.findIndex(s => s.ok), whys = {};
      st.forEach((s, i) => { whys[i] = s.ok ? 'That one is true, but check the others too.' : 'That one is false. ' + s.why; }); whys[3] = 'Not all of them are true. ' + ((st.find(s => !s.ok) || {}).why || '');
      return finish(`In trapezoid EFGH, ${M('\\overline{GH} \\parallel \\overline{FE}')}. Which statement about the angles is true?`, fig, opts, ci, whys, st.map(s => `${s.ok ? 'True' : 'False'}: ${s.why}`).join(' '), ['Mark every angle you can find: use the parallel sides and the triangle sum.', 'The diagonal FH is a transversal of the parallel sides, so ∠1 and ∠2 are alternate interior angles.', 'Check each statement with numbers before deciding.']);
    }
  }
  // midsegment triangle on a dot grid
  for (;;) {
    const u = R.int(1, 3), w = R.int(2, 3); if (u >= 2 * w - 1 && u !== w) continue;
    const apex = [2 * u, 4], BL = [0, 0], BR = [2 * w, 0], mL = [u, 2], mR = [u + w, 2];
    const grid = dotGridSVG([apex, BL, BR], 2 * w + 2, 5, { extra: [[mL, mR]] });
    if (kind === 'ratio') {
      const askArea = R.r() < 0.6, ans = askArea ? 4 : 2;
      const opts = [1, 2, 3, 4].map(n => ({ html: M(String(n)) }));
      return finish(`The ${askArea ? 'AREA' : 'PERIMETER'} of the big triangle is bigger than the ${askArea ? 'AREA' : 'PERIMETER'} of the small triangle at the top. How many times bigger is it?`, grid, opts, ans - 1,
        { 0: 'They\'re not the same size.', 1: askArea ? 'The sides are twice as long, but area grows by 2 × 2.' : 'Not quite.', 2: 'Count it out: the big triangle splits into small copies.', 3: askArea ? 'Not quite.' : 'Perimeter is a length, so it only doubles.' },
        askArea ? 'Every side of the big triangle is twice as long, so its area is 2² = 4 times as big. (The big triangle splits into 4 copies of the small one.)' : 'Every side of the big triangle is twice as long, so its perimeter is 2 times as big.',
        ['Compare one side of the big triangle with the matching side of the small one.', 'The big triangle\'s sides are twice as long.', askArea ? 'Area is two-dimensional: scale factor 2 means area × 2².' : 'Perimeter is one-dimensional: scale factor 2 means perimeter × 2.']);
    }
    const s1 = new Rad(1, u * u + 4), s2 = new Rad(1, (w - u) ** 2 + 4), base = new Rad(w);
    const per = radSum([s1, s2, base]); if (Object.keys(per).length < 2) continue;
    const big = radSum([s1.times(2), s2.times(2), base.times(2)]);
    const wrong1 = radSum([new Rad(u * u + 4), new Rad((w - u) ** 2 + 4), base]);
    const vals = [per, big, wrong1].map(radSumVal); if (new Set(vals.map(v => v.toFixed(5))).size < 3) continue;
    const opts = [{ html: M(radSumTex(per)) }, { html: M(radSumTex(big)) }, { html: M(radSumTex(wrong1)) }, { html: 'None of the above answers is correct.', fixed: true }];
    return finish('The dots are 1 unit apart. What is the PERIMETER of the small triangle at the top?', grid, opts, 0,
      { 1: 'That\'s the perimeter of the big triangle.', 2: 'Each slanted side is √(across² + up²): you need the square root.', 3: 'One of the choices is right. Find each side of the small triangle.' },
      `Sides: ${s1.plain()}, ${s2.plain()} and ${w}, so the perimeter is ${radSumTxt(per).replace(/sqrt\((\d+)\)/g, '√$1')}.`,
      ['Find each side of the small triangle separately.', 'The flat side: count dots. Each slanted side is the hypotenuse of a right triangle.', 'Slant length = √(across² + up²).']);
  }
}

const ANGLE_TYPES = [
  { id: 'g-vocab', name: 'Angle pair vocabulary', sub: 'congruent, supplementary, name the pair', ref: 'quiz p. 2 #1–5', gen: genGVocab },
  { id: 'g-4lines', name: 'Four lines diagram', sub: 'which lines does it prove parallel?', ref: 'quiz p. 4', gen: genGFourLines },
  { id: 'g-tmc', name: 'Multiple choice', sub: 'trapezoid angles, dot-grid triangles', ref: 'quiz p. 5', gen: genGTMC },
  { id: 'g-angeq', name: 'Angle equations', sub: 'parallel lines, solve for x', ref: 'quiz p. 2 #6–7', gen: genGAngEq },
  { id: 'g-trisum', name: 'Triangle angle sum', sub: 'solve for x, find the angles', ref: 'quiz p. 3 #1', gen: genGTriSum },
  { id: 'g-parq', name: 'Are the lines parallel?', sub: 'use algebra to decide', ref: 'quiz p. 3 #2', gen: genGParQ },
  { id: 'g-crook', name: 'Crooked transversal', sub: 'find the angle at the bend', ref: 'quiz p. 3 #3', gen: genGCrook },
  { id: 'g-trap', name: 'Trapezoid angles', sub: 'find x and y', ref: 'quiz p. 3 #4', gen: genGTrap }
];
addTypes(ANGLE_TYPES);
