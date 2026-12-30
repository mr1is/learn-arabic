import { useEffect, useMemo, useState } from "react";
import { Check, Download, PlayCircle, Sparkles, X } from "lucide-react";

type Lang = "ar" | "en";
const t = (language: Lang, ar: string, en: string) => (language === "ar" ? ar : en);

export type AgeBand = "2-3" | "4-5" | "6-7" | "8-10" | "11+";
export type GoalKey = "arabic" | "english" | "math" | "drawing" | "play";
export type FocusKey = "fun" | "school" | "confidence" | "daily";
export type PathAction = GoalKey | "today" | "letters" | "words";

export type ParentProfile = {
  age: AgeBand;
  goals: GoalKey[];
  focus: FocusKey;
};

const PROFILE_KEY = "alfBaaParentProfile";
const DONE_KEY = "alfBaaParentOnboardingDone";

export function loadParentProfile(): ParentProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ParentProfile;
    if (!parsed.age || !Array.isArray(parsed.goals) || !parsed.goals.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isParentOnboardingDone(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(DONE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveParentProfile(profile: ParentProfile) {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    window.localStorage.setItem(DONE_KEY, "1");
  } catch {
    // Private mode: the path still shows for this visit.
  }
}

export function markParentOnboardingDone() {
  try {
    window.localStorage.setItem(DONE_KEY, "1");
  } catch {
    // Private mode.
  }
}

/* ---------------- Smart local analysis ----------------
   A small on-device rule engine: it reads the child's age, what the
   parent wants to teach, and the goal, then orders a short daily path.
   Nothing leaves the device and no account is needed. */

const actionMeta: Record<PathAction, { ar: string; en: string; icon: string; whyAr: string; whyEn: string }> = {
  arabic: { ar: "العربية", en: "Arabic", icon: "أ ب", whyAr: "كلمات فصيحة مشكولة تنطق عند اللمس", whyEn: "Vocalised Fusha words that speak on tap" },
  english: { ar: "الإنجليزية", en: "English", icon: "Aa", whyAr: "كلمات وحروف إنجليزية بسيطة", whyEn: "Simple English words and letters" },
  today: { ar: "درس اليوم", en: "Today’s lesson", icon: "▶", whyAr: "ست كلمات فقط: استمع، العب، اختبر", whyEn: "Just six words: listen, play, test" },
  letters: { ar: "الحروف ومخارجها", en: "Letters & makhraj", icon: "أ ب ت", whyAr: "الحرف ينطق فوراً مع مخرجه الصحيح", whyEn: "Each letter speaks with its correct makhraj" },
  words: { ar: "الكلمات والعبارات", en: "Words & phrases", icon: "📖", whyAr: "مكتبة كلمات وعبارات يومية", whyEn: "A library of everyday words and phrases" },
  drawing: { ar: "الرسم", en: "Drawing", icon: "🎨", whyAr: "تتبّع الحروف والأشكال والتلوين باللمس", whyEn: "Trace letters and shapes, colour by touch" },
  math: { ar: "الحساب", en: "Maths", icon: "🧮", whyAr: "أرقام تنطق وجمع وطرح بالصور", whyEn: "Speaking numbers, picture addition and subtraction" },
  play: { ar: "اللعب والاختبار", en: "Play & quiz", icon: "✨", whyAr: "ألوان وحيوانات تنطق ومطابقة ممتعة", whyEn: "Speaking colours and animals, fun matching" },
};

const ageBasePath: Record<AgeBand, PathAction[]> = {
  "2-3": ["play", "drawing", "letters", "today"],
  "4-5": ["letters", "play", "drawing", "math", "today"],
  "6-7": ["today", "letters", "words", "math", "play"],
  "8-10": ["today", "words", "math", "play", "letters"],
  "11+": ["words", "today", "play", "math", "letters"],
};

const ageMinutes: Record<AgeBand, number> = { "2-3": 5, "4-5": 8, "6-7": 10, "8-10": 12, "11+": 15 };

const focusBoost: Record<FocusKey, PathAction[]> = {
  fun: ["play", "drawing"],
  school: ["today", "math", "letters"],
  confidence: ["letters", "play", "today"],
  daily: ["today", "words"],
};

export type RecommendedStep = { action: PathAction; title: string; why: string; icon: string };

export function analyzeParentProfile(profile: ParentProfile, language: Lang): { summary: string; minutes: number; steps: RecommendedStep[] } {
  const ordered: PathAction[] = [];
  const push = (action: PathAction) => {
    if (!ordered.includes(action)) ordered.push(action);
  };
  // What the parent asked for first, then the goal boost, then the
  // age-appropriate base path.
  profile.goals.forEach(push);
  focusBoost[profile.focus].forEach(push);
  ageBasePath[profile.age].forEach(push);
  const steps = ordered.slice(0, 4).map((action) => ({
    action,
    title: t(language, actionMeta[action].ar, actionMeta[action].en),
    why: t(language, actionMeta[action].whyAr, actionMeta[action].whyEn),
    icon: actionMeta[action].icon,
  }));
  const minutes = ageMinutes[profile.age] + (profile.focus === "school" ? 3 : 0);
  const ageLabel = profile.age === "11+" ? t(language, "11 سنة فأكثر", "11+") : t(language, `${profile.age} سنوات`, `${profile.age} years`);
  const goalLabels = profile.goals.map((goal) => t(language, actionMeta[goal].ar, actionMeta[goal].en)).join(language === "ar" ? "، " : ", ");
  const summary =
    language === "ar"
      ? `لطفل عمره ${ageLabel} وهدفك ${goalLabels}: مسار قصير من ${steps.length} خطوات، نحو ${minutes} دقائق في اليوم، يبدأ بما اخترته ويناسب عمره.`
      : `For a child aged ${ageLabel} learning ${goalLabels}: a short ${steps.length}-step path, about ${minutes} minutes a day, starting with your choices and fitting their age.`;
  return { summary, minutes, steps };
}

export function RecommendedPath({
  language,
  profile,
  onGo,
  onEdit,
}: {
  language: Lang;
  profile: ParentProfile;
  onGo: (action: PathAction) => void;
  onEdit?: () => void;
}) {
  const plan = useMemo(() => analyzeParentProfile(profile, language), [profile, language]);
  return (
    <section className="parent-path" aria-label={t(language, "المسار المقترح لطفلك", "Suggested path for your child")}>
      <div className="parent-path-head">
        <span className="parent-path-badge"><Sparkles size={15} /> {t(language, "مسار مقترح لطفلك", "Suggested path for your child")}</span>
        {onEdit && (
          <button type="button" className="parent-edit-button" onClick={onEdit}>
            {t(language, "تعديل العمر والهدف", "Edit age & goal")}
          </button>
        )}
      </div>
      <p className="parent-path-summary">{plan.summary}</p>
      <ol className="parent-path-steps">
        {plan.steps.map((step, index) => (
          <li key={step.action}>
            <button type="button" className="parent-step" onClick={() => onGo(step.action)}>
              <span className="parent-step-number">{index + 1}</span>
              <span className="parent-step-icon" aria-hidden="true">{step.icon}</span>
              <span className="parent-step-text">
                <strong>{step.title}</strong>
                <small>{step.why}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------- First-open parent onboarding ---------------- */

const ageOptions: Array<{ value: AgeBand; ar: string; en: string }> = [
  { value: "2-3", ar: "2–3 سنوات", en: "2–3 years" },
  { value: "4-5", ar: "4–5 سنوات", en: "4–5 years" },
  { value: "6-7", ar: "6–7 سنوات", en: "6–7 years" },
  { value: "8-10", ar: "8–10 سنوات", en: "8–10 years" },
  { value: "11+", ar: "11 فأكثر", en: "11+" },
];

const goalOptions: Array<{ value: GoalKey; ar: string; en: string; icon: string }> = [
  { value: "arabic", ar: "العربية", en: "Arabic", icon: "أ ب" },
  { value: "english", ar: "الإنجليزية", en: "English", icon: "Aa" },
  { value: "math", ar: "الحساب", en: "Maths", icon: "🧮" },
  { value: "drawing", ar: "الرسم", en: "Drawing", icon: "🎨" },
  { value: "play", ar: "اللعب", en: "Play", icon: "✨" },
];

const focusOptions: Array<{ value: FocusKey; ar: string; en: string }> = [
  { value: "fun", ar: "يتعلم باللعب والمرح", en: "Learn through play and fun" },
  { value: "school", ar: "يستعد للمدرسة ويتفوق", en: "Get ready for school" },
  { value: "confidence", ar: "ينطق بثقة ومخارج صحيحة", en: "Speak confidently, correct makhraj" },
  { value: "daily", ar: "عادة يومية قصيرة", en: "A short daily habit" },
];

export function ParentOnboarding({
  language,
  initial,
  onDone,
  onSkip,
}: {
  language: Lang;
  initial?: ParentProfile | null;
  onDone: (profile: ParentProfile) => void;
  onSkip: () => void;
}) {
  const [age, setAge] = useState<AgeBand>(initial?.age ?? "4-5");
  const [goals, setGoals] = useState<GoalKey[]>(initial?.goals?.length ? initial.goals : ["arabic", "play"]);
  const [focus, setFocus] = useState<FocusKey>(initial?.focus ?? "fun");
  const [analyzed, setAnalyzed] = useState(false);
  const profile: ParentProfile = { age, goals, focus };

  const toggleGoal = (goal: GoalKey) => {
    setAnalyzed(false);
    setGoals((current) => {
      if (current.includes(goal)) return current.length === 1 ? current : current.filter((item) => item !== goal);
      return [...current, goal];
    });
  };

  return (
    <section className="container parent-onboarding" aria-label={t(language, "إعداد تعليم طفلك", "Set up your child’s learning")}>
      <p className="chooser-greeting">{t(language, "👋 أهلاً بك أيها الأب / الأم", "👋 Welcome, mum / dad")}</p>
      <h1 className="chooser-title">{t(language, "لنبنِ مساراً يناسب طفلك", "Let’s build a path that fits your child")}</h1>
      <p className="parent-onboarding-intro">
        {t(
          language,
          "اختر عمر طفلك أو طفلتك وما تريد تعليمه، وسيحلل التطبيق اختيارك ويعرض مساراً مقترحاً في الرئيسية. كل شيء يبقى على هذا الجهاز، بلا حساب وبلا إرسال بيانات.",
          "Choose your child’s age and what you want to teach them. The app analyses your choices and shows a suggested path on the home screen. Everything stays on this device — no account, nothing sent anywhere.",
        )}
      </p>

      <h2 className="parent-question">{t(language, "١. كم عمر طفلك؟", "1. How old is your child?")}</h2>
      <div className="parent-chips" role="group" aria-label={t(language, "عمر الطفل", "Child’s age")}>
        {ageOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={age === option.value}
            className={`parent-chip ${age === option.value ? "is-selected" : ""}`}
            onClick={() => { setAge(option.value); setAnalyzed(false); }}
          >
            {t(language, option.ar, option.en)}
          </button>
        ))}
      </div>

      <h2 className="parent-question">{t(language, "٢. ماذا تريد أن يتعلم؟ (اختر واحداً أو أكثر)", "2. What do you want them to learn? (one or more)")}</h2>
      <div className="parent-goals" role="group" aria-label={t(language, "ما يريد تعليمه", "What to teach")}>
        {goalOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={goals.includes(option.value)}
            className={`parent-goal ${goals.includes(option.value) ? "is-selected" : ""}`}
            onClick={() => toggleGoal(option.value)}
          >
            <span className="parent-goal-icon" aria-hidden="true">{option.icon}</span>
            <span>{t(language, option.ar, option.en)}</span>
            {goals.includes(option.value) && <Check size={16} className="parent-goal-check" />}
          </button>
        ))}
      </div>

      <h2 className="parent-question">{t(language, "٣. ما هدفك الأهم؟", "3. What matters most to you?")}</h2>
      <div className="parent-chips" role="group" aria-label={t(language, "هدف ولي الأمر", "Parent’s goal")}>
        {focusOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={focus === option.value}
            className={`parent-chip ${focus === option.value ? "is-selected" : ""}`}
            onClick={() => { setFocus(option.value); setAnalyzed(false); }}
          >
            {t(language, option.ar, option.en)}
          </button>
        ))}
      </div>

      {!analyzed ? (
        <button type="button" className="chooser-continue parent-analyze" onClick={() => setAnalyzed(true)}>
          <Sparkles size={20} /> {t(language, "حلّل اختياري واعرض المسار", "Analyse my choices and show the path")}
        </button>
      ) : (
        <>
          <RecommendedPath language={language} profile={profile} onGo={() => onDone(profile)} />
          <button type="button" className="chooser-continue parent-analyze" onClick={() => onDone(profile)}>
            <PlayCircle size={20} /> {t(language, "ابدأ بهذا المسار", "Start with this path")}
          </button>
        </>
      )}

      <button type="button" className="parent-skip" onClick={onSkip}>
        {t(language, "تخطي الآن، سأختار بنفسي", "Skip for now, I’ll choose myself")}
      </button>
    </section>
  );
}

/* ---------------- Install the app (PWA) ---------------- */

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const INSTALLED_KEY = "alfBaaAppInstalled";

function wasInstalled(): boolean {
  try { return window.localStorage.getItem(INSTALLED_KEY) === "1"; } catch { return false; }
}
function rememberInstalled() {
  try { window.localStorage.setItem(INSTALLED_KEY, "1"); } catch { /* ignore */ }
}
function forgetInstalled() {
  try { window.localStorage.removeItem(INSTALLED_KEY); } catch { /* ignore */ }
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

type InstallWindow = Window & { __alfBaaInstallPrompt?: BeforeInstallPromptEvent | null };

export function InstallAppButton({
  language,
  className = "chooser-tool",
  showLabel = true,
  floating = false,
}: {
  language: Lang;
  className?: string;
  showLabel?: boolean;
  floating?: boolean;
}) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => isStandalone() || wasInstalled());
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    // Installed earlier (even in a browser tab after refresh): stay hidden.
    if (isStandalone()) rememberInstalled();
    setInstalled(isStandalone() || wasInstalled());
    // Chrome can also confirm an installed related app directly.
    const nav = window.navigator as Navigator & { getInstalledRelatedApps?: () => Promise<unknown[]> };
    nav.getInstalledRelatedApps?.().then((apps) => {
      if (apps && apps.length > 0) { rememberInstalled(); setInstalled(true); }
    }).catch(() => undefined);
    // The prompt is captured in index.html before the app loads; pick it
    // up here so a tap installs directly, with no manual steps.
    const readCaptured = () => {
      const captured = (window as InstallWindow).__alfBaaInstallPrompt;
      if (captured) setPromptEvent(captured);
    };
    readCaptured();
    const onPrompt = (event: Event) => {
      event.preventDefault();
      forgetInstalled();
      setInstalled(false);
      (window as InstallWindow).__alfBaaInstallPrompt = event as BeforeInstallPromptEvent;
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      rememberInstalled();
      setInstalled(true);
      setPromptEvent(null);
      setShowGuide(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("alfbaa-install-available", readCaptured);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("alfbaa-install-available", readCaptured);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (installed) return;
    // Direct system install first; manual steps only if this device
    // truly cannot offer the prompt (e.g. iPhone Safari).
    const event = promptEvent ?? (window as InstallWindow).__alfBaaInstallPrompt ?? null;
    if (event) {
      setShowGuide(false);
      await event.prompt();
      const choice = await event.userChoice.catch(() => null);
      if (choice?.outcome === "accepted") { rememberInstalled(); setInstalled(true); }
      (window as InstallWindow).__alfBaaInstallPrompt = null;
      setPromptEvent(null);
      return;
    }
    setShowGuide((current) => !current);
  };

  if (floating && installed) return null;

  const isIos = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

  return (
    <>
      <button
        type="button"
        onClick={() => void install()}
        className={floating ? "install-floating" : className}
        disabled={installed}
        aria-label={t(language, "تنزيل التطبيق", "Download the app")}
      >
        {installed ? <Check size={18} /> : <Download size={18} />}
        {showLabel && <span>{installed ? t(language, "التطبيق مثبت ✓", "App installed ✓") : t(language, "تنزيل التطبيق", "Download the app")}</span>}
      </button>
      {showGuide && !installed && (
        <div className={floating ? "install-guide install-guide-floating" : "install-guide"} role="note">
          <span>
            {isIos
              ? t(language, "على آيفون: اضغط زر المشاركة في المتصفح ثم «إضافة إلى الشاشة الرئيسية».", "On iPhone: tap the browser Share button, then “Add to Home Screen”.")
              : t(language, "على أندرويد: افتح قائمة المتصفح ⋮ ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».", "On Android: open the browser menu ⋮, then “Install app” or “Add to Home screen”.")}
          </span>
          <button type="button" className="icon-button shrink-0" onClick={() => setShowGuide(false)} aria-label={t(language, "إغلاق", "Close")}>
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}

