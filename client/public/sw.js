// ألف باء — يعمل دون نت بعد أول تحميل/تنزيل (بأمر البشمهندس).
// يخزّن هيكل التطبيق وأصوله والدروس (داخل الحزمة) والأصوات العربية المدمجة.
// لا تُخزَّن أي بيانات حساب خاصة: طلبات /api شبكة فقط دائماً.
//
// إصلاح صوت دون نت (2027-01-02): سابقاً كان تخزين الأصوات الـ155 شرطاً
// لتفعيل عامل الخدمة، فعلى شبكة ضعيفة أو إغلاق سريع يبقى التخزين ناقصاً
// بصمت ولا يُعاد أبداً، فيفتح التطبيق دون نت بلا صوت. الآن: يتفعّل العامل
// فوراً بعد الهيكل، وتُستكمل الأصوات في الخلفية مع إعادة محاولة للفاشل،
// وتُفحص الاكتمالية عند كل فتح وعودة نت، وتُبلَّغ الصفحة بالتقدم والاكتمال
// لتعرض مؤشراً واضحاً. وطلبات Range للصوت تُجاب 206 من المخزَّن.

const CACHE = "alf-baa-shell-v3";
const AUDIO_CACHE = "alf-baa-audio-v5";
const FONT_CACHE = "alf-baa-fonts-v1";
const KEEP = [CACHE, AUDIO_CACHE, FONT_CACHE];
const SHELL = ["/", "/manifest.json", "/icon-192.png", "/icon-512.png", "/favicon-16.png", "/favicon-32.png", "/favicon-64.png"];
const AUDIO = [
  "/audio/ar/01fd3ec6c1dc.mp3?v=5",
  "/audio/ar/020df8497dbf.mp3?v=5",
  "/audio/ar/05b9fc58a6e6.mp3?v=5",
  "/audio/ar/0776eee9acf2.mp3?v=5",
  "/audio/ar/098733341ba6.mp3?v=5",
  "/audio/ar/0d5333617dff.mp3?v=5",
  "/audio/ar/0df017cb737e.mp3?v=5",
  "/audio/ar/0e636841e712.mp3?v=5",
  "/audio/ar/105fa176dfb4.mp3?v=5",
  "/audio/ar/11031f37c51f.mp3?v=5",
  "/audio/ar/110b12ce5d75.mp3?v=5",
  "/audio/ar/150f7112c1b5.mp3?v=5",
  "/audio/ar/178a13dd6313.mp3?v=5",
  "/audio/ar/183358065e66.mp3?v=5",
  "/audio/ar/193a6fb01d87.mp3?v=5",
  "/audio/ar/1b77046cc3ae.mp3?v=5",
  "/audio/ar/1c5e418751ab.mp3?v=5",
  "/audio/ar/1f182c87313d.mp3?v=5",
  "/audio/ar/207e01b339fe.mp3?v=5",
  "/audio/ar/24be516503f9.mp3?v=5",
  "/audio/ar/27d3b483c665.mp3?v=5",
  "/audio/ar/2b3b9b3962bf.mp3?v=5",
  "/audio/ar/2d415d04a31a.mp3?v=5",
  "/audio/ar/2e27e0c97265.mp3?v=5",
  "/audio/ar/2f2b2b74b9c6.mp3?v=5",
  "/audio/ar/300912ab1d2f.mp3?v=5",
  "/audio/ar/304117b6c7c9.mp3?v=5",
  "/audio/ar/304a9b11367d.mp3?v=5",
  "/audio/ar/310b4e96ac0a.mp3?v=5",
  "/audio/ar/31108614f958.mp3?v=5",
  "/audio/ar/31526d9691a5.mp3?v=5",
  "/audio/ar/330fc951e467.mp3?v=5",
  "/audio/ar/33df3d38327c.mp3?v=5",
  "/audio/ar/357b8e078d4a.mp3?v=5",
  "/audio/ar/35e1f70224d3.mp3?v=5",
  "/audio/ar/360e27909408.mp3?v=5",
  "/audio/ar/385149be006a.mp3?v=5",
  "/audio/ar/38991703b8fd.mp3?v=5",
  "/audio/ar/396d825eefb2.mp3?v=5",
  "/audio/ar/3ad9a6ac427f.mp3?v=5",
  "/audio/ar/3d20d6d44bb6.mp3?v=5",
  "/audio/ar/3ec310af0ad4.mp3?v=5",
  "/audio/ar/4606dd643b06.mp3?v=5",
  "/audio/ar/499cc95fd8e4.mp3?v=5",
  "/audio/ar/4b4f75b8a7bd.mp3?v=5",
  "/audio/ar/4cbe52197e6a.mp3?v=5",
  "/audio/ar/4ceb0e7d10b1.mp3?v=5",
  "/audio/ar/4e1a1acdac46.mp3?v=5",
  "/audio/ar/4f54eb2cbce6.mp3?v=5",
  "/audio/ar/4fb6b52e4552.mp3?v=5",
  "/audio/ar/50dfd99a3974.mp3?v=5",
  "/audio/ar/51e3758284d6.mp3?v=5",
  "/audio/ar/5360c10974df.mp3?v=5",
  "/audio/ar/55e28037e221.mp3?v=5",
  "/audio/ar/5a4df7316cbb.mp3?v=5",
  "/audio/ar/5b1f43a775eb.mp3?v=5",
  "/audio/ar/5bb2f0c8c3db.mp3?v=5",
  "/audio/ar/5cff1093c42b.mp3?v=5",
  "/audio/ar/5edfcb1ff758.mp3?v=5",
  "/audio/ar/610a6afa4fed.mp3?v=5",
  "/audio/ar/61616be0d316.mp3?v=5",
  "/audio/ar/61ccb28a9e22.mp3?v=5",
  "/audio/ar/6233226749a0.mp3?v=5",
  "/audio/ar/66dcc319bde3.mp3?v=5",
  "/audio/ar/67dd1cf4d898.mp3?v=5",
  "/audio/ar/6878ca445c14.mp3?v=5",
  "/audio/ar/6f3a73715f62.mp3?v=5",
  "/audio/ar/7439fbe7dba9.mp3?v=5",
  "/audio/ar/768cb3ba188e.mp3?v=5",
  "/audio/ar/76e0e1658044.mp3?v=5",
  "/audio/ar/77660431f97b.mp3?v=5",
  "/audio/ar/795bcb22483c.mp3?v=5",
  "/audio/ar/7a59c9d30973.mp3?v=5",
  "/audio/ar/7e4be563a4f4.mp3?v=5",
  "/audio/ar/7ef653383a73.mp3?v=5",
  "/audio/ar/80add0b9e028.mp3?v=5",
  "/audio/ar/81463f4a17dc.mp3?v=5",
  "/audio/ar/8465e9c8a4ed.mp3?v=5",
  "/audio/ar/84be511ca748.mp3?v=5",
  "/audio/ar/85934d9777f8.mp3?v=5",
  "/audio/ar/86b3f2928fe1.mp3?v=5",
  "/audio/ar/87e72d726bfb.mp3?v=5",
  "/audio/ar/87ee110707e0.mp3?v=5",
  "/audio/ar/89990f145ce8.mp3?v=5",
  "/audio/ar/8a37280373c1.mp3?v=5",
  "/audio/ar/8b5123a22cbc.mp3?v=5",
  "/audio/ar/8ba3ac486a1d.mp3?v=5",
  "/audio/ar/8cc4e1142a40.mp3?v=5",
  "/audio/ar/8d9ba6a96252.mp3?v=5",
  "/audio/ar/8e5646624292.mp3?v=5",
  "/audio/ar/8ef74ab7abf8.mp3?v=5",
  "/audio/ar/912f0db4cf84.mp3?v=5",
  "/audio/ar/9197aa1b21a6.mp3?v=5",
  "/audio/ar/928a192ed5f3.mp3?v=5",
  "/audio/ar/92ad95f12f6e.mp3?v=5",
  "/audio/ar/949b40c8fa24.mp3?v=5",
  "/audio/ar/97bd774f160a.mp3?v=5",
  "/audio/ar/9ea2bd8c2ed0.mp3?v=5",
  "/audio/ar/a3b02fd2562b.mp3?v=5",
  "/audio/ar/a6cf9407c2db.mp3?v=5",
  "/audio/ar/a752b0452eb6.mp3?v=5",
  "/audio/ar/a9381776c55b.mp3?v=5",
  "/audio/ar/adadaff1abc8.mp3?v=5",
  "/audio/ar/aec89660c9a9.mp3?v=5",
  "/audio/ar/aed483f44d12.mp3?v=5",
  "/audio/ar/b3ec1ffe3bd0.mp3?v=5",
  "/audio/ar/b4766f858fd2.mp3?v=5",
  "/audio/ar/b5add438d05a.mp3?v=5",
  "/audio/ar/b5bf746ced5d.mp3?v=5",
  "/audio/ar/b5e42942b96d.mp3?v=5",
  "/audio/ar/b703e647790e.mp3?v=5",
  "/audio/ar/b75e0db9c1c6.mp3?v=5",
  "/audio/ar/b8481bf47cbc.mp3?v=5",
  "/audio/ar/b96507233fc0.mp3?v=5",
  "/audio/ar/b9b7c91f1b71.mp3?v=5",
  "/audio/ar/bc6966522d76.mp3?v=5",
  "/audio/ar/bcd933188897.mp3?v=5",
  "/audio/ar/c23d2efde583.mp3?v=5",
  "/audio/ar/c3a24260e84e.mp3?v=5",
  "/audio/ar/c4076e05c966.mp3?v=5",
  "/audio/ar/c652a391af6a.mp3?v=5",
  "/audio/ar/c7a61b51bcf1.mp3?v=5",
  "/audio/ar/ca228e795864.mp3?v=5",
  "/audio/ar/ca285939b176.mp3?v=5",
  "/audio/ar/ca3a243c85ad.mp3?v=5",
  "/audio/ar/cf920f893dd4.mp3?v=5",
  "/audio/ar/d1a4397fd568.mp3?v=5",
  "/audio/ar/d22677b2600a.mp3?v=5",
  "/audio/ar/d339e2317bde.mp3?v=5",
  "/audio/ar/d42b280f42ef.mp3?v=5",
  "/audio/ar/d4e5f3e2ca1c.mp3?v=5",
  "/audio/ar/d5bfda9bfec3.mp3?v=5",
  "/audio/ar/d6d426405e5b.mp3?v=5",
  "/audio/ar/d81f38670175.mp3?v=5",
  "/audio/ar/d88c12d818e6.mp3?v=5",
  "/audio/ar/d8c018d350b6.mp3?v=5",
  "/audio/ar/d8fe6f076d79.mp3?v=5",
  "/audio/ar/d96046515626.mp3?v=5",
  "/audio/ar/dbe7f0e1930b.mp3?v=5",
  "/audio/ar/dcd4460fc6c3.mp3?v=5",
  "/audio/ar/e2f45e161591.mp3?v=5",
  "/audio/ar/e3303f1a82e8.mp3?v=5",
  "/audio/ar/e4214ec6c22f.mp3?v=5",
  "/audio/ar/e952b04fe14a.mp3?v=5",
  "/audio/ar/e9c747ae6415.mp3?v=5",
  "/audio/ar/e9edeb603dee.mp3?v=5",
  "/audio/ar/ee60710e113f.mp3?v=5",
  "/audio/ar/f4cac43d7d4f.mp3?v=5",
  "/audio/ar/f77ed19cfec3.mp3?v=5",
  "/audio/ar/f9025892e5db.mp3?v=5",
  "/audio/ar/f921446b7e49.mp3?v=5",
  "/audio/ar/fc822b85e5e2.mp3?v=5",
  "/audio/ar/fe6aa763b0f2.mp3?v=5",
  "/audio/ar/fe96ca9a7650.mp3?v=5",
  "/audio/ar/ffbe4e255d0e.mp3?v=5"
];

async function precacheShell() {
  const cache = await caches.open(CACHE);
  await Promise.allSettled(SHELL.map((url) => cache.add(url)));
  // أصول الحزمة الحالية (JS/CSS) من صفحة البداية نفسها، فتتحدث مع كل نشر.
  try {
    const html = await (await fetch("/", { cache: "no-cache" })).text();
    const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map((m) => m[1]);
    await Promise.allSettled([...new Set(assets)].map((url) => cache.add(url)));
  } catch { /* الهيكل وحده يكفي للفتح، والأصول تُخزَّن عند أول طلب */ }
}

async function broadcast(message) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: "window" });
  for (const client of clients) client.postMessage(message);
}

let ensuring = null;
// يستكمل أي صوت ناقص مع إعادة محاولة، ويبلّغ الصفحة بالتقدم والاكتمال.
// آمن للتكرار: نداءات متزامنة تشترك في نفس العمل.
function ensureAudio() {
  if (ensuring) return ensuring;
  ensuring = (async () => {
    const audio = await caches.open(AUDIO_CACHE);
    const missing = [];
    let done = 0;
    for (const url of AUDIO) {
      if (await audio.match(url, { ignoreSearch: true })) done += 1;
      else missing.push(url);
    }
    await broadcast({ type: "alf-baa-offline", done, total: AUDIO.length, complete: missing.length === 0 });
    // دفعات صغيرة حتى لا نضغط شبكة ضعيفة، وفشل ملف لا يوقف الباقي
    // ويُعاد حتى 3 مرات بفاصل متزايد.
    for (let attempt = 0; attempt < 3 && missing.length; attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
      const stillMissing = [];
      for (let i = 0; i < missing.length; i += 8) {
        await Promise.all(missing.slice(i, i + 8).map(async (url) => {
          try {
            const res = await fetch(url, { cache: "no-cache" });
            if (!res.ok) throw new Error(String(res.status));
            await audio.put(url, res);
            done += 1;
          } catch {
            stillMissing.push(url);
          }
        }));
        await broadcast({ type: "alf-baa-offline", done, total: AUDIO.length, complete: false });
      }
      missing.length = 0;
      missing.push(...stillMissing);
    }
    const complete = missing.length === 0;
    await broadcast({ type: "alf-baa-offline", done, total: AUDIO.length, complete });
    return complete;
  })().finally(() => { ensuring = null; });
  return ensuring;
}

self.addEventListener("install", (event) => {
  // الهيكل فقط شرط التفعيل؛ الأصوات تُستكمل في الخلفية فلا يحبسها ضعف النت.
  event.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => !KEEP.includes(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
      .then(() => ensureAudio()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
  if (event.data === "ENSURE_AUDIO") event.waitUntil(ensureAudio());
});

// رد صوت من المخزَّن مع دعم Range (بعض المتصفحات تطلبه لتشغيل الوسائط،
// ورد 200 كامل على طلب Range قد يُرفض فيصمت الصوت).
async function audioResponse(request, cached) {
  const range = request.headers.get("range");
  if (!range) return cached;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!match) return cached;
  const blob = await cached.clone().blob();
  const size = blob.size;
  let start = match[1] === "" ? Math.max(0, size - Number(match[2] || 0)) : Number(match[1]);
  let end = match[1] === "" || match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  if (start > end || start >= size) {
    return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
  }
  const slice = blob.slice(start, end + 1, cached.headers.get("content-type") || "audio/mpeg");
  return new Response(slice, {
    status: 206,
    headers: {
      "content-type": cached.headers.get("content-type") || "audio/mpeg",
      "content-length": String(slice.size),
      "content-range": `bytes ${start}-${end}/${size}`,
      "accept-ranges": "bytes",
    },
  });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // الحساب والرسائل والدعم: شبكة فقط، لا تخزين أبداً.
  if (url.origin === self.location.origin && url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(
          JSON.stringify({ error: "أنت دون اتصال بالإنترنت الآن 🌐 الدروس والأصوات تعمل دون نت، وهذا الإجراء يحتاج اتصالاً. جرّب مجدداً عند عودة النت." }),
          { status: 503, headers: { "content-type": "application/json; charset=utf-8" } },
        ),
      ),
    );
    return;
  }
  if (request.method !== "GET") return;

  // خطوط Google: تُخزَّن عند أول تحميل لتعمل دون نت.
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request).then((res) => {
          if (res.ok || res.type === "opaque") cache.put(request, res.clone()).catch(() => undefined);
          return res;
        }).catch(() => cached);
        return cached || network;
      }),
    );
    return;
  }
  if (url.origin !== self.location.origin) return;

  // فتح التطبيق/التنقل: الشبكة أولاً للجديد، والمخزَّن عند انقطاع النت.
  // وكل فتح بالنت فرصة لاستكمال أي صوت ناقص.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put("/", copy)).catch(() => undefined);
            ensureAudio().catch(() => undefined);
          }
          return res;
        })
        .catch(async () => (await caches.match("/")) || Response.error()),
    );
    return;
  }

  // الأصوات: المخزَّن أولاً (يعمل دون نت) مع دعم Range، والناقص يُجلب
  // ويُخزَّن، ودون نت يرد 503 واضحاً بدل تعليق صامت.
  if (url.pathname.startsWith("/audio/")) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(request, { ignoreSearch: true });
        if (cached) return audioResponse(request, cached);
        try {
          const res = await fetch(request);
          if (res.ok) cache.put(url.pathname + "?v=5", res.clone()).catch(() => undefined);
          return res;
        } catch {
          ensureAudio().catch(() => undefined);
          return new Response("الصوت غير مجهّز دون نت بعد", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
        }
      }),
    );
    return;
  }

  // الأصول والصور: المخزَّن أولاً مع تحديث خلفي.
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      const network = fetch(request).then((res) => {
        if (res.ok) cache.put(request, res.clone()).catch(() => undefined);
        return res;
      }).catch(() => cached);
      return cached || network;
    }),
  );
});
