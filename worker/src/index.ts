/**
 * ألف باء — Worker learn-arabic-api (منشور، مربوط بقاعدة D1 learn-arabic).
 * حسابات بريد + كلمة سر 6 أرقام، دخول Google عبر GIS دون سرّ عميل،
 * ردود الزر العائم، أحداث استخدام مجمعة، ولوحة قراءة رسائل خاصة بالمدير
 * (/admin/feedback — بريد جلسة المدير حصراً، غيره 403).
 * ملاحظة: هذا الملف مطابق لنسخة Worker المنشورة.
 */
// @ts-nocheck
const enc = new TextEncoder();
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function hashSecret(secret, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 1e5 },
    key,
    256
  );
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function randomToken(bytes = 32) {
  return [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
async function rateLimit(env, request, bucket, max, windowMs) {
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
async function sessionParent(env, request) {
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  if (!token) return null;
  const row = await env.DB.prepare(
    "SELECT parent_id FROM sessions WHERE token_hash=? AND expires_at>?"
  ).bind(await sha256(token), Date.now()).first();
  return row?.parent_id ?? null;
}

function b64urlToBytes(text) {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(text.length / 4) * 4, "=");
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
async function verifyGoogleIdToken(credential, clientId) {
  try {
    const parts = credential.split(".");
    if (parts.length !== 3) return null;
    const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
    const claims = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
    if (header.alg !== "RS256" || !header.kid) return null;
    if (!["accounts.google.com", "https://accounts.google.com"].includes(claims.iss)) return null;
    if (claims.aud !== clientId) return null;
    if (!claims.exp || claims.exp * 1000 <= Date.now()) return null;
    if (!claims.sub || !claims.email || claims.email_verified !== true) return null;
    const jwksRes = await fetch("https://www.googleapis.com/oauth2/v3/certs");
    if (!jwksRes.ok) return null;
    const jwks = await jwksRes.json();
    const jwk = (jwks.keys ?? []).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5", key, b64urlToBytes(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
    return valid ? claims : null;
  } catch { return null; }
}

var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/api/, "");
    const body = ["POST","PATCH"].includes(request.method) ? await request.json().catch(() => ({})) : {};
    if (path === "/register" && request.method === "POST") {
      if (!await rateLimit(env, request, "register", 10, 36e5)) return json({ error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629\u060C \u0627\u0646\u062A\u0638\u0631 \u0642\u0644\u064A\u0644\u0627\u064B" }, 429);
      const { name, email, password, policyVersion } = body;
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email ?? "") || !/^[0-9]{6}$/.test(password ?? ""))
        return json({ error: "\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0627\u0633\u0645 \u0648\u0627\u0644\u0628\u0631\u064A\u062F \u0648\u0643\u0644\u0645\u0629 \u0633\u0631 \u0645\u0646 6 \u0623\u0631\u0642\u0627\u0645" }, 400);
      const id = randomToken(16);
      const recoveryCode = randomToken(6).toUpperCase();
      try {
        await env.DB.prepare(
          "INSERT INTO parents (id,name,email,password_hash,recovery_hash,policy_version,created_at) VALUES (?,?,?,?,?,?,?)"
        ).bind(
          id,
          name,
          email.toLowerCase(),
          await hashSecret(password, id),
          await hashSecret(recoveryCode, id),
          policyVersion ?? "2026-12-31",
          Date.now()
        ).run();
      } catch {
        return json({ error: "\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0633\u062C\u0644 \u0645\u0646 \u0642\u0628\u0644\u060C \u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643" }, 409);
      }
      return json({ ok: true, recoveryCode });
    }
    if (path === "/login" && request.method === "POST") {
      if (!await rateLimit(env, request, "login", 60, 9e5)) return json({ error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629\u060C \u0627\u0646\u062A\u0638\u0631 \u0642\u0644\u064A\u0644\u0627\u064B" }, 429);
      const { email, password } = body;
      const parent = await env.DB.prepare("SELECT * FROM parents WHERE email=?").bind(String(email ?? "").toLowerCase()).first();
      if (!parent) return json({ error: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" }, 401);
      if (parent.locked_until > Date.now())
        return json({ error: "\u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u0642\u0641\u0644 \u0645\u0624\u0642\u062A\u0627\u064B \u0644\u0643\u062B\u0631\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0627\u062A\u060C \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B" }, 423);
      if (await hashSecret(String(password ?? ""), parent.id) !== parent.password_hash) {
        const attempts = parent.failed_attempts + 1;
        const lockMs = attempts >= 5 ? Math.min(15 * 6e4 * 2 ** (attempts - 5), 2 * 36e5) : 0;
        await env.DB.prepare("UPDATE parents SET failed_attempts=?, locked_until=? WHERE id=?").bind(attempts, Date.now() + lockMs, parent.id).run();
        return json({ error: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" }, 401);
      }
      await env.DB.prepare("UPDATE parents SET failed_attempts=0, locked_until=0 WHERE id=?").bind(parent.id).run();
      const token = randomToken();
      await env.DB.prepare("INSERT INTO sessions VALUES (?,?,?,?)").bind(await sha256(token), parent.id, Date.now() + 30 * 864e5, Date.now()).run();
      return json({ ok: true, token, name: parent.name });
    }
    if (path === "/recover" && request.method === "POST") {
      if (!await rateLimit(env, request, "recover", 10, 9e5)) return json({ error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629\u060C \u0627\u0646\u062A\u0638\u0631 \u0642\u0644\u064A\u0644\u0627\u064B" }, 429);
      const { email, recoveryCode, newPassword } = body;
      if (!/^[0-9]{6}$/.test(newPassword ?? "")) return json({ error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 6 \u0623\u0631\u0642\u0627\u0645" }, 400);
      const parent = await env.DB.prepare("SELECT * FROM parents WHERE email=?").bind(String(email ?? "").toLowerCase()).first();
      if (!parent || await hashSecret(String(recoveryCode ?? "").toUpperCase(), parent.id) !== parent.recovery_hash)
        return json({ error: "\u0631\u0645\u0632 \u0627\u0644\u0627\u0633\u062A\u0631\u062C\u0627\u0639 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D" }, 401);
      const nextCode = randomToken(6).toUpperCase();
      await env.DB.batch([
        env.DB.prepare("UPDATE parents SET password_hash=?, recovery_hash=?, failed_attempts=0, locked_until=0 WHERE id=?").bind(await hashSecret(newPassword, parent.id), await hashSecret(nextCode, parent.id), parent.id),
        env.DB.prepare("DELETE FROM sessions WHERE parent_id=?").bind(parent.id)
      ]);
      return json({ ok: true, recoveryCode: nextCode });
    }
    if (path === "/feedback" && request.method === "POST") {
      if (!await rateLimit(env, request, "feedback", 20, 864e5)) return json({ error: "\u0631\u0633\u0627\u0626\u0644 \u0643\u062B\u064A\u0631\u0629 \u0627\u0644\u064A\u0648\u0645" }, 429);
      const { kind, answers } = body;
      if (!["hope", "end_questions", "free", "support"].includes(kind)) return json({ error: "\u0646\u0648\u0639 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641" }, 400);
      await env.DB.prepare("INSERT INTO feedback (id,parent_id,kind,answers,created_at) VALUES (?,?,?,?,?)").bind(
        randomToken(16),
        await sessionParent(env, request),
        kind,
        JSON.stringify(answers ?? {}).slice(0, 4e3),
        Date.now()
      ).run();
      return json({ ok: true });
    }
    if (path === "/usage" && request.method === "POST") {
      const { event } = body;
      if (!["setup_done", "lesson_start", "lesson_done", "return_day"].includes(event))
        return json({ error: "\u062D\u062F\u062B \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641" }, 400);
      await env.DB.prepare("INSERT INTO usage_events (parent_id,event,day,created_at) VALUES (?,?,?,?)").bind(await sessionParent(env, request), event, (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), Date.now()).run();
      return json({ ok: true });
    }
    if ((path === "/" || path === "/health") && request.method === "GET")
      return json({ ok: true, service: "learn-arabic-api", google: Boolean(env.GOOGLE_CLIENT_ID) });
    if (path === "/me" && request.method === "GET") {
      const parentId = await sessionParent(env, request);
      if (!parentId) return json({ error: "\u063A\u064A\u0631 \u0645\u0633\u062C\u0644" }, 401);
      const parent = await env.DB.prepare("SELECT name,email FROM parents WHERE id=?").bind(parentId).first();
      return parent ? json({ ok: true, name: parent.name, email: parent.email }) : json({ error: "\u063A\u064A\u0631 \u0645\u0633\u062C\u0644" }, 401);
    }
    if (path === "/logout" && request.method === "POST") {
      const token = (request.headers.get("authorization") ?? "").replace(/^Bearer /, "");
      if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(token)).run();
      return json({ ok: true });
    }
    if (path === "/delete-account" && request.method === "POST") {
      const parentId = await sessionParent(env, request);
      if (!parentId) return json({ error: "\u063A\u064A\u0631 \u0645\u0633\u062C\u0644" }, 401);
      const { password } = body;
      const parent = await env.DB.prepare("SELECT * FROM parents WHERE id=?").bind(parentId).first();
      if (!parent || await hashSecret(String(password ?? ""), parent.id) !== parent.password_hash)
        return json({ error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" }, 401);
      await env.DB.batch([
        env.DB.prepare("DELETE FROM sessions WHERE parent_id=?").bind(parentId),
        env.DB.prepare("UPDATE feedback SET parent_id=NULL WHERE parent_id=?").bind(parentId),
        env.DB.prepare("UPDATE usage_events SET parent_id=NULL WHERE parent_id=?").bind(parentId),
        env.DB.prepare("DELETE FROM parents WHERE id=?").bind(parentId)
      ]);
      return json({ ok: true });
    }
    if (path === "/auth/google" && request.method === "POST") {
      if (!env.GOOGLE_CLIENT_ID)
        return json({ error: "تسجيل Google غير مفعّل بعد" }, 501);
      if (!await rateLimit(env, request, "google", 30, 900_000))
        return json({ error: "محاولات كثيرة، انتظر قليلاً" }, 429);
      const claims = await verifyGoogleIdToken(String(body.credential ?? ""), env.GOOGLE_CLIENT_ID);
      if (!claims) return json({ error: "تعذر التحقق من حساب Google" }, 401);
      const email = String(claims.email).toLowerCase();
      let parent = await env.DB.prepare("SELECT * FROM parents WHERE google_sub=? OR email=?").bind(claims.sub, email).first();
      if (!parent) {
        if (body.consent !== true) return json({ error: "need_consent", need_consent: true }, 428);
        const id = randomToken(16);
        await env.DB.prepare(
          "INSERT INTO parents (id,name,email,password_hash,recovery_hash,policy_version,google_sub,created_at) VALUES (?,?,?,?,?,?,?,?)"
        ).bind(
          id,
          claims.name ?? "ولي أمر",
          email,
          await hashSecret(randomToken(), id),
          await hashSecret(randomToken(), id),
          String(body.policyVersion ?? "2027-01-01"),
          claims.sub,
          Date.now()
        ).run();
        parent = { id, name: claims.name ?? "ولي أمر" };
      } else if (!parent.google_sub) {
        await env.DB.prepare("UPDATE parents SET google_sub=? WHERE id=?").bind(claims.sub, parent.id).run();
      }
      const token = randomToken();
      await env.DB.prepare("INSERT INTO sessions VALUES (?,?,?,?)").bind(await sha256(token), parent.id, Date.now() + 30 * 864e5, Date.now()).run();
      return json({ ok: true, token, name: parent.name });
    }

    if (path.startsWith("/admin/")) {
      const parentId = await sessionParent(env, request);
      if (!parentId) return json({ error: "سجّل دخولك أولاً" }, 401);
      const me = await env.DB.prepare("SELECT email FROM parents WHERE id=?").bind(parentId).first();
      if (!me || me.email.toLowerCase() !== "mikhw414@gmail.com") return json({ error: "هذه اللوحة للمدير فقط" }, 403);
      if (path === "/admin/feedback" && request.method === "GET") {
        const rows = await env.DB.prepare(
          "SELECT f.id,f.kind,f.answers,f.created_at,COALESCE(f.status,'new') AS status,f.note,f.updated_at,p.name AS parent_name,p.email AS parent_email FROM feedback f LEFT JOIN parents p ON p.id=f.parent_id ORDER BY f.created_at DESC LIMIT 500").all();
        return json({ ok: true, items: rows.results ?? [] });
      }
      const m = path.match(/^\/admin\/feedback\/([A-Za-z0-9_-]+)$/);
      if (m && (request.method === "PATCH" || request.method === "POST")) {
        const status = ["new","read","done"].includes(body.status) ? body.status : null;
        const note = typeof body.note === "string" ? body.note.slice(0,2000) : null;
        if (!status && note === null) return json({ error: "لا تغيير" }, 400);
        const cur = await env.DB.prepare("SELECT id FROM feedback WHERE id=?").bind(m[1]).first();
        if (!cur) return json({ error: "الرسالة غير موجودة" }, 404);
        await env.DB.prepare("UPDATE feedback SET status=COALESCE(?,status), note=COALESCE(?,note), updated_at=? WHERE id=?")
          .bind(status, note, Date.now(), m[1]).run();
        return json({ ok: true });
      }
      return json({ error: "غير موجود" }, 404);
    }
    return json({ error: "\u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" }, 404);
  }
};
export {
  index_default as default
};
