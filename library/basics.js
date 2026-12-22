/* =================== Library: geometry basics — angle pairs, segments, conditionals, diagrams =================== */

const dgr = v => v + '^{\\circ}';
const exTex = (a, b) => '(' + (a === 1 ? '' : a) + 'x' + (b ? (b > 0 ? ' + ' + b : ' - ' + -b) : '') + ')^{\\circ}';
const exTxt = (a, b) => (a === 1 ? '' : a) + 'x' + (b ? (b > 0 ? ' + ' + b : ' - ' + -b) : '');
const joke = (...v) => v.some(n => [69, 420].includes(Math.abs(n)));
const pickA = (n, not = []) => { for (;;) { const a = R.int(2, n); if (!not.includes(a)) return a; } };
const ang = d => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
const opt = (v, html) => ({ v, html });
function mcPart(key, label, options, ans, whyWrong) {
  return { key, label, kind: 'choice', options, ans, check: v => v === ans ? OK : no(typeof whyWrong === 'function' ? whyWrong(v) : whyWrong) };
}

/* ---------- 1. angle pair equations ---------- */
function genGPairs() {
  for (;;) {
    const kind = R.pick(['vert', 'vert', 'lin', 'lin', 'comp']), x = R.int(3, 25);
    let A1, A2;
    if (kind === 'vert') { A1 = R.int(40, 130); A2 = A1; } else if (kind === 'lin') { A1 = R.int(30, 150); A2 = 180 - A1; } else { A1 = R.int(32, 58); A2 = 90 - A1; }
    if (Math.abs(A1 - A2) < 6 && kind !== 'vert') continue;
    if ([A1, A2, 180 - A1].includes(69)) continue;
    const a1 = pickA(10), b1 = A1 - a1 * x, a2 = pickA(8, [a1]), b2 = A2 - a2 * x;
    if (Math.abs(b1) > 80 || Math.abs(b2) > 80 || !b1 || !b2 || joke(b1, b2)) continue;
    const e1 = exTex(a1, b1), e2 = exTex(a2, b2), rot = R.pick([0, 0, 8, -8, 180]);
    let fig, extra = null, prompt;
    if (kind === 'vert') {
      // lines D–F and E–G cross at O; ∠DOG (left) and ∠EOF (right) are vertical and measure A1
      const d = ang(A1 / 2), P = { O: [0, 0], D: [-d[0], d[1]], F: [d[0], -d[1]], E: [d[0], d[1]], G: [-d[0], -d[1]] };
      fig = figSVG({ pts: P, segs: [{ a: 'D', b: 'O' }, { a: 'O', b: 'F' }, { a: 'E', b: 'O' }, { a: 'O', b: 'G' }], angles: [{ at: 'O', a: 'D', b: 'G', label: M(e1), dist: 64 }, { at: 'O', a: 'E', b: 'F', label: M(e2), dist: 64 }], vlabels: { D: 'D', E: 'E', F: 'F', G: 'G', O: 'O' } }, { w: 360, h: 240 });
      extra = { name: '\\angle GOF', val: 180 - A1, why: '∠GOF and ∠EOF form a linear pair, so ∠GOF = 180° minus that angle.' };
      prompt = `Lines ${M('\\overleftrightarrow{DF}')} and ${M('\\overleftrightarrow{EG}')} intersect at O. Find x and the angle measures.`;
    } else if (kind === 'lin') {
      const r = ang(180 - A1);
      fig = figSVG({ pts: { L: [-1.2, 0], V: [0, 0], R: [1.2, 0], T: [r[0] * 1.1, r[1] * 1.1] }, segs: [{ a: 'L', b: 'V' }, { a: 'V', b: 'R' }, { a: 'V', b: 'T' }], angles: [{ at: 'V', a: 'L', b: 'T', label: M(e1), dist: 70 }, { at: 'V', a: 'T', b: 'R', label: M(e2), dist: 70 }] }, { w: 400, h: 220 });
      prompt = 'The two angles form a linear pair. Find x and the measure of the larger angle.';
    } else {
      const r = ang(90 - A1);
      fig = figSVG({ pts: { U: [0, 1.2], V: [0, 0], R: [1.2, 0], T: [r[0] * 1.1, r[1] * 1.1] }, segs: [{ a: 'V', b: 'U' }, { a: 'V', b: 'R' }, { a: 'V', b: 'T' }], right: [['U', 'V', 'R']], angles: [{ at: 'V', a: 'U', b: 'T', label: M(e1), dist: 92 }, { at: 'V', a: 'T', b: 'R', label: M(e2), dist: 92 }], rot: rot === 180 ? 0 : rot }, { w: 320, h: 240 });
      prompt = 'The two angles together make a right angle. Find x and the measure of the larger angle.';
    }
    const eq = kind === 'vert' ? e1.replace(/[()]|\^\{\\circ\}/g, '') + ' = ' + e2.replace(/[()]|\^\{\\circ\}/g, '') : '(' + exTxt(a1, b1) + ') + (' + exTxt(a2, b2) + ') = ' + (kind === 'lin' ? 180 : 90);
    const wrongX = kind === 'vert' ? (180 - b1 - b2) / (a1 + a2) : (b2 - b1) / (a1 - a2);
    const total = kind === 'vert' ? null : (kind === 'lin' ? 180 : 90), big = Math.max(A1, A2);
    const parts = [{ key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, v => Math.abs(v - wrongX) < 1e-6 ? (kind === 'vert' ? 'Vertical angles are equal, so set the expressions equal to each other.' : `These angles add to ${total}°; they aren't equal.`) : 'Write the equation, then get the x-terms on one side and the numbers on the other.') }];
    if (kind === 'vert') {
      parts.push({ key: 'a', label: 'Each of the two angles', hint: 'degrees', kind: 'num', ans: String(A1), check: numCheck(A1, 'Plug x into either expression.') });
      parts.push({ key: 'g', label: M('m' + extra.name), hint: 'degrees', kind: 'num', ans: String(extra.val), check: numCheck(extra.val, extra.why) });
    } else parts.push({ key: 'b', label: 'Larger angle', hint: 'degrees', kind: 'num', ans: String(big), check: numCheck(big, v => v === Math.min(A1, A2) ? 'That\'s the smaller one.' : 'Plug x into both expressions and pick the larger.') });
    return {
      prompt, graph: fig, parts,
      hints: [kind === 'vert' ? 'The two marked angles are across from each other: vertical angles are congruent.' : kind === 'lin' ? 'A linear pair makes a straight line, so the angles add to 180°.' : 'The angles fill a right angle, so they add to 90°.', `Equation: ${M(eq)}`, 'Solve for x, then plug it back in to get each angle.'],
      sol: `<p>${M(eq)}, so ${M('x = ' + x)}.</p><p>The angles are ${M(dgr(A1))} and ${M(dgr(A2))}.${kind === 'vert' ? ` ${M('m' + extra.name + ' = 180 - ' + A1 + ' = ' + dgr(extra.val))}.` : ''}</p>`
    };
  }
}

/* ---------- 2. word bank diagram ---------- */
function genGWordBank() {
  for (;;) {
    const th = R.int(24, 35), ph = 90 - th;            // ∠ICB = θ, ∠GHE = 90 − θ (complementary, like the test)
    const c = R.pick([1.6, 1.8, 2.0]), t = R.pick([1.0, 1.15, 1.3]);
    const I = [0, 0], C = [c, 0], dG = ang(th), H = add(C, dG, t), dE = ang(th - ph);
    const s = -H[1] / dE[1], E = add(H, dE, s);
    if (E[0] - C[0] < 1.1 || E[0] - C[0] > 2.4) continue;
    const D = [(C[0] + E[0]) / 2, 0], ji = R.pick([0.7, 0.8]);
    const P = { J: [-ji, 0], I, C, D, E, F: [E[0] + ji, 0], K: [0, 1.9], L: [1.3, 1.9], A: [0, -1.5], B: add(C, dG, -1.5), G: add(H, dG, 0.6), M: add(H, dE, -0.8), H, Z: add(E, dE, 0.7) };
    const fig = figSVG({ pts: P, segs: [{ a: 'J', b: 'I', ticks: 2 }, { a: 'I', b: 'C' }, { a: 'C', b: 'D' }, { a: 'D', b: 'E' }, { a: 'E', b: 'F', ticks: 2 }, { a: 'K', b: 'I' }, { a: 'I', b: 'A' }, { a: 'K', b: 'L' }, { a: 'B', b: 'C' }, { a: 'C', b: 'H' }, { a: 'H', b: 'G' }, { a: 'M', b: 'H' }, { a: 'H', b: 'E' }, { a: 'E', b: 'Z' }],
      right: [['K', 'I', 'C']], angles: [{ at: 'C', a: 'I', b: 'B', label: M(dgr(th)), dist: 44 }, { at: 'H', a: 'G', b: 'E', label: M(dgr(ph)), dist: 36 }],
      vlabels: { J: ['J', 'S'], I: ['I', 'SW'], C: ['C', 'SE'], D: ['D', 'S'], E: ['E', 'SW'], F: ['F', 'S'], K: ['K', 'W'], L: ['L', 'E'], A: ['A', 'W'], B: ['B', 'W'], G: ['G', 'E'], M: ['M', 'N'], H: ['H', 'W'] }, nodots: ['Z'] }, { w: 560, h: 370, wide: true });
    const cls = [opt('acute', 'Acute'), opt('right', 'Right'), opt('obtuse', 'Obtuse'), opt('straight', 'Straight')];
    const angs = [['\\angle KIC', 'right', 90], ['\\angle ICB', 'acute', th], ['\\angle ICH', 'obtuse', 180 - th], ['\\angle JIF', 'straight', 180], ['\\angle GHE', 'acute', ph], ['\\angle MHG', 'obtuse', 180 - ph], ['\\angle BCE', 'obtuse', 180 - th]];
    const relOpts = [opt('vertical', 'Vertical angles'), opt('linear', 'A linear pair'), opt('comp', 'Complementary'), opt('none', 'None of these')];
    const rels = [['\\angle ICB', '\\angle HCD', 'vertical', 'They\'re across from each other where two lines cross: vertical angles.'], ['\\angle ICB', '\\angle BCE', 'linear', 'They share a side and make a straight line: a linear pair.'], ['\\angle ICB', '\\angle GHE', 'comp', `${th}° + ${ph}° = 90°, so they're complementary.`], ['\\angle GHE', '\\angle MHC', 'vertical', 'Across from each other at H: vertical angles.'], ['\\angle KIC', '\\angle GHE', 'none', 'They don\'t share a side, aren\'t across from each other, and 90° plus an acute angle isn\'t 90°.']];
    const pool = [];
    const [an, ac] = R.pick(angs);
    pool.push(mcPart('cl', `${M(an)} is a`, cls, ac, v => `Look at its size: ${ac === 'right' ? 'the square marks a right angle' : ac === 'straight' ? 'its sides point in opposite directions' : ac === 'acute' ? 'it\'s less than 90°' : 'it\'s more than 90° but less than 180°'}.`));
    const acuteName = R.pick(['\\angle ICB', '\\angle HCD', '\\angle GHE']);
    const nonAcute = R.shuffle(['\\angle KIC', '\\angle ICH', '\\angle MHG', '\\angle BCE', '\\angle JIF']).slice(0, 3);
    pool.push(mcPart('ac', 'Which angle is acute?', R.shuffle([acuteName, ...nonAcute]).map(a => opt(a, M(a))), acuteName, 'An acute angle measures less than 90°.'));
    const [r1, r2, rv, rwhy] = R.pick(rels);
    pool.push(mcPart('rel', `${M(r1)} and ${M(r2)} are`, relOpts, rv, rwhy));
    const segOpts = R.shuffle([['\\overline{JI}', '\\overline{EF}'], ['\\overline{IC}', '\\overline{CD}'], ['\\overline{CD}', '\\overline{EF}'], ['\\overline{KI}', '\\overline{IA}']]);
    pool.push(mcPart('cs', 'Which segments are marked congruent?', segOpts.map(([a, b]) => opt(a + b, M(a + ' \\cong ' + b))), '\\overline{JI}\\overline{EF}', 'Look for matching tick marks.'));
    const lp = R.pick([['\\angle DEH', '\\angle HEF', ['\\angle HEF', '\\angle FEZ', '\\angle GHE', '\\angle HCD']], ['\\angle ICB', '\\angle BCE', ['\\angle BCE', '\\angle HCD', '\\angle KIC', '\\angle GHE']]]);
    pool.push(mcPart('lp', `Which angle forms a linear pair with ${M(lp[0])}?`, R.shuffle(lp[2]).map(a => opt(a, M(a))), lp[1], 'A linear pair shares a side, and the other two sides make a straight line.'));
    const meas = R.pick([['\\angle MHG', 180 - ph, `∠MHG and ∠GHE form a linear pair: 180° − ${ph}°.`], ['\\angle HCD', th, `∠HCD and ∠ICB are vertical angles, so they're equal.`], ['\\angle ICH', 180 - th, `∠ICH and ∠ICB form a linear pair: 180° − ${th}°.`], ['\\angle MHC', ph, '∠MHC and ∠GHE are vertical angles.']]);
    pool.push({ key: 'm', label: `${M('m' + meas[0])} =`, hint: 'degrees', kind: 'num', ans: String(meas[1]), check: numCheck(meas[1], meas[2]) });
    pool.push(mcPart('pp', `${M('\\overline{JC}')} and ${M('\\overline{KA}')} are`, [opt('perp', 'Perpendicular'), opt('par', 'Parallel'), opt('skew', 'Skew'), opt('cong', 'Congruent')], 'perp', 'The square at I marks a right angle, so they\'re perpendicular.'));
    pool.push(mcPart('kl', `${M('\\overline{KL}')} and ${M('\\overline{IC}')} look`, [opt('par', 'Parallel'), opt('perp', 'Perpendicular'), opt('skew', 'Skew'), opt('cong', 'Congruent')], 'par', 'They never meet and run in the same direction: parallel. (Mark them with matching arrows.)'));
    const parts = R.shuffle(pool).slice(0, 6);
    return {
      prompt: 'Use the diagram and the word bank (acute, obtuse, right, straight, linear pair, vertical, complementary, congruent, parallel, perpendicular, skew) to answer each question.',
      graph: fig, parts,
      hints: ['A square in a corner means a right angle (90°). Matching tick marks mean congruent segments.', 'Vertical angles are across from each other and are equal. A linear pair makes a straight line and adds to 180°. Complementary angles add to 90°.', 'Name an angle with its vertex in the middle, like ∠ICB.'],
      sol: parts.map(p => `<p>${p.label.replace(/\s*(=|\?)$/, '')}: ${p.kind === 'choice' ? p.options.find(o => o.v === p.ans).html : M(dgr(p.ans))}</p>`).join('')
    };
  }
}

/* ---------- 3. conditional statements ---------- */
const CONDS = [
  { h: 'two angles are 120° and 60°', inv: 'If two angles are not 120° and 60°, then they are not supplementary.', c: 'they are supplementary', t: true, conv: 'If two angles are supplementary, then they are 120° and 60°.', ct: false, ce: ['Two angles of 100° and 80°', 'Two angles of 120° and 60°', 'Two angles of 50° and 40°'] },
  { h: 'an angle measures 90°', inv: 'If an angle does not measure 90°, then it is not a right angle.', c: 'it is a right angle', t: true, conv: 'If an angle is a right angle, then it measures 90°.', ct: true },
  { h: 'two angles are vertical angles', inv: 'If two angles are not vertical angles, then they are not congruent.', c: 'they are congruent', t: true, conv: 'If two angles are congruent, then they are vertical angles.', ct: false, ce: ['Two 40° angles in different triangles', 'Two vertical angles that each measure 70°', 'A 40° angle and a 50° angle'] },
  { h: 'two angles form a linear pair', inv: 'If two angles do not form a linear pair, then they are not supplementary.', c: 'they are supplementary', t: true, conv: 'If two angles are supplementary, then they form a linear pair.', ct: false, ce: ['A 110° angle and a 70° angle that are not next to each other', 'Two angles that form a linear pair', 'A 30° angle and a 60° angle'] },
  { h: 'a number is divisible by 4', inv: 'If a number is not divisible by 4, then it is not even.', c: 'it is even', t: true, conv: 'If a number is even, then it is divisible by 4.', ct: false, ce: ['The number 6', 'The number 8', 'The number 7'] },
  { h: 'two angles are complementary', inv: 'If two angles are not complementary, then they are not both acute.', c: 'they are both acute', t: true, conv: 'If two angles are both acute, then they are complementary.', ct: false, ce: ['Two angles of 30° and 40°', 'Two angles of 30° and 60°', 'Two angles of 100° and 80°'] },
  { h: 'a figure is a square', inv: 'If a figure is not a square, then it does not have four right angles.', c: 'it has four right angles', t: true, conv: 'If a figure has four right angles, then it is a square.', ct: false, ce: ['A 3-by-5 rectangle', 'A square with side 4', 'A triangle'] },
  { h: 'an angle is acute', inv: 'If an angle is not acute, then it does not measure 30°.', c: 'it measures 30°', t: false, ce0: ['An angle that measures 50°', 'An angle that measures 30°', 'An angle that measures 120°'], conv: 'If an angle measures 30°, then it is acute.', ct: true },
  { h: 'x² = 25', inv: 'If x² ≠ 25, then x ≠ 5.', c: 'x = 5', t: false, ce0: ['x = −5', 'x = 5', 'x = 25'], conv: 'If x = 5, then x² = 25.', ct: true },
  { h: 'two lines are perpendicular', inv: 'If two lines are not perpendicular, then they do not form right angles.', c: 'they form right angles', t: true, conv: 'If two lines form right angles, then they are perpendicular.', ct: true },
  { h: 'B is the midpoint of segment AC', inv: 'If B is not the midpoint of segment AC, then AB ≠ BC.', c: 'AB = BC', t: true, conv: 'If AB = BC, then B is the midpoint of segment AC.', ct: false, ce: ['A, B and C are the corners of an isosceles triangle with AB = BC', 'B is exactly halfway between A and C on the segment', 'AB = 3 and BC = 5'] },
  { h: 'two segments are congruent', inv: 'If two segments are not congruent, then they do not have the same length.', c: 'they have the same length', t: true, conv: 'If two segments have the same length, then they are congruent.', ct: true }
];
function genGCond() {
  const S = R.pick(CONDS), other = R.pick(CONDS.filter(o => o.h !== S.h && o.c !== S.c));
  const stmt = `If ${S.h}, then ${S.c}.`;
  const tf = [opt('t', 'True'), opt('f', 'False')];
  const inverse = S.inv;
  const parts = [
    mcPart('h', 'The hypothesis is', R.shuffle([S.h, S.c, other.h]).map(t => opt(t, esc(t))), S.h, 'The hypothesis is the "if" part.'),
    mcPart('c', 'The conclusion is', R.shuffle([S.c, S.h, other.c]).map(t => opt(t, esc(t))), S.c, 'The conclusion is the "then" part.'),
    mcPart('t', 'Is the statement true or false?', tf, S.t ? 't' : 'f', S.t ? 'It\'s true: whenever the hypothesis happens, the conclusion does too.' : 'It\'s false: there\'s a case where the hypothesis is true but the conclusion isn\'t.')
  ];
  if (!S.t) parts.push(mcPart('ce0', 'Which is a counterexample?', R.shuffle(S.ce0).map(t => opt(t, esc(t))), S.ce0[0], 'A counterexample makes the hypothesis true and the conclusion false.'));
  parts.push(mcPart('cv', 'The converse is', R.shuffle([S.conv, inverse, stmt]).map(t => opt(t, esc(t))), S.conv, 'The converse switches the hypothesis and the conclusion.'));
  parts.push(mcPart('ct', 'Is the converse true or false?', tf, S.ct ? 't' : 'f', S.ct ? 'The converse is true here.' : 'The converse is false: find a case that fits its "if" part but not its "then" part.'));
  if (!S.ct) parts.push(mcPart('ce', 'Which is a counterexample to the converse?', R.shuffle(S.ce).map(t => opt(t, esc(t))), S.ce[0], 'A counterexample to the converse makes its "if" part true and its "then" part false.'));
  return {
    prompt: `<p>Use this statement:</p><p><b>${esc(stmt)}</b></p>`,
    parts,
    hints: ['Hypothesis: the part after "if". Conclusion: the part after "then".', 'The converse swaps them: "If (conclusion), then (hypothesis)."', 'To show a statement is false, give a counterexample: a case where the "if" part is true but the "then" part is false.'],
    sol: `<p>Hypothesis: ${esc(S.h)}. Conclusion: ${esc(S.c)}. The statement is ${S.t ? 'true' : 'false'}${S.t ? '' : ` (counterexample: ${esc(S.ce0[0])})`}.</p><p>Converse: ${esc(S.conv)} It is ${S.ct ? 'true' : 'false'}${S.ct ? '' : ` (counterexample: ${esc(S.ce[0])})`}.</p>`
  };
}

/* ---------- 4. does the diagram match the statement? ---------- */
function genGDiagram() {
  const tpl = R.pick(['parperp', 'perpmid', 'congright']);
  let stmt, base, errs;
  if (tpl === 'parperp') {
    stmt = '\\overline{AB} \\parallel \\overline{CD} \\text{ and } \\overline{AC} \\perp \\overline{CD}';
    const pts = { C: [0, 0], D: [2.4, 0.4] };
    const dir = norm([2.4, 0.4]), perp = [-dir[1], dir[0]]; pts.A = add(pts.C, perp, 1.0); pts.B = add(pts.A, dir, 2.43);
    base = { pts, good: { segs: [{ a: 'A', b: 'B', par: 1, parAt: 0.5 }, { a: 'C', b: 'D', par: 1, parAt: 0.5 }, { a: 'A', b: 'C' }], right: [['A', 'C', 'D']] } };
    errs = [
      { v: 'ticks', html: 'The marks on AB and CD are tick marks, which mean congruent. Parallel needs arrow marks.', fig: { segs: [{ a: 'A', b: 'B', ticks: 2 }, { a: 'C', b: 'D', ticks: 2 }, { a: 'A', b: 'C' }], right: [['A', 'C', 'D']] } },
      { v: 'noright', html: 'There\'s no right-angle mark at C, so the diagram doesn\'t show that AC ⊥ CD.', fig: { segs: base.good.segs, right: [] } },
      { v: 'wrongperp', html: 'The right-angle mark is at D. For AC ⊥ CD it belongs at C, where AC meets CD.', fig: { segs: base.good.segs, right: [['C', 'D', 'B']] } }
    ];
  } else if (tpl === 'perpmid') {
    stmt = '\\overline{DE} \\perp \\overline{EB} \\text{ and } C \\text{ is the midpoint of } \\overline{EB}';
    const pts = { D: [0, 1.4], E: [0, 0], C: [1.2, 0], B: [2.4, 0] };
    base = { pts, good: { segs: [{ a: 'D', b: 'E' }, { a: 'E', b: 'C', ticks: 1 }, { a: 'C', b: 'B', ticks: 1 }], right: [['D', 'E', 'B']] } };
    errs = [
      { v: 'oneTick', html: 'Only one half of EB has a tick mark. A midpoint needs matching marks on both halves.', fig: { segs: [{ a: 'D', b: 'E' }, { a: 'E', b: 'C', ticks: 1 }, { a: 'C', b: 'B' }], right: [['D', 'E', 'B']] } },
      { v: 'noright', html: 'There\'s no right-angle mark at E, so it doesn\'t show DE ⊥ EB.', fig: { segs: base.good.segs, right: [] } },
      { v: 'wrongticks', html: 'The tick marks are on DE and EC. For a midpoint of EB, EC and CB need the matching marks.', fig: { segs: [{ a: 'D', b: 'E', ticks: 1 }, { a: 'E', b: 'C', ticks: 1 }, { a: 'C', b: 'B' }], right: [['D', 'E', 'B']] } }
    ];
  } else {
    stmt = '\\overline{AB} \\cong \\overline{BC} \\text{ and } \\angle ABC \\text{ is a right angle}';
    const pts = { A: [0, 1.5], B: [0, 0], C: [1.5, 0] };
    base = { pts, good: { segs: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'B', b: 'C', ticks: 1 }, { a: 'A', b: 'C', dash: true }], right: [['A', 'B', 'C']] } };
    errs = [
      { v: 'arrows', html: 'AB and BC have arrow marks, which mean parallel. Congruent needs matching tick marks.', fig: { segs: [{ a: 'A', b: 'B', par: 1, parAt: 0.5 }, { a: 'B', b: 'C', par: 1, parAt: 0.5 }, { a: 'A', b: 'C', dash: true }], right: [['A', 'B', 'C']] } },
      { v: 'noright', html: 'There\'s no right-angle mark at B.', fig: { segs: base.good.segs, right: [] } },
      { v: 'wrongticks', html: 'The tick marks are on AB and AC. The statement says AB ≅ BC.', fig: { segs: [{ a: 'A', b: 'B', ticks: 1 }, { a: 'B', b: 'C' }, { a: 'A', b: 'C', dash: true, ticks: 1 }], right: [['A', 'B', 'C']] } }
    ];
  }
  const correct = R.r() < 0.3;
  const shown = correct ? base.good : R.pick(errs).fig;
  const which = correct ? 'ok' : errs.find(e => e.fig === shown).v;
  const vl = {}; Object.keys(base.pts).forEach(k => { vl[k] = k; });
  const fig = figSVG({ pts: base.pts, segs: shown.segs, right: shown.right, vlabels: vl, rot: R.pick([0, 0, 10, -10]) }, { w: 320, h: 220 });
  const options = R.shuffle([{ v: 'ok', html: 'The diagram is correct.' }, ...errs.map(e => ({ v: e.v, html: e.html }))]);
  return {
    prompt: `A student drew a diagram for this statement:${MD(stmt)}Is the diagram right? If not, what's wrong?`,
    graph: fig,
    parts: [mcPart('d', 'The diagram', options, which, v => v === 'ok' ? 'Look again at each mark: what does each one mean, and is every part of the statement shown?' : correct ? 'Actually, every part of the statement is marked correctly.' : 'That isn\'t the problem here. Check each mark against the statement.')],
    hints: ['Tick marks (|) mean congruent segments. Arrow marks (>) mean parallel. A small square means a right angle (perpendicular).', 'A midpoint needs matching tick marks on the two halves.', 'Check each part of the statement, one at a time, against the marks in the picture.'],
    sol: `<p>${which === 'ok' ? 'The diagram is correct: every part of the statement is marked.' : esc(options.find(o => o.v === which).html)}</p>`
  };
}

/* ---------- 5. angle addition and bisectors ---------- */
function genGBisect() {
  for (;;) {
    const kind = R.pick(['check', 'bis', 'add']), x = R.int(4, 20);
    const A1 = R.int(20, 70); let A2;
    if (kind === 'bis') A2 = A1; else if (kind === 'check') A2 = R.r() < 0.5 ? A1 : A1 + R.pick([-9, -7, -5, 5, 7, 9]); else A2 = R.int(20, 75);
    const a1 = pickA(8), b1 = A1 - a1 * x, a2 = pickA(8, [a1]), b2 = A2 - a2 * x;
    if (!b1 || !b2 || Math.abs(b1) > 60 || Math.abs(b2) > 60 || A2 < 15 || joke(b1, b2)) continue;
    if ([A1, A2, A1 + A2, 2 * A1].includes(69)) continue;
    const base = R.int(-10, 15), dA = ang(base + A1 + A2), dB = ang(base + A2), dC = ang(base);
    const pts = { D: [0, 0], A: [dA[0] * 1.6, dA[1] * 1.6], B: [dB[0] * 1.5, dB[1] * 1.5], C: [dC[0] * 1.7, dC[1] * 1.7] };
    const fig = figSVG({ pts, segs: [{ a: 'D', b: 'A' }, { a: 'D', b: 'B' }, { a: 'D', b: 'C' }], vlabels: { A: 'A', B: 'B', C: 'C', D: 'D' } }, { w: 300, h: 230 });
    const eA = `m\\angle ADB = ${exTex(a1, b1)}`, eC = `m\\angle BDC = ${exTex(a2, b2)}`;
    if (kind === 'check') {
      const bis = A1 === A2, yn = [opt('yes', 'Yes'), opt('no', 'No')];
      return {
        prompt: `<p>${M(eA)}, ${M(eC)}, and ${M('m\\angle ADB = ' + dgr(A1))}.</p>`,
        graph: fig,
        parts: [
          { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, `Set ${exTxt(a1, b1)} equal to ${A1} and solve.`) },
          { key: 'c', label: M('m\\angle BDC ='), hint: 'degrees', kind: 'num', ans: String(A2), check: numCheck(A2, 'Plug x into the expression for ∠BDC.') },
          mcPart('b', `Is ${M('\\overrightarrow{DB}')} an angle bisector?`, yn, bis ? 'yes' : 'no', bis ? `Both angles are ${A1}°, so DB splits ∠ADC into two equal angles: it is a bisector.` : `∠ADB = ${A1}° but ∠BDC = ${A2}°. A bisector makes two equal angles, so DB is not one.`)
        ],
        hints: [`Use the angle you know: ${M(exTxt(a1, b1) + ' = ' + A1)}.`, 'Plug x into the other expression.', 'An angle bisector splits the angle into two congruent angles. Are the two angles equal?'],
        sol: `<p>${M(exTxt(a1, b1) + ' = ' + A1)}, so ${M('x = ' + x)}. Then ${M('m\\angle BDC = ' + dgr(A2))}.</p><p>${bis ? 'The angles are equal, so DB is a bisector.' : 'The angles aren\'t equal, so DB is not a bisector.'}</p>`
      };
    }
    if (kind === 'bis') return {
      prompt: `<p>${M('\\overrightarrow{DB}')} bisects ${M('\\angle ADC')}. ${M(eA)} and ${M(eC)}.</p>`,
      graph: fig,
      parts: [
        { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, v => Math.abs(v - (180 - b1 - b2) / (a1 + a2)) < 1e-6 || Math.abs(v - (90 - b1 - b2) / (a1 + a2)) < 1e-6 ? 'A bisector makes the two angles equal. Set them equal to each other.' : 'Set the two expressions equal and solve.') },
        { key: 't', label: M('m\\angle ADC ='), hint: 'degrees', kind: 'num', ans: String(2 * A1), check: numCheck(2 * A1, v => v === A1 ? 'That\'s one half. ∠ADC is the whole angle: add both parts.' : 'Find each half, then add.') }
      ],
      hints: ['Bisect means cut into two equal parts.', `${M(exTxt(a1, b1) + ' = ' + exTxt(a2, b2))}`, 'Solve for x, find one half, then double it for the whole angle.'],
      sol: `<p>${M(exTxt(a1, b1) + ' = ' + exTxt(a2, b2))}, so ${M('x = ' + x)}. Each half is ${A1}°, so ${M('m\\angle ADC = ' + dgr(2 * A1))}.</p>`
    };
    const T = A1 + A2;
    return {
      prompt: `<p>${M(eA)}, ${M(eC)}, and ${M('m\\angle ADC = ' + dgr(T))}.</p>`,
      graph: fig,
      parts: [
        { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, v => Math.abs(v - (b2 - b1) / (a1 - a2)) < 1e-6 ? 'The two angles aren\'t necessarily equal. Add them to get the whole angle.' : 'Angle addition: the two parts add up to the whole.') },
        { key: 'a', label: M('m\\angle ADB ='), hint: 'degrees', kind: 'num', ans: String(A1), check: numCheck(A1, 'Plug x into the expression for ∠ADB.') }
      ],
      hints: ['Angle Addition Postulate: the two smaller angles add up to the big one.', `${M('(' + exTxt(a1, b1) + ') + (' + exTxt(a2, b2) + ') = ' + T)}`, 'Combine like terms, solve for x, then plug in.'],
      sol: `<p>${M('(' + exTxt(a1, b1) + ') + (' + exTxt(a2, b2) + ') = ' + T)}, so ${M('x = ' + x)} and ${M('m\\angle ADB = ' + dgr(A1))}.</p>`
    };
  }
}

/* ---------- 6. midpoints and segment addition ---------- */
/* A–B–C on a line; bx = where B sits (0..2); labels below the segments */
function segFig(bx, l1, l2, ticks) {
  return figSVG({ pts: { A: [0, 0], B: [bx, 0], C: [2, 0], lo: [1, -0.12], hi: [1, 0.12] }, nodots: ['lo', 'hi'],
    segs: [{ a: 'A', b: 'B', ticks, label: l1, toward: 'lo' }, { a: 'B', b: 'C', ticks, label: l2, toward: 'lo' }],
    vlabels: { A: ['A', 'N'], B: ['B', 'N'], C: ['C', 'N'] } }, { w: 400, h: 110 });
}
function genGMidpt() {
  for (;;) {
    const kind = R.pick(['midAC', 'midBC', 'add']), x = R.int(2, 15);
    const AB = R.int(8, 60);
    const a1 = pickA(9), b1 = AB - a1 * x;
    if (!b1 || Math.abs(b1) > 40 || joke(b1)) continue;
    if (AB === 69) continue;
    const ln = (s, a, b) => `${s} = ${exTxt(a, b).replace(/x/, 'x')}`;
    if (kind === 'midAC') {
      const AC = 2 * AB, a2 = pickA(16, [a1, 2 * a1]), b2 = AC - a2 * x; if (!b2 || Math.abs(b2) > 60 || joke(b2, 2 * AB)) continue;
      const fig = segFig(1, '', '', 1);
      return {
        prompt: `<p>B is the midpoint of ${M('\\overline{AC}')}. ${M(ln('AB', a1, b1))} and ${M(ln('AC', a2, b2))}.</p>`, graph: fig,
        parts: [
          { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, v => Math.abs(v - (b2 - b1) / (a1 - a2)) < 1e-6 ? 'AB is only half of AC, so they aren\'t equal. Use AC = 2 · AB.' : 'Since B is the midpoint, AC = 2 · AB.') },
          { key: 'bc', label: 'BC =', kind: 'num', ans: String(AB), check: numCheck(AB, v => v === 2 * AB ? 'That\'s AC, the whole segment. BC is half of it.' : 'BC equals AB, since B is the midpoint.') },
          { key: 'ac', label: 'AC =', kind: 'num', ans: String(2 * AB), check: numCheck(2 * AB, 'AC = AB + BC.') }
        ],
        hints: ['A midpoint splits a segment into two equal halves, so AB = BC and AC = 2 · AB.', `${M('2(' + exTxt(a1, b1) + ') = ' + exTxt(a2, b2))}`, 'Distribute, solve for x, then find the lengths.'],
        sol: `<p>${M('2(' + exTxt(a1, b1) + ') = ' + exTxt(a2, b2))}, so ${M('x = ' + x)}.</p><p>${M('AB = BC = ' + AB)} and ${M('AC = ' + 2 * AB)}.</p>`
      };
    }
    if (kind === 'midBC') {
      const a2 = pickA(9, [a1]), b2 = AB - a2 * x; if (!b2 || Math.abs(b2) > 40 || joke(b2, 2 * AB)) continue;
      const fig = segFig(1, M(exTxt(a1, b1)), M(exTxt(a2, b2)), 1);
      return {
        prompt: `<p>B is the midpoint of ${M('\\overline{AC}')}. Find x and AC.</p>`, graph: fig,
        parts: [
          { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, 'The two halves are equal: set the expressions equal.') },
          { key: 'ac', label: 'AC =', kind: 'num', ans: String(2 * AB), check: numCheck(2 * AB, v => v === AB ? 'That\'s one half. AC is the whole segment.' : 'Find one half, then double it.') }
        ],
        hints: ['Matching tick marks: the two halves are congruent.', `${M(exTxt(a1, b1) + ' = ' + exTxt(a2, b2))}`, 'Solve for x, find AB, then AC = 2 · AB.'],
        sol: `<p>${M(exTxt(a1, b1) + ' = ' + exTxt(a2, b2))}, so ${M('x = ' + x)}. ${M('AB = ' + AB)}, so ${M('AC = ' + 2 * AB)}.</p>`
      };
    }
    const BC = R.int(8, 50), a2 = pickA(9, [a1]), b2 = BC - a2 * x; if (!b2 || Math.abs(b2) > 40 || BC === AB || joke(b2, BC, AB + BC)) continue;
    const AC = AB + BC, f = AB / AC;
    const fig = segFig(Math.min(1.3, Math.max(0.7, 2 * f)), M(exTxt(a1, b1)), M(exTxt(a2, b2)), 0);
    return {
      prompt: `<p>B is on ${M('\\overline{AC}')}, and ${M('AC = ' + AC)}. Find x and AB.</p>`, graph: fig,
      parts: [
        { key: 'x', label: 'x =', kind: 'num', ans: String(x), check: numCheck(x, v => Math.abs(v - (b2 - b1) / (a1 - a2)) < 1e-6 ? 'B isn\'t a midpoint here (no tick marks), so the parts aren\'t equal. Add them.' : 'Segment addition: AB + BC = AC.') },
        { key: 'ab', label: 'AB =', kind: 'num', ans: String(AB), check: numCheck(AB, 'Plug x into the expression for AB.') }
      ],
      hints: ['Segment Addition Postulate: AB + BC = AC.', `${M('(' + exTxt(a1, b1) + ') + (' + exTxt(a2, b2) + ') = ' + AC)}`, 'Combine like terms, solve for x, then plug in.'],
      sol: `<p>${M('(' + exTxt(a1, b1) + ') + (' + exTxt(a2, b2) + ') = ' + AC)}, so ${M('x = ' + x)} and ${M('AB = ' + AB)}.</p>`
    };
  }
}

const BASICS_TYPES = [
  { id: 'g-pairs', name: 'Angle pair equations', sub: 'vertical, linear pair, complementary', ref: 'test #3, #8', gen: genGPairs },
  { id: 'g-wordbank', name: 'Word bank diagram', sub: 'classify, name, find measures', ref: 'test #4', gen: genGWordBank },
  { id: 'g-cond', name: 'Conditional statements', sub: 'hypothesis, conclusion, converse', ref: 'test #1', gen: genGCond },
  { id: 'g-diagram', name: 'Does the diagram match?', sub: 'tick marks, arrows, right angles', ref: 'test #2, #6', gen: genGDiagram },
  { id: 'g-bisect', name: 'Angle addition and bisectors', sub: 'solve for x, is it a bisector?', ref: 'test #5', gen: genGBisect },
  { id: 'g-midpt', name: 'Midpoints and segments', sub: 'midpoint, segment addition', ref: 'test #7', gen: genGMidpt }
];
addTypes(BASICS_TYPES);
