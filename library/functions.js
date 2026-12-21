/* =================== Library: functions & transformations =================== */
/* ---------- 1. one function, three ways ---------- */
function genFRep() {
  for (;;) {
    const P = mkF('par', R.pick([1, -1, 2, -2]), R.int(-3, 3), R.int(-3, 6));
    const Pfn = P.fn, txs = [-3, -2, -1, 0, 1, 2, 3], tys = txs.map(() => R.int(-4, 5));
    const Qf = x => { const i = txs.indexOf(x); return i < 0 ? NaN : tys[i]; };
    const vx = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], vy = [R.int(-3, 3)];
    for (let i = 1; i < vx.length; i++) vy.push(Math.max(-4, Math.min(4, vy[i - 1] + R.pick([-2, -1, -1, 0, 1, 1, 2]))));
    if (vy.some((y, i) => i && y * vy[i - 1] < 0)) continue;
    const Rf = x => { const i = vx.indexOf(x); return i < 0 ? NaN : vy[i]; };
    const nm = R.pick([['P', 'Q', 'R'], ['F', 'G', 'H']]), [p, q, r] = nm;
    const levels = [...new Set(vy)].filter(k => vy.every((y, i) => !i || ((y - k) * (vy[i - 1] - k) >= 0 && !(y === k && vy[i - 1] === k)))).map(k => ({ k, xs: vx.filter((x, i) => vy[i] === k) })).filter(o => o.xs.length >= 2);
    if (!levels.length) continue;
    const lev = R.pick(levels);
    const n1 = R.pick(txs), n2 = R.pick(txs), cands = vx.filter(x => txs.includes(Rf(x)));
    if (!cands.length) continue;
    const n3 = R.pick(cands), inner = Rf(n3), v1 = Pfn(n1) + Qf(n1), v2 = Rf(n2) - Qf(n2), v3 = Qf(inner);
    if (new Set([v1, v2, v3]).size < 3) continue;
    const tbl = `<table class="vt"><tr><th>x</th>${txs.map(x => `<td>${fmtNum(x)}</td>`).join('')}</tr><tr><th>${q}(x)</th>${tys.map(y => `<td>${fmtNum(y)}</td>`).join('')}</tr></table>`;
    const lbl = s => M(s.replace(/-(\d)/g, '-$1'));
    return {
      prompt: `<p>${p} is an equation, ${q} is a table, and ${r} is the graph.</p>${MD(p + '(x) = ' + P.tex)}${tbl}`,
      graph: plotSVG({ runs: [{ pts: vx.map((x, i) => [x, vy[i]]), sa: false, ea: false }], dots: [{ x: -5, y: vy[0] }, { x: 5, y: vy[10] }] }),
      parts: [
        { key: 'a', label: lbl(`(${p} + ${q})(${n1})`), kind: 'num', ans: String(v1), check: numCheck(v1, x => Math.abs(x - Pfn(n1)) < 1e-9 || Math.abs(x - Qf(n1)) < 1e-9 ? `Find both ${p}(${n1}) and ${q}(${n1}), then add them.` : `${p}(${n1}): put ${n1} into the equation (square before you multiply). ${q}(${n1}): read the table.`) },
        { key: 'b', label: lbl(`(${r} - ${q})(${n2})`), kind: 'num', ans: String(v2), check: numCheck(v2, x => Math.abs(x + v2) < 1e-9 ? `Order matters: it's ${r}(${n2}) minus ${q}(${n2}).` : `Read ${r}(${n2}) from the graph (go to x = ${n2}, find the height) and ${q}(${n2}) from the table.`) },
        { key: 'c', label: lbl(`${q}(${r}(${n3}))`), kind: 'num', ans: String(v3), check: numCheck(v3, x => Math.abs(x - inner) < 1e-9 ? `That's ${r}(${n3}). Now use it as the input to ${q}.` : `Work inside out: find ${r}(${n3}) on the graph first, then look that up in the table.`) },
        { key: 'd', label: `All x where ${lbl(r + '(x) = ' + lev.k)}`, kind: 'list', ans: lev.xs.join(', '), check: listCheck(lev.xs, (S, T, hit) => hit < T.length && !S.some(s => !T.includes(s)) ? `There are more. Find every point on the graph at height ${lev.k}.` : null) }
      ],
      hints: [`Each letter is a function. ${p}(2) means "put 2 into the equation", ${q}(2) means "find 2 in the top row of the table", and ${r}(2) means "find the height of the graph at x = 2".`, `${M('(' + p + ' + ' + q + ')(n)')} means ${M(p + '(n) + ' + q + '(n)')}. Find each one separately.`, `For ${M(q + '(' + r + '(' + n3 + '))')}, work inside out. For "all x where ${r}(x) = ${lev.k}", draw a horizontal line at y = ${lev.k} and list every x where it touches the graph.`],
      sol: `<p>${M(p + '(' + n1 + ') = ' + Pfn(n1) + ',\\ ' + q + '(' + n1 + ') = ' + Qf(n1))}, so ${M('(' + p + ' + ' + q + ')(' + n1 + ') = ' + v1)}</p><p>${M(r + '(' + n2 + ') = ' + Rf(n2) + ',\\ ' + q + '(' + n2 + ') = ' + Qf(n2))}, so ${M('(' + r + ' - ' + q + ')(' + n2 + ') = ' + v2)}</p><p>${M(r + '(' + n3 + ') = ' + inner)}, then ${M(q + '(' + inner + ') = ' + v3)}</p><p>${M(r + '(x) = ' + lev.k)} at ${M('x = ' + lev.xs.join(',\\ '))}</p>`
    };
  }
}

/* ---------- 2. operations and composition ---------- */
function genFOps() {
  for (;;) {
    const a = R.nz(-4, 4), b = R.nz(-6, 6), c = R.nz(-6, 6);
    const gRev = R.r() < 0.6, d = gRev ? -1 : R.pick([2, 3, -2]), gc = gRev ? c : R.nz(-5, 5);
    const f = x => a * x + b, g = x => d * x + gc;
    const fT = polyTex([new Q(b), new Q(a)]), gT = gRev ? (c + ' - x') : polyTex([new Q(gc), new Q(d)]);
    const n1 = R.int(-3, 4), n2 = R.int(-3, 4);
    if (g(n2) === 0 || f(n2) % g(n2) !== 0 && R.r() < 0.6) continue;
    const v1 = g(f(n1)), v2 = new Q(f(n2), g(n2));
    const sym = R.pick(['gf', 'fg', 'minus']);
    let symLabel, target, sp, symMsg;
    if (sym === 'gf') { sp = [new Q(d * b + gc), new Q(d * a)]; symLabel = 'g(f(x))'; symMsg = (n, F) => sameFn(F, x => f(g(x))) ? 'That\'s f(g(x)). For g(f(x)), put the whole f(x) into g.' : 'Replace the x in g with the whole expression for f(x), in parentheses, then simplify.'; }
    else if (sym === 'fg') { sp = [new Q(a * gc + b), new Q(a * d)]; symLabel = 'f(g(x))'; symMsg = (n, F) => sameFn(F, x => g(f(x))) ? 'That\'s g(f(x)). For f(g(x)), put the whole g(x) into f.' : 'Replace the x in f with the whole expression for g(x), in parentheses, then distribute.'; }
    else { sp = [new Q(b - gc), new Q(a - d)]; symLabel = '(f - g)(x)'; symMsg = () => 'Put g(x) in parentheses and distribute the negative to every term.'; }
    target = x => P.ev(sp, x);
    return {
      prompt: `Let ${M('f(x) = ' + fT)} and ${M('g(x) = ' + gT)}.`,
      parts: [
        { key: 'a', label: M('g(f(' + n1 + '))'), kind: 'num', ans: String(v1), check: numCheck(v1, x => Math.abs(x - f(n1)) < 1e-9 ? `That's f(${n1}). Now put it into g.` : Math.abs(x - f(g(n1))) < 1e-9 ? 'That\'s f(g(' + n1 + ')). Start with the inside function, f.' : `Work inside out: f(${n1}) first, then g of that.`) },
        { key: 'b', label: M('\\left(\\frac{f}{g}\\right)(' + n2 + ')'), kind: 'num', ans: v2.txt(), check: numCheck(v2.v, `Find f(${n2}) and g(${n2}), then divide. A fraction is fine.`) },
        { key: 'c', label: M(symLabel), kind: 'expr', ph: 'e.g. 7 - 3x', ans: polyTxt(sp), check: exprCheck(target, symMsg) }
      ],
      hints: ['Numbers first: g(f(2)) means find f(2), then put that answer into g.', `${M('\\left(\\frac{f}{g}\\right)(n)')} means ${M('\\frac{f(n)}{g(n)}')}.`, `For ${M(symLabel)}, substitute the whole expression in parentheses${sym === 'minus' ? ' and distribute the negative' : ''}, then combine like terms.`],
      sol: `<p>${M('f(' + n1 + ') = ' + f(n1))}, so ${M('g(f(' + n1 + ')) = g(' + f(n1) + ') = ' + v1)}</p><p>${M('\\left(\\frac{f}{g}\\right)(' + n2 + ') = \\frac{' + f(n2) + '}{' + g(n2) + '} = ' + v2.tex())}</p><p>${M(symLabel + ' = ' + (sym === 'gf' ? (gRev ? c + ' - (' + fT + ')' : d + '(' + fT + ')' + (gc < 0 ? ' - ' + -gc : ' + ' + gc)) : sym === 'fg' ? a + '(' + gT + ')' + (b < 0 ? ' - ' + -b : ' + ' + b) : '(' + fT + ') - (' + gT + ')') + ' = ' + polyTex(sp))}</p>`
    };
  }
}

/* ---------- 3. function or not ---------- */
function fonItems() {
  const pairsItem = () => {
    const yes = R.r() < 0.5; let xs;
    do { xs = [R.int(-5, 6), R.int(-5, 6), R.int(-5, 6), R.int(-5, 6)]; } while (new Set(xs).size !== (yes ? 4 : 3));
    const ys = xs.map(() => R.int(-4, 6));
    if (!yes) { const i = xs.findIndex((x, j) => xs.indexOf(x) !== j), j = xs.indexOf(xs[i]); if (ys[i] === ys[j]) ys[i] = ys[j] + R.pick([-3, 2, 4]); }
    else if (R.r() < 0.6) { ys[2] = ys[0]; }
    return { html: `<div class="pairs">{ ${xs.map((x, i) => M('(' + x + ', ' + ys[i] + ')')).join(', ')} }</div>`, yes, why: yes ? 'Each x appears only once, so it\'s a function. Repeated y-values are fine.' : `x = ${xs.find((x, j) => xs.indexOf(x) !== j)} goes to two different y-values, so it's not a function.` };
  };
  const P = (fx, fy, t0, t1, sa = false, ea = false) => { const pts = []; for (let i = 0; i <= 300; i++) { const t = t0 + (t1 - t0) * i / 300; pts.push([fx(t), fy(t)]); } return { pts, sa, ea }; };
  const F = (fn, a = -Infinity, b = Infinity) => fnRun(fn, a, b);
  const graphsYes = [
    () => ({ runs: [F(x => x < 0 ? 0.08 * x ** 3 + 2 : 2 * Math.cos(x))] }),
    () => ({ runs: [F(x => 0.5 * (x - 1) ** 2 - 4)] }),
    () => ({ runs: [F(x => -Math.abs(x + 2) + 3)] }),
    () => ({ runs: [F(x => 0.1 * x ** 3 - x)] }),
    () => ({ runs: [F(x => -Math.sqrt(Math.max(0, 25 - x * x)), -5, 5)], dots: [{ x: -5, y: 0 }, { x: 5, y: 0 }] }),
    () => ({ runs: [F(x => 2 * Math.sin(x) + 1)] })
  ];
  const graphsNo = [
    () => ({ runs: [P(t => 0.5 * t * t - 3, t => t, -4.2, 4.2, true, true)] }),
    () => ({ runs: [P(t => 5 * Math.cos(t), t => 3.5 * Math.sin(t), 0, 2 * Math.PI)] }),
    () => ({ runs: [P(t => 3 * Math.sin(t) + 1, t => t, -6, 6, true, true)] }),
    () => ({ runs: [P(t => 0.15 * t ** 3 - t, t => t, -5, 5, true, true)] }),
    () => ({ runs: [P(t => t, t => t * 0.6, -8, 8, true, true), P(t => t, t => -t * 0.6, -8, 8, true, true)] }),
    () => ({ runs: [P(t => Math.abs(t) - 3, t => t, -6, 6, true, true)] }),
    () => ({ runs: [P(() => 3, t => t, -6, 6, true, true)] })
  ];
  const eqYes = ['y = -\\sqrt{25 - x^{2}}', 'y = \\sqrt{16 - x^{2}}', 'y = x^{2} - 4', 'y = |x + 1|', 'y = 3', 'y = \\sqrt{x + 2}', 'y = x^{3}'];
  const eqNo = ['x^{2} + y^{2} = 49', 'x^{2} + y^{2} = 16', '(x - 1)^{2} + (y + 2)^{2} = 9', '(x + 3)^{2} + y^{2} = 25', 'x = 3', 'x = -2'];
  const graphItem = () => { const yes = R.r() < 0.5; return { html: plotSVG({ ...R.pick(yes ? graphsYes : graphsNo)(), small: true }), yes, why: yes ? 'Every vertical line hits it at most once, so it\'s a function.' : 'Some vertical line crosses it more than once, so it\'s not a function.' }; };
  const eqItem = () => { const yes = R.r() < 0.5, e = R.pick(yes ? eqYes : eqNo); return { html: MD(e), yes, why: yes ? 'Each x gives only one y. (A square root with no ± gives one value.)' : (/^x = /.test(e) ? 'A vertical line: one x-value with every y-value, so it\'s not a function.' : 'It\'s a circle. Most x-values give two y-values (one on top, one on the bottom), so it\'s not a function.') }; };
  return R.shuffle([pairsItem(), graphItem(), R.r() < 0.5 ? eqItem() : graphItem()]);
}
function genFON() {
  const items = fonItems(), L = ['a', 'b', 'c'];
  const yn = [{ v: 'yes', html: 'Yes' }, { v: 'no', html: 'No' }];
  return {
    prompt: `<p>Is each one a function?</p><div class="fon">${items.map((it, i) => `<div class="fc"><b>${L[i]}.</b>${it.html}</div>`).join('')}</div>`,
    parts: items.map((it, i) => ({ key: L[i], label: L[i] + '.', kind: 'choice', options: yn, ans: it.yes ? 'yes' : 'no', check: v => (v === 'yes') === it.yes ? OK : no(it.why) })),
    hints: ['A function gives each input (x) exactly one output (y).', 'Ordered pairs: look for an x-value that shows up twice with different y-values. Graphs: use the vertical line test.', 'Equations: try to solve for y. If you get a ±, one x gives two y-values.'],
    sol: items.map((it, i) => `<p><b>${L[i]}.</b> ${it.yes ? 'Yes' : 'No'}. ${it.why}</p>`).join('')
  };
}

/* ---------- 4. domain and range from a graph ---------- */
function genDR() {
  for (;;) {
    const kind = R.pick(['poly', 'poly', 'par', 'ray']);
    let runs, dots = [], dom, rng;
    if (kind === 'poly') {
      const a = R.int(-6, -1), m = R.int(a + 2, 3), b = R.int(m + 2, 7);
      const y1 = R.int(-5, 5), y2 = R.int(-4, 4); if (y1 === y2) continue;
      const vee = R.r() < 0.4, y3 = vee ? R.int(-4, 5) : y2; if (vee && (y3 === y2)) continue;
      const lc = R.r() < 0.5, rc = R.r() < 0.5;
      const vs = [[a, y1, lc], [m, y2, true], [b, y3, rc]];
      runs = [{ pts: vs.map(v => [v[0], v[1]]), sa: false, ea: false }];
      dots = [{ x: a, y: y1, open: !lc }, { x: b, y: y3, open: !rc }];
      dom = { lo: a, hi: b, loC: lc, hiC: rc };
      const ys = vs.map(v => v[1]), mn = Math.min(...ys), mx = Math.max(...ys);
      const att = y => vs.some(v => v[1] === y && v[2]);
      rng = { lo: mn, hi: mx, loC: att(mn), hiC: att(mx) };
    } else if (kind === 'par') {
      const a = R.pick([1, -1, 0.5, -0.5, 2, -2]), h = R.int(-3, 3), k = R.int(-4, 4);
      runs = [fnRun(x => a * (x - h) ** 2 + k, -Infinity, Infinity)]; dots = [{ x: h, y: k, r: 3 }];
      dom = { lo: -Infinity, hi: Infinity }; rng = a > 0 ? { lo: k, hi: Infinity, loC: true } : { lo: -Infinity, hi: k, hiC: true };
    } else {
      const a = R.int(-4, 3), y0 = R.int(-4, 4), sl = R.pick([1, -1, 2, -2, 0.5, -0.5]), right = R.r() < 0.6, c = R.r() < 0.6;
      runs = [right ? fnRun(x => y0 + sl * (x - a), a, Infinity) : fnRun(x => y0 + sl * (x - a), -Infinity, a)];
      dots = [{ x: a, y: y0, open: !c }];
      dom = right ? { lo: a, hi: Infinity, loC: c } : { lo: -Infinity, hi: a, hiC: c };
      const up = right ? sl > 0 : sl < 0;
      rng = up ? { lo: y0, hi: Infinity, loC: c } : { lo: -Infinity, hi: y0, hiC: c };
    }
    if (dom.lo === rng.lo && dom.hi === rng.hi && dom.loC === rng.loC && dom.hiC === rng.hiC) continue;
    return {
      prompt: 'Find the domain and range of the graph. Use interval notation.',
      graph: plotSVG({ runs, dots }),
      parts: [
        { key: 'd', label: 'Domain', hint: 'x-values, left to right', kind: 'interval', ans: ivTxt([dom]), check: ivCheck(dom, { t: rng, msg: 'That\'s the range. The domain is the x-values, read left to right.', generic: 'The domain is every x-value the graph covers, from left to right. An arrow going left or right means −∞ or ∞.' }) },
        { key: 'r', label: 'Range', hint: 'y-values, bottom to top', kind: 'interval', ans: ivTxt([rng]), check: ivCheck(rng, { t: dom, msg: 'That\'s the domain. The range is the y-values, read bottom to top.', generic: 'The range is every y-value the graph covers, from the lowest point to the highest. An arrow going up or down means ∞ or −∞.' }) }
      ],
      hints: ['Domain: squish the graph onto the x-axis. Range: squish it onto the y-axis.', 'Closed dot → [ ] (included). Open dot → ( ) (not included). An arrow keeps going, so that side is ∞ or −∞.', 'For the range, find the lowest and highest points. Is the lowest y actually reached at a closed dot or in the middle of the graph?'],
      sol: `<p>Domain: ${M(ivTex([dom]))}</p><p>Range: ${M(ivTex([rng]))}</p>`
    };
  }
}

/* ---------- 5. evaluate a piecewise function ---------- */
function randPiece(intOnly = true) {
  const kind = R.pick(['par', 'abs', 'lin', 'lin']);
  if (kind === 'lin') return mkLin(R.nz(-3, 3), R.int(-6, 6));
  return mkF(kind, R.pick(intOnly ? [1, -1, 2, -2, 3] : [1, -1, 2, -2, new Q(1, 2), new Q(-1, 2)]), R.int(-3, 3), R.int(-5, 5));
}
function genPwEval() {
  for (;;) {
    const three = R.r() < 0.45, b1 = R.int(-2, 1), b2 = three ? b1 + R.int(2, 4) : null;
    const lc = R.r() < 0.5, rc = R.r() < 0.5;
    const pcs = [randPiece(), randPiece()];
    if (three) pcs.push(b2 >= 1 && R.r() < 0.45 ? mkRecip(R.pick([12, 24])) : randPiece());
    const conds = three ? [`x ${lc ? '\\le' : '<'} ${b1}`, `${b1} ${lc ? '<' : '\\le'} x ${rc ? '\\le' : '<'} ${b2}`, `x ${rc ? '>' : '\\ge'} ${b2}`] : [`x ${lc ? '\\le' : '<'} ${b1}`, `x ${lc ? '>' : '\\ge'} ${b1}`];
    const which = x => (x < b1 || (lc && x === b1)) ? 0 : (!three || x < b2 || (rc && x === b2)) ? 1 : 2;
    const w = x => pcs[which(x)].fn(x);
    const name = R.pick(['w', 's', 'k', 'g']);
    const xs = [b1 - R.int(1, 4), b1];
    if (three) { const p3 = pcs[2]; xs.push(p3.kind === 'rec' ? R.pick([3, 4, 6, 8, 12].filter(d => d > b2 && (p3.fn(d) % 1 === 0))) : b2 + R.int(1, 3)); }
    else xs.push(b1 + R.int(1, 4));
    if (xs.some(x => x === undefined)) continue;
    const vals = xs.map(w);
    const cm = R.pick([-4, -3, -2, -1, 0, 1, 2, 3, 4, 6, 8].filter(m => !xs.includes(m)));
    const inner = w(cm), outer = w(inner);
    if (![...vals, inner, outer].every(v => isInt(v) && Math.abs(v) <= 40)) continue;
    if (new Set([...vals, outer].map(v => Math.round(v))).size < 4) continue;
    const msgFor = x => v => {
      const t = w(x), others = pcs.map(p => p.fn(x)).filter((u, i) => i !== which(x) && isFinite(u));
      if (others.some(u => Math.abs(u - v) < 1e-9)) return `You used the wrong piece. For x = ${x}, the condition ${conds[which(x)].replace(/\\le/g, '≤').replace(/\\ge/g, '≥')} is the true one.`;
      if (x === b1 || x === b2) return `At x = ${x}, look closely at ≤ versus <. Only one piece includes it.`;
      return `Use the piece whose condition is true for x = ${x}, then plug in carefully (square before you multiply).`;
    };
    const parts = xs.map((x, i) => ({ key: 'e' + i, label: M(name + '(' + x + ')'), kind: 'num', ans: String(vals[i]), check: v => { const r = numCheck(vals[i], '')(v); return r.ok || isNaN(parseNum(v)) ? r : no(msgFor(x)(parseNum(v))); } }));
    parts.push({ key: 'cc', label: M(name + '(' + name + '(' + cm + '))'), kind: 'num', ans: String(outer), check: numCheck(outer, x => Math.abs(x - inner) < 1e-9 ? `That's ${name}(${cm}). Now put ${inner} back into ${name}.` : `Inside first: ${name}(${cm}). Then use that answer as the new input, and check which piece it falls in.`) });
    return {
      prompt: `Find each value.${MD(casesTex(name, pcs.map((p, i) => [p, conds[i]])))}`,
      parts,
      hints: ['For each input, first decide which condition is true. That tells you which piece to use.', `At the boundary x = ${b1}${three ? ' or x = ' + b2 : ''}, look for the ≤ or ≥. Only that piece includes the boundary.`, `For ${M(name + '(' + name + '(' + cm + '))')}, find the inside value first, then start over with that number.`],
      sol: xs.map((x, i) => `<p>${M(name + '(' + x + ')')}: ${M(conds[which(x)])}, so ${M(pcs[which(x)].tex.replace(/x/g, '(' + x + ')') + ' = ' + vals[i])}</p>`).join('') + `<p>${M(name + '(' + cm + ') = ' + inner)}, then ${M(name + '(' + inner + ') = ' + outer)}</p>`
    };
  }
}

/* ---------- piecewise graph helpers ---------- */
function pwRuns(f0, f1, b, lc) {
  const r0 = fnRun(f0.fn, -Infinity, b), r1 = fnRun(f1.fn, b, Infinity);
  return { runs: [r0, r1], dots: [{ x: b, y: f0.fn(b), open: !lc }, { x: b, y: f1.fn(b), open: lc }], ok: r0.pts.length > 5 && r1.pts.length > 5 && Math.abs(r0.pts[r0.pts.length - 1][0] - b) < 0.05 && Math.abs(r1.pts[0][0] - b) < 0.05 };
}

/* ---------- 6. write the rule from a graph ---------- */
function genPwWrite() {
  for (;;) {
    const b = R.int(-1, 2), lc = R.r() < 0.5;
    const A1 = R.pick([1, -1, 2, -2, new Q(1, 2), new Q(-1, 2)]), A2 = R.pick([1, -1, 2, -2, new Q(1, 2), new Q(-1, 2)]);
    const h1 = R.int(b - 5, b - 1), k1 = R.int(-4, 4), h2 = R.int(b + 1, Math.min(b + 5, 6)), k2 = R.int(-4, 4);
    const L = mkF('par', A1, h1, k1), Rt = mkF('abs', A2, h2, k2);
    const yl = L.fn(b), yr = Rt.fn(b);
    if (!isInt(yl) || !isInt(yr) || Math.abs(yl - yr) < 1 || !inWin(b, yl, 0.5) || !inWin(b, yr, 0.5) || !inWin(h1, k1) || !inWin(h2, k2)) continue;
    const pr = pwRuns(L, Rt, b, lc); if (!pr.ok) continue;
    const name = R.pick(['p', 't', 'r']);
    const sideL = [b - 0.37, b - 1.21, b - 2.63, b - 3.9, b - 0.88], sideR = [b + 0.37, b + 1.21, b + 2.63, b + 3.9, b + 0.88];
    const onSide = (xs, tgt) => v => {
      let n; try { n = parseExpr(v); } catch (e) { return no(e); }
      const F = x => evalN(n, x);
      if (xs.every(x => Math.abs(F(x) - tgt.fn(x)) < 1e-7)) return OK;
      if (Math.abs(F(tgt.h) - tgt.k) < 1e-7) return no(`Your vertex is right. Check the stretch: from the vertex, go 1 unit right and see how far up or down the graph moves.`);
      if (Math.abs(F(-tgt.h) - tgt.k) < 1e-7) return no('Check the sign inside: a vertex at x = 3 means (x − 3).');
      return no(`Start from the vertex, (${fmtNum(tgt.h)}, ${fmtNum(tgt.k)}): ${tgt.kind === 'par' ? 'a(x − h)² + k' : 'a|x − h| + k'}.`);
    };
    const bOpts = [{ v: 'L', html: M('x \\le ' + b) + ' and ' + M('x > ' + b) }, { v: 'R', html: M('x < ' + b) + ' and ' + M('x \\ge ' + b) }];
    return {
      prompt: `Write the rule for ${M(name + '(x)')} from its graph.`,
      graph: plotSVG({ runs: pr.runs, dots: [...pr.dots, { x: h1, y: k1, r: 3 }, { x: h2, y: k2, r: 3 }] }),
      parts: [
        { key: 'l', label: 'Left piece (parabola)', kind: 'expr', ph: 'e.g. -(x+3)^2+4', ans: L.txt, check: onSide(sideL, L) },
        { key: 'r', label: 'Right piece (V shape)', kind: 'expr', ph: 'e.g. 1/2abs(x-1)-3', ans: Rt.txt, check: onSide(sideR, Rt) },
        { key: 'c', label: 'Conditions', kind: 'choice', options: bOpts, ans: lc ? 'L' : 'R', check: v => v === (lc ? 'L' : 'R') ? OK : no('Look at the dots at x = ' + b + '. The piece with the closed dot gets the "or equal to".') }
      ],
      hints: ['Each piece is a transformed parabola or absolute value: a(x − h)² + k or a|x − h| + k. Start with each vertex (h, k).', 'To find a, step 1 unit right of the vertex. A parabola with a = 1 goes up 1; with a = 2 it goes up 2. For a V, the slope of each side is a.', 'The closed dot at the break tells you which piece gets ≤ or ≥.'],
      sol: `<p>${M(casesTex(name, [[L, (lc ? 'x \\le ' : 'x < ') + b], [Rt, (lc ? 'x > ' : 'x \\ge ') + b]]))}</p><p class="small">Type absolute value as abs(x − 1) or |x − 1|.</p>`
    };
  }
}

/* ---------- 7. graph a piecewise function (pick the graph) ---------- */
function genPwGraph() {
  for (;;) {
    const b = R.int(-2, 2), lc = R.r() < 0.5;
    const kinds = R.shuffle(['lin', R.pick(['abs', 'par'])]);
    const mkp = (k, side) => k === 'lin' ? mkLin(R.pick([1, -1, 2, -2, new Q(1, 2), new Q(-1, 2)]), R.int(-4, 4)) : mkF(k, R.pick([1, -1, 2, -2, new Q(1, 2), new Q(-1, 2)]), side < 0 ? R.int(b - 4, b - 1) : R.int(b + 1, b + 4), R.int(-4, 4));
    const f0 = mkp(kinds[0], -1), f1 = mkp(kinds[1], 1);
    const y0 = f0.fn(b), y1 = f1.fn(b);
    if (!isInt(y0) || !isInt(y1) || Math.abs(y0 - y1) < 1 || !inWin(b, y0) || !inWin(b, y1)) continue;
    const good = pwRuns(f0, f1, b, lc); if (!good.ok) continue;
    const shift = f => f.kind === 'lin' ? (f.b ? mkLin(f.m, -f.b) : null) : (f.h ? mkF(f.kind, f.a, -f.h, f.k) : null);
    const flip = f => f.kind === 'lin' ? mkLin(f.m.neg(), f.b) : mkF(f.kind, f.a.neg(), f.h, f.k);
    const cands = [
      { g: pwRuns(f0, f1, b, !lc), why: 'Check the dots. The piece with ≤ or ≥ gets the closed dot; < or > gets an open dot.', d: true },
      { g: pwRuns(f1, f0, b, lc), why: 'Each piece only appears where its condition is true. Check which side each piece belongs on.' },
      ...(shift(f0) ? [{ g: pwRuns(shift(f0), f1, b, lc), why: 'Check the left piece\'s shift. For example, (x − 2) moves right 2 and (x + 2) moves left 2.' }] : []),
      ...(shift(f1) ? [{ g: pwRuns(f0, shift(f1), b, lc), why: 'Check the right piece\'s shift. For example, (x − 2) moves right 2 and (x + 2) moves left 2.' }] : []),
      { g: pwRuns(f0, flip(f1), b, lc), why: 'Check the sign of the right piece. A negative flips it.' },
      { g: pwRuns(flip(f0), f1, b, lc), why: 'Check the sign of the left piece. A negative flips it.' }
    ].filter(c => c.g.ok && c.g.dots.every(d => inWin(d.x, d.y, 0.3)));
    if (cands.length < 3) continue;
    const pick = [cands[0], ...R.shuffle(cands.slice(1)).slice(0, 2)];
    const all = R.shuffle([{ g: good, why: null }, ...pick]), letters = ['A', 'B', 'C', 'D'];
    const correct = letters[all.findIndex(o => o.why === null)];
    const name = R.pick(['q', 'h', 'g']);
    const conds = [(lc ? 'x \\le ' : 'x < ') + b, (lc ? 'x > ' : 'x \\ge ') + b];
    return {
      prompt: `Choose the graph of ${M(name + '(x)')}.${MD(casesTex(name, [[f0, conds[0]], [f1, conds[1]]]))}`,
      parts: [{ key: 'gr', label: 'Which graph?', kind: 'graphs', options: all.map((o, i) => ({ v: letters[i], html: plotSVG({ runs: o.g.runs, dots: o.g.dots, small: true }) })), ans: correct, check: v => v === correct ? OK : no(all[letters.indexOf(v)].why) }],
      hints: [`Sketch each piece lightly as if it went on forever, then erase the part where its condition is false.`, `Find the endpoint of each piece at x = ${b}: ${M(name + '(' + b + ')')} from the left piece is ${fmtV(y0)}, and from the right piece it's ${fmtV(y1)}.`, `${lc ? 'The left piece has ≤, so its dot is closed and the right piece\'s dot is open.' : 'The right piece has ≥, so its dot is closed and the left piece\'s dot is open.'}`],
      sol: `<p>Left piece: ${M(f0.tex)} for ${M(conds[0])}, ending at ${M(pt(b, y0))} with a${lc ? ' closed' : 'n open'} dot.</p><p>Right piece: ${M(f1.tex)} for ${M(conds[1])}, starting at ${M(pt(b, y1))} with a${lc ? 'n open' : ' closed'} dot.</p><p>The answer is graph ${correct}.</p>${plotSVG({ runs: good.runs, dots: good.dots })}`
    };
  }
}

/* ---------- 8. transformations ---------- */
const TA = [1, -1, 2, -2, 3, -3, new Q(1, 2), new Q(-1, 2), new Q(1, 4), new Q(-1, 4), new Q(1, 3)];
function genTGraph() {
  for (;;) {
    const kind = R.pick(['par', 'abs']), a = Q.of(R.pick(TA)), h = R.int(-5, 5), k = R.int(-4, 4);
    if (!inWin(h, k, 1)) continue;
    const f = mkF(kind, a, h, k);
    const vars = [
      { f: h ? mkF(kind, a, -h, k) : null, why: 'Check the horizontal shift. (x − 2) moves right 2; (x + 2) moves left 2.' },
      { f: k ? mkF(kind, a, h, -k) : null, why: 'Check the vertical shift. + k moves up; − k moves down.' },
      { f: mkF(kind, a.neg(), h, k), why: 'Check the direction. A negative a flips it upside down.' },
      { f: mkF(kind, a.abs().eq(1) ? new Q(2 * a.sign()) : new Q(a.d * a.sign(), Math.abs(a.n)), h, k), why: `Check how tall it is. With a = ${a.txt()}, one step right of the vertex moves ${a.sign() > 0 ? 'up' : 'down'} ${a.abs().txt()}.` }
    ].filter(v => v.f);
    if (vars.length < 3) continue;
    const opts = R.shuffle(vars).slice(0, 3), all = R.shuffle([{ f, why: null }, ...opts]), letters = ['A', 'B', 'C', 'D'];
    const correct = letters[all.findIndex(o => o.why === null)];
    const nm = R.pick(['f', 'g', 'h', 'k']);
    return {
      prompt: `Choose the graph.${MD(nm + '(x) = ' + f.tex)}`,
      parts: [
        { key: 'vx', label: 'Vertex', kind: 'point', ans: `(${h}, ${k})`, check: pointCheck(h, k, { x: 'Check the sign: (x − 3) means the vertex is at x = 3.', y: 'The number added at the end is the y-coordinate of the vertex.', both: 'In a(x − h)² + k or a|x − h| + k, the vertex is (h, k).' }) },
        { key: 'gr', label: 'Which graph?', kind: 'graphs', options: all.map((o, i) => ({ v: letters[i], html: plotSVG({ runs: [fnRun(o.f.fn, -Infinity, Infinity)], dots: [{ x: o.f.h, y: o.f.k, r: 3 }], small: true }) })), ans: correct, check: v => v === correct ? OK : no(all[letters.indexOf(v)].why) }
      ],
      hints: ['Start with the vertex (h, k). The sign inside the parentheses or bars is the opposite of the direction.', `a = ${a.txt()}: ${a.sign() > 0 ? 'opens up' : 'opens down (flipped)'}${a.abs().eq(1) ? '' : a.abs().v > 1 ? ', and it\'s taller (stretched)' : ', and it\'s shorter (shrunk)'}.`, `From the vertex, go 1 right and ${a.sign() > 0 ? 'up' : 'down'} ${a.abs().txt()}${kind === 'par' ? '; go 2 right and ' + (a.sign() > 0 ? 'up ' : 'down ') + a.abs().mul(4).txt() : ''}.`],
      sol: `<p>Vertex ${M(pt(h, k))}. ${a.sign() > 0 ? 'Opens up' : 'Opens down'}${a.abs().eq(1) ? '' : `, ${a.abs().v > 1 ? 'stretched' : 'shrunk'} by a factor of ${M(a.abs().tex())}`}.</p><p>The answer is graph ${correct}.</p>${plotSVG({ runs: [fnRun(f.fn, -Infinity, Infinity)], dots: [{ x: h, y: k }] })}`
    };
  }
}
function genTWrite() {
  for (;;) {
    const kind = R.pick(['par', 'abs']), a = Q.of(R.pick([1, -1, 2, -2, 3, -3, new Q(1, 2), new Q(-1, 2)])), h = R.int(-5, 5), k = R.int(-4, 4);
    const f = mkF(kind, a, h, k), dx = a.d === 2 ? 2 : 1, x2 = h + (h > 2 ? -dx : dx), y2 = f.fn(x2);
    if (!inWin(h, k, 1) || !inWin(x2, y2, 0.5)) continue;
    const nm = R.pick(['h', 'g', 'k']);
    return {
      prompt: `Write an equation for the graph.`,
      graph: plotSVG({ runs: [fnRun(f.fn, -Infinity, Infinity)], dots: [{ x: h, y: k }, { x: x2, y: y2 }], labels: [[h, k, `(${fmtNum(h)}, ${fmtNum(k)})`, k < 0], [x2, y2, `(${fmtNum(x2)}, ${fmtNum(y2)})`, y2 < k]] }),
      parts: [{ key: 'eq', label: M(nm + '(x) ='), kind: 'expr', ph: kind === 'par' ? 'e.g. -3(x-2)^2+5' : 'e.g. 2abs(x+1)-3', ans: f.txt, check: exprCheck(f.fn, (n, F) => {
        if (Math.abs(F(h) - k) < 1e-7) return `Your vertex is right. Use the other point (${fmtNum(x2)}, ${fmtNum(y2)}) to find a.`;
        if (Math.abs(F(-h) - k) < 1e-7) return `Check the sign inside: a vertex at x = ${fmtNum(h)} means (x ${h > 0 ? '− ' + h : '+ ' + -h}).`;
        return `It's a ${kind === 'par' ? 'parabola: a(x − h)² + k' : 'V: a|x − h| + k'}. Put in the vertex first.`;
      }) }],
      hints: [`It's a ${kind === 'par' ? 'parabola, so use a(x − h)² + k' : 'V, so use a|x − h| + k'}.`, `The vertex is ${M(pt(h, k))}, so h = ${h} and k = ${k}.`, `Plug in the other point (${fmtNum(x2)}, ${fmtNum(y2)}) and solve for a.`],
      sol: `<p>Vertex ${M(pt(h, k))}. Using ${M(pt(x2, y2))}: ${M(y2 + ' = a' + (kind === 'par' ? '(' + x2 + (h > 0 ? ' - ' + h : ' + ' + -h) + ')^{2}' : '|' + x2 + (h > 0 ? ' - ' + h : ' + ' + -h) + '|') + (k ? (k > 0 ? ' + ' + k : ' - ' + -k) : ''))}, so ${M('a = ' + a.tex())}.</p><p>${M(nm + '(x) = ' + f.tex)}</p>`
    };
  }
}
function genTDesc() {
  const base = R.pick(['abs', 'par']), h = R.nz(-5, 5), k = R.int(-5, 5);
  const opt = R.pick([[3, 'stretched vertically by a factor of 3'], [2, 'made 2 times taller'], [new Q(1, 2), 'made half as tall'], [new Q(1, 3), 'shrunk vertically by a factor of 1/3'], [-1, 'flipped upside down'], [-2, 'flipped upside down and stretched by a factor of 2'], [new Q(-1, 2), 'flipped upside down and shrunk by a factor of 1/2'], [4, 'stretched vertically by a factor of 4']]);
  const a = Q.of(opt[0]), f = mkF(base, a, h, k);
  const moves = [`shifted ${h > 0 ? 'right' : 'left'} ${Math.abs(h)}`, ...(k ? [`${k > 0 ? 'up' : 'down'} ${Math.abs(k)}`] : [])];
  const desc = `${moves.join(', ')}, and ${opt[1]}`;
  const fT = base === 'abs' ? 'f(x) = |x|' : 'f(x) = x^{2}';
  return {
    prompt: `Let ${M(fT)}. Write ${M('g(x)')} for the graph of f ${desc}.`,
    parts: [{ key: 'eq', label: M('g(x) ='), kind: 'expr', ph: base === 'abs' ? 'e.g. 3abs(x-4)+1 or 3f(x-4)+1' : 'e.g. 3(x-4)^2+1 or 3f(x-4)+1', ans: f.txt, check: v => {
      let n; try { n = parseExpr(subF(v, base)); } catch (e) { return no(e); }
      const F = x => evalN(n, x);
      if (sameFn(F, f.fn)) return OK;
      if (sameFn(F, mkF(base, a, -h, k).fn)) return no(`Left and right work backwards inside: ${h > 0 ? 'right' : 'left'} ${Math.abs(h)} means (x ${h > 0 ? '− ' + h : '+ ' + -h}).`);
      if (sameFn(F, x => a.v * mkF(base, 1, h, k).fn(x))) return no('Stretch first, then shift up or down: a·f(x − h) + k. The k should not be multiplied by a.');
      if (sameFn(F, mkF(base, a.neg(), h, k).fn)) return no('Check the sign of a. Upside down means a is negative.');
      return no('Build it as a·f(x − h) + k: a for the stretch or flip, h for left/right, k for up/down.');
    } }],
    hints: ['Use g(x) = a·f(x − h) + k.', `Right means subtract inside: right 4 is (x − 4). Up means add outside.`, `Taller or stretched by 3 means a = 3. Half as tall means a = 1/2. Upside down makes a negative.`],
    sol: `<p>${M('g(x) = ' + (a.eq(1) ? '' : a.eq(-1) ? '-' : a.tex()) + 'f(x ' + (h > 0 ? '- ' + h : '+ ' + -h) + ')' + (k ? (k > 0 ? ' + ' + k : ' - ' + -k) : '') + ' = ' + f.tex)}</p><p class="small">You can type it either way: with f( ), or with ${base === 'abs' ? 'abs( )' : 'the square'}.</p>`
  };
}
function genTPoints() {
  for (;;) {
    const xs = R.shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 3).sort((u, v) => u - v);
    const ys = xs.map(() => R.int(-3, 4));
    if (new Set(ys).size < 2 || ys.every(y => y === 0)) continue;
    const flipX = R.r() < 0.3, A = Q.of(R.pick([2, -1, 3, new Q(1, 2), -2, 1])), H = flipX ? 0 : R.int(-4, 4), K = R.int(-4, 4);
    if (A.eq(1) && !flipX && (H === 0 || K === 0)) continue;
    if (A.d === 2 && ys.some(y => y % 2)) continue;
    const map = ([x, y]) => [flipX ? -x : x + H, A.v * y + K];
    if (xs.some((x, i) => Math.abs(map([x, ys[i]])[1]) > 12)) continue;
    const rule = (A.eq(1) ? '' : A.eq(-1) ? '-' : A.tex()) + 'f(' + (flipX ? '-x' : H === 0 ? 'x' : 'x ' + (H > 0 ? '- ' + H : '+ ' + -H)) + ')' + (K ? (K > 0 ? ' + ' + K : ' - ' + -K) : '');
    const fpts = xs.map((x, i) => [x, ys[i]]);
    return {
      prompt: `The graph of f is shown. Where does each labeled point go on the graph of${MD('g(x) = ' + rule)}`,
      graph: plotSVG({ runs: [{ pts: fpts, sa: false, ea: false }], dots: fpts.map(p => ({ x: p[0], y: p[1] })), labels: fpts.map(p => [p[0], p[1], `(${fmtNum(p[0])}, ${fmtNum(p[1])})`, p[1] < 0]) }),
      parts: fpts.map((p, i) => { const [tx, ty] = map(p); return { key: 'p' + i, label: `${M(pt(p[0], p[1]))} goes to`, kind: 'point', ans: `(${tx}, ${ty})`, check: pointCheck(tx, ty, {
        x: flipX ? 'f(−x) flips left and right: the x-coordinate changes sign.' : `Inside the parentheses works backwards: ${H > 0 ? '(x − ' + H + ') moves right ' + H : H < 0 ? '(x + ' + -H + ') moves left ' + -H : 'nothing inside changes x here'}.`,
        y: `For the y-coordinate, multiply by ${A.txt()} first, then ${K >= 0 ? 'add ' + K : 'subtract ' + -K}.`,
        both: 'x changes from what\'s inside f( ); y changes from what\'s outside.' }) }; }),
      hints: ['What\'s inside f( ) changes x; what\'s outside changes y.', flipX ? 'f(−x) flips left and right, so x becomes −x.' : `x: (x ${H > 0 ? '− ' + H : '+ ' + -H}) inside means move ${H > 0 ? 'right' : 'left'} ${Math.abs(H)}. It's the opposite of the sign.`, `y: multiply by ${A.txt()} first (that's the stretch or flip), then ${K >= 0 ? 'add ' + K : 'subtract ' + -K}.`],
      sol: fpts.map(p => `<p>${M(pt(p[0], p[1]) + ' \\to ' + pt(...map(p)))}</p>`).join('') + `<p class="small">Rule: ${M(flipX ? '(x, y) \\to (-x,\\ ' + A.tex() + 'y' + (K ? (K > 0 ? ' + ' + K : ' - ' + -K) : '') + ')' : '(x, y) \\to (x ' + (H >= 0 ? '+ ' + H : '- ' + -H) + ',\\ ' + (A.eq(1) ? '' : A.eq(-1) ? '-' : A.tex()) + 'y' + (K ? (K > 0 ? ' + ' + K : ' - ' + -K) : '') + ')')}</p>`
    };
  }
}

const FUNC_TYPES = [
  { id: 'f-rep', name: 'Equation, table & graph', sub: 'evaluate and combine', ref: 'test #1', gen: genFRep },
  { id: 'f-ops', name: 'Operations & composition', sub: 'numbers first, then with x', ref: 'test #2', gen: genFOps },
  { id: 'f-fon', name: 'Function or not', sub: 'pairs, graphs, equations', ref: 'test #3', gen: genFON },
  { id: 'f-dr', name: 'Domain & range', sub: 'from a graph, interval notation', ref: 'test #4', gen: genDR },
  { id: 'f-pweval', name: 'Evaluate piecewise', sub: 'which piece? watch ≤ vs <', ref: 'test #5', gen: genPwEval },
  { id: 'f-pwwrite', name: 'Write a piecewise rule', sub: 'from its graph', ref: 'test #6', gen: genPwWrite },
  { id: 'f-pwgraph', name: 'Graph a piecewise function', sub: 'pick the graph, dots matter', ref: 'test #7', gen: genPwGraph },
  { id: 't-graph', name: 'Graph a transformation', sub: 'vertex, flip, stretch', ref: 'test #8a', gen: genTGraph },
  { id: 't-write', name: 'Write the equation', sub: 'from a transformed graph', ref: 'test #8b', gen: genTWrite },
  { id: 't-desc', name: 'Write from a description', sub: 'shifts, stretches, flips', ref: 'test #8c', gen: genTDesc },
  { id: 't-points', name: 'Transform points of f', sub: 'where does each point go?', ref: 'test #8d', gen: genTPoints }
];

addTypes(FUNC_TYPES);
