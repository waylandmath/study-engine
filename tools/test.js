#!/usr/bin/env node
/* Test problem types by generating many problems and checking each one's own answers.

   Usage:
     node tools/test.js                      every type in the library, 300 problems each
     node tools/test.js /path/to/course      only the types that course uses (plus its extra/ types)
     node tools/test.js --n 1000 --type q-formula

   For every generated problem it checks that:
     - the generator doesn't throw
     - every part's own answer (part.ans) passes that part's checker
     - no NaN, undefined or Infinity shows up in the text
   Exit code 1 if anything fails. */
const fs = require('fs'), path = require('path');
const ENGINE = path.dirname(__dirname);
const args = process.argv.slice(2);
let N = 300, only = null, course = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--n') N = +args[++i];
  else if (args[i] === '--type') only = args[++i];
  else course = path.resolve(args[i]);
}
const files = ['engine/core.js', 'engine/plot.js', 'engine/checkers.js', 'engine/ineq.js', 'engine/figure.js'].map(f => path.join(ENGINE, f))
  .concat(fs.readdirSync(path.join(ENGINE, 'library')).filter(f => f.endsWith('.js')).sort().map(f => path.join(ENGINE, 'library', f)));
if (course && fs.existsSync(path.join(course, 'extra'))) files.push(...fs.readdirSync(path.join(course, 'extra')).filter(f => f.endsWith('.js')).sort().map(f => path.join(course, 'extra', f)));
const code = files.map(f => fs.readFileSync(f, 'utf8')).join('\n') + '\nreturn { TYPES, makeProblem };';
const { TYPES, makeProblem } = new Function(code)();

let ids = Object.keys(TYPES);
if (course) {
  const cfg = JSON.parse(fs.readFileSync(path.join(course, 'course.json'), 'utf8'));
  ids = cfg.units.flatMap(u => (u.groups || []).flatMap(g => g.ids));
  const missing = ids.filter(id => !TYPES[id]);
  if (missing.length) { console.log('course.json names problem types that do not exist:', missing.join(', ')); process.exit(1); }
}
if (only) ids = ids.filter(id => id === only);

let fails = 0;
const report = (...a) => { fails++; if (fails <= 30) console.log('  FAIL', ...a); };
for (const id of ids) {
  const t0 = Date.now();
  for (let s = 1; s <= N; s++) {
    const seed = s * 7919;
    let p;
    try { p = makeProblem(id, seed); } catch (e) { report(id, 'seed', seed, 'generator threw:', e.message); continue; }
    for (const part of p.parts) {
      let r; try { r = part.check(part.ans); } catch (e) { r = { ok: false, msg: 'checker threw: ' + e.message }; }
      if (!r.ok) report(id, 'seed', seed, 'part', part.key, 'rejects its own answer', JSON.stringify(part.ans), '→', r.msg);
    }
    const text = p.prompt + p.sol + p.hints.join('') + p.parts.map(x => x.label).join('');
    const bad = text.match(/.{0,30}(NaN|undefined|Infinity).{0,10}/);
    if (bad) report(id, 'seed', seed, 'bad text:', bad[0]);
  }
  console.log(`${id.padEnd(14)} ${N} problems  ${Date.now() - t0} ms`);
}
console.log(fails ? `\n${fails} failure(s)` : '\nAll passed.');
process.exit(fails ? 1 : 0);
