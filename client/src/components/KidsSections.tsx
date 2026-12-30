import { useEffect, useRef, useState } from "react";
import { Calculator, Eraser, Palette, PawPrint, Share2, Undo2, Volume2 } from "lucide-react";

type Lang = "ar" | "en";
type Speak = (text: string) => void;

const t = (language: Lang, ar: string, en: string) => (language === "ar" ? ar : en);

/* ---------------- Share ---------------- */

export function ShareAppButton({ language, className = "button-ghost", showLabel = false }: { language: Lang; className?: string; showLabel?: boolean }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = "https://learn-arabic-brown.vercel.app";
    const data = {
      title: "ألف باء — تعلّم العربية",
      text: t(language, "تعلّم العربية والإنجليزية والرسم والحساب بسهولة مع ألف باء", "Learn Arabic, English, drawing and maths the easy way with Alf Baa"),
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      throw new Error("no-share");
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      } catch {
        window.prompt(t(language, "انسخ رابط التطبيق:", "Copy the app link:"), url);
      }
    }
  };
  return (
    <button type="button" onClick={share} className={className} aria-label={t(language, "مشاركة التطبيق", "Share the app")}>
      <Share2 size={showLabel ? 18 : 16} />
      <span className={showLabel ? undefined : "hidden sm:inline"}>{copied ? t(language, "نُسخ الرابط ✓", "Link copied ✓") : t(language, "مشاركة التطبيق", "Share app")}</span>
    </button>
  );
}

/* ---------------- Drawing ---------------- */

const brushColors = ["#e63946", "#f4845f", "#f2cc8f", "#81b29a", "#3d405b", "#6d8ea0", "#9b5de5", "#111111"];
const traceGuides = ["أ", "ب", "ت", "م", "س", "☆", "♡", "○", "△", "□"];

export function DrawingSection({ language }: { language: Lang }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState(brushColors[0]);
  const [size, setSize] = useState(8);
  const [guide, setGuide] = useState(traceGuides[0]);
  const [fill, setFill] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<Array<{ canvas: string | null; fill: Record<string, string> }>>([]);

  const snapshot = () => {
    const canvas = canvasRef.current;
    setHistory((h) => [...h.slice(-29), { canvas: canvas && canvas.width ? canvas.toDataURL() : null, fill }]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const prev = canvas.width ? canvas.toDataURL() : null;
      canvas.width = Math.max(300, Math.floor(rect.width));
      canvas.height = Math.max(260, Math.floor(rect.height));
      const ctx = canvas.getContext("2d");
      if (ctx && prev) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0);
        img.src = prev;
      }
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const pos = (event: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const start = (event: React.PointerEvent) => {
    snapshot();
    drawing.current = true;
    last.current = pos(event);
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  };
  const move = (event: React.PointerEvent) => {
    if (!drawing.current || !last.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = pos(event);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };
  const clear = () => {
    snapshot();
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    setFill({});
  };
  const undo = () => {
    const lastStep = history[history.length - 1];
    if (!lastStep) return;
    setHistory((h) => h.slice(0, -1));
    setFill(lastStep.fill);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (lastStep.canvas) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = lastStep.canvas;
    }
  };
  const shapes: Array<[string, string]> = [
    ["star", "M50 5 L61 38 L96 38 L68 58 L78 92 L50 72 L22 92 L32 58 L4 38 L39 38 Z"],
    ["heart", "M50 88 C20 62 8 44 8 28 C8 14 18 6 30 6 C40 6 47 12 50 20 C53 12 60 6 70 6 C82 6 92 14 92 28 C92 44 80 62 50 88 Z"],
    ["house", "M50 8 L92 44 L80 44 L80 92 L58 92 L58 62 L42 62 L42 92 L20 92 L20 44 L8 44 Z"],
    ["sun", "M50 22 a28 28 0 1 1 0 56 a28 28 0 1 1 0 -56 M50 2 v10 M50 88 v10 M2 50 h10 M88 50 h10 M16 16 l7 7 M77 77 l7 7 M84 16 l-7 7 M23 77 l-7 7"],
  ];

  return (
    <section className="container scroll-mt-24 pb-20 sm:pb-28">
      <p className="eyebrow mb-2">{t(language, "تعلّم الرسم", "Learn drawing")}</p>
      <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {t(language, "ارسم، تتبّع، ولوّن 🎨", "Draw, trace and colour 🎨")}
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-7 text-ink/58">
        {t(language, "اختر حرفاً أو شكلاً وتتبّعه بإصبعك، أو ارسم بحرية، ثم لوّن الأشكال باللمس.", "Pick a letter or shape and trace it with your finger, draw freely, then tap shapes to colour them.")}
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t(language, "اختر ما تتتبعه", "Choose what to trace")}>
        {traceGuides.map((g) => (
          <button key={g} type="button" onClick={() => setGuide(g)} aria-pressed={guide === g}
            className={`flex h-14 w-14 items-center justify-center rounded-[20px] border-2 text-[1.7rem] font-bold shadow-soft transition ${guide === g ? "border-[#b45309] bg-[#d97706] text-white scale-105" : "border-ink/10 bg-white/80 text-ink"}`}>
            {g}
          </button>
        ))}
      </div>

      <div className="relative mt-4 overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-soft">
        <span aria-hidden="true" style={{ color: "rgba(22,50,79,0.10)" }} className="trace-guide pointer-events-none absolute inset-0 flex items-center justify-center px-6 py-4 text-[min(46vw,190px)] font-bold leading-[1.25] select-none">{guide}</span>
        <canvas ref={canvasRef} className="relative block h-[300px] w-full touch-none sm:h-[340px]"
          onPointerDown={start} onPointerMove={move} onPointerUp={() => { drawing.current = false; }} onPointerLeave={() => { drawing.current = false; }}
          aria-label={t(language, "لوحة الرسم", "Drawing board")} />
      </div>

      <div className="mt-3 flex w-full items-center gap-1.5" role="group" aria-label={t(language, "لون القلم", "Brush colour")}>
        {brushColors.map((c) => (
          <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} aria-pressed={color === c}
            className={`aspect-square max-h-10 flex-1 rounded-full border-[3px] transition ${color === c ? "border-ink scale-110" : "border-white shadow"}`} style={{ backgroundColor: c }} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 pb-2">
        <div className="flex gap-2" role="group" aria-label={t(language, "حجم القلم", "Brush size")}>
          {[4, 8, 14].map((s) => (
            <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s}
              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-soft transition ${size === s ? "border-coral bg-coral/15 scale-105" : "border-ink/10 bg-white/80"}`}>
              <span className="rounded-full bg-ink" style={{ width: s, height: s }} />
            </button>
          ))}
        </div>
        <button type="button" onClick={undo} disabled={history.length === 0} className="kid-action disabled:text-ink/45">
          <Undo2 size={16} /> {t(language, "تراجع خطوة", "Undo step")}
        </button>
        <button type="button" onClick={clear} className="kid-action"><Eraser size={16} /> {t(language, "مسح الكل", "Clear all")}</button>
      </div>

      <h3 className="mt-10 font-display text-2xl font-bold text-ink">{t(language, "لوّن باللمس", "Tap to colour")}</h3>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {shapes.map(([name, d]) => (
          <button key={name} type="button" onClick={() => { snapshot(); setFill((f) => ({ ...f, [name]: color })); }}
            className="rounded-[28px] border-2 border-ink/10 bg-white p-4 shadow-soft transition hover:-translate-y-1 active:scale-95" aria-label={`${t(language, "لوّن", "Colour")} ${name}`}>
            <svg viewBox="0 0 100 100" className="mx-auto h-28 w-28">
              <path d={d} fill={fill[name] ?? "#ffffff"} stroke="#16324f" strokeWidth="3" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Maths ---------------- */

const numberWords: Array<[number, string, string]> = [
  [0, "صِفْر", "zero"], [1, "وَاحِد", "one"], [2, "اِثْنَان", "two"], [3, "ثَلَاثَة", "three"],
  [4, "أَرْبَعَة", "four"], [5, "خَمْسَة", "five"], [6, "سِتَّة", "six"], [7, "سَبْعَة", "seven"],
  [8, "ثَمَانِيَة", "eight"], [9, "تِسْعَة", "nine"], [10, "عَشَرَة", "ten"],
];

function newQuestion() {
  const add = Math.random() < 0.6;
  const a = 1 + Math.floor(Math.random() * 9);
  const b = add ? 1 + Math.floor(Math.random() * (10 - a)) : 1 + Math.floor(Math.random() * a);
  const answer = add ? a + b : a - b;
  const options = Array.from(new Set([answer, answer + 1, Math.max(0, answer - 1), answer + 2])).slice(0, 4)
    .sort(() => Math.random() - 0.5);
  return { a, b, add, answer, options };
}

export function MathSection({ language, speakArabic, speakEnglish }: { language: Lang; speakArabic: Speak; speakEnglish: Speak }) {
  const [selected, setSelected] = useState(3);
  const [question, setQuestion] = useState(newQuestion);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const speakNumber = (n: number) => {
    const [, ar, en] = numberWords[n];
    if (language === "ar") speakArabic(ar); else speakEnglish(en);
  };
  const apples = (n: number) => "🍎".repeat(n) || "—";

  return (
    <section className="container scroll-mt-24 pb-20 sm:pb-28">
      <p className="eyebrow mb-2">{t(language, "تعلّم الحساب", "Learn maths")}</p>
      <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {t(language, "الأرقام والعدّ والجمع والطرح 🔢", "Numbers, counting, adding and taking away 🔢")}
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-7 text-ink/58">
        {t(language, "المس الرقم لتسمع اسمه وترى التفاحات، ثم حلّ المسألة بالصور.", "Tap a number to hear its name and see the apples, then solve the picture sum.")}
      </p>

      <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-11">
        {numberWords.map(([n, ar, en]) => (
          <button key={n} type="button" aria-pressed={selected === n}
            onClick={() => { setSelected(n); speakNumber(n); }}
            className={`rounded-[24px] border-2 p-3 py-4 text-center shadow-soft transition ${selected === n ? "border-[#b45309] bg-[#d97706] text-white scale-105" : "border-ink/10 bg-white text-ink"}`}>
            <span className="block text-3xl font-extrabold">{n}</span>
            <span className="mt-1 block text-sm font-bold">{language === "ar" ? ar : en}</span>
            <Volume2 size={14} className="mx-auto mt-1 opacity-70" />
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-3xl border border-ink/10 bg-white p-5 text-center shadow-soft" aria-live="polite">
        <span className="text-4xl leading-relaxed">{apples(selected)}</span>
        <p className="mt-2 font-display text-2xl font-bold text-ink">
          {selected} = {language === "ar" ? numberWords[selected][1] : numberWords[selected][2]}
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-ink/10 bg-cream p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
            <Calculator size={22} /> {t(language, "مسألة بالصور", "Picture sum")}
          </h3>
          <span className="text-sm font-bold text-ink/55">{t(language, "النقاط", "Score")}: {score} ⭐</span>
        </div>
        <p className="mt-5 text-center text-3xl leading-relaxed" dir="ltr">
          {apples(question.a)} <strong>{question.add ? "+" : "−"}</strong> {apples(question.b)} <strong>= ؟</strong>
        </p>
        <p className="mt-2 text-center font-display text-3xl font-extrabold text-ink" dir="ltr">
          {question.a} {question.add ? "+" : "−"} {question.b} = ?
        </p>
        <div className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-3">
          {question.options.map((option) => {
            const state = choice === null ? "" : option === question.answer ? "border-[#087db4] bg-[#087db4] text-white" : option === choice ? "border-[#b45309] bg-[#d97706] text-white" : "bg-ink/10 text-ink/55";
            return (
              <button key={option} type="button" disabled={choice !== null}
                onClick={() => { setChoice(option); if (option === question.answer) { setScore((s) => s + 1); speakNumber(option); } }}
                className={`rounded-[20px] border-2 border-ink/10 bg-white py-5 text-3xl font-extrabold text-ink shadow-soft transition active:scale-95 ${state}`}>
                {option}
              </button>
            );
          })}
        </div>
        {choice !== null && (
          <div className="mt-5 text-center">
            <p className="font-bold text-ink">{choice === question.answer ? t(language, "أحسنت! 🎉", "Well done! 🎉") : `${t(language, "الإجابة الصحيحة", "The right answer is")} ${question.answer}`}</p>
            <button type="button" className="button-primary mt-3" onClick={() => { setQuestion(newQuestion()); setChoice(null); }}>
              {t(language, "مسألة جديدة", "New sum")}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- Colours & animals (tap to hear) ---------------- */

const colors: Array<[string, string, string]> = [
  ["#e63946", "أَحْمَر", "red"], ["#4361ee", "أَزْرَق", "blue"], ["#2a9d8f", "أَخْضَر", "green"],
  ["#f4d35e", "أَصْفَر", "yellow"], ["#f4845f", "بُرْتُقَالِيّ", "orange"], ["#9b5de5", "بَنَفْسَجِيّ", "purple"],
  ["#ef6aa5", "وَرْدِيّ", "pink"], ["#8a5a3b", "بُنِّيّ", "brown"], ["#222222", "أَسْوَد", "black"],
  ["#ffffff", "أَبْيَض", "white"], ["#9aa0a6", "رَمَادِيّ", "grey"], ["#d4af37", "ذَهَبِيّ", "gold"],
];

const animals: Array<[string, string, string]> = [
  ["🐱", "قِطَّة", "cat"], ["🐶", "كَلْب", "dog"], ["🦁", "أَسَد", "lion"], ["🐘", "فِيل", "elephant"],
  ["🐴", "حِصَان", "horse"], ["🐄", "بَقَرَة", "cow"], ["🐔", "دَجَاجَة", "hen"], ["🦆", "بَطَّة", "duck"],
  ["🐸", "ضِفْدَع", "frog"], ["🐵", "قِرْد", "monkey"], ["🐰", "أَرْنَب", "rabbit"], ["🦊", "ثَعْلَب", "fox"],
];

export function ColorsAnimalsSection({ language, speakArabic, speakEnglish }: { language: Lang; speakArabic: Speak; speakEnglish: Speak }) {
  const [lastColor, setLastColor] = useState<string | null>(null);
  const [lastAnimal, setLastAnimal] = useState<string | null>(null);
  return (
    <div className="mt-12">
      <h3 className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
        <Palette size={22} /> {t(language, "الألوان: المس وانطق", "Colours: tap and hear")}
      </h3>
      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {colors.map(([hex, ar, en]) => (
          <button key={hex} type="button"
            onClick={() => { setLastColor(hex); if (language === "ar") speakArabic(ar); else speakEnglish(en); }}
            className={`rounded-[26px] border-2 p-3 pb-4 text-center shadow-soft transition active:scale-95 ${lastColor === hex ? "border-ink scale-[1.04] brightness-[.85]" : "border-white/70"}`}
            style={{ backgroundColor: hex }} aria-label={language === "ar" ? ar : en}>
            <span className={`block pt-8 font-display text-lg font-extrabold ${hex === "#ffffff" || hex === "#f4d35e" ? "text-ink" : "text-white"}`}>
              {language === "ar" ? ar : en}
            </span>
            <Volume2 size={15} className={`mx-auto mt-1 ${hex === "#ffffff" || hex === "#f4d35e" ? "text-ink/60" : "text-white/80"}`} />
          </button>
        ))}
      </div>

      <h3 className="mt-10 flex items-center gap-2 font-display text-2xl font-bold text-ink">
        <PawPrint size={22} /> {t(language, "الحيوانات: المس وانطق", "Animals: tap and hear")}
      </h3>
      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {animals.map(([emoji, ar, en]) => (
          <button key={ar} type="button"
            onClick={() => { setLastAnimal(ar); if (language === "ar") speakArabic(ar); else speakEnglish(en); }}
            className={`rounded-[26px] border-2 p-4 py-5 text-center shadow-soft transition active:scale-95 ${lastAnimal === ar ? "border-[#b45309] bg-[#d97706]/25 scale-[1.04]" : "border-ink/10 bg-white"}`}
            aria-label={language === "ar" ? ar : en}>
            <span className="block text-5xl" aria-hidden="true">{emoji}</span>
            <span className="mt-2 block font-display text-lg font-extrabold text-ink">{language === "ar" ? ar : en}</span>
            <Volume2 size={15} className="mx-auto mt-1 text-ink/45" />
          </button>
        ))}
      </div>
    </div>
  );
}
