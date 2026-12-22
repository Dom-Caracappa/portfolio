// `pnpm content:check`: check every content entry at once and list every
// problem (Phase 5 step P5-3a; workbench requirements R2, R13–R16).
// Exits with 1 if there are errors, so it can stand in for a build while
// writing. Warnings are listed but don't fail it.
import { checkAll, formatProblem } from "../src/lib/content/check-all.mjs";

const problems = await checkAll(process.cwd());
const errors = problems.filter((p) => p.severity === "error");
const warnings = problems.filter((p) => p.severity === "warning");

let file;
for (const problem of problems) {
  if (problem.file !== file) {
    file = problem.file;
    console.log(`\n${file}`);
  }
  console.log(`  ${formatProblem(problem).slice(file.length).replace(/^:/, "line ").trimStart()}`);
}

const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
console.log(`\n${errors.length ? "✗" : "✓"} ${count(errors.length, "error")}, ${count(warnings.length, "warning")} in src/content/`);
process.exitCode = errors.length ? 1 : 0;
