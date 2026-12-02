/* Accessibility menu: the visitor's display adjustments (text size, contrast, greyscale, highlighted links,
   readable font with wider spacing, no motion). Stored in localStorage and applied as classes on <html>, so
   they hold across visits and across the scene rebuild on a language switch. Styles: "accessibility" block in lobby.css.
   The statement (public/accessibility.html) is linked from the menu. */
const KEY = "a11y";
export const FS_STEPS = [1, 1.15, 1.3, 1.5];   /* text size multipliers (the root font size is scaled by --tz) */
const FLAGS = ["hc", "mono", "links", "font", "still"];

export function readA11y() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
  const fs = Math.max(0, Math.min(FS_STEPS.length - 1, s.fs | 0));
  const o = { fs };
  FLAGS.forEach((f) => { o[f] = !!s[f]; });
  return o;
}

/* put the settings on <html>; run once at start-up (src/index.js) and on every change */
export function applyA11y(s = readA11y()) {
  const h = document.documentElement;
  h.style.setProperty("--tz", String(FS_STEPS[s.fs]));
  FLAGS.forEach((f) => h.classList.toggle("a-" + f, s[f]));
  FS_STEPS.forEach((_, i) => h.classList.toggle("a-fs" + i, i === s.fs));   /* a-fs0..3: for layout tweaks at large sizes */
  return s;
}

function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_) {} }

/* true when motion should be off: the OS setting or the menu's "Stop animations" */
export function stillWanted() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a-still");
}

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.2" r="2"/><path d="M4.5 8.2l7.5 1.6 7.5-1.6M12 9.8v4.6M12 14.4l-3.4 6.4M12 14.4l3.4 6.4"/></svg>';

export const a11yHTML = (L, base) => `<button class="hud a11yb" id="a11yb" aria-haspopup="dialog" aria-label="${L("Accessibility settings", "הגדרות נגישות")}">${ICON}</button>
<dialog class="a11y" id="a11y" aria-labelledby="a11yt" closedby="any">
  <div class="a11yh"><h1 id="a11yt">${L("Accessibility", "נגישות")}</h1><button class="a11yx" id="a11yx" aria-label="${L("Close", "סגירה")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="a11yfs" role="group" aria-labelledby="a11yfl"><span id="a11yfl">${L("Text size", "גודל טקסט")}</span>
    <button id="a11yfm" aria-label="${L("Smaller text", "הקטנת טקסט")}">A−</button><output id="a11yfv" aria-live="polite">100%</output><button id="a11yfp" aria-label="${L("Larger text", "הגדלת טקסט")}">A+</button></div>
  <ul class="a11yl">
    <li><button data-a="hc" aria-pressed="false">${L("High contrast", "ניגודיות גבוהה")}</button></li>
    <li><button data-a="mono" aria-pressed="false">${L("Greyscale", "גווני אפור")}</button></li>
    <li><button data-a="links" aria-pressed="false">${L("Highlight links and buttons", "הדגשת קישורים וכפתורים")}</button></li>
    <li><button data-a="font" aria-pressed="false">${L("Readable font and spacing", "גופן קריא וריווח")}</button></li>
    <li><button data-a="still" aria-pressed="false">${L("Stop animations", "עצירת אנימציות")}</button></li>
  </ul>
  <div class="a11yf"><button id="a11yr">${L("Reset", "איפוס")}</button><a href="${base}/accessibility.html${L("", "#he")}" target="_blank" rel="noopener">${L("Accessibility statement", "הצהרת נגישות")}</a></div>
</dialog>`;

/* wire the menu; `on` is createLobby's listener helper (removed on dispose), `changed` runs after every change */
export function initA11y($, on, changed) {
  const dlg = $("#a11y"), btn = $("#a11yb"), fv = $("#a11yfv");
  let s = readA11y();
  const ui = () => {
    fv.textContent = Math.round(FS_STEPS[s.fs] * 100) + "%";
    $("#a11yfm").disabled = s.fs === 0;
    $("#a11yfp").disabled = s.fs === FS_STEPS.length - 1;
    dlg.querySelectorAll("[data-a]").forEach((b) => b.setAttribute("aria-pressed", s[b.dataset.a] ? "true" : "false"));
  };
  const set = (n) => { s = { ...s, ...n }; save(s); applyA11y(s); ui(); changed(s); };
  ui();
  on(btn, "click", () => { if (!dlg.open) dlg.showModal(); });
  on($("#a11yx"), "click", () => dlg.close());
  on($("#a11yfm"), "click", () => set({ fs: Math.max(0, s.fs - 1) }));
  on($("#a11yfp"), "click", () => set({ fs: Math.min(FS_STEPS.length - 1, s.fs + 1) }));
  on($("#a11yr"), "click", () => { const n = { fs: 0 }; FLAGS.forEach((f) => { n[f] = false; }); set(n); });
  dlg.querySelectorAll("[data-a]").forEach((b) => on(b, "click", () => set({ [b.dataset.a]: !s[b.dataset.a] })));
  /* light dismiss where closedby is missing (Safari): a press and release both outside the box */
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const out = (e) => { const r = dlg.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    let po = false;
    on(dlg, "pointerdown", (e) => { po = out(e); });
    on(dlg, "pointerup", (e) => { if (po && out(e)) dlg.close(); });
  }
  return () => dlg.open;
}
