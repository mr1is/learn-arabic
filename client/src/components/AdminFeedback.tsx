import { useCallback, useEffect, useMemo, useState } from "react";
import { api, getToken } from "../lib/account";

/** لوحة قراءة رسائل ألف باء — خاصة بالمدير فقط، يتحقق الخادم من بريد الجلسة. */
type Item = {
  id: string; kind: string; answers: string; created_at: number;
  status: string; note: string | null; parent_name: string | null; parent_email: string | null;
};
const KIND: Record<string, string> = { hope: "أملي", end_questions: "رأيي", free: "رأيي", support: "الدعم" };
const STATUS: Record<string, string> = { new: "جديدة", read: "مقروءة", done: "معالَجة" };

function answersText(raw: string): string {
  try {
    const o = JSON.parse(raw);
    if (typeof o === "string") return o;
    return Object.entries(o).map(([k, v]) => `${k}: ${String(v)}`).join("\n");
  } catch { return raw; }
}

export default function AdminFeedback() {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!getToken()) { window.location.href = "/signin"; return; }
    setLoading(true); setError(null);
    try {
      const r = await api<{ items: Item[] }>("/admin/feedback");
      setItems(r.items);
      setNotes(Object.fromEntries(r.items.map((i) => [i.id, i.note ?? ""])));
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر تحميل الرسائل"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function update(item: Item, patch: { status?: string; note?: string }) {
    try {
      await api(`/admin/feedback/${item.id}`, patch, "PATCH");
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, ...patch } : i));
    } catch (e) { setError(e instanceof Error ? e.message : "تعذر الحفظ"); }
  }

  const filtered = useMemo(() => items.filter((i) =>
    (kind === "all" || i.kind === kind || (kind === "free" && i.kind === "end_questions")) &&
    (status === "all" || i.status === status) &&
    (!query || answersText(i.answers).includes(query) || (i.parent_email ?? "").includes(query))),
  [items, kind, status, query]);

  const btn = "rounded-full border px-3 py-1 text-sm font-bold";
  return (
    <main dir="rtl" className="mx-auto w-full max-w-2xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">📬 رسائل ألف باء</h1>
      <p className="mt-1 text-sm text-muted-foreground">لوحة خاصة بالمدير — أملي / رأيي / الدعم</p>
      <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
        <span className="rounded-2xl border bg-card px-3 py-2">جديدة: {items.filter((i) => i.status === "new").length}</span>
        <span className="rounded-2xl border bg-card px-3 py-2">دعم: {items.filter((i) => i.kind === "support").length}</span>
        <span className="rounded-2xl border bg-card px-3 py-2">الكل: {items.length}</span>
        <button className={btn} onClick={() => void load()}>↻ تحديث</button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {[["all", "كل الأنواع"], ["hope", "أملي"], ["free", "رأيي"], ["support", "الدعم"]].map(([v, l]) => (
          <button key={v} className={`${btn} ${kind === v ? "bg-primary text-primary-foreground" : ""}`} onClick={() => setKind(v)}>{l}</button>))}
        {[["all", "كل الحالات"], ["new", "جديدة"], ["read", "مقروءة"], ["done", "معالَجة"]].map(([v, l]) => (
          <button key={v} className={`${btn} ${status === v ? "bg-primary text-primary-foreground" : ""}`} onClick={() => setStatus(v)}>{l}</button>))}
      </div>
      <input className="mt-3 w-full rounded-2xl border bg-background px-4 py-3 outline-none focus:ring-2"
        placeholder="بحث في نص الرسائل…" value={query} onChange={(e) => setQuery(e.target.value)} />
      {error && <p className="mt-4 rounded-2xl border p-4 font-bold">{error}</p>}
      {loading && <p className="mt-4">جارٍ التحميل…</p>}
      {!loading && !error && filtered.length === 0 && <p className="mt-4">لا رسائل هنا بعد.</p>}
      <div className="mt-4 flex flex-col gap-3">
        {filtered.map((i) => (
          <article key={i.id} className="rounded-3xl border bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
              <span>{KIND[i.kind] ?? i.kind}</span><span>·</span><span>{STATUS[i.status] ?? i.status}</span>
              <span className="text-muted-foreground">{new Date(i.created_at).toLocaleString("ar-YE")}</span>
            </div>
            {(i.parent_name || i.parent_email) &&
              <p className="mt-1 text-sm text-muted-foreground">{i.parent_name ?? ""} {i.parent_email ?? ""}</p>}
            <p className="mt-2 whitespace-pre-wrap">{answersText(i.answers)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className={btn} onClick={() => void update(i, { status: "read" })}>تعليم مقروءة</button>
              <button className={btn} onClick={() => void update(i, { status: "done" })}>تعليم معالَجة</button>
            </div>
            <div className="mt-2 flex gap-2">
              <input className="flex-1 rounded-2xl border bg-background px-3 py-2 outline-none focus:ring-2"
                placeholder="ملاحظة رد (لا تُرسل للوالد)" value={notes[i.id] ?? ""}
                onChange={(e) => setNotes((n) => ({ ...n, [i.id]: e.target.value }))} />
              <button className={btn} onClick={() => void update(i, { note: notes[i.id] ?? "" })}>حفظ الملاحظة</button>
            </div>
          </article>))}
      </div>
    </main>
  );
}
