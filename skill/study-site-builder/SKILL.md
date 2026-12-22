---
name: "study-site-builder"
description: "Build or update a unit tab on a Wayland math study practice site (waylandmath on GitHub) from uploaded tests, quizzes or review packets, or start a new course site."
---

# Study site builder

Skill version: 2026-12-22

The Wayland math department's study practice sites are built from one shared engine and problem library,
`waylandmath/study-engine`, plus one repository per course (for example `waylandmath/calg2`,
`waylandmath/geometry`). Each course site has a tab per unit; each tab lists problem types weighted by how much
they count on the unit test, with a new generated problem every time, answer checking, hints, worked solutions
and printable practice sheets.

A teacher (the course's "webmaster") uploads unit documents. You turn them into a unit tab, show a private
preview, and push to GitHub only when they say so.

**The source of truth for how to write problem types, test and build is `CLAUDE.md` in study-engine. Read it
every time; it changes as the engine grows. This skill covers everything around it.**

## 1. Find the course
- Ask which course the documents are for if it isn't clear. Known sites are listed in study-engine's README.
- **Existing course:** attach `waylandmath/study-engine` and `waylandmath/<course>` (add_repo, push access),
  clone both, and read both `CLAUDE.md` files. The course one holds that teacher's conventions.
- **Check that this skill is current.** After cloning study-engine, read `skill/study-site-builder/SKILL.md`
  there and compare its "Skill version" date with this one. If the repository's is newer, follow the
  repository version for the rest of the session, and tell the teacher in one line that their installed copy
  is out of date and that the new one is at
  https://github.com/waylandmath/study-engine/blob/main/skill/study-site-builder.skill (download, then upload
  it where they manage their Claude skills).
- **New course:** the teacher creates an empty public repository in the waylandmath organization, named short
  and lowercase (it becomes `waylandmath.github.io/<name>`), with a README. You can't create repositories. Then
  ask for: the course name for the title, the footer (names or just "© Wayland High School"), and who the
  webmaster is. Create `course.json`, `CLAUDE.md` (course conventions, webmaster, "push only when the webmaster
  says so") and `README.md`, following an existing course repo as the model.
- If GitHub access fails, the teacher needs to connect GitHub to Claude and give the Claude GitHub app access
  to the waylandmath organization. Relay the tool's exact message.

## 2. Read the documents properly
- PDFs: read the text, and also look at any page with diagrams, graphs or tables, since extracted text drops
  figures, symbols and formatting.
- Word files: convert to PDF (LibreOffice) and look at the pages; pull images from `word/media` if a figure
  didn't render.
- Note every item: skill tested, points (keys and cover pages often list them), answer format (exact or
  decimal, interval notation, simplified radicals, units), and whether a calculator is allowed.
- Also check the teacher's project docs for preference notes before deciding conventions.

## 3. Plan, then build
- Reuse library types first (search `library/*.js` by id, name, sub, ref). List the gaps.
- Give the teacher a short plan: a table of problem type → quiz items → points, plus anything you will leave
  out and why. Items that can't be checked automatically (written explanations, proofs, constructions,
  "Challenger" pages) are left out or turned into a choice question; say which.
- Weights: use the document's point values. If there are none, estimate from parts and time per item, add a
  `src` note in `course.json` saying they are estimates, and tell the teacher.
- Then build without waiting, unless something is ambiguous or hard to undo.
- Follow study-engine's `CLAUDE.md` for the problem type contract, ids, feedback rules, tests and build.

## 4. Check it like a student and like a teacher
- `node tools/test.js <course>` must pass; after any engine or existing-library change also run
  `node tools/test.js` (every course depends on the library).
- Build, then open the page in a headless browser with outside sites blocked: click every new problem type,
  Check, Show solution; screenshot the figures and fix crowded labels or shapes; make a 10-problem printable
  sheet and look at the PDF and key.
- Fix anything that looks off before showing the teacher.

## 5. Preview, then push on the webmaster's word
- Show a private preview: publish the built `index.html` plus the `katex/` and `fonts/` folders as an
  artifact (reuse the course's preview artifact if one exists). Send a sample printout PDF.
- Summarize briefly: the table of types and weights, what's new in the engine, what was left out, and
  decisions for the teacher.
- Push only when the webmaster says so: pull first, push study-engine (if it changed), rebuild the course so
  `ENGINE_VERSION` records the new engine commit, then push the course repo. Other courses keep their engine
  version until they are rebuilt.
- First push of a new course: the teacher turns on Pages (Settings → Pages → Deploy from a branch → main →
  / root). The site appears at `https://waylandmath.github.io/<course>/` a minute or two later; suggest testing
  it on a student laptop on school wifi.

## 6. Keep the record
- When the teacher corrects something ("no sideways parabola equations", "keep y alone"), fix it and add the
  rule to the course's `CLAUDE.md` so every future session follows it.
- If the conversation is in a Claude project, keep a short note there with the site links, units and where
  each unit's weights came from.

## Things to avoid
- No student data, logins or tracking, and nothing loaded from outside sites (school filters).
- Don't rename or delete problem type ids; other courses may use them.
- Don't change shared page behavior for one course.
- Don't push, or change a live site, without the webmaster's go-ahead.