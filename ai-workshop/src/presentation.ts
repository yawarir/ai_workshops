import { Slide } from "./data/workshop";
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
export function composition(slides: Slide[], base: string) {
  const manifest = {
    slides: slides.map((s, i) => ({
      sceneId: s.id,
      startTime: i * 10,
      endTime: (i + 1) * 10,
      notes: s.notes,
    })),
    slideSequences: [],
  };
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><base href="${escapeHTML(base)}"><script src="vendor/gsap.min.js"></script><style>
@font-face{font-family:Vazirmatn;src:url('fonts/vazirmatn.woff2')}*{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#f6f5f0;font-family:Vazirmatn,sans-serif;color:#202421}.scene{position:absolute;inset:0;width:1920px;height:1080px;opacity:0;visibility:hidden;pointer-events:none;overflow:hidden}.content{width:100%;height:100%;padding:100px 130px 150px;display:flex;flex-direction:column;justify-content:center;gap:36px}.blue{background:#314be8;color:#fff}.lime{background:#dcf881}.paper{background:#f6f5f0}.eyebrow{font-size:30px;opacity:.8}h1{font-size:88px;line-height:1.5;margin:0;max-width:1450px;white-space:pre-line}p{font-size:36px;margin:0;opacity:.85}.points{display:flex;gap:24px;flex-wrap:wrap;margin-top:25px}.point{font-size:38px;padding:22px 30px;border:2px solid currentColor;border-radius:12px;max-width:100%}.num{direction:ltr;position:absolute;left:100px;top:90px;font-size:28px}.media{max-height:630px;width:100%;object-fit:contain;border-radius:18px}.side .content,.half .content{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:60px}.side h1,.half h1{font-size:68px}.side .points,.half .points{display:block}.side .point,.half .point{font-size:32px;margin-bottom:18px}.full .content{padding:0}.full .media{height:1080px;max-height:1080px}.full .copy{position:absolute;bottom:140px;right:100px;max-width:70%;padding:25px;background:#f6f5f0ed;color:#202421;border:2px solid #202421;border-radius:12px}.full h1{font-size:56px}.full .points,.full .eyebrow,.full p{display:none}.half .media{height:740px;max-height:740px}.stamp{position:absolute;bottom:55px;right:130px;font-size:28px;opacity:.6}
</style></head><body><div id="deck-root" data-composition-id="root" data-start="0" data-duration="${slides.length * 10}" data-width="1920" data-height="1080" style="position:absolute;inset:0;pointer-events:none" data-layout-ignore></div><script type="application/hyperframes-slideshow+json">${jsonScript(manifest)}</script>${slides.map((s, i) => `<section id="${escapeHTML(s.id)}" class="scene clip ${s.tone} ${s.layout}" data-composition-id="${escapeHTML(s.id)}" data-start="${i * 10}" data-duration="10" data-track-index="0" data-label="${escapeHTML(s.title)}" data-width="1920" data-height="1080"><div class="num">${i + 1} / ${slides.length}</div><div class="content"><div class="copy"><div class="eyebrow">${escapeHTML(s.chapter)}</div><h1>${escapeHTML(s.title)}</h1><p>${escapeHTML(s.subtitle)}</p><div class="points">${s.points.map((p) => `<div class="point">${escapeHTML(p)}</div>`).join("")}</div></div>${s.media && safeMedia(s.media) ? (s.mediaType === "video" ? `<video id="media-${i}" class="media" src="${escapeHTML(safeMedia(s.media))}" data-start="${i * 10}" data-duration="10" data-track-index="1" data-has-audio="true" controls playsinline preload="metadata"></video>` : `<img class="media" alt="رسانه اسلاید" src="${escapeHTML(safeMedia(s.media))}">`) : ""}</div><div class="stamp">کارگاه کاربردی هوش مصنوعی / حمید زارع</div></section>`).join("")}
<script>
window.__timelines={};const tl=gsap.timeline({paused:true});
${slides.map((s, i) => `tl.from('#${s.id} .eyebrow',{opacity:0,y:16,duration:.3,ease:'power2.out'},${i * 10 + 0.1});tl.from('#${s.id} h1',{opacity:0,y:30,duration:.4,ease:'power3.out'},${i * 10 + 0.15});tl.from('#${s.id} .point',{opacity:0,y:16,duration:.3,stagger:.06,ease:'expo.out'},${i * 10 + 0.2});`).join("\n")}
tl.to('#${slides[slides.length - 1].id} .stamp',{opacity:.6,duration:9.7},${(slides.length - 1) * 10 + 0.3});window.__timelines.root=tl;
const scenes=[...document.querySelectorAll('.scene')];function visible(t){scenes.forEach((el,i)=>{const on=t>=i*10&&t<(i+1)*10;el.style.opacity=on?'1':'0';el.style.visibility=on?'visible':'hidden';el.style.pointerEvents=on?'auto':'none';});}window.__hfSetTime=visible;tl.eventCallback('onUpdate',()=>visible(tl.time()));visible(0);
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
  return `<!doctype html><html lang="fa"><head><meta charset="utf-8"><base href="${escapeHTML(base)}"><script src="vendor/hyperframes-player.global.js"></script><script src="vendor/hyperframes-slideshow.global.js"></script><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#f6f5f0}hyperframes-slideshow{display:block;position:relative;width:100vw;height:100vh}hyperframes-player{position:absolute;inset:0}</style></head><body><hyperframes-slideshow tabindex="0" notes-storage-key="butai-workshop"><hyperframes-player interactive src="${escapeHTML(src)}"></hyperframes-player><script type="application/hyperframes-slideshow+json">${jsonScript(manifest)}</script></hyperframes-slideshow></body></html>`;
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
    return { ...s, hidden: !!s.hidden };
  });
}
