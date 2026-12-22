# Study engine

The shared engine and problem library behind the Wayland math department's study practice sites.

Each site has a tab per unit. Students pick a problem type (or mixed practice, weighted by how much each
type counts on the test) and get a new randomly generated problem every time, with answer checking,
specific feedback, three hints and a worked solution. No logins, no student data.

## How it's used
A teacher uploads unit documents (tests, quizzes, review packets) to Claude. Claude reads them, reuses
problem types from this library or writes new ones, sets the weights from the test's point values,
tests everything, and pushes the course site when the teacher says so. See `CLAUDE.md` for the full workflow.

## Using the skill
The workflow is packaged as a Claude skill in [`skill/`](skill/):
- [`skill/study-site-builder.skill`](skill/study-site-builder.skill): download this file and add it in Claude
  where you manage your skills (upload a skill). Whether you can, and where the option is, depends on your
  Claude plan and app.
- [`skill/study-site-builder/SKILL.md`](skill/study-site-builder/SKILL.md): the same skill, readable here.
  Change it through this repository, then rebuild the `.skill` file:
  `cd skill && rm study-site-builder.skill && zip -r study-site-builder.skill study-site-builder`.
  Bump the "Skill version" date at the top of SKILL.md whenever you change it: an installed copy compares its
  date with this one and tells the teacher when theirs is out of date.

To use it you also need a GitHub account in the waylandmath organization, with Claude's GitHub app
connected and allowed to see the organization's repositories. Then upload your unit documents to Claude
and ask it to build or update a unit tab for your course.

## Courses
| Course | Site | Repository |
|---|---|---|
| College Algebra 2 | https://waylandmath.github.io/calg2/ | [waylandmath/calg2](https://github.com/waylandmath/calg2) |
| Geometry | https://waylandmath.github.io/geometry/ | [waylandmath/geometry](https://github.com/waylandmath/geometry) |

## Library
| Topic | File | Problem types |
|---|---|---|
| Systems of equations and inequalities | `library/systems.js` | 12 |
| Functions and transformations | `library/functions.js` | 11 |
| Quadratics | `library/quadratics.js` | 10 |
| Polynomials | `library/polynomials.js` | 8 |
| Geometry: Pythagorean theorem, special right triangles, radicals | `library/geometry.js` | 8 |
| Geometry: parallel lines, transversals, angles | `library/angles.js` | 8 |

Made by Mr. Hopps and Claude.
