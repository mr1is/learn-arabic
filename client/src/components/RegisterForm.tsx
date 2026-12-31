import { useState, type FormEvent } from "react";

/**
 * شاشة التسجيل الجديد في ألف باء — بنفس فكرة تسجيل الدخول ودون Apple:
 * «المتابعة مع Google» فقط فوق فاصل «أو»، نموذج حقيقي، وautocomplete
 * الصحيح للتسجيل (email وnew-password)، وموافقة السياسة قبل إنشاء الحساب.
 * المعالجات تُمرَّر من الخارج عند ربط الخلفية.
 */
export interface RegisterFormProps {
  onEmailRegister?: (name: string, email: string, password: string) => void | Promise<void>;
  onGoogleSignIn?: () => void | Promise<void>;
  error?: string | null;
  busy?: boolean;
}

export default function RegisterForm({ onEmailRegister, onGoogleSignIn, error, busy }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void onEmailRegister?.(
      String(data.get("name") ?? ""),
      String(data.get("email") ?? ""),
      String(data.get("password") ?? ""),
    );
  }

  return (
    <main dir="rtl" lang="ar" className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <div className="rounded-3xl border bg-card p-6 shadow-sm">
        <h1 className="text-center text-2xl font-extrabold">انضم إلى ألف باء</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          حساب مجاني لمتابعة مسار طفلك وحفظ تقدمه
        </p>

        <button
          type="button"
          onClick={() => void onGoogleSignIn?.()}
          disabled={busy || !agreed}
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

        <form onSubmit={handleSubmit}>
          <label htmlFor="register-name" className="mb-1 block font-bold">اسمك</label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            className="w-full rounded-2xl border bg-background px-4 py-3 outline-none focus:ring-2"
          />

          <label htmlFor="register-email" className="mb-1 mt-4 block font-bold">البريد الإلكتروني</label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            dir="ltr"
            placeholder="name@example.com"
            className="w-full rounded-2xl border bg-background px-4 py-3 text-left outline-none focus:ring-2"
          />

          <label htmlFor="register-password" className="mb-1 mt-4 block font-bold">كلمة السر</label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              inputMode="numeric"
              pattern="[0-9]{6}"
              minLength={6}
              maxLength={6}
              required
              dir="ltr"
              aria-describedby="register-password-hint"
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
          <p id="register-password-hint" className="mt-1 text-sm text-muted-foreground">
            6 أرقام تختارها وتحفظها عندك، ولا نطلبها منك أبداً
          </p>

          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-muted/60 px-4 py-3">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              required
              className="mt-1 h-5 w-5 shrink-0"
            />
            <span className="text-sm font-bold">
              أوافق على سياسة الاستخدام والخصوصية، وأفهم أن اختيار عمر طفلي ومساره مسؤوليتي،
              وأن بيانات الاستخدام المحدودة تُجمع لتحسين الموقع ولا تُباع.
            </span>
          </label>

          {error ? (
            <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 px-4 py-3 font-bold text-destructive">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy || !agreed}
            className="mt-5 w-full rounded-2xl bg-primary px-4 py-3 text-lg font-extrabold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? "جارٍ إنشاء الحساب…" : "إنشاء حسابي المجاني"}
          </button>
        </form>
      </div>
    </main>
  );
}
