/* =================== Library: systems of equations & inequalities =================== */
/* ---------- 1. line through two points ---------- */
function genULine() {
  for (;;) {
    const x1 = R.int(-5, 5), y1 = R.int(-6, 6), dx = R.nz(-4, 4), dy = R.int(-6, 6), x2 = x1 + dx, y2 = y1 + dy;
    if (Math.abs(x2) > 6 || Math.abs(y2) > 7 || dy === 0) continue;
    const m = new Q(dy, dx), fn = x => m.v * (x - x1) + y1, b = new Q(y1).sub(m.mul(x1));
    if (m.d > 3) continue;
    const ans = polyTxt([b, m]);
    return {
      prompt: `Write an equation of the line through ${M(pt(x1, y1))} and ${M(pt(x2, y2))}.`,
      parts: [{ key: 'eq', label: M('y ='), kind: 'expr', ph: 'e.g. 3x + 1 or 3(x - 1) + 4', ans, check: v => {
        let n; try { n = parseExpr(v.replace(/^\s*y\s*=\s*/i, '')); } catch (e) { return no(e); }
        if (hasY(n)) return no('Type only the right side, the part after "y =".');
        const F = x => evalN(n, x);
        if (sameFn(F, fn)) return OK;
        const sl = F(1) - F(0);
        if (Math.abs(sl - 1 / m.v) < 1e-7) return no('Slope is rise over run: (y₂ − y₁) / (x₂ − x₁). Yours is flipped.');
        if (Math.abs(sl + m.v) < 1e-7) return no('Check the sign of your slope. Subtract in the same order on top and bottom.');
        if (Math.abs(sl - m.v) < 1e-7) return no(`Your slope is right. Now use one of the points to get the rest: y = m(x − ${x1}) + ${y1} works.`);
        return no('Find the slope first: (y₂ − y₁) / (x₂ − x₁).');
      } }],
      hints: [`Slope: ${M('m = \\frac{y_2 - y_1}{x_2 - x_1}')}.`, `Here ${M('m = \\frac{' + y2 + ' - (' + y1 + ')}{' + x2 + ' - (' + x1 + ')} = ' + m.tex())}.`, `Point-slope form with y alone: ${M('y = m(x - ' + x1 + ') + ' + y1)}. You can leave it in that form or simplify.`],
      sol: `<p>${M('m = \\frac{' + y2 + ' - (' + y1 + ')}{' + x2 + ' - (' + x1 + ')} = \\frac{' + dy + '}{' + dx + '} = ' + m.tex())}</p><p>${M('y = ' + m.tex() + '(x ' + (x1 > 0 ? '- ' + x1 : '+ ' + -x1) + ')' + (y1 ? (y1 > 0 ? ' + ' + y1 : ' - ' + -y1) : ''))}</p><p>Simplified: ${M('y = ' + polyTex([b, m]))}</p>`
    };
  }
}

/* ---------- 2. linear systems by substitution or elimination ---------- */
const lhsTex = (a, b) => polyTex([new Q(0), new Q(a)]).replace(/^0$/, '') + (b ? (a ? (b < 0 ? ' - ' : ' + ') : (b < 0 ? '-' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y' : '');
function sysPointCheck(eqs, X0, Y0) {
  return v => {
    let P; try { P = parsePoints(v); } catch (e) { return no(e); }
    if (P.length > 1) return no('A system of two lines meets at one point. Give just one.');
    const [x, y] = P[0], ok = eqs.map(f => Math.abs(f(x, y)) < 1e-6);
    if (ok.every(Boolean)) return OK;
    if (Math.abs(x - Y0) < 1e-6 && Math.abs(y - X0) < 1e-6) return no('Write the point as (x, y), with x first.');
    if (ok[0]) return no('Your point works in the first equation but not the second. Check your arithmetic.');
    if (ok[1]) return no('Your point works in the second equation but not the first. Check your arithmetic.');
    if (Math.abs(x - X0) < 1e-6) return no('Your x is right. Plug it back into either equation to get y.');
    return no('Not quite. Check your answer by plugging it into both equations.');
  };
}
function genULinSys() {
  for (;;) {
    const X0 = R.int(-5, 6), Y0 = R.int(-6, 6), form = R.pick(['sub', 'subx', 'elim', 'elim']);
    let e1, e2, f1, f2, hint2, sol;
    if (form === 'sub') {
      const m = R.nz(-4, 4), b = Y0 - m * X0, A = R.nz(-5, 5), B = R.pick([1, 1, 2, -1, 3]), C = A * X0 + B * Y0;
      if (A === -m * B) continue;
      e1 = 'y = ' + polyTex([new Q(b), new Q(m)]); e2 = lhsTex(A, B) + ' = ' + C;
      f1 = (x, y) => y - m * x - b; f2 = (x, y) => A * x + B * y - C;
      hint2 = `The first equation already says what y equals. Replace y in the second equation with ${M(polyTex([new Q(b), new Q(m)]))}.`;
      sol = `<p>${M(lhsTex(A, 0) + ' + ' + (B === 1 ? '' : B) + '(' + polyTex([new Q(b), new Q(m)]) + ') = ' + C)}</p><p>${M('x = ' + X0)}, then ${M('y = ' + m + '(' + X0 + ')' + (b < 0 ? ' - ' + -b : ' + ' + b) + ' = ' + Y0)}</p>`;
    } else if (form === 'subx') {
      const p = R.nz(-4, 4), q = X0 - p * Y0, A = R.pick([1, 2, 3, -2]), B = R.nz(-3, 3), C = A * X0 + B * Y0;
      if (A * p + B === 0) continue;
      e1 = 'x = ' + polyTex([new Q(q), new Q(p)]).replace(/x/g, 'y'); e2 = lhsTex(A, B) + ' = ' + C;
      f1 = (x, y) => x - p * y - q; f2 = (x, y) => A * x + B * y - C;
      hint2 = 'The first equation says what x equals. Replace x in the second equation with it, in parentheses.';
      sol = `<p>${M((A === 1 ? '' : A) + '(' + polyTex([new Q(q), new Q(p)]).replace(/x/g, 'y') + ')' + (B < 0 ? ' - ' : ' + ') + (Math.abs(B) === 1 ? '' : Math.abs(B)) + 'y = ' + C)}</p><p>${M('y = ' + Y0)}, then ${M('x = ' + X0)}</p>`;
    } else {
      const a1 = R.nz(-5, 5), b1 = R.nz(-4, 4), a2 = R.nz(-4, 4), b2 = R.pick([1, -1, b1 > 0 ? 1 : -1, R.nz(-3, 3)]);
      if (a1 * b2 - a2 * b1 === 0 || (a1 === a2 && b1 === b2)) continue;
      const c1 = a1 * X0 + b1 * Y0, c2 = a2 * X0 + b2 * Y0;
      e1 = lhsTex(a1, b1) + ' = ' + c1; e2 = lhsTex(a2, b2) + ' = ' + c2;
      f1 = (x, y) => a1 * x + b1 * y - c1; f2 = (x, y) => a2 * x + b2 * y - c2;
      const k = -b1 / b2;
      hint2 = Number.isInteger(k) ? `Multiply the second equation by ${k} so the y-terms cancel when you add.` : 'Multiply one or both equations so the x-terms or the y-terms are opposites, then add.';
      sol = `<p>${Number.isInteger(k) ? `Multiply the second equation by ${k}: ${M(lhsTex(a2 * k, b2 * k) + ' = ' + c2 * k)}.` : 'Make the y-coefficients opposites and add.'}</p><p>Adding eliminates y: ${M('x = ' + X0)}. Then ${M('y = ' + Y0)}.</p>`;
    }
    return {
      prompt: `Solve the system. Use substitution or elimination.${MD('\\begin{cases} ' + e1 + ' \\\\ ' + e2 + ' \\end{cases}')}`,
      parts: [{ key: 'pt', label: 'Solution', kind: 'point', ans: `(${X0}, ${Y0})`, check: sysPointCheck([f1, f2], X0, Y0) }],
      hints: ['Pick a method: substitution if one variable is already alone, elimination if both are in standard form.', hint2, 'Solve for one variable, then plug it back in to find the other. Write the answer as a point (x, y).'],
      sol: sol + `<p>Solution: ${M(pt(X0, Y0))}. Check it in both equations.</p>`
    };
  }
}

/* ---------- 3. solve by graphing (lines) ---------- */
function genUGraphLines() {
  for (;;) {
    const X0 = R.int(-5, 5), Y0 = R.int(-5, 5);
    const m1 = Q.of(R.pick([new Q(1, 3), new Q(-1, 3), new Q(1, 2), new Q(-1, 2), new Q(3, 2), new Q(-2, 3), 2, -2]));
    const step = R.nz(-2, 2) * m1.d, h = X0 - step, k = Y0 - m1.v * step;
    if (Math.abs(h) > 6 || Math.abs(k) > 6 || h === 0) continue;
    const m2 = R.pick([1, -1, 2, -2, 3, -3]); if (m2 === m1.v) continue;
    const b2 = Y0 - m2 * X0; if (Math.abs(b2) > 7) continue;
    const L1 = { fn: x => m1.v * (x - h) + k }, L2 = { fn: x => m2 * x + b2 };
    const t1 = 'y = ' + (m1.eq(1) ? '' : m1.eq(-1) ? '-' : m1.tex()) + '(x ' + (h > 0 ? '- ' + h : '+ ' + -h) + ')' + (k ? (k > 0 ? ' + ' + k : ' - ' + -k) : '');
    const t2 = 'y = ' + polyTex([new Q(b2), new Q(m2)]);
    return {
      prompt: `Solve the system by graphing.${MD('\\begin{cases} ' + t1 + ' \\\\ ' + t2 + ' \\end{cases}')}`,
      parts: [{ key: 'pt', label: 'Intersection', kind: 'point', ans: `(${X0}, ${Y0})`, check: sysPointCheck([(x, y) => y - L1.fn(x), (x, y) => y - L2.fn(x)], X0, Y0) }],
      hints: [`The first line is in point-slope form: start at ${M(pt(h, k))} and use the slope ${M(m1.tex())}.`, `The second line starts at the y-intercept ${M(pt(0, b2))} with slope ${m2}.`, 'Where the two lines cross is the solution. Check it in both equations.'],
      sol: `<p>Line 1: through ${M(pt(h, k))}, slope ${M(m1.tex())}. Line 2: y-intercept ${b2}, slope ${m2}.</p><p>They cross at ${M(pt(X0, Y0))}.</p>${plotSVG({ win: W3, runs: [fnRun(L1.fn, -Infinity, Infinity, W3), fnRun(L2.fn, -Infinity, Infinity, W3)], dots: [{ x: X0, y: Y0 }, { x: h, y: k, r: 3 }, { x: 0, y: b2, r: 3 }] })}`
    };
  }
}

/* ---------- 4. circle and line ---------- */
const TRIPLES = [[3, 4, 25], [4, 3, 25], [6, 8, 100], [8, 6, 100], [5, 12, 169], [5, 8, 89], [8, 5, 89], [2, 3, 13], [3, 2, 13], [1, 3, 10], [3, 1, 10], [2, 4, 20], [4, 2, 20], [2, 5, 29], [5, 2, 29], [3, 5, 34], [5, 3, 34], [4, 5, 41], [5, 4, 41], [1, 7, 50], [7, 1, 50], [4, 7, 65], [7, 4, 65], [6, 7, 85], [7, 6, 85]];
function genUCircSys() {
  const [a, b, r2] = R.pick(TRIPLES), s = R.pick([1, -1]), vert = R.r() < 0.6;
  const c = s * a, pts = vert ? [[c, b], [c, -b]] : [[b, c], [-b, c]];
  const line = (vert ? 'x = ' : 'y = ') + c;
  return {
    prompt: `Solve the system.${MD('\\begin{cases} x^{2} + y^{2} = ' + r2 + ' \\\\ ' + line + ' \\end{cases}')}`,
    parts: [{ key: 'pts', label: 'Solutions', hint: 'points, separated by commas', kind: 'points', ans: pts.map(p => `(${p[0]}, ${p[1]})`).join(', '), check: v => {
      const r = pointsCheck(pts)(v); if (r.ok) return r;
      try { const P = parsePoints(v); if (P.length === 1 && pts.some(p => Math.abs(p[0] - P[0][0]) < 1e-6 && Math.abs(p[1] - P[0][1]) < 1e-6)) return no('There are two points. Taking a square root gives ± two answers.'); } catch (e) {}
      return r;
    } }],
    hints: [`Substitute ${M(line)} into the circle equation.`, `${M((vert ? '(' + c + ')^{2} + y^{2}' : 'x^{2} + (' + c + ')^{2}') + ' = ' + r2)}, so ${M((vert ? 'y' : 'x') + '^{2} = ' + (r2 - a * a))}.`, 'Take the square root of both sides, and remember ±. Each answer gives a point.'],
    sol: `<p>${M((vert ? 'y' : 'x') + '^{2} = ' + r2 + ' - ' + a * a + ' = ' + b * b)}, so ${M((vert ? 'y' : 'x') + ' = \\pm ' + b)}.</p><p>${M(pt(...pts[0]) + ',\\ ' + pt(...pts[1]))}</p>`
  };
}

/* ---------- 5. calculator: parabola and line ---------- */
function genUCalcSys() {
  for (;;) {
    const b = R.int(-5, 4), c = R.int(-6, 4), m = R.nz(-3, 3), n = R.int(-6, 5);
    const D = (b - m) ** 2 - 4 * (c - n); if (D <= 0 || Number.isInteger(Math.sqrt(D))) continue;
    const xs = [(-(b - m) - Math.sqrt(D)) / 2, (-(b - m) + Math.sqrt(D)) / 2], P2 = xs.map(x => [x, m * x + n]);
    if (P2.some(p => Math.abs(p[0]) > 7 || Math.abs(p[1]) > 15)) continue;
    const r2 = v => (Math.round(v * 100) / 100).toFixed(2);
    return {
      prompt: `Solve the system by graphing on your calculator. Round to the nearest hundredth.${MD('\\begin{cases} y = ' + polyTex([new Q(c), new Q(b), new Q(1)]) + ' \\\\ y = ' + polyTex([new Q(n), new Q(m)]) + ' \\end{cases}')}`,
      parts: [{ key: 'pts', label: 'Solutions', hint: 'points, rounded to hundredths', kind: 'points', ans: P2.map(p => `(${r2(p[0])}, ${r2(p[1])})`).join(', '), check: v => {
        let P; try { P = parsePoints(v); } catch (e) { return no(e); }
        const near = (p, q) => Math.abs(p[0] - q[0]) <= 0.011 && Math.abs(p[1] - q[1]) <= 0.011;
        const hit = P2.filter(q => P.some(p => near(p, q))).length;
        if (hit === 2 && P.length === 2) return OK;
        if (hit === 1 && P.length === 1) return no('There\'s a second intersection. After the first, run intersect again and move the cursor near the other crossing.');
        if (P.some(p => P2.some(q => Math.abs(p[0] - q[0]) <= 0.011))) return no('Your x-values look right. Check the y-values, rounded to the nearest hundredth.');
        return no('Not quite. Graph both, then use 2nd → TRACE (CALC) → 5: intersect.');
      } }],
      hints: ['Type the parabola into Y1 and the line into Y2, then press GRAPH.', 'Use 2nd → TRACE (CALC) → 5: intersect. Press ENTER for the first curve, ENTER for the second, then move the cursor near a crossing and press ENTER again.', 'Do it once for each crossing point. Round both coordinates to the nearest hundredth.'],
      sol: `<p>${M(pt(r2(P2[0][0]), r2(P2[0][1])) + ',\\ ' + pt(r2(P2[1][0]), r2(P2[1][1])))}</p>${plotSVG({ win: W3, runs: [fnRun(x => x * x + b * x + c, -Infinity, Infinity, W3), fnRun(x => m * x + n, -Infinity, Infinity, W3)], dots: P2.filter(p => Math.abs(p[1]) < 8).map(p => ({ x: p[0], y: p[1] })) })}`
    };
  }
}

/* ---------- 6. word problems ---------- */
function genUWord() {
  const T = R.pick([
    () => { const [A, B] = R.pick([[['quarters', 25], ['nickels', 5]], [['dimes', 10], ['nickels', 5]], [['quarters', 25], ['dimes', 10]]]); const a = R.int(8, 60), b = R.int(8, 60), N = a + b, V = (A[1] * a + B[1] * b) / 100; return { A: A[0], B: B[0], a, b, pa: A[1], pb: B[1], text: `A jar contains only ${A[0]} and ${B[0]}. There are ${N} coins in the jar, worth $${V.toFixed(2)}. How many of each coin are there?`, eq1: `a + b = ${N}`, eq2: `${A[1] / 100}a + ${B[1] / 100}b = ${V.toFixed(2)}` }; },
    () => { const pa = R.pick([8, 9, 10, 12]), pb = R.pick([4, 5, 6]), a = R.int(2, 12), b = R.int(2, 12); return { A: 'adult tickets', B: 'student tickets', a, b, pa, pb, text: `Mr. Hopps is buying tickets for the state fair. Adult tickets cost $${pa} and student tickets cost $${pb}. He buys a total of ${a + b} tickets for $${pa * a + pb * b}. How many adult tickets and how many student tickets did he buy?`, eq1: `a + s = ${a + b}`, eq2: `${pa}a + ${pb}s = ${pa * a + pb * b}` }; },
    () => { const pa = R.pick([15, 18, 20]), pb = R.pick([8, 10, 12]), a = R.int(10, 40), b = R.int(10, 40); return { A: 'T-shirts', B: 'hats', a, b, pa, pb, text: `The math club sold T-shirts for $${pa} each and hats for $${pb} each. They sold ${a + b} items and made $${pa * a + pb * b}. How many T-shirts and how many hats did they sell?`, eq1: `t + h = ${a + b}`, eq2: `${pa}t + ${pb}h = ${pa * a + pb * b}` }; }
  ])();
  const mk = (which, val, other) => numCheck(val, x => Math.abs(x - other) < 1e-9 ? 'Those look swapped. Check which variable is which.' : x < 0 || !Number.isInteger(x) ? `You can't have ${x} ${which}. Check your system.` : 'Check your second equation: price × number for each, added up, equals the total.');
  return {
    prompt: `<p>${T.text}</p><p class="small">Define your variables, write a system, and solve it.</p>`,
    parts: [
      { key: 'a', label: 'Number of ' + T.A, kind: 'num', ans: String(T.a), check: mk(T.A, T.a, T.b) },
      { key: 'b', label: 'Number of ' + T.B, kind: 'num', ans: String(T.b), check: mk(T.B, T.b, T.a) }
    ],
    hints: ['Use one variable for each thing you\'re counting.', 'One equation counts the items (how many in total). The other counts the money (price × number, added up).', `Here: ${M(T.eq1)} and ${M(T.eq2)}. Solve by substitution or elimination.`],
    sol: `<p>${M('\\begin{cases} ' + T.eq1 + ' \\\\ ' + T.eq2 + ' \\end{cases}')}</p><p>${T.a} ${T.A} and ${T.b} ${T.B}.</p><p class="small">Check: ${T.a} + ${T.b} = ${T.a + T.b}, and the money adds up.</p>`
  };
}

/* ---------- 7. solve linear inequalities (inequality + interval) ---------- */
function genULinIneq() {
  for (;;) {
    const v = R.int(-6, 8), op = R.pick(['<', '<=', '>', '>=']);
    let tex, flips, steps;
    const kind = R.pick(['dist', 'frac', 'simple']);
    if (kind === 'dist') {
      const a = R.pick([2, 3, -2, 4]), b = R.int(-4, 4), c = R.nz(-6, 6); if (c === a) continue;
      // a(x + b) op c x + d  →  (a - c)x op d - ab ; choose d so the answer is v
      const d = (a - c) * v + a * b; flips = a - c < 0;
      tex = (a === 1 ? '' : a === -1 ? '-' : a) + (b ? '(x ' + (b > 0 ? '+ ' + b : '- ' + -b) + ')' : 'x') + ' OP ' + polyTex([new Q(d), new Q(c)]);
      steps = `Distribute and get the x-terms on one side: ${M(polyTex([new Q(0), new Q(a - c)]) + ' OP ' + (d - a * b))}.`;
    } else if (kind === 'frac') {
      const p = R.pick([new Q(-1, 2), new Q(1, 2), new Q(-1, 3), new Q(2, 3), new Q(-3, 4)]), r = R.int(-6, 6);
      if (v % p.d) continue;
      const s2 = p.v * v + r; flips = p.v < 0;
      tex = termTex(p, 1, true) + (r ? (r > 0 ? ' + ' + r : ' - ' + -r) : '') + ' OP ' + s2;
      steps = `Subtract ${r}: ${M(termTex(p, 1, true) + ' OP ' + (s2 - r))}. Then multiply both sides by ${M(new Q(p.d, p.n).tex())}.`;
    } else {
      const a = R.nz(-5, 5), b = R.int(-9, 9); if (Math.abs(a) === 1) continue;
      flips = a < 0;
      tex = polyTex([new Q(b), new Q(a)]) + ' OP ' + (a * v + b);
      steps = `Subtract ${b}, then divide by ${a}.`;
    }
    const fop = flips ? FLIP[op] : op;   // final: x fop v
    const disp = tex.replace('OP', OPTEX[op]);
    const iv = fop === '<' || fop === '<=' ? { lo: -Infinity, hi: v, hiC: fop === '<=' } : { lo: v, hi: Infinity, loC: fop === '>=' };
    return {
      prompt: `Solve. Give the answer as an inequality and in interval notation.${MD(disp)}`,
      parts: [
        { key: 'iq', label: 'Inequality', kind: 'ineq1', ans: 'x ' + OPTXT[fop] + ' ' + v, check: s => {
          let r; try { r = parseRel(s); } catch (e) { return no(e); }
          if (r.hasY) return no('Use x only.');
          const g0 = r.g(0, 0), g1 = r.g(1, 0); if (Math.abs(g1 - g0) < 1e-12) return no('Your answer should have x in it, like x ≥ 5.');
          const root = -g0 / (g1 - g0);
          if (Math.abs(root - v) > 1e-6) return no(flips ? 'Check your arithmetic. The boundary number is off.' : 'Check your arithmetic. The boundary number is off.');
          const sat = x => satOp(r.g(x, 0), r.op), want = x => satOp(x - v, fop);
          if (sat(v + 1) !== want(v + 1)) return no(flips ? 'Your sign points the wrong way. When you multiply or divide by a negative, flip the inequality.' : 'Your sign points the wrong way. You didn\'t divide by a negative here, so don\'t flip it.');
          if (sat(v) !== want(v)) return no(`Right direction. Check whether ${v} itself is included: ≤ and ≥ include it; < and > don't.`);
          return OK;
        } },
        { key: 'iv', label: 'Interval', kind: 'interval', ans: ivTxt([iv]), check: ivCheck(iv, { t: { lo: NaN, hi: NaN }, msg: '', generic: 'Match your inequality: x > 3 is (3, ∞), and x ≤ 3 is (−∞, 3].' }) }
      ],
      hints: ['Solve it like an equation: get x alone.', steps.replace(/OP/g, OPTEX[op]), flips ? 'You multiply or divide by a negative at the end, so flip the inequality sign.' : 'You don\'t divide by a negative here, so the sign stays the same.'],
      sol: `<p>${steps.replace(/OP/g, OPTEX[op])}</p><p>${flips ? 'Dividing by a negative flips the sign: ' : ''}${M('x ' + OPTEX[fop] + ' ' + v)}</p><p>Interval: ${M(ivTex([iv]))}</p>`
    };
  }
}

/* ---------- 8. graph one inequality (pick the graph) ---------- */
function mkLineIneq() {
  if (R.r() < 0.5) {
    const m = Q.of(R.pick([new Q(1, 2), new Q(-1, 2), new Q(1, 3), new Q(-2, 3), new Q(3, 2), 2, -2, 1, -1, 3])), b = R.int(-5, 5), op = R.pick(['<', '<=', '>', '>=']);
    const mk = (m, b, op) => IL(-m.v, 1, -b, op, 'y ' + OPTEX[op] + ' ' + polyTex([new Q(b), m]), 'y' + OPTXT[op] + polyTxt([new Q(b), m]));
    return { I: mk(m, b, op), wrong: [b ? { I: mk(m, -b, op), why: 'Check the y-intercept. It\'s the number added at the end.' } : null, { I: mk(m.neg(), b, op), why: 'Check the slope. A negative slope goes down from left to right.' }].filter(Boolean) };
  }
  for (;;) {
    const A = R.nz(-4, 4), B = R.nz(-4, 4), t = R.nz(-2, 2), C = A * B * t, op = R.pick(['<', '<=', '>', '>=']);
    if (Math.abs(C / A) > 7 || Math.abs(C / B) > 7 || Math.abs(A) === Math.abs(B) && R.r() < 0.5) continue;
    const mk = (A, B, C, op) => IL(A, B, -C, op, lhsTex(A, B) + ' ' + OPTEX[op] + ' ' + C, lhsTex(A, B).replace(/\s/g, '') + OPTXT[op] + C);
    return { I: mk(A, B, C, op), wrong: [{ I: mk(A, B, -C, op), why: 'Check the intercepts. Set x = 0 to find the y-intercept, and y = 0 for the x-intercept.' }], std: B < 0 };
  }
}
function mkCircIneq() {
  const h = R.int(-3, 3), k = R.int(-3, 3), r = R.int(2, 5), op = R.pick(['<', '<=', '>', '>=']);
  const I = IC(h, k, r * r, op), wrong = [];
  if (h || k) wrong.push({ I: IC(-h, -k, r * r, op), why: 'Check the center. (x − 1)² means the center is at x = 1; (y + 2)² means y = −2.' });
  if (r * r <= 7) wrong.push({ I: IC(h, k, r ** 4, op), why: `Check the radius. The equation shows r², so the radius is √${r * r} = ${r}.` });
  return { I, wrong };
}
function pickGraphs(correctList, wrongs) {
  const sigs = [regionSig(correctList)], opts = [];
  for (const w of R.shuffle(wrongs)) {
    const sg = regionSig(w.list); if (!regionArea(w.list)) continue;
    if (sigs.some(s => !sigDiff(s, sg))) continue;
    sigs.push(sg); opts.push(w); if (opts.length === 3) break;
  }
  if (opts.length < 3) return null;
  const all = R.shuffle([{ list: correctList, why: null }, ...opts]), letters = ['A', 'B', 'C', 'D'];
  return { all, letters, correct: letters[all.findIndex(o => o.why === null)] };
}
function genUGraphIneq() {
  for (;;) {
    const circ = R.r() < 0.45, G = circ ? mkCircIneq() : mkLineIneq(), I = G.I;
    if (!regionArea([I]) || regionArea([I]) > 1000) continue;
    const wrongs = [
      { list: [withOp(I, FLIP[I.op])], why: I.type === 'circ' ? (I.op[0] === '<' ? '< means inside the circle (closer than r).' : '> means outside the circle (farther than r).') : (G.std ? 'Shaded on the wrong side. Test a point like (0, 0) in the original inequality to decide.' : 'Shaded on the wrong side. For y > …, shade above the line; for y < …, shade below.') },
      { list: [withOp(I, DASH[I.op])], why: 'Check the boundary. < or > gets a dashed line (not included); ≤ or ≥ gets a solid line.' },
      ...G.wrong.map(w => ({ list: [w.I], why: w.why }))
    ];
    const pk = pickGraphs([I], wrongs); if (!pk) continue;
    return {
      prompt: `Choose the graph of the inequality.${MD(I.tex)}`,
      parts: [{ key: 'gr', label: 'Which graph?', kind: 'graphs', options: pk.all.map((o, i) => ({ v: pk.letters[i], html: ineqSVG(o.list, { small: true }) })), ans: pk.correct, check: v => v === pk.correct ? OK : no(pk.all[pk.letters.indexOf(v)].why) }],
      hints: [I.type === 'circ' ? `It's a circle with center ${M(pt(I.h, I.k))} and radius ${M('\\sqrt{' + I.r2 + '} = ' + Math.sqrt(I.r2))}.` : 'Graph the boundary line first, as if it were an equation.', strictOp(I.op) ? '< or > means the boundary is dashed.' : '≤ or ≥ means the boundary is solid.', I.type === 'circ' ? (I.op[0] === '<' ? 'Less than means inside the circle.' : 'Greater than means outside the circle.') : 'Test a point that isn\'t on the line, like (0, 0). If it makes the inequality true, shade its side.'],
      sol: `<p>${I.type === 'circ' ? `Circle: center ${M(pt(I.h, I.k))}, radius ${Math.sqrt(I.r2)}.` : 'Boundary line from the equation.'} ${strictOp(I.op) ? 'Dashed' : 'Solid'} boundary.</p><p>Test ${M('(0, 0)')}: ${satOp(I.g(0, 0), I.op) ? 'true, so shade the side with the origin' : 'false, so shade the side away from the origin'}${Math.abs(I.g(0, 0)) < 1e-9 ? ' (it\'s on the boundary, so test another point)' : ''}.</p><p>The answer is graph ${pk.correct}.</p>${ineqSVG([I])}`
    };
  }
}

/* ---------- 9. graph a system of inequalities ---------- */
function mkSystem() {
  const pick = R.pick(['ll', 'cl', 'clv']);
  if (pick === 'll') {
    const A = R.pick([1, 1, 2, -1]), B = R.pick([1, 1, 2]), C = R.int(-4, 6), op1 = R.pick(['<', '<=', '>', '>=']);
    const L1 = IL(A, B, -C, op1, lhsTex(A, B) + ' ' + OPTEX[op1] + ' ' + C, lhsTex(A, B).replace(/\s/g, '') + OPTXT[op1] + C);
    const m = Q.of(R.pick([-1, 1, 2, -2, new Q(1, 2), new Q(-1, 2), 3])), h = R.int(-4, 3), k = R.int(-4, 3), op2 = R.pick(['<', '<=', '>', '>=']);
    const L2 = IL(-m.v, 1, m.v * h - k, op2, 'y ' + OPTEX[op2] + ' ' + (m.eq(1) ? '' : m.eq(-1) ? '-' : m.tex()) + '(x ' + (h > 0 ? '- ' + h : h < 0 ? '+ ' + -h : '') + ')' + (k ? (k > 0 ? ' + ' + k : ' - ' + -k) : ''), '');
    if (Math.abs(m.v + A / B) < 1e-9) return null;
    return [L1, L2];
  }
  const r = R.int(3, 5), C = IC(0, 0, r * r, R.pick(['<', '<=', '<=', '>'])), m = R.pick([1, -1, 2, -2]), b = R.int(-3, 3), op = R.pick(['<', '<=', '>', '>=']);
  const L = IL(-m, 1, -b, op, 'y ' + OPTEX[op] + ' ' + polyTex([new Q(b), new Q(m)]), 'y' + OPTXT[op] + polyTxt([new Q(b), new Q(m)]));
  if (pick === 'cl') return [C, L];
  const c = R.int(-2, 3), op3 = R.pick(['<=', '<', '>=', '>']);
  return [C, L, IL(1, 0, -c, op3, 'x ' + OPTEX[op3] + ' ' + c, 'x' + OPTXT[op3] + c)];
}
function genUGraphSys() {
  for (;;) {
    const S = mkSystem(); if (!S) continue;
    const area = regionArea(S); if (area < 25 || area > 600) continue;
    const wrongs = [];
    S.forEach((I, i) => {
      wrongs.push({ list: S.map((J, j) => j === i ? withOp(J, FLIP[J.op]) : J), why: `Check ${M(I.tex)}: it's shaded on the wrong side. Test a point.` });
      wrongs.push({ list: S.map((J, j) => j === i ? withOp(J, DASH[J.op]) : J), why: `Check the boundary for ${M(I.tex)}: < or > is dashed, ≤ or ≥ is solid.` });
    });
    const pk = pickGraphs(S, wrongs); if (!pk) continue;
    return {
      prompt: `Choose the graph of the system. The shaded region is where all the inequalities are true.${MD('\\begin{cases} ' + S.map(I => I.tex).join(' \\\\ ') + ' \\end{cases}')}`,
      parts: [{ key: 'gr', label: 'Which graph?', kind: 'graphs', options: pk.all.map((o, i) => ({ v: pk.letters[i], html: ineqSVG(o.list, { small: true }) })), ans: pk.correct, check: v => v === pk.correct ? OK : no(pk.all[pk.letters.indexOf(v)].why) }],
      hints: ['Graph each boundary first: dashed for < or >, solid for ≤ or ≥.', 'For each inequality, test a point (like (0, 0)) to decide which side to shade.', 'The solution is only the overlap, where every inequality is true at once.'],
      sol: S.map(I => `<p>${M(I.tex)}: ${strictOp(I.op) ? 'dashed' : 'solid'}; (0, 0) is ${satOp(I.g(0, 0), I.op) ? 'a solution' : 'not a solution'}${I.type === 'circ' ? ` (${I.op[0] === '<' ? 'inside' : 'outside'} the circle)` : ''}.</p>`).join('') + `<p>The answer is graph ${pk.correct}.</p>${ineqSVG(S)}`
    };
  }
}

/* ---------- 10. write the system from a graph ---------- */
function genUWriteSys() {
  for (;;) {
    const r = R.int(2, 5), C = IC(0, 0, r * r, R.pick(['<=', '<']));
    const lines = [];
    const nL = R.pick([1, 2, 2]);
    for (let i = 0; i < nL; i++) { const m = R.pick([1, -1, 2, -2, new Q(1, 2), new Q(-1, 2)]), mq = Q.of(m), b = R.int(-3, 3), op = R.pick(['<', '<=', '>', '>=']); lines.push(IL(-mq.v, 1, -b, op, 'y ' + OPTEX[op] + ' ' + polyTex([new Q(b), mq]), 'y' + OPTXT[op] + polyTxt([new Q(b), mq]))); }
    if (nL === 2 && Math.abs(lines[0].A - lines[1].A) < 1e-9) continue;
    const S = [C, ...lines], area = regionArea(S); if (area < 12) continue;
    if (lines.some(L => regionArea([C, withOp(L, FLIP[L.op])]) < 6)) continue;
    const grid = []; for (let x = -7.6; x < 8; x += 0.8) for (let y = -7.6; y < 8; y += 0.8) grid.push([x + 0.013, y + 0.017]);
    const bpts = I => I.type === 'circ' ? [0, 1.3, 2.4, 3.9, 5.1].map(t => [I.h + Math.sqrt(I.r2) * Math.cos(t), I.k + Math.sqrt(I.r2) * Math.sin(t)]) : [-3.3, -1.1, 0.7, 2.9].map(x => [x, -(I.A * x + I.C) / I.B]);
    return {
      prompt: 'Write the system of inequalities shown in the graph. Separate the inequalities with commas.',
      graph: ineqSVG(S, { win: { x0: -6, x1: 6, y0: -6, y1: 6 } }),
      parts: [{ key: 'sys', label: 'System', hint: 'one inequality per boundary', kind: 'ineqs', ans: S.map(I => I.txt).join(', '), check: v => {
        const items = clean(v).split(/,|;/).map(t => t.trim()).filter(Boolean);
        let rels; try { rels = items.map(parseRel); } catch (e) { return no(e); }
        if (rels.length !== S.length) return no(`The graph has ${S.length} boundaries (${S.length - 1} line${S.length > 2 ? 's' : ''} and a circle), so write ${S.length} inequalities.`);
        const used = new Set();
        for (const T of S) {
          const onB = bpts(T).filter(p => Math.abs(p[0]) < 8 && Math.abs(p[1]) < 8);
          const j = rels.findIndex((rl, j) => !used.has(j) && onB.every(p => Math.abs(rl.g(p[0], p[1])) < 1e-6));
          if (j < 0) return no(T.type === 'circ' ? `Check the circle. Its center is (0, 0) and its radius is ${Math.sqrt(T.r2)}, so the equation uses ${T.r2}.` : 'One of your lines doesn\'t match the graph. Find its y-intercept and slope from the picture.');
          used.add(j); const rl = rels[j];
          const agree = grid.filter(p => Math.abs(T.g(...p)) > 0.05).every(p => satOp(rl.g(...p), rl.op) === satOp(T.g(...p), T.op));
          if (!agree) return no(`One of your inequalities has the right ${T.type === 'circ' ? 'circle' : 'line'} but points the wrong way. Pick a point in the shaded region and test it.`);
          if (strictOp(rl.op) !== strictOp(T.op)) return no(`One boundary has the wrong kind of sign. Dashed means < or >; solid means ≤ or ≥.`);
        }
        return OK;
      } }],
      hints: ['Find each boundary first. The circle is centered at the origin: what\'s its radius? For each line, find the y-intercept and the slope.', 'Dashed boundary → < or >. Solid boundary → ≤ or ≥.', 'Pick a point in the shaded region and plug it in to decide each direction. Inside the circle is x² + y² < r².'],
      sol: `<p>${M('\\begin{cases} ' + S.map(I => I.tex).join(' \\\\ ') + ' \\end{cases}')}</p>`
    };
  }
}

/* ---------- 11. which points are solutions? ---------- */
function genUPoints() {
  for (;;) {
    const r2 = R.pick([20, 25, 13, 18, 29, 17]), m = R.pick([1, -1, 2, -2]), b = R.int(-4, 3), op1 = R.pick(['>=', '<=', '>', '<']), op2 = R.pick(['<', '<=']);
    const L = IL(-m, 1, -b, op1, 'y ' + OPTEX[op1] + ' ' + polyTex([new Q(b), new Q(m)])), C = IC(0, 0, r2, op2);
    const cand = []; for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) cand.push([x, y]);
    const sat = p => satOp(L.g(...p), L.op) && satOp(C.g(...p), C.op);
    const onL = cand.filter(p => L.g(...p) === 0 && C.g(...p) < 0), onC = cand.filter(p => C.g(...p) === 0);
    const yes = cand.filter(p => sat(p) && L.g(...p) !== 0 && C.g(...p) !== 0), noL = cand.filter(p => !satOp(L.g(...p), L.op) && C.g(...p) < -3), noC = cand.filter(p => satOp(L.g(...p), L.op) && C.g(...p) > 4);
    if (!yes.length || !noL.length || !noC.length || !(onL.length || onC.length)) continue;
    const tricky = onL.length && (R.r() < 0.5 || !onC.length) ? R.pick(onL) : R.pick(onC);
    const pts = R.shuffle([R.pick(yes), R.pick(noL), R.pick(noC), tricky]);
    const ans = pts.filter(sat).map(p => `(${p[0]}, ${p[1]})`);
    if (!ans.length) continue;
    const ptx = p => `(${fmtNum(p[0])}, ${fmtNum(p[1])})`, plain = L.tex.replace(/\\le/g, '≤').replace(/\\ge/g, '≥').replace(/[{}]/g, '').replace(/-/g, '−');
    const why = p => !satOp(L.g(...p), L.op) ? `${ptx(p)} fails ${plain}${L.g(...p) === 0 ? ' (it\'s on the line, and the line is not included)' : ''}.` : !satOp(C.g(...p), C.op) ? `${ptx(p)} fails the circle: ${p[0] ** 2} + ${p[1] ** 2} = ${p[0] ** 2 + p[1] ** 2}${C.g(...p) === 0 ? ', exactly on the circle, which is not included' : ''}.` : '';
    return {
      prompt: `Select every point that is a solution to the system.${MD('\\begin{cases} ' + L.tex + ' \\\\ ' + C.tex + ' \\end{cases}')}`,
      parts: [{ key: 'pk', label: 'Solutions', kind: 'multi', options: pts.map(p => ({ v: `(${p[0]}, ${p[1]})`, html: M(pt(...p)) })), ans: ans.join('|'), check: v => {
        const sel = v.split('|').filter(Boolean), want = new Set(ans);
        if (sel.length === want.size && sel.every(s => want.has(s))) return OK;
        const extra = sel.find(s => !want.has(s)), miss = ans.find(a => !sel.includes(a));
        if (extra) { const p = pts.find(q => `(${q[0]}, ${q[1]})` === extra); return no(`Not quite. ${why(p)}`); }
        return no(`You're missing a solution. Check ${miss.replace(/-/g, '−')} in both inequalities.`);
      } }],
      hints: ['A solution has to make both inequalities true.', 'Plug each point into the line inequality first, then into the circle: add x² + y² and compare.', 'Watch the boundary: a point exactly on the line or the circle only counts if that sign includes "or equal to".'],
      sol: pts.map(p => `<p>${M(pt(...p))}: ${sat(p) ? 'yes, both are true' : 'no. ' + why(p)}</p>`).join('')
    };
  }
}

/* ---------- 12. review: order of operations and solving ---------- */
function genUSkills() {
  for (;;) {
    const kind = R.pick(['oo1', 'oo2', 'oo3', 'rad', 'rat', 'frac']);
    let tex, val, alt = null, altMsg = '', hints;
    if (kind === 'oo1') { const a = R.int(2, 9), b = R.int(2, 4), c = R.int(4, 9), d = R.int(1, c - 1); tex = a + ' + ' + b + '(' + c + ' - ' + d + ')^{2}'; val = a + b * (c - d) ** 2; alt = (a + b) * (c - d) ** 2; altMsg = 'Multiply before you add: do the exponent, then multiply by ' + b + ', then add ' + a + '.'; hints = ['Parentheses first, then the exponent.', 'Multiply next, and add last.']; }
    else if (kind === 'oo2') { const a = R.int(2, 6), b = R.int(2, 5), c = R.int(1, 4), d = R.int(c + 1, 8); tex = '(-' + a + ')^{2} - ' + b + '(' + c + ' - ' + d + ')'; val = a * a - b * (c - d); alt = -a * a - b * (c - d); altMsg = `(−${a})² is positive ${a * a}: the negative is inside the parentheses.`; hints = ['(−a)² squares the negative too, so it\'s positive.', 'Subtracting a negative is adding.']; }
    else if (kind === 'oo3') { const a = R.int(2, 6), b = R.int(2, 5), c = R.int(2, 6); tex = '-' + a + '^{2} + ' + b + '\\cdot ' + c; val = -a * a + b * c; alt = a * a + b * c; altMsg = `−${a}² means −(${a}²) = −${a * a}. Only the ${a} is squared.`; hints = [`In −${a}², the exponent goes first, then the negative.`, 'Then multiply, then add.']; }
    else if (kind === 'rad') { const a = R.int(1, 12), b = R.int(2, 10); tex = '\\sqrt{x - ' + a + '} = ' + b; val = b * b + a; alt = b + a; altMsg = 'Square both sides to undo the square root first.'; hints = ['Square both sides to undo the square root.', `x − ${a} = ${b * b}. Now add ${a}.`]; }
    else if (kind === 'rat') { const s = R.pick([4, 9, 16, 25, 36, 49, 64, 81, 100]), x0 = R.pick([1, 2, 3, 5]); const r = Math.sqrt(s); if (r % x0) continue; tex = '\\frac{\\sqrt{' + s + '}}{x} = ' + r / x0; val = x0; hints = [`√${s} = ${r}.`, `So ${r}/x = ${r / x0}. Multiply both sides by x, then divide.`]; }
    else { const a = R.pick([2, 3, 4]), b = R.pick([3, 4, 6]), c = R.int(-5, 5); if (a === b) continue; const x0 = a * b * R.nz(-2, 2); const d = x0 / a + c - x0 / b; tex = '\\frac{x}{' + a + '} + ' + c + ' = \\frac{x}{' + b + '} + ' + d; if (c < 0) tex = tex.replace('+ ' + c, '- ' + -c); if (d < 0) tex = tex.replace('+ ' + d, '- ' + -d); val = x0; hints = [`Multiply every term by ${a * b / gcd(a, b)} to clear the fractions.`, 'Then get the x-terms on one side and the numbers on the other.']; }
    const solving = ['rad', 'rat', 'frac'].includes(kind);
    return {
      prompt: `${solving ? 'Solve.' : 'Evaluate without a calculator.'}${MD(tex)}`,
      parts: [{ key: 'v', label: solving ? 'x =' : 'Value', kind: 'num', ans: String(val), check: numCheck(val, x => alt !== null && Math.abs(x - alt) < 1e-9 ? altMsg : solving ? 'Check by plugging your answer back into the original equation.' : 'Go in order: parentheses, exponents, multiply/divide, add/subtract.') }],
      hints: [...hints, solving ? 'Check your answer by plugging it back in.' : 'Work one step at a time and write each step down.'],
      sol: `<p>${M(solving ? 'x = ' + val : tex + ' = ' + val)}</p>`
    };
  }
}

const SYS_TYPES = [
  { id: 's-line', name: 'Line through two points', sub: 'slope, then point-slope form', ref: 'test #3', gen: genULine },
  { id: 's-linsys', name: 'Solve linear systems', sub: 'substitution or elimination', ref: 'test #4a, 4c', gen: genULinSys },
  { id: 's-glines', name: 'Solve by graphing', sub: 'two lines, find the crossing', ref: 'quiz #1–2', gen: genUGraphLines },
  { id: 's-circ', name: 'Circle and line systems', sub: 'two points, ±', ref: 'test #4b', gen: genUCircSys },
  { id: 's-calc', name: 'Calculator systems', sub: 'parabola and line, intersect', ref: 'test #1', gen: genUCalcSys },
  { id: 's-word', name: 'Systems word problems', sub: 'coins, tickets, sales', ref: 'test #2', gen: genUWord },
  { id: 's-lineq', name: 'Solve inequalities', sub: 'inequality and interval', ref: 'test #5', gen: genULinIneq },
  { id: 's-gineq', name: 'Graph an inequality', sub: 'lines and circles, pick the graph', ref: 'test #6', gen: genUGraphIneq },
  { id: 's-gsys', name: 'Graph a system of inequalities', sub: 'find the overlap', ref: 'test #7', gen: genUGraphSys },
  { id: 's-write', name: 'Write the system from a graph', sub: 'circle and lines', ref: 'test #8', gen: genUWriteSys },
  { id: 's-pts', name: 'Which points are solutions?', sub: 'test each point', ref: 'test #9', gen: genUPoints },
  { id: 's-skills', name: 'Skills review', sub: 'order of operations, solving', ref: 'quiz #8–11', gen: genUSkills }
];

addTypes(SYS_TYPES);
