import fs from "node:fs";
import path from "node:path";
const dir = path.join(process.cwd(), "data", "answers");
const out = {};
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
  const text = fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n");
  const parts = text.split(/^=== (.+?) ===\s*$/m);
  for (let i = 1; i < parts.length; i += 2) {
    const id = parts[i].trim();
    const body = parts[i + 1];
    const m = body.match(/\[SHORT\]\s*\n([\s\S]*?)\n\s*\[DETAILED\]\s*\n([\s\S]*)$/);
    if (!m) { console.warn("bad format", id); continue; }
    out[id] = { short: m[1].trim(), detailed: m[2].trim() };
  }
}
fs.writeFileSync(path.join(process.cwd(), "data", "answers.json"), JSON.stringify(out));
const qs = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "questions.json"), "utf8"));
const missing = qs.filter((q) => !out[q.id]).map((q) => q.id);
console.log("answers:", Object.keys(out).length, "of", qs.length, "missing:", missing.length);
if (missing.length) fs.writeFileSync(path.join(process.cwd(), "data", "missing.json"), JSON.stringify(missing));
