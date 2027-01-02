/**
 * ربط ألف باء بالخلفية (Cloudflare Worker عبر تمرير /api من Vercel).
 * لا بيانات طفل تُرسل: أحداث استخدام مجمعة فقط كما في السياسة المعلنة.
 */
export const POLICY_VERSION = "2027-01-01";
const TOKEN_KEY = "alifBaaToken";
const NAME_KEY = "alifBaaName";

export function getToken(): string | null {
  try { return window.localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function getSavedName(): string | null {
  try { return window.localStorage.getItem(NAME_KEY); } catch { return null; }
}
export function saveSession(token: string, name?: string) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
    if (name) window.localStorage.setItem(NAME_KEY, name);
  } catch { /* private mode */ }
}
export function clearSession() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(NAME_KEY);
  } catch { /* private mode */ }
}

export const OFFLINE_MESSAGE = "أنت دون اتصال بالإنترنت الآن 🌐 الدروس والأصوات تعمل دون نت، وهذا الإجراء يحتاج اتصالاً. جرّب مجدداً عند عودة النت.";

export async function api<T = any>(path: string, body?: unknown, method?: string): Promise<T> {
  if (typeof navigator !== "undefined" && !navigator.onLine) throw new Error(OFFLINE_MESSAGE);
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: method ?? (body === undefined ? "GET" : "POST"),
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(OFFLINE_MESSAGE);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any)?.error || "تعذر الاتصال، تحقق من الإنترنت وحاول مجدداً");
  return data as T;
}

export type UsageEvent = "setup_done" | "lesson_start" | "lesson_done" | "return_day";

/** حدث استخدام مجمع، مرة واحدة في اليوم لكل نوع، دون أي محتوى طفل. */
export function sendUsage(event: UsageEvent) {
  try {
    const day = new Date().toISOString().slice(0, 10);
    const key = `alifBaaUsage:${event}:${day}`;
    if (window.localStorage.getItem(key)) return;
    window.localStorage.setItem(key, "1");
  } catch { /* private mode */ }
  void api("/usage", { event }).catch(() => undefined);
}

export async function sendFeedback(
  kind: "hope" | "end_questions" | "free" | "support",
  answers: Record<string, string>,
) {
  await api("/feedback", { kind, answers });
}

/** التقاط جلسة Google عند العودة من تدفق OAuth (يعمل عند تفعيله). */
export function captureGoogleToken() {
  try {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("google_token");
    if (!token) return;
    saveSession(token);
    params.delete("google_token");
    const query = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
  } catch { /* ignore */ }
}
