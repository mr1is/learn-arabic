import { useEffect, useRef, useState } from "react";
import { POLICY_VERSION, saveSession } from "../lib/account";
import PolicyText from "./PolicyText";

/**
 * زر «المتابعة مع Google» الفعلي عبر Google Identity Services.
 * المتصفح يحصل على ID token من Google ويرسله للخادم الذي يتحقق من
 * التوقيع والمُصدِر والجمهور والانتهاء؛ لا سرّ عميل في أي مكان.
 * حساب جديد بلا موافقة سياسة: الخادم يرد need_consent فنعرض السياسة
 * ومربع الموافقة هنا ثم نعيد الإرسال بنفس الاعتماد.
 */
const GOOGLE_CLIENT_ID =
  "445288975839-qld368adgb3c6la3ivq97hh5kce20bku.apps.googleusercontent.com";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export default function GoogleButton({ consent = false }: { consent?: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  const consentRef = useRef(consent);
  consentRef.current = consent;
  const [pendingCredential, setPendingCredential] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function sendCredential(credential: string, withConsent: boolean) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ credential, consent: withConsent, policyVersion: POLICY_VERSION }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 428 && data?.need_consent) {
        setPendingCredential(credential);
        return;
      }
      if (!res.ok || !data?.token) {
        setError(data?.error || "تعذر تسجيل الدخول بـGoogle، حاول مجدداً");
        return;
      }
      saveSession(data.token, data.name);
      window.location.href = "/";
    } catch {
      setError("تعذر الاتصال، تحقق من الإنترنت وحاول مجدداً");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    function render() {
      if (cancelled || !holder.current || !window.google) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response: { credential?: string }) => {
          if (response.credential) void sendCredential(response.credential, consentRef.current);
        },
      });
      holder.current.innerHTML = "";
      window.google.accounts.id.renderButton(holder.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "pill",
        locale: "ar",
        width: Math.min(holder.current.clientWidth || 320, 400),
      });
    }
    if (window.google) {
      render();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = render;
      script.onerror = () => { if (!cancelled) setFailed(true); };
      document.head.appendChild(script);
    }
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mt-6">
      <div ref={holder} className="flex min-h-[44px] w-full items-center justify-center" />
      {failed ? (
        <p role="alert" className="mt-2 text-center text-sm font-bold text-muted-foreground">
          تعذر تحميل زر Google، سجّل بالبريد وكلمة السر أو حدّث الصفحة.
        </p>
      ) : null}
      {busy ? (
        <p role="status" className="mt-2 text-center text-sm font-bold">جارٍ تسجيل الدخول بـGoogle…</p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 px-4 py-3 font-bold text-destructive">
          {error}
        </p>
      ) : null}
      {pendingCredential ? (
        <section className="mt-4 rounded-2xl bg-muted/60 p-4">
          <h2 className="font-extrabold">خطوة أخيرة قبل إنشاء حسابك</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            هذا أول دخول لك بـGoogle، فاقرأ سياسة الاستخدام والخصوصية ووافق عليها لإنشاء حسابك.
          </p>
          <details className="mt-3 rounded-2xl bg-background px-4 py-3" open>
            <summary className="cursor-pointer font-extrabold">سياسة الاستخدام والخصوصية كاملة</summary>
            <div className="mt-2 max-h-64 overflow-y-auto"><PolicyText /></div>
          </details>
          <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl bg-background px-4 py-3">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-1 h-5 w-5 shrink-0"
            />
            <span className="text-sm font-bold">
              أوافق على سياسة الاستخدام والخصوصية، وأفهم أن اختيار عمر طفلي ومساره مسؤوليتي.
            </span>
          </label>
          <button
            type="button"
            disabled={!agreed || busy}
            onClick={() => void sendCredential(pendingCredential, true)}
            className="mt-3 w-full rounded-2xl bg-primary px-4 py-3 font-extrabold text-primary-foreground disabled:opacity-60"
          >
            {busy ? "جارٍ إنشاء الحساب…" : "أوافق، أنشئ حسابي"}
          </button>
        </section>
      ) : null}
    </div>
  );
}
