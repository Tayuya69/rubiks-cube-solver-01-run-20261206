# Rubik's Cube Solver

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Tayuya69/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Tayuya69/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A two-phase (Kociemba-style) Rubik's cube solver in pure TypeScript,
written from scratch for the make.fun bounty
https://make.fun/bounty/rubiks-cube-solver-01-run-20261206

It reads scrambled cubes as 54-letter facelet strings (Kociemba
order U,R,F,D,L,B) from `/input/<id>/cube.txt` and writes a
space-separated move sequence to `/output/<id>/solution.txt` for
`i001`–`i010` (`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override
the directories).

How it works:

- Own cubie representation, coordinate move tables and BFS pruning
  tables, all generated at start-up; no dependencies, no network.
- Phase 1 drives twist, flip and slice-edge positions into the
  subgroup `<U,D,R2,L2,F2,B2>`; phase 2 finishes inside it, with a
  meet-in-the-middle table of every subgroup state within 7 moves
  of solved.
- To keep solutions short it enumerates many phase-1 prefixes of
  increasing length, repeats the search for the three choices of
  phase-1 axis and for the inverse cube, then spends the remaining
  budget on a heuristic-guided deep phase-1 search and on forcing
  the first one to three moves (pre-moves), always searching only
  for a strictly shorter total than the best found so far.
- Budgets are counted in search nodes, never wall-clock time, so
  two runs on the same input write identical bytes. Every solution
  is replay-verified against the scrambled cube before writing.

Run it with `node main.ts`. `node selftest.ts` generates seeded
16–18 move scrambles, solves and replay-verifies each one, and
reports move counts and the estimated competition score.
