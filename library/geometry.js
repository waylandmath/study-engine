/* =================== Library: geometry — Pythagorean theorem, special right triangles, radicals =================== */

const SRT_MSG = 'Check which side is which. 45-45-90: legs x, x, hypotenuse x√2. 30-60-90: short leg x, long leg x√3, hypotenuse 2x.';
const deg = d => d + '^{\\circ}';
const rotPick = () => R.pick([0, 15, 30, 160, 200, 250, 290, 330, 345, 110]);
const ptxt = n => fmtNum(Math.round(n * 100) / 100);

/* ---------- 1. simplify radical expressions ---------- */
function genGSimp() {
  for (;;) {
    const kind = R.pick(['single', 'like', 'unlike', 'unlike', 'product']);
    let tex, m;
    if (kind === 'single') {
      const r = R.pick([2, 3, 5, 6, 7, 10]), s = R.int(2, 6), k = R.int(1, 5);
      tex = (k === 1 ? '' : k) + '\\sqrt{' + s * s * r + '}'; m = radSum([new Rad(k * s, r)]);
    } else if (kind === 'like') {
      const r = R.pick([2, 3, 5, 6, 7]), a = R.int(1, 12), b = R.nz(-6, 6), c = R.int(1, 9), d = R.nz(-6, 6);
      if (b + d === 0) continue;
      const t = (k, first) => (first ? (k < 0 ? '-' : '') : (k < 0 ? ' - ' : ' + ')) + (Math.abs(k) === 1 ? '' : Math.abs(k)) + '\\sqrt{' + r + '}';
      tex = a + t(b, false) + ' + ' + c + t(d, false); m = radSum([new Rad(a + c), new Rad(b + d, r)]);
    } else if (kind === 'unlike') {
      const r = R.pick([2, 3, 5]), s1 = R.int(2, 5), s2 = R.int(2, 4), k = R.nz(-5, 5);
      if (s1 === s2 || s1 + k * s2 === 0) continue;
      tex = '\\sqrt{' + s1 * s1 * r + '}' + (k < 0 ? ' - ' : ' + ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + '\\sqrt{' + s2 * s2 * r + '}';
      m = radSum([new Rad(s1 + k * s2, r)]);
    } else {
      const pairs = [[6, 10], [2, 6], [3, 15], [5, 10], [6, 15], [2, 14], [3, 12], [8, 6], [7, 14]], [a, b] = R.pick(pairs);
      tex = '\\sqrt{' + a + '} \\cdot \\sqrt{' + b + '}'; m = radSum([new Rad(1, a * b)]);
      if (new Rad(1, a * b).isInt()) continue;
    }
    const val = radSumVal(m);
    return {
      prompt: `Simplify. Write your answer in simplified radical form.${MD(tex)}`,
      parts: [{ key: 's', label: 'Simplified', kind: 'exact', ph: 'e.g. 13 + 3sqrt(7)', ans: radSumTxt(m), check: radCheck(val, () => kind === 'like' ? 'Only like terms combine: whole numbers with whole numbers, √7 terms with √7 terms.' : 'Look for the biggest perfect square factor under each root (4, 9, 16, 25, 36…).') }],
      hints: ['Simplify each square root first: find a perfect square factor, like √20 = √4 · √5 = 2√5.', kind === 'product' ? 'Multiply under one root: √a · √b = √(ab). Then simplify.' : 'Add or subtract only like terms: terms with the same number under the root.', 'Your answer should have no perfect square factors left under a root, and each kind of root only once.'],
      sol: `<p>${M(tex + ' = ' + radSumTex(m))}</p>`
    };
  }
}

/* ---------- 2. Pythagorean theorem: missing side ---------- */
function rightTri(a, b, labels, rot) {
  // right angle at C=(0,0), legs CA along x (a) and CB along y (b)
  return figSVG({ pts: { C: [0, 0], A: [a, 0], B: [0, b] }, segs: [{ a: 'C', b: 'A', label: labels[0] }, { a: 'C', b: 'B', label: labels[1] }, { a: 'A', b: 'B', label: labels[2] }], right: [['A', 'C', 'B']], rot });
}
function genGPyth() {
  for (;;) {
    const findHyp = R.r() < 0.5, rot = rotPick();
    if (findHyp) {
      const a = R.int(2, 12), b = R.int(2, 12), c2 = a * a + b * b, c = Math.sqrt(c2);
      if (Number.isInteger(c)) continue;
      return {
        prompt: 'Find the length of the hypotenuse. Write your answer as a decimal rounded to two decimal places.',
        graph: rightTri(a, b, [M(String(a)), M(String(b)), M('x')], rot),
        parts: [{ key: 'x', label: 'x ≈', kind: 'num', ans: c.toFixed(2), check: decCheck(c, v => Math.abs(v - Math.sqrt(Math.abs(a * a - b * b))) < 0.01 ? 'For the hypotenuse, add the squares of the legs: a² + b² = c².' : Math.abs(v - (a + b)) < 1e-9 ? 'You can\'t just add the legs. Square them first: a² + b² = c².' : 'Use a² + b² = c², then take the square root.') }],
        hints: ['The hypotenuse is across from the right angle. Use a² + b² = c².', `${M(a + '^{2} + ' + b + '^{2} = c^{2}')}, so ${M('c^{2} = ' + c2)}.`, `Take the square root: ${M('c = \\sqrt{' + c2 + '}')}, then round to two decimal places.`],
        sol: `<p>${M(a + '^{2} + ' + b + '^{2} = x^{2}')}</p><p>${M('x^{2} = ' + c2)}, so ${M('x = \\sqrt{' + c2 + '} \\approx ' + c.toFixed(2))}</p>`
      };
    }
    const c = R.int(5, 15), b = R.int(2, c - 1), a2 = c * c - b * b, ra = new Rad(1, a2);
    if (ra.isInt() && R.r() < 0.7) continue;
    const useLetters = R.r() < 0.5;
    return {
      prompt: useLetters ? `If ${M('c = ' + c)} and ${M('b = ' + b)}, find ${M('a')}. Write your answer in simplified radical form.` : 'Find the missing leg. Write your answer in simplified radical form.',
      graph: useLetters ? rightTri(Math.sqrt(a2), b, [M('a'), M('b'), M('c')], rot) : rightTri(Math.sqrt(a2), b, [M('x'), M(String(b)), M(String(c))], rot),
      parts: [{ key: 'x', label: useLetters ? 'a =' : 'x =', kind: 'exact', ph: 'e.g. 2sqrt(10)', ans: ra.txt(), check: radCheck(ra.v, v => Math.abs(v - Math.sqrt(c * c + b * b)) < 1e-6 ? 'That\'s what you get if you add. For a leg, subtract: a² = c² − b².' : 'For a missing leg, subtract: a² = c² − b².') }],
      hints: [`The ${c} is the hypotenuse (across from the right angle), so it's c in a² + b² = c².`, `${M('a^{2} + ' + b + '^{2} = ' + c + '^{2}')}, so ${M('a^{2} = ' + c * c + ' - ' + b * b + ' = ' + a2)}.`, `${M('a = \\sqrt{' + a2 + '}')}. Simplify by pulling out a perfect square factor.`],
      sol: `<p>${M('a^{2} = ' + c + '^{2} - ' + b + '^{2} = ' + a2)}</p><p>${M('a = \\sqrt{' + a2 + '} = ' + ra.tex())}</p>`
    };
  }
}

/* ---------- 3. 45-45-90 triangles ---------- */
function tri45(labels, rot, ticks = true, angles = false) {
  return figSVG({ pts: { C: [0, 0], A: [1, 0], B: [0, 1] }, segs: [{ a: 'C', b: 'A', label: labels[0], ticks: ticks ? 1 : 0 }, { a: 'C', b: 'B', label: labels[1], ticks: ticks ? 1 : 0 }, { a: 'A', b: 'B', label: labels[2] }], right: [['A', 'C', 'B']], angles: angles ? [{ at: 'A', a: 'C', b: 'B', label: M(deg(45)) }, { at: 'B', a: 'C', b: 'A', label: M(deg(45)) }] : [], rot });
}
function genG4545() {
  for (;;) {
    const sub = R.pick(['leg2hyp', 'hyp2leg', 'perim']), rot = rotPick(), useAngles = R.r() < 0.5;
    if (sub === 'leg2hyp') {
      const L = R.r() < 0.75 ? new Rad(R.int(2, 12)) : new Rad(1, R.pick([3, 5, 6, 7])), H = L.timesSqrt(2);
      return {
        prompt: `The legs of this 45-45-90 triangle are ${M(L.tex())} long. Find the hypotenuse.`,
        graph: tri45([M(L.tex()), '', M('x')], rot, !useAngles, useAngles),
        parts: [{ key: 'x', label: 'x =', kind: 'exact', ph: 'e.g. 6sqrt(2)', ans: H.txt(), check: radCheck(H.v, () => SRT_MSG) }],
        hints: ['In a 45-45-90 triangle, the two legs are equal.', 'Hypotenuse = leg × √2.', `${M(L.tex() + ' \\cdot \\sqrt{2}')}. Simplify if you can.`],
        sol: `<p>${M('x = ' + L.tex() + '\\sqrt{2} = ' + H.tex())}</p>`
      };
    }
    let H;
    const hk = R.pick(['int', 'rad2', 'other']);
    if (hk === 'int') H = new Rad(R.pick([2, 4, 6, 8, 10, 12, 5, 7, 9]));
    else if (hk === 'rad2') H = new Rad(R.int(2, 9), 2);
    else H = new Rad(1, R.pick([6, 10, 14, 30, 22, 26, 18, 50]));
    const L = H.overSqrt(2);
    if (L.c.d > 2) continue;
    if (sub === 'hyp2leg') return {
      prompt: `The hypotenuse of this 45-45-90 triangle is ${M(H.tex())}. Find the length of each leg.`,
      graph: tri45([M('x'), '', M(H.tex())], rot, true, useAngles),
      parts: [{ key: 'x', label: 'x =', kind: 'exact', ph: 'e.g. 3sqrt(2)', ans: L.txt(), check: radCheck(L.v, v => Math.abs(v - H.v * Math.SQRT2) < 1e-6 ? 'You multiplied by √2. Going from the hypotenuse to a leg, divide by √2.' : SRT_MSG) }],
      hints: ['Hypotenuse = leg × √2, so leg = hypotenuse ÷ √2.', `${M('x = \\frac{' + H.tex() + '}{\\sqrt{2}}')}.`, 'Rationalize: multiply top and bottom by √2, then simplify.'],
      sol: `<p>${M('x = \\frac{' + H.tex() + '}{\\sqrt{2}} = ' + L.tex())}</p>`
    };
    const per = radSum([L.times(2), H]);
    return {
      prompt: `The hypotenuse of this isosceles right triangle is ${M(H.tex())}. Find the PERIMETER of the triangle. Write it in simplified radical form.`,
      graph: tri45(['', '', M(H.tex())], rot, true, false),
      parts: [
        { key: 'l', label: 'Each leg', kind: 'exact', ans: L.txt(), check: radCheck(L.v, () => 'Leg = hypotenuse ÷ √2.') },
        { key: 'p', label: 'Perimeter', kind: 'exact', ph: 'e.g. 6 + 3sqrt(2)', ans: radSumTxt(per), check: radCheck(radSumVal(per), v => Math.abs(v - (L.v + H.v)) < 1e-6 ? 'There are two legs. Add both legs and the hypotenuse.' : 'Perimeter = leg + leg + hypotenuse.') }
      ],
      hints: ['The tick marks show the legs are equal, so it\'s a 45-45-90 triangle.', `Leg = hypotenuse ÷ √2 = ${M(L.tex())}.`, 'Perimeter = leg + leg + hypotenuse. Combine like terms only.'],
      sol: `<p>Leg: ${M('\\frac{' + H.tex() + '}{\\sqrt{2}} = ' + L.tex())}</p><p>Perimeter: ${M('2(' + L.tex() + ') + ' + H.tex() + ' = ' + radSumTex(per))}</p>`
    };
  }
}

/* ---------- 4. 30-60-90 triangles ---------- */
function tri3060(labels, rot) {
  // right angle C, short leg CA (x), long leg CB (x√3); angle at A is 60°, at B is 30°
  return figSVG({ pts: { C: [0, 0], A: [1, 0], B: [0, Math.sqrt(3)] }, segs: [{ a: 'C', b: 'A', label: labels[0] }, { a: 'C', b: 'B', label: labels[1] }, { a: 'A', b: 'B', label: labels[2] }], right: [['A', 'C', 'B']], angles: [{ at: 'A', a: 'C', b: 'B', label: M(deg(60)) }, { at: 'B', a: 'C', b: 'A', label: M(deg(30)) }], rot });
}
function genG3060() {
  for (;;) {
    const given = R.pick(['short', 'short', 'long', 'hyp']), rot = rotPick();
    let x;
    if (given === 'short') x = R.r() < 0.75 ? new Rad(R.int(2, 12)) : new Rad(1, R.pick([2, 5, 6, 7]));
    else if (given === 'long') { const L = R.pick([new Rad(R.int(1, 6), 3), new Rad(3 * R.int(1, 5)), new Rad(1, R.pick([6, 15, 21, 30]))]); x = L.overSqrt(3); }
    else x = new Rad(R.int(2, 10));
    if (x.c.d > 1) continue;
    const S = x, Lg = x.timesSqrt(3), Hy = x.times(2);
    const giv = { short: S, long: Lg, hyp: Hy }[given], name = { short: 'short leg', long: 'long leg', hyp: 'hypotenuse' };
    const others = ['short', 'long', 'hyp'].filter(k => k !== given), val = { short: S, long: Lg, hyp: Hy };
    const lab = k => k === given ? M(giv.tex()) : M(k === others[0] ? 'x' : 'y');
    return {
      prompt: `The ${name[given]} of this 30-60-90 triangle is ${M(giv.tex())}. Find the other two sides. Use simplified radical form.`,
      graph: tri3060([lab('short'), lab('long'), lab('hyp')], rot),
      parts: others.map((k, i) => ({ key: k, label: `${i ? 'y' : 'x'} (${name[k]}) =`, kind: 'exact', ans: val[k].txt(), check: radCheck(val[k].v, () => SRT_MSG) })),
      hints: ['The short leg is across from the 30° angle; the long leg is across from 60°; the hypotenuse is across from the right angle.', 'Short leg x, long leg x√3, hypotenuse 2x.', given === 'short' ? 'Multiply the short leg by √3 for the long leg and by 2 for the hypotenuse.' : given === 'hyp' ? 'Halve the hypotenuse to get the short leg first.' : 'Divide the long leg by √3 to get the short leg first. Rationalize if needed.'],
      sol: `<p>Short leg ${M('= ' + S.tex())}, long leg ${M('= ' + Lg.tex())}, hypotenuse ${M('= ' + Hy.tex())}.</p>`
    };
  }
}

/* ---------- 5. two special right triangles stuck together ---------- */
function genGChain() {
  for (;;) {
    const t1 = R.pick(['30', '45']), t2 = R.pick(['30', '45']), rot = rotPick();
    // T1: right angle P=(0,0), legs PQ (along x) and PR (along y); hypotenuse QR is shared and is a LEG of T2 (right angle at R)
    let lx, ly; // as Rad
    const gv = t1 === '45' ? new Rad(R.int(2, 9)) : new Rad(R.int(2, 8));
    let given;   // which T1 leg is labeled
    if (t1 === '45') { lx = gv; ly = gv; given = 'PQ'; }
    else { const shortOnX = R.r() < 0.5; const s = R.r() < 0.6 ? gv : gv.timesSqrt(3); lx = shortOnX ? s : s.timesSqrt(3); ly = shortOnX ? s.timesSqrt(3) : s; given = R.pick(['PQ', 'PR']); }
    const QR = t1 === '45' ? lx.timesSqrt(2) : (lx.v < ly.v ? lx.times(2) : ly.times(2));
    let RS, QS, angQ = null;
    if (t2 === '45') { RS = QR; QS = QR.timesSqrt(2); }
    else if (R.r() < 0.5) { RS = QR.timesSqrt(3); QS = QR.times(2); angQ = 60; }   // QR is the short leg
    else { RS = QR.overSqrt(3); QS = RS.times(2); angQ = 30; }                      // QR is the long leg
    if ([QR, RS, QS].some(r => r.c.d > 2) || RS.v > 40 || QS.v / Math.min(lx.v, ly.v) > 4.5) continue;
    // coordinates
    const Px = [0, 0], Qx = [lx.v, 0], Rx = [0, ly.v];
    const ux = (Qx[0] - Rx[0]), uy = (Qx[1] - Rx[1]), L = Math.hypot(ux, uy);
    let nx = -uy / L, ny = ux / L; if (nx * (Px[0] - Rx[0]) + ny * (Px[1] - Rx[1]) > 0) { nx = -nx; ny = -ny; }
    const Sx = [Rx[0] + nx * RS.v, Rx[1] + ny * RS.v];
    const ask = R.pick(['RS', 'QS']), labelOf = { PQ: given === 'PQ' ? M(lx.tex()) : '', PR: given === 'PR' ? M(ly.tex()) : '', QR: M('a'), RS: ask === 'RS' ? M('b') : '', QS: ask === 'QS' ? M('b') : '' };
    const angles = [];
    if (t1 === '30') angles.push(ly.v > lx.v ? { at: 'Q', a: 'P', b: 'R', label: M(deg(60)) } : { at: 'R', a: 'P', b: 'Q', label: M(deg(60)) });
    if (angQ) angles.push({ at: 'Q', a: 'R', b: 'S', label: M(deg(angQ)) });
    const segs = [
      { a: 'P', b: 'Q', label: labelOf.PQ, ticks: t1 === '45' ? 1 : 0 }, { a: 'P', b: 'R', label: labelOf.PR, ticks: t1 === '45' ? 1 : 0 },
      { a: 'Q', b: 'R', label: labelOf.QR, ticks: t2 === '45' ? 2 : 0, toward: 'S' }, { a: 'R', b: 'S', label: labelOf.RS, ticks: t2 === '45' ? 2 : 0 }, { a: 'Q', b: 'S', label: labelOf.QS }
    ];
    const fig = figSVG({ pts: { P: Px, Q: Qx, R: Rx, S: Sx }, segs, right: [['Q', 'P', 'R'], ['Q', 'R', 'S']], angles, rot }, { w: 360, h: 290 });
    const bVal = ask === 'RS' ? RS : QS;
    return {
      prompt: 'Two special right triangles share a side. Find the segment lengths. Leave answers in simplified radical form.',
      graph: fig,
      parts: [
        { key: 'a', label: 'a =', kind: 'exact', ans: QR.txt(), check: radCheck(QR.v, () => 'Start with the triangle that has a known side. ' + SRT_MSG) },
        { key: 'b', label: 'b =', kind: 'exact', ans: bVal.txt(), check: radCheck(bVal.v, v => Math.abs(v - QR.v) < 1e-9 && t2 !== '45' ? 'b isn\'t equal to a here. Use the angle in the second triangle to see which side a is.' : 'Now a is a side of the second triangle. Decide whether it\'s a leg or the hypotenuse there, then use the pattern.') }
      ],
      hints: ['Work one triangle at a time, starting with the one that has a labeled side. Tick marks mean equal sides (45-45-90); a 60° or 30° angle means 30-60-90.', `a is the hypotenuse of the first triangle. ${t1 === '45' ? 'In a 45-45-90, hypotenuse = leg × √2.' : 'In a 30-60-90, hypotenuse = 2 × short leg.'}`, `In the second triangle, a is a leg. ${t2 === '45' ? 'Equal legs, so the other leg is a too, and the hypotenuse is a√2.' : angQ === 60 ? 'The 60° angle is next to a, so a is the short leg.' : 'The 30° angle is next to a, so a is the long leg.'}`],
      sol: `<p>First triangle (${t1 === '45' ? '45-45-90' : '30-60-90'}): ${M('a = ' + QR.tex())}.</p><p>Second triangle (${t2 === '45' ? '45-45-90' : '30-60-90'}), with a as a leg: ${M('b = ' + bVal.tex())}.</p>`
    };
  }
}

/* ---------- 6. perimeter and area on a dot grid ---------- */
function genGGrid() {
  for (;;) {
    const W = 8, H = 4;
    const chain = (lo, hi) => { const xs = [0]; while (xs[xs.length - 1] < W - 1) xs.push(Math.min(W - 1, xs[xs.length - 1] + R.pick([1, 1, 2]))); return xs.map(x => [x, R.int(lo, hi)]); };
    const top = chain(2, 3), bot = chain(0, 1).reverse();
    const poly = [...top, ...bot];
    const clean = poly.filter((p, i) => { const a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length]; return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0; });
    if (clean.length < 7 || clean.length > 12) continue;
    const terms = clean.map((p, i) => { const q = clean[(i + 1) % clean.length]; return new Rad(1, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2); });
    const per = radSum(terms), pv = radSumVal(per);
    if (Object.keys(per).length < 2) continue;
    let A2 = 0; clean.forEach((p, i) => { const q = clean[(i + 1) % clean.length]; A2 += p[0] * q[1] - q[0] * p[1]; });
    const area = Math.abs(A2) / 2;
    return {
      prompt: 'The dots are 1 unit apart. Find the perimeter and the area of the shape.',
      graph: dotGridSVG(clean, W, H),
      parts: [
        { key: 'p', label: 'Perimeter (radical form)', kind: 'exact', ph: 'e.g. 8 + 4sqrt(2) + 2sqrt(5)', ans: radSumTxt(per), check: radCheck(pv, () => 'Find each side: straight sides you can count; slanted sides are hypotenuses, √(across² + up²). Then combine like terms.') },
        { key: 'd', label: 'Perimeter (decimal)', hint: 'two decimal places', kind: 'num', ans: pv.toFixed(2), check: decCheck(pv, () => 'Use your radical answer and a calculator.') },
        { key: 'a', label: 'Area', hint: 'square units', kind: 'num', ans: String(area), check: numCheck(area, 'Break the shape into rectangles and right triangles, or take the surrounding rectangle and subtract the pieces outside the shape.') }
      ],
      hints: ['Horizontal and vertical sides: count the units. Each slanted side is the hypotenuse of a little right triangle.', 'A slant that goes 1 across and 1 up is √2; 1 across and 2 up is √5; 2 across and 2 up is √8 = 2√2.', 'For area, draw the rectangle around the shape and subtract the triangles and rectangles that are outside it.'],
      sol: `<p>Sides: ${M(terms.map(t => t.tex()).join(' + '))}</p><p>Perimeter ${M('= ' + radSumTex(per) + ' \\approx ' + pv.toFixed(2))}</p><p>Area ${M('= ' + area)} square units.</p>`
    };
  }
}

/* ---------- 7. word problems ---------- */
function genGWord() {
  const kind = R.pick(['door', 'equi', 'ladder', 'tv', 'square', 'walk']);
  if (kind === 'door') {
    let w, Lg; do { w = R.int(3, 9); Lg = R.int(w + 2, 16); } while (Number.isInteger(Math.hypot(w, Lg)));
    const P2 = 2 * (w + Lg), d = Math.hypot(w, Lg);
    return { prompt: `A rectangular door has a width of ${w} feet and a perimeter of ${P2} feet. Find the length of the DIAGONAL of the door. Round to two decimal places.`,
      parts: [{ key: 'l', label: 'Length of the door', hint: 'feet', kind: 'num', ans: String(Lg), check: numCheck(Lg, 'Perimeter = 2·width + 2·length. Solve for the length.') }, { key: 'd', label: 'Diagonal', hint: 'feet', kind: 'num', ans: d.toFixed(2), check: decCheck(d, () => 'The diagonal is the hypotenuse of a right triangle with the width and length as legs.') }],
      hints: ['Draw the door and its diagonal. The diagonal makes a right triangle.', `Find the length first: ${M('2(' + w + ') + 2L = ' + P2)}.`, `Then ${M(w + '^{2} + ' + Lg + '^{2} = d^{2}')}.`],
      sol: `<p>${M('2(' + w + ') + 2L = ' + P2)}, so ${M('L = ' + Lg)} feet.</p><p>${M('d = \\sqrt{' + w * w + ' + ' + Lg * Lg + '} = \\sqrt{' + (w * w + Lg * Lg) + '} \\approx ' + d.toFixed(2))} feet.</p>` };
  }
  if (kind === 'equi') {
    const s = 2 * R.int(2, 12), Pm = 3 * s, A = new Rad(s * s / 4, 3), h = new Rad(s / 2, 3);
    return { prompt: `An equilateral triangle has a perimeter of ${Pm} cm. What is the AREA of the triangle? Write it in simplified radical form.`,
      graph: figSVG({ pts: { A: [0, 0], B: [2, 0], C: [1, Math.sqrt(3)], D: [1, 0] }, segs: [{ a: 'A', b: 'B' }, { a: 'B', b: 'C' }, { a: 'C', b: 'A' }, { a: 'C', b: 'D', dash: true, label: M('h') }], right: [['B', 'D', 'C']] }, { h: 190 }),
      parts: [{ key: 'h', label: 'Height', hint: 'cm', kind: 'exact', ans: h.txt(), check: radCheck(h.v, () => 'The height splits the triangle into two 30-60-90 triangles. The short leg is half a side.') }, { key: 'a', label: 'Area', hint: 'cm²', kind: 'exact', ans: A.txt(), check: radCheck(A.v, v => Math.abs(v - 2 * A.v) < 1e-6 ? 'Don\'t forget the ½ in area = ½ · base · height.' : 'Area = ½ · base · height.') }],
      hints: [`Each side is ${Pm} ÷ 3 = ${s} cm.`, `The height cuts it into two 30-60-90 triangles with short leg ${s / 2}, so the height is ${M(h.tex())}.`, `Area = ½ · ${s} · ${M(h.tex())}. Units are cm².`],
      sol: `<p>Side ${s} cm. Height ${M('= ' + (s / 2) + '\\sqrt{3}')} cm.</p><p>${M('A = \\tfrac{1}{2}(' + s + ')(' + h.tex() + ') = ' + A.tex())} cm²</p>` };
  }
  if (kind === 'ladder') {
    let Ld, b; do { Ld = R.int(10, 24); b = R.int(3, 8); } while (Number.isInteger(Math.sqrt(Ld * Ld - b * b)));
    const hgt = Math.sqrt(Ld * Ld - b * b);
    return { prompt: `A ${Ld}-foot ladder leans against a wall. The bottom of the ladder is ${b} feet from the wall. How high up the wall does the ladder reach? Round to two decimal places.`,
      parts: [{ key: 'h', label: 'Height', hint: 'feet', kind: 'num', ans: hgt.toFixed(2), check: decCheck(hgt, v => Math.abs(v - Math.hypot(Ld, b)) < 0.01 ? 'The ladder is the hypotenuse, so subtract: h² = ' + Ld + '² − ' + b + '².' : 'The ladder is the hypotenuse; the wall and the ground are the legs.') }],
      hints: ['Draw it: the wall and the ground make the right angle.', `The ladder (${Ld}) is the hypotenuse.`, `${M('h^{2} + ' + b + '^{2} = ' + Ld + '^{2}')}`],
      sol: `<p>${M('h = \\sqrt{' + Ld + '^{2} - ' + b + '^{2}} = \\sqrt{' + (Ld * Ld - b * b) + '} \\approx ' + hgt.toFixed(2))} feet</p>` };
  }
  if (kind === 'tv') {
    let w, h; do { w = R.int(30, 60); h = R.int(18, 35); } while (h >= w || Number.isInteger(Math.hypot(w, h)));
    const d = Math.hypot(w, h);
    return { prompt: `A TV screen is ${w} inches wide and ${h} inches tall. TVs are measured by their diagonal. What size is this TV? Round to two decimal places.`,
      parts: [{ key: 'd', label: 'Diagonal', hint: 'inches', kind: 'num', ans: d.toFixed(2), check: decCheck(d, () => 'The diagonal is the hypotenuse: d² = width² + height².') }],
      hints: ['The width and height are the legs of a right triangle.', 'The diagonal is the hypotenuse.', `${M('d^{2} = ' + w + '^{2} + ' + h + '^{2}')}`],
      sol: `<p>${M('d = \\sqrt{' + w * w + ' + ' + h * h + '} \\approx ' + d.toFixed(2))} inches</p>` };
  }
  if (kind === 'square') {
    const d = R.pick([new Rad(R.int(2, 12)), new Rad(R.int(2, 10), 2)]), s = d.overSqrt(2);
    return { prompt: `The diagonal of a square is ${M(d.tex())} cm. How long is each side? Write it in simplified radical form.`,
      parts: [{ key: 's', label: 'Side', hint: 'cm', kind: 'exact', ans: s.txt(), check: radCheck(s.v, v => Math.abs(v - d.v * Math.SQRT2) < 1e-6 ? 'The diagonal is the hypotenuse, so divide by √2, don\'t multiply.' : 'A diagonal cuts a square into two 45-45-90 triangles.') }],
      hints: ['A diagonal splits a square into two 45-45-90 triangles.', 'The diagonal is the hypotenuse; the sides are the legs.', 'Leg = hypotenuse ÷ √2. Rationalize the denominator.'],
      sol: `<p>${M('s = \\frac{' + d.tex() + '}{\\sqrt{2}} = ' + s.tex())} cm</p>` };
  }
  let a, b; do { a = R.int(2, 12); b = R.int(2, 12); } while (Number.isInteger(Math.hypot(a, b)));
  const d = Math.hypot(a, b);
  return { prompt: `Maya walks ${a} blocks north and then ${b} blocks east. How far is she from where she started, in a straight line? Round to two decimal places.`,
    parts: [{ key: 'd', label: 'Distance', hint: 'blocks', kind: 'num', ans: d.toFixed(2), check: decCheck(d, v => Math.abs(v - (a + b)) < 1e-9 ? 'That\'s the walking distance. The straight-line distance is the hypotenuse.' : 'North and east make a right angle; the straight line back is the hypotenuse.') }],
    hints: ['Sketch the path. North then east makes a right angle.', 'The straight-line distance is the hypotenuse.', `${M('d^{2} = ' + a + '^{2} + ' + b + '^{2}')}`],
    sol: `<p>${M('d = \\sqrt{' + (a * a + b * b) + '} \\approx ' + d.toFixed(2))} blocks</p>` };
}

/* ---------- 8. concept multiple choice ---------- */
function genGMC() {
  const L = ['A', 'B', 'C', 'D'];
  const mk = (stem, opts, correctIdx, whys) => {
    const order = R.shuffle([0, 1, 2, 3]);
    const keepLast = opts[3].fixed; const ord = keepLast ? [...R.shuffle([0, 1, 2]), 3] : order;
    const options = ord.map((i, j) => ({ v: L[j], html: `${L[j]}) ${opts[i].html}` }));
    const ans = L[ord.indexOf(correctIdx)];
    return { prompt: stem, parts: [{ key: 'mc', label: 'Answer', kind: 'choice', options, ans, check: v => v === ans ? OK : no(whys[ord[L.indexOf(v)]] || 'Not quite.') }],
      hints: ['Check each choice on its own before you decide.', 'Work out the value of each choice (a calculator is fine).', 'Cross out the ones you know are wrong.'],
      sol: `<p>The answer is ${ans}. ${whys.correct}</p>` };
  };
  const kind = R.pick(['equiv', 'approx', 'facts']);
  if (kind === 'equiv') {
    const [p, q] = R.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]), n = p * q;
    const odd = R.pick([[M(String(n * n)), n * n], [M(String(2 * n)), 2 * n], [M('\\sqrt{' + 2 * n + '}'), Math.sqrt(2 * n)]]);
    const opts = [{ html: M('\\sqrt{' + n + '} \\times \\sqrt{' + n + '}') }, { html: M('\\left(\\sqrt{' + n + '}\\right)^{2}') }, { html: M(`\\sqrt{${p}} \\times \\sqrt{${q}} \\times \\sqrt{${p}} \\times \\sqrt{${q}}`) }, { html: odd[0] }];
    const why = `The first three all equal ${n}; ${odd[0].replace(/<[^>]+>/g, '')} doesn't.`;
    return mk('Which one of these does NOT have the same value as the others?', opts, 3, { 0: `That one equals ${n}, like two of the others.`, 1: `(√${n})² = ${n}.`, 2: `√${p}·√${p} = ${p} and √${q}·√${q} = ${q}, so it's ${p}·${q} = ${n}.`, correct: `√${n} · √${n} = (√${n})² = ${n}, and √${p}·√${q}·√${p}·√${q} = ${p}·${q} = ${n}. Only the last one is different.` });
  }
  if (kind === 'approx') {
    for (;;) {
      const n = R.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17, 19]), v = Math.sqrt(n);
      let best = null; for (let d = 3; d <= 60; d++) { const p = Math.round(v * d); if (gcd(p, d) !== 1) continue; const e = Math.abs(p / d - v); if (!best || e < best.e) best = { p, d, e }; if (best.e < 0.002 && d > 15) break; }
      const ds = [R.int(3, 9), R.int(4, 12), R.int(5, 20)];
      const dis = ds.map(d => { const p = Math.round(v * d) + R.pick([-1, 1]); return { p, d, e: Math.abs(p / d - v) }; });
      const all = [best, ...dis];
      if (dis.some(x => x.e < best.e * 4 + 0.01 || gcd(x.p, x.d) !== 1) || new Set(all.map(x => (x.p / x.d).toFixed(4))).size < 4) continue;
      const opts = all.map(x => ({ html: M('\\frac{' + x.p + '}{' + x.d + '}') }));
      const whys = {}; dis.forEach((x, i) => { whys[i + 1] = `${x.p} ÷ ${x.d} ≈ ${(x.p / x.d).toFixed(3)}, which is farther from ${v.toFixed(3)}.`; });
      whys.correct = `${best.p} ÷ ${best.d} ≈ ${(best.p / best.d).toFixed(3)}, the closest to ${v.toFixed(3)}.`;
      return mk(`The irrational number ${M('\\sqrt{' + n + '}')} has a decimal approximation of ${v.toFixed(3)}. Which fraction is the best approximation? (A fraction is division in disguise.)`, opts, 0, whys);
    }
  }
  const T = ['The hypotenuse is always the longest side of a right triangle.', 'In a 30°-60°-90° triangle, the hypotenuse is twice the length of the short leg.', 'A 45°-45°-90° triangle is also called an isosceles right triangle.', 'In a 30°-60°-90° triangle, the long leg is √3 times the short leg.', 'In a 45°-45°-90° triangle, the hypotenuse is √2 times a leg.', 'The Pythagorean theorem only works for right triangles.', 'The hypotenuse is across from the right angle.'];
  const Fl = [['In a 30°-60°-90° triangle, the long leg is twice the short leg.', 'The hypotenuse is twice the short leg; the long leg is √3 times it.'], ['In a 45°-45°-90° triangle, the hypotenuse is 2 times a leg.', 'It\'s √2 times a leg, not 2.'], ['A right triangle can have two right angles.', 'The angles add to 180°, so there\'s room for only one right angle.'], ['The hypotenuse is across from the smallest angle.', 'The hypotenuse is across from the right angle, the largest angle.'], ['√9 + √16 = √25', '√9 + √16 = 3 + 4 = 7, but √25 = 5.'], ['In a 30°-60°-90° triangle, the short leg is across from the 60° angle.', 'The short leg is across from the 30° angle.']];
  const allTrue = R.r() < 0.5;
  const tr = R.shuffle(T), fl = R.shuffle(Fl);
  const stmts = allTrue ? tr.slice(0, 3).map(t => ({ t, ok: true })) : R.shuffle([{ t: tr[0], ok: true }, { t: fl[0][0], ok: false, why: fl[0][1] }, { t: fl[1][0], ok: false, why: fl[1][1] }]);
  const opts = [...stmts.map(s => ({ html: esc(s.t).replace(/√(\d+)/g, (m, d) => M('\\sqrt{' + d + '}')) })), { html: 'All three of the above statements are true.', fixed: true }];
  const ci = allTrue ? 3 : stmts.findIndex(s => s.ok);
  const whys = {}; stmts.forEach((s, i) => { whys[i] = s.ok ? 'That one is true, but check the others too.' : 'That one is false. ' + s.why; }); whys[3] = 'At least one of them is false. ' + (stmts.find(s => !s.ok) || {}).why;
  whys.correct = allTrue ? 'All three statements are true.' : stmts.filter(s => !s.ok).map(s => s.why).join(' ');
  return mk('Which of the following statements about right triangles are true?', opts, ci, whys);
}

const GEO_TYPES = [
  { id: 'g-chain', name: 'Two special triangles together', sub: 'find a, then b', ref: 'quiz "Very Special Right Triangles"', gen: genGChain },
  { id: 'g-mc', name: 'Concept check', sub: 'multiple choice', ref: 'quiz multiple choice', gen: genGMC },
  { id: 'g-word', name: 'Word problems', sub: 'diagonals, ladders, equilateral area', ref: 'quiz word problems', gen: genGWord },
  { id: 'g-grid', name: 'Perimeter and area on a dot grid', sub: 'radical and decimal', ref: 'quiz p. 2 A', gen: genGGrid },
  { id: 'g-simp', name: 'Simplify radicals', sub: 'simplified radical form', ref: 'quiz p. 2 C, p. 3 B', gen: genGSimp },
  { id: 'g-pyth', name: 'Pythagorean theorem', sub: 'find the missing side', ref: 'quiz p. 2 B', gen: genGPyth },
  { id: 'g-4545', name: '45-45-90 triangles', sub: 'legs, hypotenuse, perimeter', ref: 'quiz p. 3 A', gen: genG4545 },
  { id: 'g-3060', name: '30-60-90 triangles', sub: 'short leg, long leg, hypotenuse', ref: 'quiz p. 3 C', gen: genG3060 }
];
GEO_TYPES.forEach(t => { const gen = t.gen; t.gen = () => { const p = gen(); p.parts.forEach(x => { if (x.kind === 'exact' && !x.ph) x.ph = 'e.g. 4sqrt(3)'; }); return p; }; });
addTypes(GEO_TYPES);
