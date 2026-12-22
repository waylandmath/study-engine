# Study engine: instructions for Claude

This repository is the shared engine and problem library behind the department's study practice sites
(for example https://waylandmath.github.io/calg2/). Each course has its own site repository
(for example `waylandmath/calg2`) that holds `course.json` and the built site. Teachers upload unit
documents (tests, quizzes, review packets); you turn them into a unit tab of generated practice problems.

## Layout
```
engine/core.js       random numbers (seeded), exact fractions Q, polynomials P, TeX helpers M()/MD(),
                     student-input parser (x, y, ^, sqrt, abs, |..|, implicit multiplication),
                     checkers (numCheck, listCheck, exprCheck, ineqCheck), polynomial graphs, TYPES registry
engine/plot.js       plotSVG (open/closed dots, arrows), fnRun, mkF/mkLin pieces, ivCheck, pointCheck, subF
engine/checkers.js   exactListCheck (radicals, ±), parsePoints, pointsCheck, numCheckTol, listCheckTol
engine/ineq.js       IL/IC inequalities, ineqSVG shaded regions, regionSig, parseRel
engine/figure.js     figSVG geometry figures (labels, right-angle marks, angle labels, ticks, parallel chevrons),
                     dotGridSVG, exact radicals Rad/radSum, radCheck (simplified radical form), decCheck
engine/shell.html    the page: tabs, menu with weight bars, mixed practice, answer inputs, hints, solutions
engine/vendor/       KaTeX and the Atkinson Hyperlegible font (bundled so schools only need github.io)
library/*.js         problem types by topic; each file ends with addTypes([...])
tools/test.js        generates hundreds of problems per type and checks each against its own answer
tools/build.py       builds a course repo's index.html from engine + library + course.json
skill/               the study-site-builder Claude skill (SKILL.md + packaged .skill); rebuild the .skill after editing
```

## Workflow: add or update a unit for a course
1. **Get the latest of both repos.** Clone (or pull) `study-engine` and the course repo. One teacher per
   course is the "webmaster" who pushes; still pull before you start.
2. **Read the course repo's CLAUDE.md** for that course's conventions, and the teacher's own preference
   docs if their project has them.
3. **Read the documents.** List every item: what skill it tests, its point value (keys often show them),
   and its format (numeric, expression, graph, word problem, calculator).
4. **Map items to problem types.** Search `library/*.js` by `id`, `name`, `sub` and `ref` first. Reuse
   whatever fits; problem types are organized by topic, not by course. List the gaps.
5. **Tell the teacher the plan briefly** (item → problem type, new types needed, weights), then build.
   Ask first only if a document is ambiguous or a decision is hard to undo.
6. **Write new problem types** (contract below). General topics go in `library/<topic>.js`; something
   only one course would ever use can go in the course repo's `extra/` folder.
7. **Set the unit in `course.json`**: `pts` per type (from the key's points; if there are none, estimate
   from parts and time per item and add `"src": "Percentages are estimates from ..."`), `groups`
   (ordered by weight), `word` ("quiz" or "test"), `source_docs`.
8. **Test.** `node tools/test.js <course-repo>` must print "All passed." After any change to `engine/` or
   an existing library type, also run `node tools/test.js` (the whole library), since other courses use it.
9. **Build and look.** `python3 tools/build.py <course-repo>`, then open the page and click through the
   new unit: every type, Check, hints, Show solution, the graphs.
10. **Push only when the teacher says so.** Push `study-engine` first (if the library changed), then
    rebuild the course so `ENGINE_VERSION` records the new commit, then push the course repo.

## Problem type contract
```js
function genSomething() {          // use R.int / R.pick / R.nz / R.shuffle / R.r — never Math.random
  for (;;) {                       // retry loop: reject numbers that aren't nice, then `continue`
    ...
    return {
      prompt: `Solve.${MD('x^{2} - 5x + 6 = 0')}`,   // HTML; M() inline TeX, MD() display TeX
      graph: plotSVG({...}),                          // optional
      parts: [{
        key: 'sol', label: 'x =', hint: 'separated by commas',   // hint optional
        kind: 'list',             // num | list | expr | exact | interval | point | points |
                                  // choice | multi | graphs | ineq1 | ineqs
        options: [...],           // for choice / multi / graphs: [{ v, html }]
        ph: 'e.g. ...',           // optional placeholder
        ans: '2, 3',              // a correct student answer; tools/test.js feeds it to check()
        check: listCheck([2, 3])  // (studentString) => { ok } or { ok: false, msg }
      }],
      hints: ['…', '…', '…'],     // three, from a nudge to nearly the answer
      sol: '<p>…</p>'             // worked solution built from the same numbers
    };
  }
}
addTypes([{ id: 'topic-name', name: 'Menu name', sub: 'short subtitle', ref: 'test #3', gen: genSomething }]);
```
- Ids are permanent and unique across the library (prefixes: `p-` polynomials, `q-` quadratics,
  `f-`/`t-` functions and transformations, `s-` systems, `g-` geometry). Never rename or delete an id another course uses.
- Check by value, not by text: any equivalent form a student types should pass.
- Wrong answers get a specific message about the likely mistake (sign flip, wrong piece, forgot ±),
  never just "wrong". For pick-the-graph parts, each wrong graph shows one real mistake and says which.
- Keep numbers friendly (integer answers unless the topic needs fractions or radicals) and keep graphs
  inside the window. Avoid answers that invite jokes (69, 420).
- Numeric parts before symbolic ones.

## Don'ts
- Don't load anything from outside sites in the page; school filters may block them.
- Don't collect student data. The sites have no logins or tracking by design.
- Don't change `engine/shell.html` behavior for one course; it is shared.
