// Entry point: solve the 10 scrambled cubes in /input/<id>/cube.txt
// and write move sequences to /output/<id>/solution.txt.
// MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the directories.
// The search budget is a fixed number of search nodes per cube, so
// two runs on the same input write identical bytes.

import fs from "node:fs";
import path from "node:path";
import {
  SOLVED_FACELETS,
  applyMovesToFacelets,
  movesToString,
  solveFacelets,
  stringToMoves,
} from "./solver.ts";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const ids = [];
for (let i = 1; i <= 10; i++) {
  ids.push("i" + String(i).padStart(3, "0"));
}
const NODE_BUDGET_PER_CUBE = 7500000;

function verifySolution(facelets, moves) {
  return applyMovesToFacelets(facelets, moves) === SOLVED_FACELETS;
}

for (const id of ids) {
  const cubePath = path.join(inputDir, id, "cube.txt");
  const facelets = fs.readFileSync(cubePath, "utf8").trim();
  const { moves } = solveFacelets(facelets, NODE_BUDGET_PER_CUBE);
  if (!verifySolution(facelets, moves)) {
    throw new Error("solution does not solve cube " + id);
  }
  const outPath = path.join(outputDir, id, "solution.txt");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, movesToString(moves) + "\n");
}

// Post-write read-back verification: re-read every solution file
// from disk and replay it against the scrambled cube it claims to
// solve, so a truncated or mismatched write fails loudly instead of
// silently producing an unsolved entry.
for (const id of ids) {
  const facelets = fs.readFileSync(
    path.join(inputDir, id, "cube.txt"), "utf8").trim();
  const written = fs.readFileSync(
    path.join(outputDir, id, "solution.txt"), "utf8");
  const moves = stringToMoves(written);
  if (!verifySolution(facelets, moves)) {
    throw new Error("read-back verification failed for cube " + id);
  }
}
