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
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        registration.update().catch(() => undefined);
        window.setInterval(() => registration.update().catch(() => undefined), 60 * 60 * 1000);
      })
      .catch(() => undefined);
  });
}
