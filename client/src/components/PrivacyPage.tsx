import PolicyText from "./PolicyText";

/**
 * صفحة سياسة عامة على /privacy — تعرض نفس مكوّن PolicyText المعروض
 * في التسجيل حرفياً، من مصدر واحد حتى لا يختلف النص أبداً.
 */
export default function PrivacyPage() {
  return (
    <main dir="rtl" lang="ar" className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 py-10">
      <div className="rounded-3xl border bg-card p-6 shadow-sm">
        <h1 className="text-center text-2xl font-extrabold">سياسة الاستخدام والخصوصية</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">ألف باء — تعلّم العربية</p>
        <div className="mt-6">
          <PolicyText />
        </div>
        <a
          href="/"
          className="mt-6 block w-full rounded-2xl bg-primary px-4 py-3 text-center text-lg font-extrabold text-primary-foreground transition hover:opacity-90"
        >
          🏠 العودة إلى الرئيسية
        </a>
      </div>
    </main>
  );
}
