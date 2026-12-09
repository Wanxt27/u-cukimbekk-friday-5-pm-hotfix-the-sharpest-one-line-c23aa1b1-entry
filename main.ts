import { mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// --- text: the Friday 5 PM hotfix commit subject (89 chars, one line) ---
const TEXT =
  "fix(prod): Friday 5 PM checkout totals patched — deployed before the weekend could notice";

// --- validate: gate rules for entry.txt ---
function isConventionalFix(text: string): boolean {
  return /^fix\([a-z0-9-]+\): /.test(text);
}

function namesBreakAndFix(text: string): boolean {
  // A hotfix subject names what broke (checkout totals) and that it is fixed.
  return text.includes("checkout totals") && /patched|fixed|repaired/.test(text);
}

function validate(text: string): void {
  if (text.length < 1 || text.length > 100) {
    throw new Error(`entry must be 1-100 chars, got ${text.length}`);
  }
  if (text.trim().length === 0) throw new Error("entry must not be only whitespace");
  if (text !== text.trim()) throw new Error("entry must not start or end with whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (!isConventionalFix(text)) {
    throw new Error("entry must read as a conventional fix commit subject");
  }
  if (!namesBreakAndFix(text)) {
    throw new Error("entry must name what broke and that it is fixed");
  }
}

// --- build: the entry text is the constant, unchanged ---
const entry = TEXT;

// --- validate ---
validate(entry);

// --- write: to $OUTPUT_DIR/entry.txt (default /output), never deleting the dir ---
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
rmSync(target, { force: true });
writeFileSync(target, entry, "utf8");

// --- verify: read back and check byte-identical ---
const back = readFileSync(target, "utf8");
if (back !== entry) throw new Error("entry.txt does not match TEXT");
console.log(
  `wrote ${target}: ${entry.length} chars, ` +
    `${Buffer.byteLength(entry, "utf8")} bytes, one commit subject`,
);
