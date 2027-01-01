import { useState } from "react";
import { sendFeedback } from "../lib/account";

/**
 * الزر العائم في ألف باء: سؤال الأمل في البداية، وأسئلتنا وخانة حرة في النهاية،
 * ودعم كل يوم 3 عصراً–8 ليلاً بتوقيت اليمن: الزر أولاً وواتساب الأعمال ثانياً
 * (دون نشر رقم في الكود). موضعه عند بداية السطر منطقياً (أسفل اليمين عربياً وأسفل اليسار إنجليزياً)،
 * عكس زر «تنزيل التطبيق» عند نهاية السطر، فلا يتصادمان في الاتجاهين.
 * يُرسل فعلياً إلى /api/feedback، ولا يحجب المحتوى، وإغلاقه بلمسة واحدة.
 */
const HOPE_OPTIONS = [
  "يتعلم الحروف والأصوات",
  "يقرأ كلماته الأولى",
  "يحب العربية ويستمتع بها",
  "يتدرّب على الكتابة والرسم",
  "يتعلم الحساب باللعب",
];

type Tab = "hope" | "end" | "support";

function initialTab(): Tab {
  try {
    return window.localStorage.getItem("alifBaaHopeAnswered") ? "end" : "hope";
  } catch {
    return "hope";
  }
}

export default function FloatingFeedback() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>(() => initialTab());
  const [text, setText] = useState("");
  const [hopes, setHopes] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(kind: "hope" | "end_questions" | "support", payload: Record<string, string>, thanks: string) {
    setBusy(true);
    setError(null);
    try {
      await sendFeedback(kind, payload);
      if (kind === "hope") {
        try { window.localStorage.setItem("alifBaaHopeAnswered", "1"); } catch { /* ignore */ }
      }
      setSent(thanks);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر الإرسال، حاول مجدداً");
    } finally {
      setBusy(false);
    }
  }

  const endQuestion = (key: string, question: string, options: string[]) => (
    <fieldset className="mt-3">
      <legend className="font-bold">{question}</legend>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={answers[key] === option}
            onClick={() => setAnswers((a) => ({ ...a, [key]: option }))}
            className={`rounded-full border px-3 py-1.5 text-sm font-bold ${answers[key] === option ? "bg-primary text-primary-foreground" : "bg-background"}`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className="fixed start-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40">
      {open ? (
        <section dir="rtl" aria-label="رأيك يهمنا" className="max-h-[80dvh] w-80 max-w-[88vw] overflow-y-auto rounded-3xl border bg-card p-4 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-extrabold">💬 رأيك ودعمك</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="rounded-xl border px-2.5 py-1 font-bold">✕</button>
          </div>
          {sent ? (
            <p role="status" className="mt-3 font-bold">{sent}</p>
          ) : (
            <>
              <div className="mt-3 flex gap-1.5" role="tablist" aria-label="نوع الرسالة">
                {([["hope", "أملي"], ["end", "رأيي"], ["support", "الدعم"]] as [Tab, string][]).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={tab === value}
                    onClick={() => setTab(value)}
                    className={`flex-1 rounded-2xl border px-2 py-2 text-sm font-extrabold ${tab === value ? "bg-primary text-primary-foreground" : "bg-background"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {tab === "hope" ? (
                <>
                  <h3 className="mt-3 font-extrabold">ماذا تأمل أن يقدّم الموقع لطفلك؟</h3>
                  <p className="mt-1 text-sm text-muted-foreground">اختر ما يناسبك، أو اكتبه بكلماتك. إجابتك تساعدنا نطوّر الموقع.</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {HOPE_OPTIONS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={hopes.includes(option)}
                        onClick={() => setHopes((h) => (h.includes(option) ? h.filter((x) => x !== option) : [...h, option]))}
                        className={`rounded-full border px-3 py-1.5 text-sm font-bold ${hopes.includes(option) ? "bg-primary text-primary-foreground" : "bg-background"}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000}
                    className="mt-3 w-full rounded-2xl border bg-background px-3 py-2 outline-none focus:ring-2"
                    placeholder="أمل آخر… اكتبه هنا" />
                  <button type="button" disabled={busy || (!hopes.length && !text.trim())}
                    onClick={() => void send("hope", { hopes: hopes.join("، "), text }, "شكراً لك! سنعمل على أن يجد طفلك ما تأمله. 🌟")}
                    className="mt-3 w-full rounded-2xl bg-primary px-4 py-2.5 font-extrabold text-primary-foreground disabled:opacity-60">
                    {busy ? "جارٍ الإرسال…" : "إرسال"}
                  </button>
                </>
              ) : null}

              {tab === "end" ? (
                <>
                  <h3 className="mt-3 font-extrabold">كيف كانت تجربة طفلك اليوم؟</h3>
                  {endQuestion("found", "هل وجدت ما كنت تأمله؟", ["نعم", "جزئياً", "ليس بعد"])}
                  {endQuestion("easy", "هل كان الاستخدام سهلاً على طفلك؟", ["سهل", "يحتاج مساعدتي", "صعب"])}
                  {endQuestion("return", "هل ستعودون غداً؟", ["بالتأكيد", "ربما", "لا"])}
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000}
                    className="mt-3 w-full rounded-2xl border bg-background px-3 py-2 outline-none focus:ring-2"
                    placeholder="رأيك أو ملاحظتك… ما الذي نطوّره أولاً؟" />
                  <button type="button" disabled={busy || (!Object.keys(answers).length && !text.trim())}
                    onClick={() => void send("end_questions", { ...answers, text }, "شكراً لوقتك! رأيك يصنع النسخة القادمة من ألف باء. 🌟")}
                    className="mt-3 w-full rounded-2xl bg-primary px-4 py-2.5 font-extrabold text-primary-foreground disabled:opacity-60">
                    {busy ? "جارٍ الإرسال…" : "إرسال رأيي"}
                  </button>
                </>
              ) : null}

              {tab === "support" ? (
                <>
                  <h3 className="mt-3 font-extrabold">تحتاج مساعدة؟</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    نرد عليك كل يوم من 3 عصراً حتى 8 ليلاً بتوقيت اليمن. اكتب لنا من هذا الزر أولاً،
                    أو عبر واتساب الأعمال إن تعذّر الزر. خارج وقت الدعم اترك رسالتك وسنرد في أقرب وقت دعم.
                  </p>
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={1000}
                    className="mt-3 w-full rounded-2xl border bg-background px-3 py-2 outline-none focus:ring-2"
                    placeholder="اكتب سؤالك أو المشكلة التي واجهتك…" />
                  <p className="mt-2 text-xs font-bold text-muted-foreground">لا ترسل كلمة سرك أبداً، ولا بيانات طفلك الشخصية.</p>
                  <button type="button" disabled={busy || !text.trim()}
                    onClick={() => void send("support", { text }, "وصلت رسالتك. شكراً لصبرك، سنرد عليك في وقت الدعم. 🌿")}
                    className="mt-3 w-full rounded-2xl bg-primary px-4 py-2.5 font-extrabold text-primary-foreground disabled:opacity-60">
                    {busy ? "جارٍ الإرسال…" : "إرسال للدعم"}
                  </button>
                </>
              ) : null}

              {error ? <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 px-3 py-2 font-bold text-destructive">{error}</p> : null}
              <button type="button" onClick={() => setOpen(false)} className="mt-3 w-full rounded-2xl border px-4 py-2 font-bold">
                ليس الآن
              </button>
            </>
          )}
        </section>
      ) : (
        <button
          dir="rtl"
          type="button"
          onClick={() => { setOpen(true); setSent(null); }}
          aria-label="رأيك ودعمك"
          className="rounded-full bg-primary px-4 py-3 font-extrabold text-primary-foreground shadow-xl"
        >
          💬 رأيك
        </button>
      )}
    </div>
  );
}
