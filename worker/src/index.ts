/**
 * ألف باء — Worker تجهيزي (غير منشور، لا موارد تُنشأ دون اعتماد البشمهندس).
 * حسابات بريد + كلمة سر 6 أرقام، قفل تصاعدي، رمز استرجاع لمرة واحدة،
 * ردود الزر العائم، وأحداث استخدام مجمعة فقط.
 */
interface Env { DB: D1Database }
interface D1Database { prepare(sql: string): any; batch(stmts: any[]): Promise<any> }

const enc = new TextEncoder();
async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function hashSecret(secret: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100_000 }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function randomToken(bytes = 32): string {
  return [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

async function rateLimit(env: Env, request: Request, bucket: string, max: number, windowMs: number) {
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const key = await sha256(`${bucket}:${ip}`);
  const now = Date.now();
  const row = await env.DB.prepare("SELECT window_start, count FROM rate_limits WHERE key_hash=?").bind(key).first();
  if (!row || now - row.window_start > windowMs) {
    await env.DB.prepare("INSERT OR REPLACE INTO rate_limits VALUES (?,?,1)").bind(key, now).run();
    return true;
  }
  if (row.count >= max) return false;
  await env.DB.prepare("UPDATE rate_limits SET count=count+1 WHERE key_hash=?").bind(key).run();
  return true;
}

async function sessionParent(env: Env, request: Request) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  if (!token) return null;
  const row = await env.DB.prepare(
    "SELECT parent_id FROM sessions WHERE token_hash=? AND expires_at>?")
    .bind(await sha256(token), Date.now()).first();
  return row?.parent_id ?? null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/api/, "");
    const body = request.method === "POST" ? await request.json().catch(() => ({})) : {};

    if (path === "/register" && request.method === "POST") {
      if (!(await rateLimit(env, request, "register", 10, 3600_000))) return json({ error: "محاولات كثيرة، انتظر قليلاً" }, 429);
      const { name, email, password, policyVersion } = body as any;
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email ?? "") || !/^[0-9]{6}$/.test(password ?? ""))
        return json({ error: "تحقق من الاسم والبريد وكلمة سر من 6 أرقام" }, 400);
      const id = randomToken(16);
      const recoveryCode = randomToken(6).toUpperCase();
      try {
        await env.DB.prepare(
          "INSERT INTO parents (id,name,email,password_hash,recovery_hash,policy_version,created_at) VALUES (?,?,?,?,?,?,?)")
          .bind(id, name, email.toLowerCase(), await hashSecret(password, id),
            await hashSecret(recoveryCode, id), policyVersion ?? "2026-12-31", Date.now()).run();
      } catch { return json({ error: "هذا البريد مسجل من قبل، سجّل دخولك" }, 409); }
      // رمز الاسترجاع يظهر مرة واحدة فقط هنا
      return json({ ok: true, recoveryCode });
    }

    if (path === "/login" && request.method === "POST") {
      if (!(await rateLimit(env, request, "login", 60, 900_000))) return json({ error: "محاولات كثيرة، انتظر قليلاً" }, 429);
      const { email, password } = body as any;
      const parent = await env.DB.prepare("SELECT * FROM parents WHERE email=?")
        .bind(String(email ?? "").toLowerCase()).first();
      if (!parent) return json({ error: "بيانات الدخول غير صحيحة" }, 401);
      if (parent.locked_until > Date.now())
        return json({ error: "الحساب مقفل مؤقتاً لكثرة المحاولات، حاول لاحقاً" }, 423);
      if ((await hashSecret(String(password ?? ""), parent.id)) !== parent.password_hash) {
        const attempts = parent.failed_attempts + 1;
        const lockMs = attempts >= 5 ? Math.min(15 * 60_000 * 2 ** (attempts - 5), 2 * 3600_000) : 0;
        await env.DB.prepare("UPDATE parents SET failed_attempts=?, locked_until=? WHERE id=?")
          .bind(attempts, Date.now() + lockMs, parent.id).run();
        return json({ error: "بيانات الدخول غير صحيحة" }, 401);
      }
      await env.DB.prepare("UPDATE parents SET failed_attempts=0, locked_until=0 WHERE id=?").bind(parent.id).run();
      const token = randomToken();
      await env.DB.prepare("INSERT INTO sessions VALUES (?,?,?,?)")
        .bind(await sha256(token), parent.id, Date.now() + 30 * 86400_000, Date.now()).run();
      return json({ ok: true, token, name: parent.name });
    }

    if (path === "/recover" && request.method === "POST") {
      if (!(await rateLimit(env, request, "recover", 10, 900_000))) return json({ error: "محاولات كثيرة، انتظر قليلاً" }, 429);
      const { email, recoveryCode, newPassword } = body as any;
      if (!/^[0-9]{6}$/.test(newPassword ?? "")) return json({ error: "كلمة السر الجديدة 6 أرقام" }, 400);
      const parent = await env.DB.prepare("SELECT * FROM parents WHERE email=?")
        .bind(String(email ?? "").toLowerCase()).first();
      if (!parent || (await hashSecret(String(recoveryCode ?? "").toUpperCase(), parent.id)) !== parent.recovery_hash)
        return json({ error: "رمز الاسترجاع غير صحيح" }, 401);
      const nextCode = randomToken(6).toUpperCase();
      await env.DB.batch([
        env.DB.prepare("UPDATE parents SET password_hash=?, recovery_hash=?, failed_attempts=0, locked_until=0 WHERE id=?")
          .bind(await hashSecret(newPassword, parent.id), await hashSecret(nextCode, parent.id), parent.id),
        env.DB.prepare("DELETE FROM sessions WHERE parent_id=?").bind(parent.id),
      ]);
      return json({ ok: true, recoveryCode: nextCode });
    }

    if (path === "/feedback" && request.method === "POST") {
      if (!(await rateLimit(env, request, "feedback", 20, 86400_000))) return json({ error: "رسائل كثيرة اليوم" }, 429);
      const { kind, answers } = body as any;
      if (!["hope", "end_questions", "free", "support"].includes(kind)) return json({ error: "نوع غير معروف" }, 400);
      await env.DB.prepare("INSERT INTO feedback VALUES (?,?,?,?,?)")
        .bind(randomToken(16), await sessionParent(env, request), kind,
          JSON.stringify(answers ?? {}).slice(0, 4000), Date.now()).run();
      return json({ ok: true });
    }

    if (path === "/usage" && request.method === "POST") {
      const { event } = body as any;
      if (!["setup_done", "lesson_start", "lesson_done", "return_day"].includes(event))
        return json({ error: "حدث غير معروف" }, 400);
      await env.DB.prepare("INSERT INTO usage_events (parent_id,event,day,created_at) VALUES (?,?,?,?)")
        .bind(await sessionParent(env, request), event, new Date().toISOString().slice(0, 10), Date.now()).run();
      return json({ ok: true });
    }

    return json({ error: "غير موجود" }, 404);
  },
};
