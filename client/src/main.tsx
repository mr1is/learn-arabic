import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

// إيقاف تكبير/تصغير الصفحة بأمر البشمهندس: pinch بإصبعين وgesture في iOS.
// لوحة الرسم touch-none فلا تتأثر، والتمرير العادي بإصبع واحد كما هو.
document.addEventListener("gesturestart", (event) => event.preventDefault());
document.addEventListener(
  "touchmove",
  (event) => {
    if (event.touches.length > 1) event.preventDefault();
  },
  { passive: false },
);

// يعمل دون نت بعد أول تحميل/تنزيل: service worker يخزّن الهيكل والأصول
// والدروس والأصوات المدمجة، وطلبات /api شبكة فقط. عند توفر نسخة جديدة
// تُفعَّل تلقائياً ويُعاد التحميل مرة واحدة، والجلسة محفوظة فلا تنكسر.
if ("serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });
  // مؤشر تجهيز العمل دون نت: يظهر حتى تكتمل الأصوات المدمجة كلها على
  // الجهاز، فلا يجرّب الوالد دون نت قبل الجاهزية فيسكت الصوت. يختفي بعد
  // الاكتمال ولا يعود ما دامت الأصوات كاملة.
  const OFFLINE_READY_KEY = "alf-baa-offline-audio-ready-v5";
  let offlineToast: HTMLDivElement | null = null;
  let offlineToastTimer = 0;
  const showOfflineToast = (text: string, sticky: boolean) => {
    if (!offlineToast) {
      offlineToast = document.createElement("div");
      offlineToast.setAttribute("role", "status");
      offlineToast.style.cssText =
        "position:fixed;inset-inline:0;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);margin-inline:auto;width:fit-content;max-width:92vw;z-index:9999;background:#1e3a5f;color:#fff;padding:10px 18px;border-radius:999px;font-size:15px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.25);text-align:center;pointer-events:none";
      document.body.appendChild(offlineToast);
    }
    offlineToast.textContent = text;
    offlineToast.style.display = "block";
    window.clearTimeout(offlineToastTimer);
    if (!sticky) {
      offlineToastTimer = window.setTimeout(() => {
        if (offlineToast) offlineToast.style.display = "none";
      }, 5000);
    }
  };
  navigator.serviceWorker.addEventListener("message", (event) => {
    const data = event.data as { type?: string; done?: number; total?: number; complete?: boolean } | null;
    if (!data || data.type !== "alf-baa-offline") return;
    if (data.complete) {
      const wasReady = window.localStorage.getItem(OFFLINE_READY_KEY) === "1";
      window.localStorage.setItem(OFFLINE_READY_KEY, "1");
      if (!wasReady) showOfflineToast("✅ جاهز: الأصوات والدروس تعمل الآن دون نت", false);
      else if (offlineToast) offlineToast.style.display = "none";
    } else if (navigator.onLine) {
      window.localStorage.removeItem(OFFLINE_READY_KEY);
      showOfflineToast(`⏳ جارٍ تجهيز الأصوات للعمل دون نت… ${data.done ?? 0}/${data.total ?? ""} لا تغلق التطبيق`, true);
    }
  });
  const ensureOfflineAudio = () => {
    navigator.serviceWorker.ready
      .then((registration) => (registration.active ?? navigator.serviceWorker.controller)?.postMessage("ENSURE_AUDIO"))
      .catch(() => undefined);
  };
  window.addEventListener("online", ensureOfflineAudio);
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        registration.update().catch(() => undefined);
        window.setInterval(() => registration.update().catch(() => undefined), 60 * 60 * 1000);
        ensureOfflineAudio();
      })
      .catch(() => undefined);
  });
}
