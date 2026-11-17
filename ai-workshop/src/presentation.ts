import { Slide, tools } from "./data/workshop";
import { getSlideFlow, getSlideVisual, getToolRole } from "./slide-support";
import { stageCSS } from "./slide-stage";
export const escapeHTML = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export const jsonScript = (v: unknown) =>
  JSON.stringify(v).replace(/</g, "\\u003c");
export function safeMedia(url: string) {
  return /^(https?:\/\/|data:(image\/(png|jpeg|webp|gif)|video\/(mp4|webm));base64,)/i.test(
    url,
  )
    ? url
    : "";
}
const e = escapeHTML;
function mediaHTML(s: Slide, i: number) {
  if (!s.media || !safeMedia(s.media)) return "";
  return s.mediaType === "video"
    ? `<video id="media-${i}" class="media" src="${e(safeMedia(s.media))}" data-start="${i * 10}" data-duration="10" data-track-index="1" data-has-audio="true" controls playsinline preload="metadata"></video>`
    : `<img class="media" alt="رسانه اسلاید" src="${e(safeMedia(s.media))}">`;
}
function promptHTML(s: Slide) {
  return s.prompt
    ? `<details class="prompt-drawer"><summary>درخواست آماده <span>نمایش و کپی ↗</span></summary><div class="prompt-body"><div class="prompt-heading"><b>پرامپت این مرحله</b><button type="button" data-close-prompt>بستن ×</button></div><p class="prompt-text">${e(s.prompt)}</p><button type="button" class="copy-prompt">کپی پرامپت</button><span class="copy-status" role="status"></span><small>از داده ساختگی یا مجاز استفاده کنید؛ خروجی را بازبینی کنید.</small></div></details>`
    : "";
}
function supportHTML(s: Slide) {
  const related = s.tools
    .map((id) => tools.find((t) => t.id === id))
    .filter((t): t is (typeof tools)[number] => !!t);
  if (related.length)
    return `<aside class="stage-rail ${related.length > 3 ? "many-tools" : ""}" aria-label="ابزارهای این اسلاید"><div class="rail-header"><b>ابزارهای همین مرحله</b><span>${related.length.toLocaleString("fa-IR")} ابزار</span></div><div class="stage-tools">${related.map((t) => `<a class="stage-tool" href="${e(t.url)}" target="_blank" rel="noopener noreferrer" aria-label="باز کردن ${e(t.name)}"><span class="stage-tool-logo" style="background:${t.color}">${e(t.letter)}</span><span class="stage-tool-copy"><b class="stage-tool-name" dir="ltr">${e(t.name)}</b><span class="stage-tool-role">${e(getToolRole(s, t))}</span></span><span class="stage-tool-arrow" aria-hidden="true">↗</span></a>`).join("")}</div><p class="rail-note">${s.id === "toolmap" ? "انتخاب بر اساس کار، دسترسی و داده مجاز" : "ابزار را مستقیم باز کنید؛ اسلاید همین‌جا می‌ماند."}</p>${promptHTML(s)}</aside>`;
  const v = getSlideVisual(s);
  return `<aside class="stage-rail"><div class="stage-visual"><span class="visual-symbol" aria-hidden="true">${e(v.symbol)}</span><div class="visual-label">${e(v.label)}</div><h2 class="visual-title">${e(v.title)}</h2><div class="visual-tags">${v.tags.map((t) => `<span>${e(t)}</span>`).join("")}</div></div>${promptHTML(s)}</aside>`;
}
function sceneHTML(s: Slide, i: number, total: number) {
  const flow = getSlideFlow(s),
    media = mediaHTML(s, i);
  const related = s.tools
    .map((id) => tools.find((t) => t.id === id))
    .filter((t): t is (typeof tools)[number] => !!t);
  return `<section id="${e(s.id)}" class="scene clip ${s.tone} ${s.layout} ${flow ? "has-flow" : ""} ${media ? "has-media" : ""}" data-composition-id="${e(s.id)}" data-start="${i * 10}" data-duration="10" data-track-index="0" data-label="${e(s.title)}" data-width="1920" data-height="1080"><div class="scene-label">هوشِ کاربردی / کارگاه سازمانی</div><div class="num">${i + 1} / ${total}</div><div class="content"><div class="body-grid"><div class="copy"><div class="eyebrow">${e(s.chapter)}</div><h1>${e(s.title)}</h1><p class="subtitle">${e(s.subtitle)}</p><div class="points">${s.points.map((p, n) => `<div class="point"><span class="point-index">${(n + 1).toLocaleString("fa-IR")}</span><span>${e(p)}</span></div>`).join("")}</div></div>${media || supportHTML(s)}</div>${media && related.length ? `<nav class="media-shelf" aria-label="ابزارهای این اسلاید"><span>ابزارهای این مرحله</span>${related.map((t) => `<a class="media-tool" href="${e(t.url)}" target="_blank" rel="noopener noreferrer" title="${e(getToolRole(s, t))}"><i style="background:${t.color}">${e(t.letter)}</i>${e(t.name)} ↗</a>`).join("")}</nav>` : ""}${
    flow && !media
      ? `<div class="flow-strip" aria-label="مسیر کار">${[
          ["ورودی", flow.input],
          ["کار با ابزار", flow.action],
          ["خروجی", flow.output],
        ]
          .map(
            ([label, value]) =>
              `<div class="flow-step"><small>${label}</small><b>${e(value)}</b></div>`,
          )
          .join("")}</div>`
      : ""
  }</div><div class="stamp-line"></div><div class="stamp">کارگاه کاربردی هوش مصنوعی / حمید زارع</div></section>`;
}
export function composition(slides: Slide[], base: string) {
  if (!slides.length) throw Error("برای نمایش، حداقل یک اسلاید لازم است.");
  const manifest = {
    slides: slides.map((s, i) => ({
      sceneId: s.id,
      startTime: i * 10,
      endTime: (i + 1) * 10,
      notes: s.notes,
    })),
    slideSequences: [],
  };
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><base href="${e(base)}"><script src="vendor/gsap.min.js"></script><style>${stageCSS}</style></head><body><div id="deck-root" data-composition-id="root" data-start="0" data-duration="${slides.length * 10}" data-width="1920" data-height="1080" style="position:absolute;inset:0;pointer-events:none" data-layout-ignore></div><script type="application/hyperframes-slideshow+json">${jsonScript(manifest)}</script>${slides.map((s, i) => sceneHTML(s, i, slides.length)).join("")}<script>
window.__timelines={};const tl=gsap.timeline({paused:true});
${slides.map((s, i) => `tl.from('#${s.id} .eyebrow',{opacity:0,y:16,duration:.3,ease:'power2.out'},${i * 10 + 0.1});tl.from('#${s.id} h1',{opacity:0,y:26,duration:.4,ease:'power3.out'},${i * 10 + 0.15});tl.from('#${s.id} .point',{opacity:0,y:14,duration:.3,stagger:.06,ease:'expo.out'},${i * 10 + 0.2});tl.from('#${s.id} .stage-rail',{opacity:0,duration:.4,ease:'power2.out'},${i * 10 + 0.2});`).join("\n")}
tl.to('#${slides[slides.length - 1].id} .stamp',{opacity:.75,duration:9.7},${(slides.length - 1) * 10 + 0.3});window.__timelines.root=tl;
const scenes=[...document.querySelectorAll('.scene')];function visible(t){scenes.forEach((el,i)=>{const on=t>=i*10&&t<(i+1)*10;el.style.opacity=on?'1':'0';el.style.visibility=on?'visible':'hidden';el.style.pointerEvents=on?'auto':'none';if(!on)el.querySelectorAll('details[open]').forEach(d=>d.open=false);});}window.__hfSetTime=visible;tl.eventCallback('onUpdate',()=>visible(tl.time()));visible(0);
document.querySelectorAll('[data-close-prompt]').forEach(button=>button.addEventListener('click',()=>button.closest('details').open=false));
document.querySelectorAll('.copy-prompt').forEach(button=>button.addEventListener('click',async()=>{const body=button.closest('.prompt-body'),text=body.querySelector('.prompt-text'),status=body.querySelector('.copy-status');try{await navigator.clipboard.writeText(text.textContent);status.textContent='کپی شد ✓';}catch{const range=document.createRange();range.selectNodeContents(text);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='متن انتخاب شد؛ Ctrl+C بزنید.';}}));
</script></body></html>`;
}
export function wrapper(slides: Slide[], src: string, base: string) {
  const manifest = {
    slides: slides.map((s, i) => ({
      sceneId: s.id,
      startTime: i * 10,
      endTime: (i + 1) * 10,
      notes: s.notes,
    })),
    slideSequences: [],
  };
  return `<!doctype html><html lang="fa"><head><meta charset="utf-8"><base href="${escapeHTML(base)}"><script src="vendor/hyperframes-player.global.js"></script><script src="vendor/hyperframes-slideshow.global.js"></script><script src="slide-interactions.js"></script><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#f6f5f0}hyperframes-slideshow{display:block;position:relative;width:100vw;height:100vh}hyperframes-player{position:absolute;inset:0}</style></head><body><hyperframes-slideshow tabindex="0" notes-storage-key="butai-workshop"><hyperframes-player interactive src="${escapeHTML(src)}"></hyperframes-player><script type="application/hyperframes-slideshow+json">${jsonScript(manifest)}</script></hyperframes-slideshow><script>const show=document.querySelector('hyperframes-slideshow');let tries=0;const ready=setInterval(()=>{if(show.controller){clearInterval(ready);window.wireWorkshopTools(show.querySelector('hyperframes-player'));}else if(++tries>150)clearInterval(ready);},100);</script></body></html>`;
}
export function validateDeck(data: unknown): Slide[] {
  if (!Array.isArray(data) || data.length > 150)
    throw Error("فایل باید شامل حداکثر ۱۵۰ اسلاید باشد.");
  const ids = new Set<string>();
  return data.map((s) => {
    if (
      !s ||
      typeof s.id !== "string" ||
      !/^s?[a-zA-Z][\w-]{0,80}$/.test(s.id) ||
      ids.has(s.id)
    )
      throw Error("شناسه اسلاید نامعتبر یا تکراری است.");
    ids.add(s.id);
    for (const key of ["title", "subtitle", "chapter", "notes"])
      if (typeof s[key] !== "string") throw Error("متن اسلاید ناقص است.");
    if (
      !Array.isArray(s.points) ||
      s.points.length > 6 ||
      s.points.some((x: unknown) => typeof x !== "string") ||
      !Array.isArray(s.tools) ||
      s.tools.some((x: unknown) => typeof x !== "string")
    )
      throw Error("ساختار اسلاید نامعتبر است.");
    if (
      !["blue", "lime", "paper"].includes(s.tone) ||
      !["text", "full", "side", "half"].includes(s.layout)
    )
      throw Error("قالب اسلاید نامعتبر است.");
    if (s.media && (typeof s.media !== "string" || !safeMedia(s.media)))
      throw Error(
        "آدرس رسانه باید HTTPS/HTTP یا فایل تصویری و ویدئویی پشتیبانی‌شده باشد.",
      );
    if (s.prompt !== undefined && typeof s.prompt !== "string")
      throw Error("پرامپت اسلاید نامعتبر است.");
    if (
      s.flow !== undefined &&
      (!s.flow ||
        typeof s.flow !== "object" ||
        ["input", "action", "output"].some(
          (key) => typeof s.flow[key] !== "string" || s.flow[key].length > 160,
        ))
    )
      throw Error("مسیر کار اسلاید نامعتبر است.");
    return { ...s, hidden: !!s.hidden };
  });
}
