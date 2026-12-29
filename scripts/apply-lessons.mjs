import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.env.APPLY_ROOT || process.cwd();
const mode = process.argv[2];
const p = (rel) => path.join(root, rel);
const read = (rel) => fs.readFileSync(p(rel), "utf8");
const write = (rel, text) => fs.writeFileSync(p(rel), text);

function once(text, from, to, label) {
  const i = text.indexOf(from);
  if (i === -1) throw new Error("marker not found: " + label);
  if (text.indexOf(from, i + 1) !== -1) throw new Error("marker not unique: " + label);
  return text.slice(0, i) + to + text.slice(i + from.length);
}

function apply() {
  let home = read("client/src/pages/Home.tsx");
  home = once(home, '} from "lucide-react";', '} from "lucide-react";\nimport { DailyLesson } from "@/components/DailyLesson";', "daily lesson import");
  const start = home.indexOf('        <section id="daily"');
  const end = home.indexOf('        <section id="library"', start);
  if (start === -1 || end === -1) throw new Error("daily section markers missing");
  const component = [
    '        <DailyLesson',
    '          language={language}',
    '          vocabulary={vocabulary}',
    '          onSpeak={(text) => { speakArabic(text, 0.82, voiceGender); markWordReviewed(); }}',
    '          pronunciationFocus={(text) => getPronunciationFocus(text, language)}',
    '        />',
    '',
    ''
  ].join("\n");
  home = home.slice(0, start) + component + home.slice(end);
  write("client/src/pages/Home.tsx", home);

  write("vercel.json", JSON.stringify({
    framework: "vite",
    buildCommand: "vite build",
    outputDirectory: "dist/public",
    redirects: [
      { source: "/:path*", has: [{ type: "host", value: "alf-baa-arabic.vercel.app" }], destination: "https://learn-arabic-brown.vercel.app/:path*", permanent: true },
      { source: "/alf-baa", destination: "/", permanent: true },
      { source: "/alf-baa/:path*", destination: "/", permanent: true }
    ]
  }, null, 2) + "\n");

  let readme = read("README.md");
  const mergePara = "هذا هو المستودع الرئيسي بعد دمج مشروع «ألف باء» (`alf-baa-arabic`) فيه: درس اليوم المصغّر بست كلمات ومسار استمع ← العب ← اختبر نفسك. خطة التطوير والتبسيط في `docs/DEVELOPMENT-PLAN.md`.";
  readme = once(readme, mergePara, mergePara + "\n\nرابط «ألف باء» القديم (`https://alf-baa-arabic.vercel.app`) يحوّل تحويلاً دائماً إلى هذا الموقع (`https://learn-arabic-brown.vercel.app`) بدل الأرشفة.", "readme merge paragraph");
  readme = once(readme, "- مكتبة كلمات قابلة للبحث والتصفية.", "- مسار ١٤ درساً قصيراً مرتبة من الأسهل إلى الأصعب، وكل درس يبدأ بمراجعة سريعة لكلمات الدرس السابق.\n- مكتبة كلمات قابلة للبحث والتصفية.", "readme feature");
  write("README.md", readme);

  let plan = read("docs/DEVELOPMENT-PLAN.md");
  plan = once(plan, "لم يُحذف مستودع ألف باء\nولا تغيّر رابطه حتى يقرر صاحبه.", "لم يُحذف مستودع ألف باء،\nوقرار صاحبه تحويل رابطه القديم إلى «تعلم العربية» بدل الأرشفة (انظر المرحلة 5).", "plan intro");
  plan = once(plan, "- قرار باقٍ: ترتيب الدروس.", "- قرار منفذ: ترتيب الدروس من الأسهل إلى الأصعب (١٤ درساً قصيراً: التحيات، الكلمات المهذبة والوقت، البيت واليوميات، المدرسة واللعب والمشاعر، العائلة، الحيوانات، الفواكه)، وكل درس يبدأ بمراجعة سريعة لكلمات الدرس السابق قبل الكلمات الجديدة.", "plan lesson order");
  plan = once(plan, "- توجيه رابط ألف باء القديم إلى الموقع الموحد أو أرشفة مستودعه (قرار صاحبه).", "- قرار منفذ: تحويل رابط ألف باء القديم (`https://alf-baa-arabic.vercel.app`) تحويلاً دائماً إلى الموقع الموحد (`https://learn-arabic-brown.vercel.app`) بدل الأرشفة؛ القاعدة في `vercel.json` هنا (بحيث النطاق والمسار `/alf-baa`) وفي `alf-baa-arabic/vercel.json`.", "plan redirect");
  write("docs/DEVELOPMENT-PLAN.md", plan);
  console.log("Edits applied");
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
  execSync("git commit -m 'Order lessons easiest-first with previous-lesson review and redirect old Alif Baa link'", { cwd: root, stdio: "inherit" });
  execSync("git push origin HEAD:feat/merge-alf-baa-simplify", { cwd: root, stdio: "inherit" });
}

if (mode === "--apply") apply();
else if (mode === "--push") push();
else { console.error("usage: apply-lessons.mjs --apply|--push"); process.exit(1); }
