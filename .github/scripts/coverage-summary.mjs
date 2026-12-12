// Prints a Markdown table from a coverage-summary.json (Jest and Vitest both
// write one with the "json-summary" reporter). CI appends it to the run's
// summary page: node coverage-summary.mjs "Backend" path >> $GITHUB_STEP_SUMMARY
import { readFileSync } from "node:fs";

const [title, file] = process.argv.slice(2);
if (!title || !file) {
  console.error("usage: coverage-summary.mjs <title> <coverage-summary.json>");
  process.exit(1);
}

const { total } = JSON.parse(readFileSync(file, "utf8"));
const rows = ["statements", "branches", "functions", "lines"].map((key) => {
  const { pct, covered, total: count } = total[key];
  return `| ${key[0].toUpperCase() + key.slice(1)} | ${pct}% | ${covered} / ${count} |`;
});

console.log(
  [`### ${title} test coverage`, "", "| | Covered | |", "| --- | --- | --- |", ...rows, ""].join(
    "\n",
  ),
);
