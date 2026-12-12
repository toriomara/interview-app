import fs from "node:fs";
import path from "node:path";

const rules = [
  [/\s+dark:(hover:)?(bg|border|text)-(slate|indigo|emerald)-[\w/]+/g, ""],
  [/bg-white\/80/g, "bg-surface/80"],
  [/bg-white/g, "bg-surface"],
  [/border-slate-(200|300)/g, "border-line"],
  [/hover:bg-slate-100/g, "hover:bg-hover"],
  [/bg-slate-200/g, "bg-track"],
  [/text-slate-500/g, "text-muted"],
  [/hover:bg-indigo-500/g, "hover:bg-accent-hover"],
  [/bg-indigo-600/g, "bg-accent"],
  [/text-indigo-600/g, "text-link"],
  [/border-emerald-400\/50/g, "border-ok/50"],
  [/bg-emerald-50/g, "bg-ok/10"],
  [/accent-emerald-600/g, "accent-ok"],
  [/bg-emerald-500/g, "bg-ok"],
];

function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (p.endsWith(".tsx")) {
      let s = fs.readFileSync(p, "utf8");
      const o = s;
      for (const [re, to] of rules) s = s.replace(re, to);
      if (s !== o) { fs.writeFileSync(p, s); console.log("updated", p); }
    }
  }
}
walk("src/app");
walk("src/components");
