/* =================== Library: quadratics =================== */
/* ---------- 1. features of a parabola ---------- */
function genQFeatures() {
  let a, b, c, h, k, roots = null;
  if (R.r() < 0.55) {
    let r1, r2; do { r1 = R.int(-7, 6); r2 = R.int(-6, 7); } while (r1 >= r2 || (r1 + r2) % 2);
    a = R.pick([1, 1, 1, -1]); b = -a * (r1 + r2); c = a * r1 * r2; roots = [r1, r2];
    h = (r1 + r2) / 2; k = a * (h - r1) * (h - r2);
  } else {
    do { a = R.pick([2, -2, 3, -3, -1, 4, -4]); h = R.nz(-3, 3); b = -2 * a * h; c = R.nz(-9, 9); k = c - a * h * h; } while (Math.abs(k) > 15 || k === 0);
  }
  const name = 'y', up = a > 0, p = qpoly(a, b, c);
  const parts = [
    { key: 'op', label: 'Opens', kind: 'choice', options: UPDOWN, ans: up ? 'up' : 'down', check: v => v === (up ? 'up' : 'down') ? OK : no('Look at the sign of a, the number in front of x². Positive opens up; negative opens down.') },
    { key: 'vx', label: 'Vertex', kind: 'point', ans: `(${h}, ${k})`, check: pointsCheck([[h, k]], { single: true, xMsg: 'Your x-coordinate is right. Plug it back into the equation to get y.' }) },
    { key: 'mm', label: 'The vertex is a', kind: 'choice', options: MAXMIN, ans: up ? 'min' : 'max', check: v => v === (up ? 'min' : 'max') ? OK : no('A parabola that opens up has its lowest point (a min) at the vertex. One that opens down has a max.') }
  ];
  if (roots) parts.push({ key: 'xi', label: 'x-intercepts', hint: 'x-values, separated by commas', kind: 'list', ans: roots.join(', '), check: listCheck(roots) });
  return {
    prompt: `Answer each question about this parabola.${MD('y = ' + polyTex(p))}`,
    parts,
    hints: [
      'The sign of a (the number in front of x²) tells you whether it opens up or down.',
      `The vertex's x-coordinate is ${M('x = -\\frac{b}{2a}')}. Here a = ${fmtNum(a)} and b = ${fmtNum(b)}.`,
      `Put that x back into the equation to get y.${roots ? ' For the x-intercepts, factor and set each factor equal to 0.' : ''}`
    ],
    sol: `<p>a = ${fmtNum(a)}, so it opens ${up ? 'up and the vertex is a min' : 'down and the vertex is a max'}.</p><p>${M('x = -\\dfrac{b}{2a} = -\\dfrac{' + b + '}{2(' + a + ')} = ' + h)}</p><p>${M('y = ' + k)}, so the vertex is ${M(pt(h, k))}.</p>${roots ? `<p>Factor: ${M(Ftex(Fx(a, [{ f: lin(1, -roots[0]), m: 1 }, { f: lin(1, -roots[1]), m: 1 }])) + ' = 0')}, so the x-intercepts are ${M('x = ' + roots[0] + ',\\ ' + roots[1])}.</p>` : ''}`
  };
}

/* ---------- 2. graph a parabola ---------- */
function parFits(a, h, k) { return Math.abs(h) <= 4.5 && Math.abs(k) <= 9 && Math.abs(a) * 1 <= 12; }
function genQGraph() {
  for (;;) {
    let r1, r2; do { r1 = R.int(-5, 4); r2 = R.int(-4, 5); } while (r1 >= r2 || (r1 + r2) % 2);
    const a = R.pick([1, -1, 1, -1, 2, -2, new Q(1, 2), new Q(-1, 2)]), A = Q.of(a);
    const h = (r1 + r2) / 2, k = A.v * (h - r1) * (h - r2);
    if (!parFits(A.v, h, k) || Math.abs(k) < 1 || !Number.isInteger(k)) continue;
    const fn = x => A.v * (x - h) ** 2 + k;
    const cands = [
      { a: -A.v, h, k, why: 'That graph opens the wrong way. Check the sign of a.' },
      { a: A.v, h: -h, k, why: 'Check the vertex. Its x-coordinate is −b/(2a); watch the sign.' },
      { a: A.v * 2, h, k, why: 'Right vertex, but check the shape. Plot one more point, like the x-intercepts.' },
      { a: A.v / 2, h, k, why: 'Right vertex, but check the shape. Plot one more point, like the x-intercepts.' },
      { a: A.v, h, k: -k, why: 'Check the y-coordinate of the vertex. Plug the x-coordinate back in.' }
    ];
    const fns = [fn], opts = [];
    for (const c of R.shuffle(cands)) {
      if (!parFits(c.a, c.h, c.k)) continue;
      const g = x => c.a * (x - c.h) ** 2 + c.k;
      if (fns.some(f => [-5, -3, -1.5, -0.5, 0.5, 1.5, 3, 5].every(x => { const u = f(x), w = g(x); return (Math.abs(u) > 10 && Math.abs(w) > 10 && u * w > 0) || Math.abs(u - w) < 0.6; }))) continue;
      fns.push(g); opts.push({ fn: g, why: c.why });
      if (opts.length === 3) break;
    }
    if (opts.length < 3) continue;
    const all = R.shuffle([{ fn, why: null }, ...opts]), letters = ['A', 'B', 'C', 'D'];
    const correct = letters[all.findIndex(o => o.why === null)];
    const b = -2 * A.v * h, c = A.v * h * h + k;
    const p = [new Q(Math.round(c * 2), 2), new Q(Math.round(b * 2), 2), A];
    return {
      prompt: `Find the vertex and x-intercepts, then choose the graph.${MD('y = ' + polyTex(p))}`,
      parts: [
        { key: 'vx', label: 'Vertex', kind: 'point', ans: `(${h}, ${k})`, check: pointsCheck([[h, k]], { single: true, xMsg: 'Your x-coordinate is right. Plug it back into the equation to get y.' }) },
        { key: 'xi', label: 'x-intercepts', hint: 'x-values, separated by commas', kind: 'list', ans: `${r1}, ${r2}`, check: listCheck([r1, r2]) },
        { key: 'gr', label: 'Which graph?', kind: 'graphs', options: all.map((o, i) => ({ v: letters[i], html: graphSVG(o.fn, { small: true }) })), ans: correct, check: v => v === correct ? OK : no(all[letters.indexOf(v)].why) }
      ],
      hints: ['Find the vertex first: x = −b/(2a), then plug in to get y.', 'For the x-intercepts, set y = 0 and factor. Pull out a GCF first if there is one.', 'Check the sign of a for the direction, then pick the graph that goes through your vertex and x-intercepts.'],
      sol: `<p>${M('x = -\\dfrac{b}{2a} = ' + h)}, and plugging in gives ${M('y = ' + k)}. Vertex ${M(pt(h, k))}, a ${A.v > 0 ? 'min' : 'max'}.</p><p>${M(polyTex(p) + ' = ' + Ftex(Fx(A, [{ f: lin(1, -r1), m: 1 }, { f: lin(1, -r2), m: 1 }])) + ' = 0')}, so ${M('x = ' + r1 + ',\\ ' + r2)}.</p><p>The answer is graph ${correct}.</p>${graphSVG(fn, { dots: [[h, k], [r1, 0], [r2, 0]] })}`
    };
  }
}

/* ---------- 3. write the equation of a parabola ---------- */
function genQWrite() {
  if (R.r() < 0.55) {
    let h, k, a, x0, y0;
    do { h = R.nz(-4, 4); k = R.int(-6, 6); a = R.pick([1, -1, 2, -2, 3, -3, 4, -4]); x0 = R.r() < 0.5 ? 0 : h + R.pick([1, 2, -1, -2, 3]); y0 = a * (x0 - h) ** 2 + k; } while (Math.abs(y0) > 40 || x0 === h);
    const fn = x => a * (x - h) ** 2 + k, d = (x0 - h) ** 2;
    return {
      prompt: `Write an equation for the parabola. The vertex is ${M(pt(h, k))}, and the parabola passes through the point ${M(pt(x0, y0))}.`,
      parts: [{ key: 'eq', label: 'y =', kind: 'expr', ph: 'e.g. 2(x+1)^2-3', ans: vertexTxt(a, h, k), check: exprCheck(fn, (n, f) => {
        const g = x => f(x) - k;
        if (Math.abs(f(h) - k) < 1e-6 && TESTX.every(x => Math.abs(g(x) / (fn(x) - k) - g(TESTX[0]) / (fn(TESTX[0]) - k)) < 1e-6)) return `Your vertex is right, but a is off. Plug in the point ${pt(x0, y0)} and solve for a.`;
        if (Math.abs(f(-h) - k) < 1e-6) return `Check the sign inside the parentheses. A vertex at x = ${fmtNum(h)} means (x ${h > 0 ? '− ' + h : '+ ' + -h}).`;
        return 'Start with vertex form, y = a(x − h)² + k. Put in the vertex, then use the point to find a.';
      }) }],
      hints: [`Use vertex form: ${M('y = a(x - h)^{2} + k')}.`, `With this vertex: ${M('y = a' + vertexTex(1, h, k))}. Now find a.`, `Plug in the point ${M(pt(x0, y0))}: ${M(y0 + ' = a \\cdot ' + d + (k ? (k > 0 ? ' + ' + k : ' - ' + -k) : ''))}. Solve for a.`],
      sol: `<p>${M(y0 + ' = a(' + x0 + (h > 0 ? ' - ' + h : ' + ' + -h) + ')^{2}' + (k ? (k > 0 ? ' + ' + k : ' - ' + -k) : ''))}, so ${M(y0 - k + ' = ' + d + 'a')} and ${M('a = ' + a)}.</p><p>${M('y = ' + vertexTex(a, h, k))}</p>`
    };
  }
  const Lw = R.pick([4, 6, 8, 10, 12]), H = R.pick([3, 4, 5, 6, 8, 9, 10, 12]);
  const a = new Q(-4 * H, Lw * Lw), h = Lw / 2, fn = x => a.v * x * (x - Lw);
  const who = R.pick(['An Angry Bird', 'A ball', 'A frog', 'A water balloon']);
  return {
    prompt: `Write an equation for the parabola. ${who} starts at ${M('(0, 0)')}, reaches a maximum height of ${H}, and lands at ${M('(' + Lw + ', 0)')}.`,
    parts: [{ key: 'eq', label: 'y =', kind: 'expr', ph: 'e.g. -1/2(x-4)^2+8', ans: vertexTxt(a, h, H), check: exprCheck(fn, (n, f) => {
      if (Math.abs(f(0)) < 1e-6 && Math.abs(f(Lw)) < 1e-6) return `Your zeros are right, but the height is off. The vertex (${h}, ${H}) must be on the graph. Use it to find a.`;
      if (Math.abs(f(h) - H) < 1e-6) return 'Your vertex is right, but the parabola should also pass through (0, 0). Use that point to find a.';
      return 'The highest point is the vertex. It\'s halfway between where it starts and where it lands.';
    }) }],
    hints: [`The maximum is the vertex. It's halfway between x = 0 and x = ${Lw}, so the vertex is ${M(pt(h, H))}.`, `Vertex form: ${M('y = a(x - ' + h + ')^{2} + ' + H)}.`, `Plug in the starting point ${M('(0, 0)')}: ${M('0 = a \\cdot ' + h * h + ' + ' + H)}. Solve for a.`],
    sol: `<p>Vertex ${M(pt(h, H))}. ${M('0 = a(0 - ' + h + ')^{2} + ' + H)}, so ${M(h * h + 'a = ' + -H)} and ${M('a = ' + a.tex())}.</p><p>${M('y = ' + vertexTex(a, h, H))}</p><p class="small">The factored form ${M('y = ' + Ftex(Fx(a, [{ f: lin(1, 0), m: 1 }, { f: lin(1, -Lw), m: 1 }])))} is also correct.</p>`
  };
}

/* ---------- 4–5. factoring and solving by factoring ---------- */
function genQFactor() {
  const B = buildFactor(['gcfdos2', 'ac', 'tri', 'ac', 'gcftri2', 'dos', 'tri']);
  const fn = x => P.ev(B.poly, x);
  return {
    prompt: `Factor completely.${MD(polyTex(B.poly))}`,
    parts: [{ key: 'fac', label: 'Factored', kind: 'expr', ph: 'e.g. 2(x-6)(x+6)', ans: Ftxt(B.F), check: v => {
      let n; try { n = parseExpr(v); } catch (e) { return no(e); }
      if (!sameFn(x => evalN(n, x), fn)) return no('That doesn\'t multiply back out to the original. Check your signs and numbers.');
      const issue = factoredIssue(n);
      return issue ? no('Close! It\'s equivalent, but not factored completely. ' + issue) : OK;
    } }],
    hints: ['Step 1, always: is there a GCF? Pull it out first.', B.hint2, 'Multiply your answer back out to check it.'],
    sol: `<ol>${B.steps.map(s => `<li>${s}</li>`).join('')}</ol><p>${M(polyTex(B.poly) + ' = ' + Ftex(B.F))}</p>`
  };
}
function genQSolve() {
  if (R.r() < 0.5) {
    let r, t; do { r = R.nz(-9, 9); t = R.nz(-9, 9); } while (r === t || r === -t || Math.abs(r * t) > 60);
    const sum = r + t, prod = r * t, form = R.int(0, 1);
    const eq = form === 0 ? 'x^{2} = ' + polyTex([new Q(-prod), new Q(sum)]) : polyTex([new Q(0), new Q(-sum), new Q(1)]) + ' = ' + -prod;
    const F = Fx(1, [{ f: lin(1, -r), m: 1 }, { f: lin(1, -t), m: 1 }]);
    return {
      prompt: `Solve by factoring.${MD(eq)}`,
      parts: [{ key: 'sol', label: 'x =', hint: 'all solutions, separated by commas', kind: 'list', ans: `${r}, ${t}`, check: listCheck([r, t]) }],
      hints: ['First get everything on one side so the other side is 0.', `You should have ${M(polyTex(Fexpand(F)) + ' = 0')}. Now factor.`, 'Set each factor equal to 0 and solve.'],
      sol: `<p>${M(polyTex(Fexpand(F)) + ' = 0')}</p><p>${M(Ftex(F) + ' = 0')}</p><p>${M('x = ' + r + ',\\ ' + t)}</p>`
    };
  }
  const B = buildFactor(['ac']);
  const roots = distinctRootVals(B.F);
  return {
    prompt: `Solve by factoring.${MD(polyTex(B.poly) + ' = 0')}`,
    parts: [{ key: 'sol', label: 'x =', hint: 'all solutions, separated by commas', kind: 'list', ans: roots.map(r => r.txt()).join(', '), check: listCheck(roots.map(r => r.v)) }],
    hints: ['It\'s already set equal to 0, so factor the left side.', B.hint2, 'Set each factor equal to 0. A factor like (3x + 2) gives x = −2/3.'],
    sol: `<ol>${B.steps.map(s => `<li>${s}</li>`).join('')}</ol><p>${M(Ftex(B.F) + ' = 0')}</p><p>${M('x = ' + roots.map(r => r.tex()).join(',\\ '))}</p>`
  };
}

/* ---------- 6. quadratic formula, exact answers ---------- */
function genQFormula() {
  let a, b, c, D;
  for (;;) { a = R.pick([1, 1, 2, 3]); b = R.nz(-9, 9); c = R.nz(-9, 9); D = b * b - 4 * a * c; if (D > 0 && D <= 200 && !Number.isInteger(Math.sqrt(D))) break; }
  let s = 1; for (let t = Math.floor(Math.sqrt(D)); t > 1; t--) if (D % (t * t) === 0) { s = t; break; }
  const d = D / (s * s), g = gcd(gcd(Math.abs(b), s), 2 * a), Bn = -b / g, Sn = s / g, A = 2 * a / g;
  const rad = (Sn === 1 ? '' : Sn) + '\\sqrt{' + d + '}', radT = (Sn === 1 ? '' : Sn) + 'sqrt(' + d + ')';
  const top = (Bn === 0 ? '' : Bn + ' ') + '\\pm ' + rad;
  const ansTex = A === 1 ? top : '\\frac{' + top + '}{' + A + '}';
  const one = sg => (A === 1 ? (Bn === 0 ? (sg < 0 ? '-' : '') + radT : Bn + (sg < 0 ? '-' : '+') + radT) : '(' + Bn + (sg < 0 ? '-' : '+') + radT + ')/' + A);
  const roots = [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)];
  const p = qpoly(a, b, c);
  return {
    prompt: `Solve. Give exact answers.${MD(polyTex(p) + ' = 0')}`,
    parts: [{ key: 'sol', label: 'x =', hint: 'both answers, or use ±', kind: 'exact', ans: one(1) + ', ' + one(-1), check: exactListCheck(roots) }],
    hints: [`This one doesn't factor, so use the quadratic formula: ${M('x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}')}`, `Here a = ${fmtNum(a)}, b = ${fmtNum(b)}, c = ${fmtNum(c)}. Find ${M('b^{2} - 4ac')} first.`, 'Simplify the square root (pull out perfect squares), then reduce the fraction if every term shares a factor.'],
    sol: `<p>a = ${fmtNum(a)}, b = ${fmtNum(b)}, c = ${fmtNum(c)}</p><p>${M('b^{2} - 4ac = ' + (b < 0 ? '(' + b + ')' : b) + '^{2} - 4(' + a + ')(' + c + ') = ' + D)}</p><p>${M('x = \\dfrac{' + -b + ' \\pm \\sqrt{' + D + '}}{' + 2 * a + '}')}${s > 1 ? ` and ${M('\\sqrt{' + D + '} = ' + s + '\\sqrt{' + d + '}')}` : ''}</p><p>${M('x = ' + ansTex.replace('\\frac', '\\dfrac'))}</p>`
  };
}

/* ---------- 7. systems: parabola and line ---------- */
function genQSystem() {
  let x1, x2, b, c, m, n, p;
  for (;;) {
    x1 = R.int(-4, 4); x2 = R.int(-3, 6); if (x1 >= x2) continue;
    b = R.int(-6, 6); c = R.int(-9, 9); p = x => x * x + b * x + c;
    m = x1 + x2 + b; n = p(x1) - m * x1;
    if (m === 0 || Math.abs(p(x1)) > 30 || Math.abs(p(x2)) > 30) continue;
    break;
  }
  const pts = [[x1, p(x1)], [x2, p(x2)]];
  const line = polyTex([new Q(n), new Q(m)]), par = polyTex([new Q(c), new Q(b), new Q(1)]);
  const diff = polyTex([new Q(c - n), new Q(b - m), new Q(1)]);
  return {
    prompt: `Solve the system. Give your answers as points.${MD('\\begin{cases} y = ' + par + ' \\\\ y = ' + line + '\\end{cases}')}`,
    parts: [{ key: 'pts', label: 'Solutions', hint: 'points, separated by commas', kind: 'points', ans: pts.map(q => `(${q[0]}, ${q[1]})`).join(', '), check: pointsCheck(pts) }],
    hints: ['Both equations equal y, so set them equal to each other.', `Move everything to one side: ${M(diff + ' = 0')}. Factor.`, 'Each x-value gives one point. Plug it into the line (easier) to get its y-value.'],
    sol: `<p>${M(par + ' = ' + line)}</p><p>${M(diff + ' = 0')}</p><p>${M(Ftex(Fx(1, [{ f: lin(1, -x1), m: 1 }, { f: lin(1, -x2), m: 1 }])) + ' = 0')}, so ${M('x = ' + x1 + ',\\ ' + x2)}.</p><p>Points: ${M(pt(...pts[0]) + ',\\ ' + pt(...pts[1]))}</p>`
  };
}

/* ---------- 8. projectile motion (calculator) ---------- */
function genQProj() {
  let v, h0, H, t1;
  for (;;) {
    v = R.pick([32, 48, 64, 80, 96]); h0 = R.pick([0, 3, 4, 5, 6, 8, 10]);
    const mx = h0 + v * v / 64; H = R.int(Math.ceil(h0 + 4), Math.floor(mx - 4));
    t1 = R.pick([1, 2]);
    if (H > h0 && t1 < v / 16) break;
  }
  const f = t => -16 * t * t + v * t + h0, tm = v / 32, mx = f(tm);
  const disc = Math.sqrt(v * v - 64 * (H - h0)), ts = [(v - disc) / 32, (v + disc) / 32];
  const r2 = x => Math.round(x * 100) / 100;
  const thing = R.pick([['A football is kicked', 'ball'], ['A ball is thrown', 'ball'], ['A model rocket is launched', 'rocket'], ['A water balloon is launched', 'balloon']]);
  const from = h0 === 0 ? 'from the ground' : `from ${h0} feet above the ground`;
  const eq = 'h(t) = ' + polyTex([new Q(h0), new Q(v), new Q(-16)]).replace(/x/g, 't');
  return {
    prompt: `${thing[0]} upward ${from}. Its height in feet after t seconds is${MD(eq)}Calculator allowed. Round to the nearest hundredth.`,
    parts: [
      { key: 'h1', label: `Height after ${t1} second${t1 > 1 ? 's' : ''}`, hint: 'feet', kind: 'num', ans: String(f(t1)), check: numCheckTol(f(t1), 0.011, `Plug in t = ${t1}: h(${t1}). Watch the order of operations: square first, then multiply by −16.`) },
      { key: 'mx', label: 'Maximum height', hint: 'feet', kind: 'num', ans: String(r2(mx)), check: numCheckTol(mx, 0.011, x => Math.abs(x - tm) < 0.011 ? 'That\'s the time of the max. Plug that time into h(t) to get the height.' : 'Find the time first with t = −b/(2a), then plug it in.') },
      { key: 'tm', label: 'Time of maximum', hint: 'seconds', kind: 'num', ans: String(r2(tm)), check: numCheckTol(tm, 0.011, `Use t = −b/(2a) with a = −16 and b = ${v}.`) },
      { key: 'tH', label: `When is it ${H} feet high?`, hint: 'seconds; there are two times', kind: 'list', ans: ts.map(r2).join(', '), check: listCheckTol(ts, 0.011, S => S.length === 1 && ts.some(t => Math.abs(t - S[0]) <= 0.011) ? `The ${thing[1]} is at ${H} feet twice: once going up and once coming down.` : null) }
    ],
    hints: [`For the first part, just plug in t = ${t1}.`, `The maximum is at the vertex: ${M('t = -\\frac{b}{2a} = -\\frac{' + v + '}{2(-16)}')}. Plug that time into h(t) for the height.`, `For the last part, set ${M('-16t^{2} + ' + v + 't + ' + h0 + ' = ' + H)}, subtract ${H}, and use the quadratic formula.`],
    sol: `<p>${M('h(' + t1 + ') = -16(' + t1 + ')^{2} + ' + v + '(' + t1 + ') + ' + h0 + ' = ' + f(t1))} feet.</p><p>${M('t = \\dfrac{-' + v + '}{2(-16)} = ' + r2(tm))} seconds, and ${M('h(' + r2(tm) + ') = ' + r2(mx))} feet.</p><p>${M('-16t^{2} + ' + v + 't' + (h0 - H < 0 ? ' - ' + (H - h0) : ' + ' + (h0 - H)) + ' = 0')}, so ${M('t = \\dfrac{-' + v + ' \\pm \\sqrt{' + (v * v - 64 * (H - h0)) + '}}{-32}')}</p><p>${M('t \\approx ' + ts[0].toFixed(2) + '\\text{ s and } ' + ts[1].toFixed(2) + '\\text{ s}')}</p>`
  };
}

/* ---------- 9. area word problem (calculator) ---------- */
function genQArea() {
  let w, p, q, Lg;
  do { w = R.int(3, 12); p = R.pick([2, 3, 4]); q = R.nz(-6, 6); Lg = p * w + q; } while (Lg <= w || Lg > 50);
  const A = w * Lg, [obj, u] = R.pick([['patio', 'feet'], ['garden', 'feet'], ['rug', 'feet'], ['poster', 'inches'], ['deck', 'feet']]);
  const times = { 2: 'twice', 3: 'three times', 4: 'four times' }[p];
  const one = { feet: 'foot', inches: 'inch' }[u];
  const rel = `${Math.abs(q)} ${Math.abs(q) === 1 ? one : u} ${q > 0 ? 'more' : 'less'} than ${times} its width`;
  const neg = -A / (p * w); // other root of p w² + q w − A = 0
  return {
    prompt: `<p>The length of a rectangular ${obj} is ${rel}. The area of the ${obj} is ${A} square ${u}. Find the dimensions of the ${obj}.</p><p class="small">Draw a picture and label it, write an equation, and solve it. Calculator allowed.</p>`,
    parts: [
      { key: 'w', label: 'Width', hint: u, kind: 'num', ans: String(w), check: numCheck(w, x => Math.abs(x - Lg) < 1e-6 ? 'That\'s the length. The width is the other side.' : Math.abs(x - neg) < 1e-6 ? 'A width can\'t be negative. Use the positive solution.' : `Let w = width, so the length is ${p}w ${q > 0 ? '+' : '−'} ${Math.abs(q)}. Then width × length = ${A}.`) },
      { key: 'l', label: 'Length', hint: u, kind: 'num', ans: String(Lg), check: numCheck(Lg, x => Math.abs(x - w) < 1e-6 ? 'That\'s the width. The length is the longer side.' : `Plug your width into length = ${p}w ${q > 0 ? '+' : '−'} ${Math.abs(q)}.`) }
    ],
    hints: [`Let w = the width. Then the length is ${M(p + 'w ' + (q > 0 ? '+ ' : '- ') + Math.abs(q))}.`, `Area = width × length: ${M('w(' + p + 'w ' + (q > 0 ? '+ ' : '- ') + Math.abs(q) + ') = ' + A)}. Distribute and set it equal to 0.`, `Solve ${M(p + 'w^{2} ' + (q > 0 ? '+ ' : '- ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'w - ' + A + ' = 0')} by factoring or the quadratic formula. Throw out the negative answer.`],
    sol: `<p>${M('w(' + p + 'w ' + (q > 0 ? '+ ' : '- ') + Math.abs(q) + ') = ' + A)}</p><p>${M(p + 'w^{2} ' + (q > 0 ? '+ ' : '- ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'w - ' + A + ' = 0')}</p><p>${M('w = ' + w)} or ${M('w = ' + new QD(neg).tex())}. A width can't be negative, so the width is ${w} ${u}.</p><p>Length: ${M(p + '(' + w + ')' + (q > 0 ? ' + ' : ' - ') + Math.abs(q) + ' = ' + Lg)} ${u}. Check: ${w} × ${Lg} = ${A} ✓</p>`
  };
}

const QUAD_TYPES = [
  { id: 'q-feat', name: 'Features of a parabola', sub: 'opens, vertex, max/min, x-intercepts', ref: 'test #1 and #8', gen: genQFeatures },
  { id: 'q-graph', name: 'Graph a parabola', sub: 'vertex, x-intercepts, pick the graph', ref: 'test #10', gen: genQGraph },
  { id: 'q-write', name: 'Write the equation', sub: 'from a vertex and a point', ref: 'test #9', gen: genQWrite },
  { id: 'q-factor', name: 'Factor completely', sub: 'GCF, ac method, difference of squares', ref: 'test #2', gen: genQFactor },
  { id: 'q-solve', name: 'Solve by factoring', sub: 'get it equal to 0 first', ref: 'test #3–4', gen: genQSolve },
  { id: 'q-formula', name: 'Quadratic formula', sub: 'exact answers with square roots', ref: 'test #5–6', gen: genQFormula },
  { id: 'q-ineq', name: 'Quadratic inequalities', sub: 'interval notation', ref: 'test #7', gen: () => genIneq(['quad']) },
  { id: 'q-system', name: 'Parabola and line systems', sub: 'answers as points', ref: 'test #11', gen: genQSystem },
  { id: 'q-proj', name: 'Projectile problems', sub: 'calculator allowed', ref: 'test #13', gen: genQProj },
  { id: 'q-area', name: 'Area word problems', sub: 'calculator allowed', ref: 'test #12', gen: genQArea }
];

addTypes(QUAD_TYPES);
