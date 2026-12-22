/* =================== Library: polynomials =================== */
const FNAMES = ['f', 'g', 'h', 'p', 'q', 'r', 's', 'k'];

/* 1. degree, leading coefficient, end behavior from standard form */
function genStdEnd() {
  const deg = R.int(2, 6), nt = R.int(2, Math.min(4, deg + 1));
  const others = R.shuffle([...Array(deg).keys()]).slice(0, nt - 1);
  const exps = [deg, ...others];
  const p = Array.from({ length: deg + 1 }, () => new Q(0));
  exps.forEach((e, i) => { p[e] = new Q(i === 0 ? R.pick([1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -7]) : R.nz(-9, 9)); });
  let order = R.shuffle(exps);
  if (order[0] === deg && R.r() < 0.75) order = [...order.slice(1), deg];
  const name = R.pick(FNAMES), lc = p[deg].v, first = order[0], sign = Math.sign(lc);
  const parts = [
    { key: 'deg', label: 'Degree', kind: 'num', ans: String(deg), check: numCheck(deg, x => x === first && first !== deg ? 'The degree is the highest exponent, not the exponent of the first term written.' : 'The degree is the highest exponent on x.') },
    { key: 'lc', label: 'Leading coefficient', kind: 'num', ans: String(lc), check: numCheck(lc, x => Math.abs(x - p[first].v) < 1e-9 && first !== deg ? 'The leading coefficient belongs to the highest power of x, not the first term written.' : `Find the ${M('x^{' + deg + '}')} term. Its number is the leading coefficient.`) },
    { key: 'nt', label: 'Number of terms', kind: 'num', ans: String(nt), check: numCheck(nt, 'Count the pieces separated by + and − signs.') },
    ...endParts(deg, sign)
  ];
  return {
    prompt: `Fill in the blanks for this polynomial.${MD(name + '(x) = ' + polyTex(p, order))}`,
    parts,
    hints: [
      'Rewrite it in standard form, with the highest exponent first. The order it was written in doesn\'t matter.',
      `The degree is the highest exponent. The leading coefficient is the number in front of that term.`,
      'For end behavior, the right end follows the sign of the leading coefficient. With an even degree the left end matches the right; with an odd degree it\'s the opposite.'
    ],
    sol: `<p>In standard form: ${M(name + '(x) = ' + polyTex(p))}</p><p>Degree ${deg}, leading coefficient ${fmtNum(lc)}, ${nt} terms.</p><p>${endSentence(deg, sign)}</p>`
  };
}

/* 2. degree, leading term, end behavior from factored form */
function genFacEnd() {
  for (;;) {
    const a = Q.of(R.pick([1, -1, 2, -2, 3, -3, new Q(1, 2), new Q(-1, 2), new Q(1, 3), new Q(-1, 3), new Q(-1, 4)]));
    const nf = R.int(2, 3), fs = [], roots = [];
    let bare = false, rev = false, big = false;
    for (let i = 0; i < nf; i++) {
      let f; const u = R.r();
      if (u < 0.18 && !bare) { f = lin(1, 0); bare = true; }
      else if (u < 0.42 && !rev) { f = lin(-1, R.int(1, 6), true); rev = true; }
      else if (u < 0.55 && !big) { let p, q; do { p = R.pick([2, 3]); q = R.nz(-5, 5); } while (gcd(p, q) !== 1); f = lin(p, q); big = true; }
      else f = lin(1, R.nz(-6, 6));
      if (roots.some(r => r.eq(f.roots[0]))) { i--; continue; }
      roots.push(f.roots[0]);
      fs.push({ f, m: Math.abs(f.p) > 1 ? R.pick([1, 2]) : R.pick([1, 1, 2, 2, 3]) });
    }
    const F = Fx(a, fs), deg = fs.reduce((s, o) => s + o.m, 0);
    if (deg < 3 || deg > 6) continue;
    const lead = fs.reduce((s, { f, m }) => s.mul(new Q(Math.pow(f.p, m))), a);
    const name = R.pick(FNAMES), sign = lead.sign();
    const ltTex = termTex(lead, deg, true), ltTxt = termTxt(lead, deg, true);
    const target = x => lead.v * Math.pow(x, deg);
    const anyBig = fs.some(o => Math.abs(o.f.p) !== 1);
    const parts = [
      { key: 'deg', label: 'Degree', kind: 'num', ans: String(deg), check: numCheck(deg, 'Add up the powers on the x-terms of every factor. A factor with no exponent counts as 1.') },
      { key: 'lt', label: 'Leading term', kind: 'expr', ans: ltTxt, check: exprCheck(target, (n, f) => {
          const sp = toPoly(n);
          if (!sp) return 'Write the leading term like -2x^5.';
          if (sp.length - 1 !== deg) return 'The exponent on your leading term should equal the degree.';
          const c = sp[sp.length - 1];
          if (Math.abs(c + lead.v) < 1e-9) return 'Check the sign. Every negative counts, including the −x in a factor like (3 − x).';
          if (Math.abs(c - a.v) < 1e-9 && anyBig) return 'Don\'t forget the x-coefficients inside the factors. For example, (2x + 1)³ contributes (2x)³ = 8x³.';
          return 'Multiply a by the x-part of each factor, raised to that factor\'s power.';
        }) },
      ...endParts(deg, sign)
    ];
    const pieces = fs.map(({ f, m }) => { const t = (f.p === 1 ? '' : f.p === -1 ? '-' : f.p) + 'x'; return m === 1 ? (f.p < 0 ? '(' + t + ')' : t) : '(' + t + ')^{' + m + '}'; });
    return {
      prompt: `You do not need to multiply out.${MD(name + '(x) = ' + Ftex(F))}`,
      parts,
      hints: [
        'Only the x-term of each factor matters for the leading term. Ignore the constants inside the factors.',
        `Degree: add the powers, ${fs.map(o => o.m).join(' + ')}.`,
        `Leading term: multiply ${a.eq(1) ? 'the x-parts' : 'a = ' + M(a.tex()) + ' by the x-parts'}, each raised to its power. Then use the sign and the degree for the end behavior.`
      ],
      sol: `<p>Leading term: ${M((a.eq(1) ? '' : a.eq(-1) ? '-' : a.tex() + '\\cdot ') + pieces.join('\\cdot ') + ' = ' + ltTex)}</p><p>Degree ${deg}.</p><p>${endSentence(deg, sign)}</p>`
    };
  }
}

/* 3. end behavior from a graph */
function genGraphEnd() {
  const { roots, a } = genShape({ minDeg: 2, maxDeg: 5 });
  const deg = roots.reduce((s, o) => s + o.m, 0), sign = a.sign();
  const opts2 = (x, y) => [{ v: x, html: x }, { v: y, html: y }];
  const parity = deg % 2 ? 'odd' : 'even', sg = sign > 0 ? 'positive' : 'negative';
  return {
    prompt: 'Look at the graph. Choose the degree type and the sign of the leading coefficient a, then describe the end behavior.',
    graph: graphSVG(rootsFn(roots, a)),
    parts: [
      { key: 'par', label: 'Degree', kind: 'choice', options: opts2('even', 'odd'), ans: parity, check: v => v === parity ? OK : no('Look at the two arrows. Pointing the same way means even; opposite ways means odd.') },
      { key: 'sg', label: 'a is', kind: 'choice', options: opts2('positive', 'negative'), ans: sg, check: v => v === sg ? OK : no('Look at the right end only. Up means a is positive; down means a is negative.') },
      ...endParts(deg, sign)
    ],
    hints: ['Ignore the middle of the graph. Only the two arrows matter here.', 'Arrows pointing the same way (both up or both down) mean an even degree. Opposite ways mean odd.', 'The right arrow tells you the sign of a: up for positive, down for negative.'],
    sol: `<p>The left end goes ${endsOf(deg, sign).left === '+' ? 'up' : 'down'} and the right end goes ${sign > 0 ? 'up' : 'down'}, so the degree is ${parity} and a is ${sg}.</p><p>As ${M('x \\to -\\infty')}, ${M('y \\to ' + endTex(endsOf(deg, sign).left))}, and as ${M('x \\to \\infty')}, ${M('y \\to ' + endTex(endsOf(deg, sign).right))}.</p><p class="small">(One graph that looks like this: ${M('y = ' + Ftex(shapeF(roots, a)))}.)</p>`
  };
}

/* 4. intercepts, then pick the graph */
function behavior(m) { return m === 1 ? 'crosses' : m === 2 ? 'bounces (touches and turns around)' : 'flattens out as it crosses'; }
function genMatch() {
  for (;;) {
    const { roots, a } = genShape({ minDeg: 2, maxDeg: 5, extra: (rs, a) => { const y0 = rootsFn(rs, a)(0); return Math.abs(y0) <= 9.5 && Math.abs(y0 - Math.round(y0)) < 1e-9; } });
    const fn = rootsFn(roots, a);
    const singles = roots.filter(o => o.m === 1);
    let F = shapeF(roots, a), grouped = false;
    if (singles.length >= 2 && R.r() < 0.3) {
      const [u, w] = R.shuffle(singles).slice(0, 2);
      const fs = []; let placed = false;
      for (const o of roots) { if (o === u || o === w) { if (!placed) { fs.push({ f: quadF(u.r, w.r), m: 1 }); placed = true; } } else fs.push({ f: lin(1, -o.r), m: o.m }); }
      F = Fx(a, fs); grouped = true;
    }
    // distractors
    const cands = [
      { roots, a: a.neg(), why: 'That graph has the right zeros but the ends point the wrong way. Check the sign of the leading coefficient.' },
      { roots: roots.map(o => ({ r: -o.r, m: o.m })).sort((u, v) => u.r - v.r), a: a.mul(Math.pow(-1, roots.reduce((s, o) => s + o.m, 0))), why: 'Check the zeros. The factor (x + 3) gives x = −3, not x = 3.' }
    ];
    const m2 = roots.find(o => o.m === 2), m1 = roots.find(o => o.m === 1);
    if (m2 && m1) cands.push({ roots: roots.map(o => o === m2 ? { r: o.r, m: 1 } : o === m1 ? { r: o.r, m: 2 } : o), a, why: 'Look at what happens at each zero. An odd power crosses the x-axis; a squared factor bounces.' });
    else if (m1) cands.push({ roots: roots.map(o => o === m1 ? { r: o.r, m: o.m + 1 } : o), a: null, why: 'Look at what happens at each zero. An odd power crosses the x-axis; a squared factor bounces.' });
    const m3 = roots.find(o => o.m === 3);
    if (m3) cands.push({ roots: roots.map(o => o === m3 ? { r: o.r, m: 1 } : o), a: null, why: 'A cubed factor flattens out as it crosses. Look closely at each zero.' });
    cands.push({ roots: cands[1].roots, a: cands[1].a.neg(), why: 'Check the zeros (signs inside the factors) and the end behavior.' });
    const fns = [fn], opts = [];
    for (const c of cands) {
      let aa = c.a;
      if (!aa) { const d = c.roots.reduce((s, o) => s + o.m, 0); const want = endsOf(d, 1).right === endsOf(roots.reduce((s, o) => s + o.m, 0), a.sign()).right ? 1 : -1; aa = fitA(c.roots, want); if (!aa) continue; }
      const g = rootsFn(c.roots, aa);
      if (!curveFits(g, c.roots.map(o => o.r))) continue;
      if (fns.some(h => TESTX.concat([-4.5, 4.5, 0]).every(x => Math.abs(h(x) - g(x)) < 0.6))) continue;
      fns.push(g); opts.push({ fn: g, why: c.why });
      if (opts.length === 3) break;
    }
    if (opts.length < 3) continue;
    const all = R.shuffle([{ fn, why: null }, ...opts]);
    const letters = ['A', 'B', 'C', 'D'];
    const correct = letters[all.findIndex(o => o.why === null)];
    const name = R.pick(FNAMES);
    const y0 = roots.reduce((s, { r, m }) => s.mul(new Q(Math.pow(-r, m))), a);
    const zeros = roots.map(o => o.r);
    const zeroLine = roots.map(o => `${M('x = ' + o.r)} ${o.m === 1 ? '' : '(power ' + o.m + ') '}${behavior(o.m)}`).join('; ');
    const deg = roots.reduce((s, o) => s + o.m, 0);
    return {
      prompt: `${grouped ? 'Factor completely, then find' : 'Find'} the intercepts and choose the graph.${MD(name + '(x) = ' + Ftex(F))}`,
      parts: [
        { key: 'xi', label: 'x-intercepts', hint: 'x-values, separated by commas', kind: 'list', ans: zeros.join(', '), check: listCheck(zeros) },
        { key: 'yi', label: 'y-intercept', hint: 'the y-value', kind: 'num', ans: y0.txt(), check: numCheck(y0.v, 'Find ' + name + '(0): put 0 in for x in every factor and multiply. Don\'t forget the number in front.') },
        { key: 'gr', label: 'Which graph?', kind: 'graphs', options: all.map((o, i) => ({ v: letters[i], html: graphSVG(o.fn, { small: true }) })), ans: correct,
          check: v => v === correct ? OK : no(all[letters.indexOf(v)].why) }
      ],
      hints: [
        `${grouped ? 'Factor the quadratic piece first. Then set' : 'Set'} each factor equal to 0 to get the x-intercepts.`,
        `The y-intercept is ${M(name + '(0)')}. Put 0 in for x everywhere.`,
        'At each zero: an odd power crosses, power 2 bounces, power 3 flattens as it crosses. Then check the end behavior to pick the graph.'
      ],
      sol: `${grouped ? `<p>Factored: ${M(name + '(x) = ' + Ftex(shapeF(roots, a)))}</p>` : ''}<p>Zeros: ${zeroLine}.</p><p>y-intercept: ${M(name + '(0) = ' + y0.tex())}</p><p>Degree ${deg}. ${endSentence(deg, a.sign())}</p><p>The answer is graph ${correct}.</p>${graphSVG(fn, { dots: zeros.map(r => [r, 0]).concat([[0, y0.v]]) })}`
    };
  }
}

/* 5. write the equation from a graph */
function genWrite() {
  for (;;) {
    const { roots, a } = genShape({ minDeg: 3, maxDeg: 5, avoidZero: true, extra: (rs, a) => { const b = rootsFn(rs, a)(0); return Math.abs(b - Math.round(b)) < 1e-9 && Math.round(b) !== 0 && Math.abs(b) <= 9; } });
    const fn = rootsFn(roots, a), b = Math.round(fn(0));
    const F = shapeF(roots, a), K = roots.reduce((s, { r, m }) => s * Math.pow(-r, m), 1);
    const bare = Fx(1, F.fs);
    return {
      prompt: `Write an equation for the polynomial in the graph. Type it in factored form, like ${M('-\\frac{1}{3}(x+2)^{2}(x-1)')}.`,
      graph: graphSVG(fn, { dots: roots.map(o => [o.r, 0]).concat([[0, b]]), labels: [[0, b, `(0, ${fmtNum(b)})`]] }),
      parts: [{ key: 'eq', label: 'f(x) =', kind: 'expr', ph: 'e.g. -1/2(x+1)^2(x-3)', ans: Ftxt(F), check: exprCheck(fn, (n, f) => {
        const ratio = TESTX.map(x => f(x) / fn(x));
        if (ratio.every(r => isFinite(r) && Math.abs(r - ratio[0]) < 1e-6 * Math.max(1, Math.abs(ratio[0])))) return `Your zeros and powers look right, but the stretch factor a is off. Use the point (0, ${fmtNum(b)}) to solve for a.`;
        if (roots.every(o => Math.abs(f(o.r)) < 1e-6)) return 'Your zeros are right. Check the powers: does the graph cross (power 1), bounce (power 2), or flatten (power 3) at each zero?';
        return 'Check your factors. An x-intercept at x = −2 gives the factor (x + 2).';
      }) }],
      hints: [
        'Each x-intercept r gives a factor (x − r). If the graph crosses there, use power 1. If it bounces, use power 2. If it flattens as it crosses, use power 3.',
        `Write ${M('f(x) = a' + Ftex(bare))}. Then use the y-intercept to find a.`,
        `Put in x = 0: ${M('a \\cdot (' + K + ') = ' + b)}. Solve for a.`
      ],
      sol: `<p>Zeros: ${roots.map(o => `${M('x = ' + o.r)} ${behavior(o.m)}`).join('; ')}.</p><p>So ${M('f(x) = a' + Ftex(bare))}.</p><p>At x = 0: ${M('a \\cdot (' + K + ') = ' + b)}, so ${M('a = ' + a.tex())}.</p><p>${M('f(x) = ' + Ftex(F))}</p>`
    };
  }
}

/* 6 & 7. factoring builders */
function buildFactor(subs) {
  const sub = R.pick(subs);
  let F, steps, hint2;
  const X = n => ({ f: lin(1, 0), m: n });
  const L = (p, q, m = 1) => ({ f: lin(p, q), m });
  const mono = (k, n) => (k === 1 ? '' : k) + (n === 0 ? '' : n === 1 ? 'x' : 'x^{' + n + '}');
  switch (sub) {
    case 'ac': {
      let p, q, r, s;
      do { p = R.int(1, 4); r = R.int(2, 5); q = R.nz(-7, 7); s = R.nz(-7, 7); } while (gcd(p, q) !== 1 || gcd(r, s) !== 1 || p * s + q * r === 0 || (p === r && q === s) || Math.abs(p * r * q * s) > 120);
      F = Fx(1, [L(p, q), L(r, s)]);
      const A = p * r, B = p * s + q * r, C = q * s;
      const split = polyTex([new Q(0), new Q(p * s), new Q(A)]) + termTex(new Q(q * r), 1, false) + termTex(new Q(C), 0, false);
      const g1 = mono(p, 1), qq = q === 1 ? ' + ' : q === -1 ? ' - ' : (q < 0 ? ' - ' + -q : ' + ' + q);
      steps = [`${M('a \\cdot c = ' + A + '\\cdot ' + (C < 0 ? '(' + C + ')' : C) + ' = ' + A * C)}. Two numbers that multiply to ${A * C} and add to ${B}: ${p * s} and ${q * r}.`,
        `Split the middle term: ${M(split)}`,
        `Group: ${M(g1 + lin(r, s).tex + qq + lin(r, s).tex)}`];
      hint2 = `The leading coefficient isn't 1, so use the ac method. Find two numbers that multiply to ${M('a \\cdot c')} and add to ${M('b')}.`;
      break;
    }
    case 'gcfdos': {
      const k = R.int(2, 6), m = R.int(1, 6);
      F = Fx(k, [X(1), L(1, -m), L(1, m)]);
      steps = [`GCF: ${M(mono(k, 1) + '(x^{2} - ' + m * m + ')')}`, `Difference of squares: ${M('x^{2} - ' + m * m + ' = (x - ' + m + ')(x + ' + m + ')')}`];
      hint2 = 'After the GCF, look for a difference of squares: A² − B² = (A − B)(A + B).';
      break;
    }
    case 'dos': {
      let p, q; do { p = R.int(2, 7); q = R.int(1, 9); } while (gcd(p, q) !== 1);
      F = Fx(1, [L(p, -q), L(p, q)]);
      steps = [`It's a difference of squares: ${M('(' + p + 'x)^{2} - ' + q + '^{2}')}`];
      hint2 = 'Two perfect squares with a minus sign between them: A² − B² = (A − B)(A + B).';
      break;
    }
    case 'group': {
      let p, r; do { p = R.pick([1, 1, 2, 3]); r = R.nz(-6, 6); } while (gcd(p, r) !== 1);
      const m = R.int(1, 5);
      F = Fx(1, [L(p, -r), L(1, -m), L(1, m)]);
      const base = lin(p, -r).tex;
      steps = [`Group the first two terms and the last two: ${M('x^{2}' + base + ' - ' + (m * m === 1 ? '' : m * m) + base)}`, `Factor out ${M(base)}: ${M(base + '(x^{2} - ' + m * m + ')')}`, `Difference of squares: ${M('x^{2} - ' + m * m + ' = (x - ' + m + ')(x + ' + m + ')')}`];
      hint2 = 'Four terms means grouping. Factor the first two terms, then the last two, and look for a matching binomial.';
      break;
    }
    case 'gcfsq': {
      const k = R.int(2, 5), n = R.pick([1, 2]), m = R.nz(-5, 5);
      F = Fx(k, [X(n), L(1, m, false)].map((o, i) => i === 1 ? { f: o.f, m: 2 } : o));
      const tri = polyTex([new Q(m * m), new Q(2 * m), new Q(1)]);
      steps = [`GCF: ${M(mono(k, n) + '(' + tri + ')')}`, `The trinomial is a perfect square: ${M(tri + ' = ' + lin(1, m).tex + '^{2}')}`];
      hint2 = 'After the GCF, the trinomial left over factors into two matching binomials, so it\'s a perfect square.';
      break;
    }
    case 'gcfdos2': {
      const k = R.int(2, 5), m = R.int(2, 7);
      F = Fx(k, [L(1, -m), L(1, m)]);
      steps = [`GCF: ${M(k + '(x^{2} - ' + m * m + ')')}`, `Difference of squares: ${M('x^{2} - ' + m * m + ' = (x - ' + m + ')(x + ' + m + ')')}`];
      hint2 = 'After the GCF, look for a difference of squares: A² − B² = (A − B)(A + B).';
      break;
    }
    case 'tri': case 'gcftri2': {
      const k = sub === 'tri' ? 1 : R.int(2, 4);
      let r, t; do { r = R.nz(-8, 8); t = R.nz(-8, 8); } while (r === t || r === -t);
      F = Fx(k, [L(1, -r), L(1, -t)]);
      const tri = polyTex([new Q(r * t), new Q(-(r + t)), new Q(1)]);
      steps = [...(k > 1 ? [`GCF: ${M(k + '(' + tri + ')')}`] : []), `Two numbers that multiply to ${r * t} and add to ${-(r + t)}: ${-r} and ${-t}.`];
      hint2 = k > 1 ? 'Pull out the GCF, then find two numbers that multiply to c and add to b.' : 'Find two numbers that multiply to c and add to b.';
      break;
    }
    case 'gcftri': {
      const k = R.pick([1, 2, 3, 4, 5]), n = R.pick([1, 2]);
      let r, s; do { r = R.nz(-6, 6); s = R.nz(-6, 6); } while (r === s || r === -s);
      F = Fx(k, [X(n), L(1, -r), L(1, -s)]);
      const tri = polyTex([new Q(r * s), new Q(-(r + s)), new Q(1)]);
      steps = [`GCF: ${M(mono(k, n) + '(' + tri + ')')}`, `Two numbers that multiply to ${r * s} and add to ${-(r + s)}: ${-r} and ${-s}.`];
      hint2 = 'After the GCF, factor the trinomial: two numbers that multiply to c and add to b.';
      break;
    }
  }
  return { sub, F, poly: Fexpand(F), steps, hint2 };
}
function genFactor() {
  const B = buildFactor(['ac', 'gcfdos', 'dos', 'group', 'gcfsq', 'gcftri']);
  const fn = x => P.ev(B.poly, x);
  return {
    prompt: `Factor completely.${MD(polyTex(B.poly))}`,
    parts: [{ key: 'fac', label: 'Factored', kind: 'expr', ph: 'e.g. 3x(x-2)(x+2)', ans: Ftxt(B.F), check: v => {
      let n; try { n = parseExpr(v); } catch (e) { return no(e); }
      if (!sameFn(x => evalN(n, x), fn)) return no('That doesn\'t multiply back out to the original. Check your signs and numbers.');
      const issue = factoredIssue(n);
      return issue ? no('Close! It\'s equivalent, but not factored completely. ' + issue) : OK;
    } }],
    hints: ['Step 1, always: is there a GCF? Pull it out first.', B.hint2, 'Check every factor when you\'re done. Can any of them still be factored? x² − 9 can!'],
    sol: `<ol>${B.steps.map(s => `<li>${s}</li>`).join('')}</ol><p>${M(polyTex(B.poly) + ' = ' + Ftex(B.F))}</p>`
  };
}
function genSolve() {
  const B = buildFactor(['ac', 'gcftri', 'group', 'gcfdos', 'gcftri', 'ac']);
  const roots = distinctRootVals(B.F);
  const hasZero = roots.some(r => r.isZero());
  return {
    prompt: `Solve by factoring.${MD(polyTex(B.poly) + ' = 0')}`,
    parts: [{ key: 'sol', label: 'x =', hint: 'all solutions, separated by commas', kind: 'list', ans: roots.map(r => r.txt()).join(', '),
      check: listCheck(roots.map(r => r.v), (S, T, hit, wrong) => hasZero && !S.some(s => Math.abs(s) < 1e-9) && !wrong.length ? 'You\'re missing a solution. When you factor out x, the factor x = 0 gives a solution too. Never divide both sides by x.' : null) }],
    hints: ['Get 0 on one side (it already is), then factor completely. Start with a GCF.', B.hint2, 'Set each factor equal to 0. A factor of x gives x = 0, and a factor like (3x + 2) gives x = −2/3.'],
    sol: `<ol>${B.steps.map(s => `<li>${s}</li>`).join('')}</ol><p>${M(Ftex(B.F) + ' = 0')}</p><p>${M('x = ' + roots.map(r => r.tex()).join(',\\ '))}</p>`
  };
}

/* 8. polynomial inequalities */
function genIneq(subs) {
  for (;;) {
    const sub = R.pick(subs || ['quad', 'cubic', 'double', 'gcfcubic']);
    let F, showExpanded = false;
    if (sub === 'quad') { let r1, r2; do { r1 = R.int(-6, 6); r2 = R.int(-6, 6); } while (r1 >= r2 || r1 === -r2 && R.r() < 0.5); F = Fx(1, [{ f: lin(1, -r1), m: 1 }, { f: lin(1, -r2), m: 1 }]); showExpanded = true; }
    else if (sub === 'cubic') { const rs = R.shuffle([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b); F = Fx(1, rs.map(r => ({ f: lin(1, -r), m: 1 }))); }
    else if (sub === 'double') { const [r, s] = R.shuffle([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 2); F = Fx(1, R.shuffle([{ f: lin(1, -r), m: 1 }, { f: lin(1, -s), m: 2 }])); }
    else { const m = R.int(1, 5); F = Fx(1, [{ f: lin(1, 0), m: 1 }, { f: lin(1, -m), m: 1 }, { f: lin(1, m), m: 1 }]); showExpanded = true; }
    const ops = [['<', '<', true, -1], ['>', '>', true, 1], ['\\le', '≤', false, -1], ['\\ge', '≥', false, 1]];
    const [opTex, opTxt, strict, want] = R.pick(ops);
    const fn = Ffn(F), rv = distinctRootVals(F).map(r => r.v);
    const bounds = [-Infinity, ...rv, Infinity];
    const good = bounds.slice(0, -1).map((lo, i) => { const hi = bounds[i + 1]; const mid = !isFinite(lo) ? hi - 1 : !isFinite(hi) ? lo + 1 : (lo + hi) / 2; return fn(mid) * want > 0; });
    const ivs = []; let cur = null, bad = false;
    for (let i = 0; i < good.length; i++) {
      const lo = bounds[i], hi = bounds[i + 1];
      if (good[i]) {
        if (cur && !strict && cur.hi === lo) cur.hi = hi; else { cur = { lo, hi, loC: !strict && isFinite(lo), hiC: false }; ivs.push(cur); }
        cur.hiC = !strict && isFinite(hi);
      } else if (!strict && isFinite(hi) && !(good[i + 1])) bad = true; // isolated point
    }
    if (bad || !ivs.length) continue;
    if (ivs.length === 1 && ivs[0].lo === -Infinity && ivs[0].hi === Infinity) continue;
    const lhs = showExpanded ? polyTex(Fexpand(F)) : Ftex(F);
    return {
      prompt: `Solve. Write your answer in interval notation.${MD(lhs + ' ' + opTex + ' 0')}`,
      parts: [{ key: 'iv', label: 'Answer', kind: 'interval', ans: ivTxt(ivs), check: ineqCheck(ivs, rv) }],
      hints: [
        `${showExpanded ? 'Factor first. Then find' : 'Find'} the zeros and mark them on a number line. They split the line into regions.`,
        'In each region the polynomial is either all positive or all negative. Test one number from each region (or use the end behavior and cross/bounce).',
        `${want < 0 ? '< 0 means negative, below the x-axis.' : '> 0 means positive, above the x-axis.'} ${strict ? 'The zeros are not included, so use ( ).' : '"Or equal to" includes the zeros, so use [ ] at them.'} ∞ always gets ( ).`
      ],
      sol: `${showExpanded ? `<p>Factor: ${M(Ftex(F) + ' ' + opTex + ' 0')}</p>` : ''}<p>Zeros: ${M('x = ' + rv.map(v => new QD(v).tex()).join(',\\ '))}. Sign chart:</p>${signChart(fn, rv)}<p>We want where it is ${want < 0 ? 'negative' : 'positive'}${strict ? '' : ' or zero'}:</p><p>${M(ivTex(ivs))}</p>`
    };
  }
}

const POLY_TYPES = [
  { id: 'p-std-end', name: 'Degree & end behavior', sub: 'from standard form', ref: 'HW 4 #1–4', gen: genStdEnd },
  { id: 'p-fac-end', name: 'Leading term & end behavior', sub: 'from factored form', ref: 'HW 4 #5–7', gen: genFacEnd },
  { id: 'p-graph-end', name: 'End behavior from a graph', sub: 'even/odd, sign of a', ref: 'HW 4 #8–9', gen: genGraphEnd },
  { id: 'p-match', name: 'Intercepts & graphing', sub: 'zeros, y-intercept, pick the graph', ref: 'HW 4 #10–15', gen: genMatch },
  { id: 'p-write', name: 'Write the equation', sub: 'from a graph', ref: 'HW 4 #16–17', gen: genWrite },
  { id: 'p-factor', name: 'Factor completely', sub: 'GCF, ac method, grouping, squares', ref: 'HW 4 #21–28', gen: genFactor },
  { id: 'p-solve', name: 'Solve by factoring', sub: 'find all solutions', ref: 'HW 4 #29–30', gen: genSolve },
  { id: 'p-ineq', name: 'Polynomial inequalities', sub: 'interval notation', ref: 'HW 4 #18–20', gen: () => genIneq() }
];



addTypes(POLY_TYPES);
