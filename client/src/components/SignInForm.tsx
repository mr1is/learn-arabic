import { useEffect, useState, type FormEvent } from "react";
import { api, clearSession, getSavedName, getToken, saveSession } from "../lib/account";

/**
 * شاشة تسجيل دخول ألف باء — بفكرة NameThatUI وبأمر البشمهندس: بدون Apple.
 * دلالات نموذج أصلية: form حقيقي وزر submit ليعمل Enter، وسمات autocomplete
 * كما هي حتى تملأ مديرات كلمات السر وpasskeys الحقول، وزر عين type="button"
 * حتى لا يُرسل النموذج، و«المتابعة مع Google» فقط فوق فاصل «أو».
 * مربوطة بالخلفية فعلياً: دخول بريد + 6 أرقام، استرجاع برمز يظهر مرة،
 * وزر Google يظهر فقط عند تفعيل OAuth في الخادم وإلا يعرض «قريباً» بصدق.
 */
export interface SignInFormProps {
  onEmailSignIn?: (email: string, password: string) => void | Promise<void>;
  onGoogleSignIn?: () => void | Promise<void>;
  error?: string | null;
  busy?: boolean;
}

export default function SignInForm({ onEmailSignIn, onGoogleSignIn, error: errorProp, busy: busyProp }: SignInFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"signin" | "recover" | "account">(() => (getToken() ? "account" : "signin"));
  const [name, setName] = useState<string | null>(() => getSavedName());
  const [googleOn, setGoogleOn] = useState<boolean | null>(null);
  const [newRecoveryCode, setNewRecoveryCode] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  void onEmailSignIn; void onGoogleSignIn; void errorProp; void busyProp;

  useEffect(() => {
    void api<{ google?: boolean }>("/health").then((h) => setGoogleOn(Boolean(h.google))).catch(() => setGoogleOn(false));
    if (getToken()) {
      void api<{ name: string }>("/me")
        .then((me) => { setName(me.name); saveSession(getToken()!, me.name); })
        .catch(() => { clearSession(); setMode("signin"); });
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // نقرأ القيم وقت الإرسال، لأن الملء التلقائي قد لا يحدّث حالة الإطار
    const data = new FormData(event.currentTarget);
    setBusy(true); setError(null);
    try {
      const result = await api<{ token: string; name: string }>("/login", {
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      });
      saveSession(result.token, result.name);
      setName(result.name);
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تسجيل الدخول");
    } finally { setBusy(false); }
  }

  async function handleRecover(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError(null);
    try {
      const result = await api<{ recoveryCode: string }>("/recover", {
        email: String(data.get("email") ?? ""),
        recoveryCode: String(data.get("recoveryCode") ?? "").trim(),
        newPassword: String(data.get("newPassword") ?? ""),
      });
      setNewRecoveryCode(result.recoveryCode);
      setNotice("تم استبدال كلمة السر. احفظ رمز الاسترجاع الجديد التالي، فهو يظهر مرة واحدة فقط:");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر الاسترجاع");
    } finally { setBusy(false); }
  }

  async function handleDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!window.confirm("سيُحذف حسابك وبياناته نهائياً. هل أنت متأكد؟")) return;
    setBusy(true); setError(null);
    try {
      await api("/delete-account", { password: String(data.get("password") ?? "") });
      clearSession();
      setNotice("حُذف حسابك وبياناته. أهلاً بك متى عدت.");
      setMode("signin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حذف الحساب");
    } finally { setBusy(false); }
  }

  return (
    <main dir="rtl" lang="ar" className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <div className="rounded-3xl border bg-card p-6 shadow-sm">
        <h1 className="text-center text-2xl font-extrabold">أهلاً بك في ألف باء</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          سجّل دخولك لمتابعة مسار طفلك من حيث توقفت
        </p>

        <button
          type="button"
          onClick={() => { if (googleOn) window.location.href = "/api/auth/google"; }}
          disabled={busy || googleOn !== true}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl border bg-background px-4 py-3 font-bold transition hover:bg-muted disabled:opacity-60"
        >
          <span aria-hidden className="text-lg font-black">G</span>
          {googleOn ? "المتابعة مع Google" : "المتابعة مع Google — قريباً"}
        </button>

        <div className="my-5 flex items-center gap-3" aria-hidden>
          <span className="h-px flex-1 bg-border" />
          <span className="text-sm font-bold text-muted-foreground">أو</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} noValidate={false}>
          <label htmlFor="signin-email" className="mb-1 block font-bold">البريد الإلكتروني</label>
          <input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            dir="ltr"
            placeholder="name@example.com"
            className="w-full rounded-2xl border bg-background px-4 py-3 text-left outline-none focus:ring-2"
          />

          <label htmlFor="signin-password" className="mb-1 mt-4 block font-bold">كلمة السر</label>
          <div className="relative">
            <input
              id="signin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              inputMode="numeric"
              pattern="[0-9]{6}"
              title="6 أرقام فقط"
              minLength={6}
              maxLength={6}
              required
              dir="ltr"
              aria-describedby="signin-password-hint"
              placeholder="••••••"
              className="w-full rounded-2xl border bg-background px-4 py-3 pl-12 text-left tracking-[0.4em] outline-none focus:ring-2"
            />
            <button
              type="button"
              onClick={() => setShowPassword((show) => !show)}
              aria-label={showPassword ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 left-2 flex w-10 items-center justify-center rounded-xl text-lg"
            >
              <span aria-hidden>{showPassword ? "🙈" : "👁️"}</span>
            </button>
          </div>
          <p id="signin-password-hint" className="mt-1 text-sm text-muted-foreground">6 أرقام فقط</p>

          {error ? (
            <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 px-4 py-3 font-bold text-destructive">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="mt-5 w-full rounded-2xl bg-primary px-4 py-3 text-lg font-extrabold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? "جارٍ تسجيل الدخول…" : "تسجيل الدخول"}
          </button>
        </form>
        {notice ? <p role="status" className="mt-3 rounded-2xl bg-muted px-4 py-3 font-bold">{notice}</p> : null}
        {newRecoveryCode ? (
          <p dir="ltr" className="mt-2 rounded-2xl border-2 border-dashed px-4 py-3 text-center text-xl font-black tracking-[0.2em]">{newRecoveryCode}</p>
        ) : null}
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm font-bold">
          <a href="/register" className="underline">حساب جديد؟ أنشئ حسابك مجاناً</a>
          <button type="button" className="underline" onClick={() => { setMode(mode === "recover" ? "signin" : "recover"); setError(null); }}>
            نسيت كلمة السر؟
          </button>
        </div>
        {mode === "recover" ? (
          <form onSubmit={handleRecover} className="mt-4 rounded-2xl bg-muted/60 p-4">
            <h2 className="font-extrabold">الاسترجاع برمزك</h2>
            <p className="mt-1 text-sm text-muted-foreground">أدخل بريدك ورمز الاسترجاع الذي ظهر عند التسجيل وكلمة سر جديدة من 6 أرقام.</p>
            <label htmlFor="recover-email" className="mb-1 mt-3 block font-bold">البريد الإلكتروني</label>
            <input id="recover-email" name="email" type="email" autoComplete="username" required dir="ltr" className="w-full rounded-2xl border bg-background px-4 py-3 text-left outline-none focus:ring-2" />
            <label htmlFor="recover-code" className="mb-1 mt-3 block font-bold">رمز الاسترجاع</label>
            <input id="recover-code" name="recoveryCode" type="text" autoComplete="one-time-code" required dir="ltr" className="w-full rounded-2xl border bg-background px-4 py-3 text-left uppercase outline-none focus:ring-2" />
            <label htmlFor="recover-password" className="mb-1 mt-3 block font-bold">كلمة السر الجديدة (6 أرقام)</label>
            <input id="recover-password" name="newPassword" type="password" autoComplete="new-password" inputMode="numeric" pattern="[0-9]{6}"
              title="6 أرقام فقط" minLength={6} maxLength={6} required dir="ltr" className="w-full rounded-2xl border bg-background px-4 py-3 text-left outline-none focus:ring-2" />
            <button type="submit" disabled={busy} className="mt-4 w-full rounded-2xl bg-primary px-4 py-3 font-extrabold text-primary-foreground disabled:opacity-60">
              {busy ? "جارٍ الاسترجاع…" : "استبدال كلمة السر"}
            </button>
          </form>
        ) : null}
        {mode === "account" ? (
          <section className="mt-4 rounded-2xl bg-muted/60 p-4">
            <h2 className="font-extrabold">أهلاً بك{name ? `، ${name}` : ""} 🌟</h2>
            <p className="mt-1 text-sm text-muted-foreground">أنت مسجل دخولك. تقدم طفلك ومساره محفوظان على هذا الجهاز.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href="/" className="rounded-2xl bg-primary px-4 py-2 font-extrabold text-primary-foreground">إلى مسار طفلي</a>
              <button type="button" className="rounded-2xl border px-4 py-2 font-bold" onClick={() => { void api("/logout", {}).catch(() => undefined); clearSession(); setMode("signin"); setName(null); }}>
                تسجيل الخروج
              </button>
            </div>
            <form onSubmit={handleDelete} className="mt-4 border-t pt-3">
              <label htmlFor="delete-password" className="mb-1 block font-bold">حذف حسابي وبياناتي</label>
              <p className="text-sm text-muted-foreground">أدخل كلمة سرك (6 أرقام) لتأكيد الحذف النهائي.</p>
              <input id="delete-password" name="password" type="password" autoComplete="current-password" inputMode="numeric" pattern="[0-9]{6}"
              title="6 أرقام فقط" minLength={6} maxLength={6} required dir="ltr" className="mt-2 w-full rounded-2xl border bg-background px-4 py-3 text-left outline-none focus:ring-2" />
              <button type="submit" disabled={busy} className="mt-3 w-full rounded-2xl border border-destructive px-4 py-2 font-extrabold text-destructive disabled:opacity-60">
                حذف الحساب نهائياً
              </button>
            </form>
          </section>
        ) : null}
      </div>
    </main>
  );
}
