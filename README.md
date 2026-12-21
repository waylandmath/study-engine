# Study engine

The shared engine and problem library behind the Wayland math department's study practice sites.

Each site has a tab per unit. Students pick a problem type (or mixed practice, weighted by how much each
type counts on the test) and get a new randomly generated problem every time, with answer checking,
specific feedback, three hints and a worked solution. No logins, no student data.

## How it's used
A teacher uploads unit documents (tests, quizzes, review packets) to Claude. Claude reads them, reuses
problem types from this library or writes new ones, sets the weights from the test's point values,
tests everything, and pushes the course site when the teacher says so. See `CLAUDE.md` for the full workflow.

## Courses
| Course | Site | Repository |
|---|---|---|
| College Algebra 2 | https://waylandmath.github.io/calg2/ | [waylandmath/calg2](https://github.com/waylandmath/calg2) |

## Library
| Topic | File | Problem types |
|---|---|---|
| Systems of equations and inequalities | `library/systems.js` | 12 |
| Functions and transformations | `library/functions.js` | 11 |
| Quadratics | `library/quadratics.js` | 10 |
| Polynomials | `library/polynomials.js` | 8 |

Made by Mr. Hopps and Claude.
