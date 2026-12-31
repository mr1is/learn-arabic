import { useState, type FormEvent } from "react";

/**
 * شاشة تسجيل دخول ألف باء — بفكرة NameThatUI وبأمر البشمهندس: بدون Apple.
 * دلالات نموذج أصلية: form حقيقي وزر submit ليعمل Enter، وسمات autocomplete
 * كما هي حتى تملأ مديرات كلمات السر وpasskeys الحقول، وزر عين type="button"
 * حتى لا يُرسل النموذج، و«المتابعة مع Google» فقط فوق فاصل «أو».
 * المعالجات تُمرَّر من الخارج عند ربط الخلفية (حسابات + Google OAuth).
 */
export interface SignInFormProps {
  onEmailSignIn?: (email: string, password: string) => void | Promise<void>;
  onGoogleSignIn?: () => void | Promise<void>;
  error?: string | null;
  busy?: boolean;
}

export default function SignInForm({ onEmailSignIn, onGoogleSignIn, error, busy }: SignInFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // نقرأ القيم وقت الإرسال، لأن الملء التلقائي قد لا يحدّث حالة الإطار
    const data = new FormData(event.currentTarget);
    void onEmailSignIn?.(String(data.get("email") ?? ""), String(data.get("password") ?? ""));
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
          onClick={() => void onGoogleSignIn?.()}
          disabled={busy}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl border bg-background px-4 py-3 font-bold transition hover:bg-muted disabled:opacity-60"
        >
          <span aria-hidden className="text-lg font-black">G</span>
          المتابعة مع Google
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
          <p id="signin-password-hint" className="mt-1 text-sm text-muted-foreground">6 أرقام</p>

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
      </div>
    </main>
  );
}
