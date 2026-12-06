// Self-test harness: generate seeded random scrambles of 16-18 face
// turns (no two neighbours on the same face), solve each one, replay
// the solution to check the cube is solved, and report move counts
// and the estimated competition score (par = scramble length - 2,
// points = 200 + 800 * min(1, par / moves)^2, total = 1000 * mean).
// Usage: node selftest.ts [nodeBudgetPerCube] [cubeCount] [seed]

import {
  SOLVED_FACELETS,
  applyMovesToFacelets,
  cubieToFacelets,
  initTables,
  movesToString,
  parseFacelets,
  solveFacelets,
} from "./solver.ts";

const budget = Number(process.argv[2] || 7500000);
const count = Number(process.argv[3] || 20);
let seed = Number(process.argv[4] || 20261206);

function random() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function randomScramble() {
  const length = 16 + Math.floor(random() * 3);
  const moves = [];
  let prevFace = -1;
  for (let i = 0; i < length; i++) {
    let face = Math.floor(random() * 6);
    while (face === prevFace) face = Math.floor(random() * 6);
    prevFace = face;
    moves.push(face * 3 + Math.floor(random() * 3));
  }
  return moves;
}

const tableStart = Date.now();
initTables();
console.log("table build ms:", Date.now() - tableStart);

let totalPoints = 0;
let totalMoves = 0;
let solved = 0;
const runStart = Date.now();
for (let i = 0; i < count; i++) {
  const scramble = randomScramble();
  const facelets = applyMovesToFacelets(SOLVED_FACELETS, scramble);
  if (cubieToFacelets(parseFacelets(facelets)) !== facelets) {
    throw new Error("facelet round-trip failed on cube " + i);
  }
  const start = Date.now();
  const { moves, nodes } = solveFacelets(facelets, budget);
  const ms = Date.now() - start;
  const ok = applyMovesToFacelets(facelets, moves) === SOLVED_FACELETS;
  if (ok) solved++;
  const par = scramble.length - 2;
  const points = ok
    ? 200 + 800 * Math.min(1, par / moves.length) ** 2
    : 0;
  totalPoints += points;
  totalMoves += moves.length;
  console.log(
    "cube", i + 1,
    "scramble", scramble.length,
    "par", par,
    "moves", moves.length,
    "points", points.toFixed(1),
    "nodes", nodes,
    "ms", ms,
    ok ? "solved" : "FAILED",
    movesToString(moves),
  );
}
console.log("solved:", solved + "/" + count);
console.log("mean moves:", (totalMoves / count).toFixed(2));
console.log("estimated score:", Math.round(1000 * totalPoints / count));
console.log("total ms:", Date.now() - runStart);
