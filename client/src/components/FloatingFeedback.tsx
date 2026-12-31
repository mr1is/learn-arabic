import { useState } from "react";

/**
 * الزر العائم في ألف باء: سؤال الأمل في البداية، وأسئلتنا وخانة حرة في النهاية.
 * موضعه عكس زر «تنزيل التطبيق» حتى لا يتصادما. الدعم كل يوم 3–8 ليلاً:
 * الزر أولاً وواتساب الأعمال ثانياً. الإرسال يُمرَّر من الخارج عند ربط الخلفية.
 */
export interface FloatingFeedbackProps {
  stage: "hope" | "end";
  onSubmit?: (kind: "hope" | "end_questions" | "free" | "support", answers: Record<string, string>) => void | Promise<void>;
}

export default function FloatingFeedback({ stage, onSubmit }: FloatingFeedbackProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  async function send() {
    await onSubmit?.(stage === "hope" ? "hope" : "free", { text });
    setSent(true);
  }

  return (
    <div dir="rtl" className="fixed bottom-4 right-4 z-40">
      {open ? (
        <section aria-label="رأيك يهمنا" className="w-72 max-w-[85vw] rounded-3xl border bg-card p-4 shadow-xl">
          {sent ? (
            <p className="font-bold">شكراً لك 🌟 وصلنا رأيك.</p>
          ) : (
            <>
              <h2 className="font-extrabold">
                {stage === "hope" ? "ماذا تأمل من الموقع؟" : "كيف كانت تجربتك اليوم؟"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {stage === "hope"
                  ? "قل لنا باختصار ما تتمنى أن يحققه طفلك هنا."
                  : "ما أعجبك؟ وما الذي نصلحه؟ اكتب بحرية."}
              </p>
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                rows={3}
                maxLength={1000}
                className="mt-3 w-full rounded-2xl border bg-background px-3 py-2 outline-none focus:ring-2"
                placeholder="اكتب هنا…"
              />
              <button
                type="button"
                onClick={() => void send()}
                disabled={!text.trim()}
                className="mt-3 w-full rounded-2xl bg-primary px-4 py-2 font-extrabold text-primary-foreground disabled:opacity-60"
              >
                إرسال
              </button>
              <p className="mt-3 text-xs text-muted-foreground">
                للدعم: اكتب هنا أولاً، ونرد كل يوم من 3 عصراً إلى 8 ليلاً،
                أو راسلنا واتساب الأعمال. لا ترسل كلمة سرك أبداً.
              </p>
            </>
          )}
          <button type="button" onClick={() => setOpen(false)} className="mt-3 w-full rounded-2xl border px-4 py-2 font-bold">
            إغلاق
          </button>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="رأيك ودعمك"
          className="rounded-full bg-primary px-4 py-3 font-extrabold text-primary-foreground shadow-xl"
        >
          💬 رأيك
        </button>
      )}
    </div>
  );
}
