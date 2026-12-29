import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.env.APPLY_ROOT || process.cwd();
const mode = process.argv[2];
const p = (rel) => path.join(root, rel);
const read = (rel) => fs.readFileSync(p(rel), "utf8");
const write = (rel, text) => fs.writeFileSync(p(rel), text);

function apply() {
  let home = read("client/src/pages/Home.tsx");
  if (!home.includes('from "@/components/DailyLesson"')) {
    if (!home.includes('} from "lucide-react";')) throw new Error("lucide import marker missing");
    home = home.replace('} from "lucide-react";', '} from "lucide-react";\nimport { DailyLesson } from "@/components/DailyLesson";');
    const re = /\n[ \t]*<section[^>]*id="daily"[\s\S]*?(?=\n[ \t]*<section[^>]*id="library")/;
    if (!re.test(home)) throw new Error("daily section regex not matched");
    const component = [
      '',
      '        <DailyLesson',
      '          language={language}',
      '          vocabulary={vocabulary}',
      '          onSpeak={(text) => { speakArabic(text, 0.82, voiceGender); markWordReviewed(); }}',
      '          pronunciationFocus={(text) => getPronunciationFocus(text, language)}',
      '        />',
      ''
    ].join("\n");
    home = home.replace(re, component);
    write("client/src/pages/Home.tsx", home);
  }
  let plan = read("docs/DEVELOPMENT-PLAN.md").replace("بحيث النطاق والمسار", "بحسب النطاق والمسار");
  write("docs/DEVELOPMENT-PLAN.md", plan);
  console.log("Applied DailyLesson wiring");
}

function push() {
  fs.rmSync(p("scripts/apply-lessons.mjs"), { force: true });
  try { fs.rmdirSync(p("scripts")); } catch {}
  fs.rmSync(p(".github/workflows/apply-lessons.yml"), { force: true });
  execSync("git config user.name 'github-actions[bot]'", { cwd: root, stdio: "inherit" });
  execSync("git config user.email 'github-actions[bot]@users.noreply.github.com'", { cwd: root, stdio: "inherit" });
  execSync("git add -A", { cwd: root, stdio: "inherit" });
  const status = execSync("git status --porcelain", { cwd: root, encoding: "utf8" });
  console.log(status || "(no changes)");
  if (!status.trim()) return;
  execSync("git commit -m 'Wire DailyLesson into Home (lessons easiest-first with review)'", { cwd: root, stdio: "inherit" });
  try {
    execSync("git push origin HEAD:feat/merge-alf-baa-simplify", { cwd: root, stdio: "inherit" });
  } catch {
    execSync("git pull --rebase origin feat/merge-alf-baa-simplify", { cwd: root, stdio: "inherit" });
    execSync("git push origin HEAD:feat/merge-alf-baa-simplify", { cwd: root, stdio: "inherit" });
  }
}

if (mode === "--apply") apply();
else if (mode === "--push") push();
else { console.error("usage: apply-lessons.mjs --apply|--push"); process.exit(1); }
