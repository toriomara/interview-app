import fs from "node:fs";
import path from "node:path";
const rawDir = path.join(process.cwd(), "raw");
const levelMap = { "🟢": "junior", "🟡": "middle", "🟠": "senior", "🔴": "lead" };
const topics = [];
const questions = [];
for (const file of fs.readdirSync(rawDir).filter((f) => f.endsWith(".md")).sort()) {
  const slug = file.replace(/\.md$/, "");
  const lines = fs.readFileSync(path.join(rawDir, file), "utf8").split(/\r?\n/);
  let title = slug, level = null, n = 0;
  for (const line of lines) {
    const h3 = line.match(/^### (.+?):?\s*$/);
    if (h3) { title = h3[1].trim(); continue; }
    const h4 = line.match(/^#### (\S+)/);
    if (h4) { level = levelMap[h4[1]] ?? null; continue; }
    const q = line.match(/^- \[(.+)\]\((https?:[^)]+)\)\s*$/);
    if (q && level) {
      n++;
      questions.push({ id: `${slug}-${String(n).padStart(3, "0")}`, topic: slug, level, question: q[1], video: q[2] });
    }
  }
  topics.push({ slug, title });
}
fs.mkdirSync("data", { recursive: true });
fs.writeFileSync("data/topics.json", JSON.stringify(topics, null, 2));
fs.writeFileSync("data/questions.json", JSON.stringify(questions, null, 2));
// batches for answer generation
fs.mkdirSync("data/batches", { recursive: true });
const size = 25;
for (let i = 0; i < questions.length; i += size) {
  fs.writeFileSync(`data/batches/batch-${String(i / size).padStart(2, "0")}.json`,
    JSON.stringify(questions.slice(i, i + size).map(({ id, question }) => ({ id, question })), null, 1));
}
console.log(topics.length, "topics", questions.length, "questions");
