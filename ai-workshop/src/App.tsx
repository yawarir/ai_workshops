import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpLeft,
  ArrowLeft,
  ArrowRight,
  Play,
  Layers,
  Grid2X2,
  Sparkles,
  Search,
  Settings2,
  Plus,
  X,
  Eye,
  EyeOff,
  Trash2,
  Download,
  Upload,
  ChevronUp,
  ChevronDown,
  Check,
  ExternalLink,
  FileText,
  ShieldCheck,
  Clock,
  Copy,
  Image,
  Video,
  Menu,
  BookOpen,
} from "lucide-react";
import {
  initialSlides,
  tools,
  chapters,
  fa,
  Slide,
  Tool,
} from "./data/workshop";
import { composition, validateDeck, safeMedia } from "./presentation";
import { getSlideFlow, getSlideVisual, getToolRole } from "./slide-support";
type View = "home" | "slides" | "tools" | "manage";
const STORAGE = "butai-workshop-v1";
// Works both at the domain root (standalone build) and under /ai-workshop/
// (single dev server / multi-page build at the repo root).
const base = () =>
  new URL(location.pathname.replace(/\/[^/]*$/, "/"), location.href).href;
const download = (name: string, body: string, type = "application/json") => {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};
function Preview({ slide, mini = false }: { slide: Slide; mini?: boolean }) {
  const related = slide.tools
    .map((id) => tools.find((t) => t.id === id))
    .filter((t): t is Tool => !!t);
  const visual = getSlideVisual(slide),
    flow = getSlideFlow(slide);
  return (
    <div
      className={`slide-preview ${slide.tone} ${mini ? "mini" : ""} layout-${slide.layout} enriched-preview ${slide.media ? "with-media" : ""}`}
    >
      {slide.media && safeMedia(slide.media) && (
        <div className="preview-media">
          {slide.mediaType === "video" ? (
            <video src={slide.media} muted preload="metadata" />
          ) : (
            <img src={slide.media} alt="رسانه اسلاید" />
          )}
          {slide.mediaType === "video" && <Play size={24} />}
        </div>
      )}
      <div className="preview-copy">
        <span className="preview-label">{slide.chapter}</span>
        <h3>{slide.title}</h3>
        <p>{slide.subtitle}</p>
        {!mini && (
          <div className="preview-points">
            {slide.points.map((p, i) => (
              <span key={i}>{p}</span>
            ))}
          </div>
        )}
      </div>
      {!slide.media && (
        <div className="preview-support">
          {related.length ? (
            <div className="preview-tool-stack">
              {related.slice(0, mini ? 3 : 7).map((t) => (
                <div className="preview-tool" key={t.id}>
                  <span style={{ background: t.color }}>{t.letter}</span>
                  <div>
                    <b dir="ltr">{t.name}</b>
                    {!mini && <small>{getToolRole(slide, t)}</small>}
                  </div>
                </div>
              ))}
              {mini && related.length > 3 && (
                <small className="preview-more">
                  +{fa(related.length - 3)} ابزار
                </small>
              )}
            </div>
          ) : (
            <div className="preview-visual">
              <span>{visual.symbol}</span>
              <b>{visual.title}</b>
              {!mini && <small>{visual.tags.join(" · ")}</small>}
            </div>
          )}
        </div>
      )}
      {!mini && flow && slide.layout === "text" && !slide.media && (
        <div className="preview-flow">
          <span>{flow.input}</span>
          <ArrowLeft size={12} />
          <span>{flow.action}</span>
          <ArrowLeft size={12} />
          <span>{flow.output}</span>
        </div>
      )}
      <span className="preview-mark">AI / WORKSHOP</span>
    </div>
  );
}
function Player({
  slides,
  start,
  onClose,
}: {
  slides: Slide[];
  start: number;
  onClose: () => void;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const session = crypto.randomUUID();
    const channel = new BroadcastChannel("butai-deck-" + session);
    const manifest = {
      slides: slides.map((s, i) => ({
        sceneId: s.id,
        startTime: i * 10,
        endTime: (i + 1) * 10,
        notes: [s.notes, s.prompt ? "پرامپت نمونه: " + s.prompt : ""]
          .filter(Boolean)
          .join("\n\n"),
      })),
      slideSequences: [],
    };
    const html = composition(slides, base());
    channel.onmessage = (e) => {
      if (e.data?.type === "request")
        channel.postMessage({ type: "deck", html, manifest });
    };
    setUrl(
      new URL(`player.html?session=${session}&start=${start}`, base()).href,
    );
    return () => channel.close();
  }, [slides, start]);
  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", key);
    };
  }, [onClose]);
  return (
    <div className="player-modal" role="dialog" aria-label="پخش ارائه">
      <div className="player-top">
        <span>
          <b>کارگاه هوش مصنوعی</b>
          <small>
            HyperFrames · کلیدهای جهت برای پیمایش · P نمای مدرس · F تمام‌صفحه
          </small>
        </span>
        <button onClick={onClose} className="icon-btn" aria-label="بستن ارائه">
          <X />
        </button>
      </div>
      {url && (
        <iframe
          title="ارائه HyperFrames"
          src={url}
          allow="fullscreen; autoplay"
        />
      )}
      <div className="player-hint">
        نمای مدرس و یادداشت‌ها با دکمه Present در پخش‌کننده باز می‌شوند. صفحه
        اصلی را باز نگه دارید و برای نمایش عمومی، تب مخاطب را به اشتراک بگذارید.
      </div>
    </div>
  );
}
export default function App() {
  const [slides, setSlides] = useState<Slide[]>(initialSlides),
    [view, setView] = useState<View>("home"),
    [query, setQuery] = useState(""),
    [chapter, setChapter] = useState("همه بخش‌ها"),
    [category, setCategory] = useState("همه ابزارها"),
    [player, setPlayer] = useState<number | null>(null),
    [editing, setEditing] = useState<Slide | null>(null),
    [detail, setDetail] = useState<Tool | null>(null),
    [notice, setNotice] = useState(""),
    [storageReady, setStorageReady] = useState(false),
    [menu, setMenu] = useState(false),
    [pendingDelete, setPendingDelete] = useState<string | null>(null),
    [saving, setSaving] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const saved = localStorage.getItem(STORAGE);
        if (saved) {
          const d = validateDeck(JSON.parse(saved));
          if (active) setSlides(d);
        } else {
          const r = await fetch(`${base()}presentation.json`, {
            cache: "no-store",
          });
          if (
            r.ok &&
            r.headers.get("content-type")?.includes("application/json")
          ) {
            const published = await r.json();
            if (published !== null) {
              const d = validateDeck(published);
              if (active) setSlides(d);
            }
          }
        }
      } catch {
        if (active)
          setNotice(
            "نسخه ذخیره‌شده قابل خواندن نبود؛ محتوای اولیه بارگذاری شد.",
          );
      } finally {
        if (active) setStorageReady(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem(STORAGE, JSON.stringify(slides));
    } catch {
      setNotice(
        "فضای ذخیره مرورگر کافی نیست. برای نگهداری تغییرات، فایل ارائه را دریافت کنید.",
      );
    }
  }, [slides, storageReady]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(t);
  }, [notice]);
  const visible = slides.filter((s) => !s.hidden);
  const filtered = slides.filter(
    (s) =>
      (view === "manage" || !s.hidden) &&
      (chapter === "همه بخش‌ها" || s.chapter === chapter) &&
      `${s.title} ${s.subtitle}`.includes(query),
  );
  function navigate(v: View) {
    setView(v);
    setQuery("");
    setChapter("همه بخش‌ها");
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function play(id?: string) {
    const index = id ? visible.findIndex((s) => s.id === id) : 0;
    if (index < 0 || !visible.length) {
      setNotice("حداقل یک اسلاید را از حالت پنهان خارج کنید.");
      return;
    }
    setPlayer(index);
  }
  function move(id: string, d: number) {
    setSlides((a) => {
      const b = [...a],
        i = b.findIndex((s) => s.id === id),
        j = i + d;
      if (j < 0 || j >= b.length) return a;
      [b[i], b[j]] = [b[j], b[i]];
      return b;
    });
  }
  function newSlide() {
    setEditing({
      id: `s-${crypto.randomUUID()}`,
      chapter: chapters[5],
      title: "عنوان اسلاید تازه",
      subtitle: "یک پیام روشن برای مخاطب",
      points: [],
      notes: "",
      tools: [],
      tone: "paper",
      layout: "text",
    });
  }
  async function importDeck(file?: File) {
    if (!file) return;
    try {
      if (file.size > 30 * 1024 * 1024)
        throw Error("حجم فایل ارائه باید کمتر از ۳۰ مگابایت باشد.");
      const data = validateDeck(JSON.parse(await file.text()));
      setSlides(data);
      setNotice("فایل ارائه وارد شد.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "فایل قابل خواندن نیست.");
    }
    if (importRef.current) importRef.current.value = "";
  }
  function exportDeck() {
    download("presentation.json", JSON.stringify(slides, null, 2));
    setNotice(
      "فایل ارائه دریافت شد؛ برای انتشار عمومی، آن را در پوشه public قرار دهید و build بگیرید.",
    );
  }
  const activeTools = tools.filter(
    (t) =>
      (category === "همه ابزارها" || t.category === category) &&
      `${t.name} ${t.label} ${t.use}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <div dir="rtl">
      <header className="site-header">
        <a
          href="#"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            navigate("home");
          }}
        >
          <span className="brand-symbol">
            <Sparkles size={24} />
          </span>
          <span>
            هوشِ <b>کاربردی</b>
            <small>یاد بگیریم. هوشمندتر کار کنیم.</small>
          </span>
        </a>
        <nav className={menu ? "open" : ""} aria-label="بخش‌های اصلی">
          {(
            [
              ["home", "خانه"],
              ["slides", "گالری اسلایدها"],
              ["tools", "گالری ابزارها"],
            ] as [View, string][]
          ).map(([v, l]) => (
            <button
              key={v}
              className={view === v ? "active" : ""}
              onClick={() => navigate(v)}
            >
              {l}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className={`manage-link ${view === "manage" ? "selected" : ""}`}
            onClick={() => navigate("manage")}
          >
            <Settings2 size={17} />
            <span>مدیریت ارائه</span>
          </button>
          <button
            className="icon-btn mobile-menu"
            aria-label="فهرست"
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
        </div>
      </header>
      {view === "home" ? (
        <>
          <main className="home">
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow">
                  <span className="live-dot" /> کارگاه ویژه مدیران و کارشناسان{" "}
                  <span className="edition">جلسه اول / ۰۱</span>
                </div>
                <h1>
                  کارهای روزمره،
                  <br />
                  با{" "}
                  <span className="highlight">
                    هوشی تازه
                    <Sparkles className="title-star" />
                  </span>
                </h1>
                <p className="hero-description">
                  هوش مصنوعی را به جریان کارتان بیاورید.
                  <br />
                  از مدیریت اسناد و گزارش‌ها تا تولید محتوای رسانه‌ای؛
                  <br />
                  کاربردی، قابل تجربه و با نگاهی به امنیت داده.
                </p>
                <div className="hero-buttons">
                  <button className="btn primary" onClick={() => play()}>
                    <Play size={19} fill="currentColor" />
                    شروع ارائه
                    <ArrowUpLeft size={19} />
                  </button>
                  <button
                    className="btn paper"
                    onClick={() => navigate("slides")}
                  >
                    <Grid2X2 size={18} />
                    مرور اسلایدها
                  </button>
                </div>
                <div className="hero-meta">
                  <span>
                    <Clock size={16} />
                    ۱۲۰ تا ۱۵۰ دقیقه
                  </span>
                  <span>
                    <ShieldCheck size={16} />
                    با داده‌های آزمایشی
                  </span>
                  <span className="teacher">مدرس: حمید زارع</span>
                </div>
              </div>
              <div
                className="hero-art"
                aria-label="تصویر مفهومی تبدیل اسناد به نتیجه"
              >
                <div className="art-grid" />
                <span className="art-sticker">
                  کمتر تکرار کن.
                  <br />
                  <b>بیشتر خلق کن!</b>
                </span>
                <div className="art-doc">
                  <div className="art-title">
                    <FileText size={19} /> ورودی‌های روزمره <span>↗</span>
                  </div>
                  <div className="doc-line long" />
                  <div className="doc-line" />
                  <div className="doc-line short" />
                  <div className="doc-tags">
                    <span>سند</span>
                    <span>صوت</span>
                    <span>داده</span>
                  </div>
                </div>
                <div className="ai-core">
                  <Sparkles size={64} strokeWidth={1.6} />
                  <span>AI</span>
                </div>
                <div className="art-result">
                  <div className="result-check">
                    <Check size={18} />
                  </div>
                  <div>
                    <b>آماده برای قدم بعد</b>
                    <small>خلاصه، تحلیل، ایده و تصمیم</small>
                  </div>
                  <div className="result-bars">
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <span className="art-caption">
                  HUMAN + AI / BETTER TOGETHER
                </span>
                <span className="orbit o1">✳</span>
                <span className="orbit o2">+</span>
              </div>
            </section>
            <section className="stats">
              <div>
                <span className="stat-icon blue-icon">
                  <Layers />
                </span>
                <strong>{fa(visible.length)}</strong>
                <span>
                  اسلاید کاربردی<small>کوتاه، روشن و قابل ارائه</small>
                </span>
              </div>
              <div>
                <span className="stat-icon lime-icon">
                  <Sparkles />
                </span>
                <strong>{fa(tools.length)}</strong>
                <span>
                  ابزار منتخب<small>متناسب با نیازهای کاری</small>
                </span>
              </div>
              <div>
                <span className="stat-icon paper-icon">
                  <FileText />
                </span>
                <strong>۳</strong>
                <span>
                  سناریوی واقعی‌نما<small>اداری، رسانه‌ای و فنی</small>
                </span>
              </div>
              <div className="stats-note">
                <span>از شناخت تا تجربه</span>
                <b>یک مسیر، چند کاربرد.</b>
                <ArrowUpLeft />
              </div>
            </section>
            <section className="path-section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">نقشه راه جلسه</span>
                  <h2>
                    قدم‌به‌قدم، تا کاربرد واقعی
                    <span className="tiny-star">✳</span>
                  </h2>
                </div>
                <span className="subtle">مسیر جلسه اول، در چهار ایستگاه</span>
              </div>
              <div className="path-grid">
                {[
                  {
                    n: "۰۱",
                    title: "شناخت و شروع",
                    text: "هوش مصنوعی چه کاری برای ما انجام می‌دهد؟",
                    icon: <Sparkles />,
                    cls: "blue",
                  },
                  {
                    n: "۰۲",
                    title: "امنیت پیش از استفاده",
                    text: "داده مجاز، حاکمیت داده و اصول ISMS",
                    icon: <ShieldCheck />,
                    cls: "lime",
                  },
                  {
                    n: "۰۳",
                    title: "ابزار و روش درست",
                    text: "انتخاب ابزار و نوشتن درخواست مؤثر",
                    icon: <Settings2 />,
                    cls: "paper",
                  },
                  {
                    n: "۰۴",
                    title: "تجربه در جریان کار",
                    text: "اسناد، رسانه و گزارش‌های فنی",
                    icon: <Layers />,
                    cls: "peach",
                  },
                ].map((p, i) => (
                  <button
                    className={`path-card ${p.cls}`}
                    key={p.n}
                    onClick={() => {
                      navigate("slides");
                      setChapter(chapters[[0, 2, 3, 5][i]]);
                    }}
                  >
                    <div>
                      <span>{p.n}</span>
                      {p.icon}
                    </div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                    <ArrowUpLeft className="path-arrow" size={19} />
                  </button>
                ))}
              </div>
            </section>
            <section className="featured">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">جعبه‌ابزار شما</span>
                  <h2>برای هر کار، یک همراه مناسب</h2>
                </div>
                <button className="text-link" onClick={() => navigate("tools")}>
                  همه ابزارها
                  <ArrowLeft size={17} />
                </button>
              </div>
              <div className="featured-tools">
                {tools.slice(0, 4).map((t) => (
                  <button key={t.id} onClick={() => setDetail(t)}>
                    <span className="tool-logo" style={{ background: t.color }}>
                      {t.letter}
                    </span>
                    <span>
                      <b dir="ltr">{t.name}</b>
                      <small>{t.label}</small>
                    </span>
                    <ArrowUpLeft size={20} />
                  </button>
                ))}
              </div>
            </section>
            <div className="bottom-banner">
              <span>
                <ShieldCheck /> تمرین با داده ساختگی؛ تصمیم با بازبینی انسانی.
              </span>
              <span>
                آماده‌اید شروع کنیم؟
                <button onClick={() => play()} aria-label="شروع ارائه">
                  <ArrowLeft />
                </button>
              </span>
            </div>
          </main>
        </>
      ) : (
        <main className="library">
          <div className="page-heading">
            <div>
              <span className="section-kicker">
                {view === "tools"
                  ? "جعبه‌ابزار کارگاه"
                  : view === "manage"
                    ? "میز کار مدرس"
                    : "مسیر یادگیری شما"}
              </span>
              <h1>
                {view === "tools"
                  ? "گالری ابزارها"
                  : view === "manage"
                    ? "مدیریت ارائه"
                    : "گالری اسلایدها"}
                <span className="count-chip">
                  {fa(view === "tools" ? tools.length : slides.length)}
                </span>
              </h1>
              <p>
                {view === "tools"
                  ? "ابزار مناسب را پیدا کنید و مستقیم به اسلایدهای مرتبط بروید."
                  : view === "manage"
                    ? "محتوا، ترتیب و رسانه‌ها را به شیوه خودتان تنظیم کنید."
                    : "یک نگاه به مسیر جلسه؛ یک کلیک تا شروع هر بخش."}
              </p>
            </div>
            <div className="page-actions">
              {view === "manage" ? (
                <>
                  <button
                    className="btn small paper"
                    onClick={() => importRef.current?.click()}
                  >
                    <Upload size={16} />
                    ورود فایل
                  </button>
                  <button className="btn small paper" onClick={exportDeck}>
                    <Download size={16} />
                    خروجی ارائه
                  </button>
                  <button className="btn small primary" onClick={newSlide}>
                    <Plus size={17} />
                    اسلاید تازه
                  </button>
                </>
              ) : (
                <button className="btn primary small" onClick={() => play()}>
                  <Play size={16} />
                  شروع ارائه
                </button>
              )}
            </div>
          </div>
          {view === "manage" && (
            <div className="info-strip">
              <ShieldCheck size={20} />
              <span>
                تغییرات در همین مرورگر ذخیره می‌شوند. برای پشتیبان‌گیری یا
                انتشار عمومی، «خروجی ارائه» بگیرید. یادداشت‌ها محرمانه یا محل
                نگهداری اطلاعات حساس نیستند.
              </span>
            </div>
          )}
          <div className="filters">
            <label className="search">
              <Search size={19} />
              <input
                aria-label="جست‌وجو"
                placeholder={
                  view === "tools"
                    ? "جست‌وجوی ابزار یا کاربرد…"
                    : "جست‌وجو در اسلایدها…"
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="پاک کردن جست‌وجو"
                >
                  <X size={15} />
                </button>
              )}
            </label>
            {view === "tools" ? (
              <div className="filter-tabs">
                {[
                  "همه ابزارها",
                  "دستیار عمومی",
                  "اسناد و پژوهش",
                  "طراحی و رسانه",
                  "صوت و ویدئو",
                ].map((c) => (
                  <button
                    key={c}
                    className={category === c ? "active" : ""}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            ) : (
              <select
                aria-label="فیلتر بخش"
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
              >
                {["همه بخش‌ها", ...chapters].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            )}
          </div>
          {view === "tools" ? (
            <>
              <div className="tools-grid">
                {activeTools.map((t) => (
                  <article className="tool-card" key={t.id}>
                    <div className="tool-card-top">
                      <span
                        className="tool-logo big"
                        style={{ background: t.color }}
                      >
                        {t.letter}
                      </span>
                      <span className="category-tag">{t.category}</span>
                    </div>
                    <h2 dir="ltr">{t.name}</h2>
                    <p>{t.use}</p>
                    <div className="access-note">{t.access}</div>
                    <div className="related">
                      <small>اسلایدهای مرتبط</small>
                      <div>
                        {slides.map((s, i) =>
                          s.tools.includes(t.id) ? (
                            <button
                              disabled={s.hidden}
                              title={s.hidden ? "اسلاید پنهان است" : s.title}
                              key={s.id}
                              onClick={() => play(s.id)}
                            >
                              {fa(
                                s.hidden
                                  ? i + 1
                                  : visible.findIndex((x) => x.id === s.id) + 1,
                              )}
                              {s.hidden && <EyeOff size={10} />}
                            </button>
                          ) : null,
                        )}
                      </div>
                    </div>
                    <button
                      className="tool-detail"
                      onClick={() => setDetail(t)}
                    >
                      شناخت ابزار و راهکار
                      <ArrowUpLeft size={17} />
                    </button>
                  </article>
                ))}
              </div>
              <p className="library-footnote">
                شرایط دسترسی، امکانات رایگان و تریال ممکن است تغییر کنند؛ پیش از
                جلسه در سایت رسمی بررسی شوند.
              </p>
            </>
          ) : (
            <div className="slides-grid">
              {filtered.map((s) => {
                const index = (view === "manage" ? slides : visible).findIndex(
                  (x) => x.id === s.id,
                );
                return (
                  <article
                    key={s.id}
                    className={`slide-card ${s.hidden ? "is-hidden" : ""}`}
                  >
                    <button
                      className="slide-thumb"
                      onClick={() =>
                        view === "manage" ? setEditing({ ...s }) : play(s.id)
                      }
                      aria-label={`${view === "manage" ? "ویرایش" : "نمایش"} ${s.title}`}
                    >
                      <Preview slide={s} mini />
                      <span className="slide-number">
                        {fa(index + 1).padStart(2, "۰")}
                      </span>
                      {s.hidden && (
                        <span className="hidden-badge">
                          <EyeOff size={13} />
                          پنهان
                        </span>
                      )}
                      <span className="thumb-play">
                        <Play size={20} />
                      </span>
                    </button>
                    <div className="slide-card-info">
                      <span>{s.chapter}</span>
                      <h3>{s.title.replace("\n", " ")}</h3>
                      {view === "manage" ? (
                        <div className="slide-actions">
                          <button onClick={() => setEditing({ ...s })}>
                            ویرایش
                          </button>
                          <button
                            aria-label={s.hidden ? "نمایان کردن" : "پنهان کردن"}
                            onClick={() =>
                              setSlides((a) =>
                                a.map((x) =>
                                  x.id === s.id
                                    ? { ...x, hidden: !x.hidden }
                                    : x,
                                ),
                              )
                            }
                          >
                            {s.hidden ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                          <button
                            aria-label="جابه‌جایی به بالا"
                            disabled={index === 0}
                            onClick={() => move(s.id, -1)}
                          >
                            <ChevronUp size={17} />
                          </button>
                          <button
                            aria-label="جابه‌جایی به پایین"
                            disabled={index === slides.length - 1}
                            onClick={() => move(s.id, 1)}
                          >
                            <ChevronDown size={17} />
                          </button>
                          <button
                            className="danger"
                            aria-label="حذف اسلاید"
                            onClick={() => setPendingDelete(s.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="slide-card-bottom">
                          <span>
                            {s.tools.length
                              ? `${fa(s.tools.length)} ابزار مرتبط`
                              : "گفت‌وگو و یادگیری"}
                          </span>
                          <button
                            onClick={() => play(s.id)}
                            aria-label={`نمایش اسلاید ${index + 1}`}
                          >
                            <ArrowUpLeft size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
              {view === "manage" && (
                <button className="add-card" onClick={newSlide}>
                  <Plus size={30} />
                  <b>جای ایده بعدی شما</b>
                  <span>اسلاید متنی، تصویر یا ویدئو</span>
                </button>
              )}
            </div>
          )}
          {!(view === "tools" ? activeTools.length : filtered.length) && (
            <div className="empty">
              <Search size={32} />
              <h3>نتیجه‌ای پیدا نشد</h3>
              <p>عبارت یا فیلتر دیگری را امتحان کنید.</p>
            </div>
          )}
        </main>
      )}
      <footer className="site-footer">
        <span>
          هوشِ کاربردی <span className="footer-dot">/</span> کارگاه هوش مصنوعی در
          محیط سازمانی
        </span>
        <span>
          طراحی برای یادگیری، ساختن و بهتر کار کردن <Sparkles size={14} />
        </span>
      </footer>
      <input
        type="file"
        ref={importRef}
        accept=".json,application/json"
        hidden
        onChange={(e) => importDeck(e.target.files?.[0])}
      />
      {notice && (
        <div className="toast" role="status">
          <Check size={18} />
          {notice}
          <button onClick={() => setNotice("")} aria-label="بستن پیام">
            <X size={16} />
          </button>
        </div>
      )}
      {player !== null && (
        <Player
          slides={visible}
          start={player}
          onClose={() => setPlayer(null)}
        />
      )}
      {detail && (
        <div className="modal-shade" onClick={() => setDetail(null)}>
          <section
            className="tool-modal"
            role="dialog"
            aria-modal="true"
            aria-label={detail.name}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close icon-btn"
              onClick={() => setDetail(null)}
              aria-label="بستن"
            >
              <X />
            </button>
            <span
              className="tool-logo big"
              style={{ background: detail.color }}
            >
              {detail.letter}
            </span>
            <span className="section-kicker">{detail.category}</span>
            <h2 dir="ltr">{detail.name}</h2>
            <p>{detail.use}</p>
            <div className="io-grid">
              <div>
                <small>ورودی</small>
                <b>{detail.input}</b>
              </div>
              <ArrowLeft />
              <div>
                <small>خروجی</small>
                <b>{detail.output}</b>
              </div>
            </div>
            <p className="access-note">{detail.access}</p>
            <div className="info-strip">
              <ShieldCheck size={20} />
              {detail.caution}
            </div>
            <h4>از این اسلایدها شروع کنید</h4>
            <div className="related-list">
              {slides.map((s, i) =>
                s.tools.includes(detail.id) && !s.hidden ? (
                  <button
                    key={s.id}
                    onClick={() => {
                      setDetail(null);
                      play(s.id);
                    }}
                  >
                    <span>
                      {fa(visible.findIndex((x) => x.id === s.id) + 1)}
                    </span>
                    {s.title.replace("\n", " ")}
                    <Play size={14} />
                  </button>
                ) : null,
              )}
            </div>
            <a
              className="btn primary"
              href={detail.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              سایت رسمی ابزار
              <ExternalLink size={17} />
            </a>
          </section>
        </div>
      )}
      {pendingDelete && (
        <div className="modal-shade">
          <div
            className="confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-label="تأیید حذف"
          >
            <Trash2 size={30} />
            <h2>این اسلاید حذف شود؟</h2>
            <p>برای کنار گذاشتن موقت، می‌توانید آن را پنهان کنید.</p>
            <div>
              <button
                className="btn paper"
                onClick={() => setPendingDelete(null)}
              >
                انصراف
              </button>
              <button
                className="btn danger-fill"
                onClick={() => {
                  setSlides((a) => a.filter((s) => s.id !== pendingDelete));
                  setPendingDelete(null);
                }}
              >
                حذف اسلاید
              </button>
            </div>
          </div>
        </div>
      )}
      {editing && (
        <div className="modal-shade editor-shade">
          <section
            className="editor"
            role="dialog"
            aria-modal="true"
            aria-label="ویرایش اسلاید"
          >
            <div className="editor-header">
              <div>
                <span className="section-kicker">میز کار مدرس</span>
                <h2>اسلاید را به شیوه خودت بساز.</h2>
              </div>
              <button
                className="icon-btn"
                onClick={() => setEditing(null)}
                aria-label="بستن ویرایشگر"
              >
                <X />
              </button>
            </div>
            <div className="editor-body">
              <div className="editor-form">
                <label>
                  عنوان کوتاه
                  <textarea
                    rows={2}
                    value={editing.title}
                    maxLength={140}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                  />
                </label>
                <label>
                  زیرعنوان
                  <input
                    value={editing.subtitle}
                    maxLength={180}
                    onChange={(e) =>
                      setEditing({ ...editing, subtitle: e.target.value })
                    }
                  />
                </label>
                <div className="form-row">
                  <label>
                    بخش
                    <select
                      value={editing.chapter}
                      onChange={(e) =>
                        setEditing({ ...editing, chapter: e.target.value })
                      }
                    >
                      {chapters.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    رنگ
                    <select
                      value={editing.tone}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          tone: e.target.value as Slide["tone"],
                        })
                      }
                    >
                      <option value="paper">کاغذی</option>
                      <option value="blue">آبی</option>
                      <option value="lime">لیمویی</option>
                    </select>
                  </label>
                </div>
                <label>
                  نکته‌های روی اسلاید؛ هر خط یک نکته
                  <textarea
                    rows={3}
                    value={editing.points.join("\n")}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        points: e.target.value.split("\n").slice(0, 3),
                      })
                    }
                  />
                </label>
                <fieldset className="flow-editor">
                  <legend>مسیر کار روی اسلاید (اختیاری)</legend>
                  <small>
                    برای نمایش عملی: ورودی، کاری که انجام می‌دهیم و خروجی را
                    کوتاه بنویسید.
                  </small>
                  {(
                    [
                      ["input", "ورودی"],
                      ["action", "کار با ابزار"],
                      ["output", "خروجی"],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key}>
                      {label}
                      <input
                        maxLength={160}
                        value={getSlideFlow(editing)?.[key] || ""}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            flow: {
                              input: "",
                              action: "",
                              output: "",
                              ...getSlideFlow(editing),
                              [key]: e.target.value,
                            },
                          })
                        }
                      />
                    </label>
                  ))}
                </fieldset>
                <label>
                  چیدمان
                  <select
                    aria-label="چیدمان"
                    value={editing.layout}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        layout: e.target.value as Slide["layout"],
                      })
                    }
                  >
                    <option value="text">متن و نکته‌ها</option>
                    <option value="full">رسانه تمام‌عرض</option>
                    <option value="side">رسانه کنار متن</option>
                    <option value="half">نیم‌صفحه</option>
                  </select>
                </label>
                <label>
                  رسانه؛ تصویر یا ویدئو
                  <div className="form-row">
                    <select
                      aria-label="نوع رسانه"
                      value={editing.mediaType || "image"}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          mediaType: e.target.value as "image" | "video",
                        })
                      }
                    >
                      <option value="image">تصویر</option>
                      <option value="video">ویدئو MP4 / WebM</option>
                    </select>
                    <label className="upload-btn">
                      <Upload size={16} />
                      انتخاب فایل
                      <input
                        hidden
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          if (f.size > 3 * 1024 * 1024) {
                            setNotice(
                              "برای فایل بزرگ‌تر از ۳ مگابایت، از لینک مستقیم رسانه استفاده کنید.",
                            );
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = () =>
                            setEditing((a) =>
                              a
                                ? {
                                    ...a,
                                    media: String(reader.result),
                                    mediaType: f.type.startsWith("video")
                                      ? "video"
                                      : "image",
                                  }
                                : null,
                            );
                          reader.readAsDataURL(f);
                        }}
                      />
                    </label>
                  </div>
                  <input
                    aria-label="لینک رسانه"
                    dir="ltr"
                    placeholder="https://…"
                    value={editing.media || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, media: e.target.value })
                    }
                  />
                  <small>
                    فایل کوچک در خروجی ارائه نگهداری می‌شود. برای ویدئوی بزرگ از
                    لینک مستقیم با دسترسی مجاز استفاده کنید.
                  </small>
                </label>
                <label>
                  یادداشت مدرس؛ خارج از متن اسلاید
                  <textarea
                    rows={4}
                    value={editing.notes}
                    onChange={(e) =>
                      setEditing({ ...editing, notes: e.target.value })
                    }
                  />
                </label>
                <label>
                  پرامپت نمونه برای مدرس
                  <textarea
                    rows={3}
                    value={editing.prompt || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, prompt: e.target.value })
                    }
                  />
                </label>
                <fieldset>
                  <legend>ابزارهای مرتبط</legend>
                  <div className="tool-checkboxes">
                    {tools.map((t) => (
                      <label key={t.id}>
                        <input
                          type="checkbox"
                          checked={editing.tools.includes(t.id)}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              tools: e.target.checked
                                ? [...editing.tools, t.id]
                                : editing.tools.filter((x) => x !== t.id),
                            })
                          }
                        />
                        {t.name}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
              <div className="editor-preview">
                <span className="section-kicker">پیش‌نمایش محتوا</span>
                <Preview slide={editing} />
                <div className="preview-tip">
                  <BookOpen size={19} />
                  روی اسلاید فقط اصل مطلب؛ توضیح بیشتر در یادداشت مدرس.
                </div>
                {editing.prompt && (
                  <div className="prompt-box">
                    <b>پرامپت نمونه</b>
                    <p>{editing.prompt}</p>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          .writeText(editing.prompt || "")
                          .then(() => setNotice("پرامپت کپی شد."))
                          .catch(() =>
                            setNotice(
                              "کپی خودکار ممکن نیست؛ متن را انتخاب و کپی کنید.",
                            ),
                          )
                      }
                    >
                      <Copy size={15} />
                      کپی پرامپت
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="editor-footer">
              <span>تا سه نکته کوتاه، برای اسلایدی خوانا.</span>
              <button
                className="btn primary small"
                disabled={saving}
                onClick={() => {
                  if (!editing.title.trim()) {
                    setNotice("عنوان اسلاید را وارد کنید.");
                    return;
                  }
                  if (editing.layout !== "text" && !editing.media) {
                    setNotice("برای این چیدمان، تصویر یا ویدئو انتخاب کنید.");
                    return;
                  }
                  if (editing.media && !safeMedia(editing.media)) {
                    setNotice(
                      "لینک رسانه باید HTTP/HTTPS یا فایل پشتیبانی‌شده باشد.",
                    );
                    return;
                  }
                  setSaving(true);
                  setSlides((a) =>
                    a.some((s) => s.id === editing.id)
                      ? a.map((s) =>
                          s.id === editing.id
                            ? {
                                ...editing,
                                points: editing.points.filter((p) => p.trim()),
                              }
                            : s,
                        )
                      : [
                          ...a,
                          {
                            ...editing,
                            points: editing.points.filter((p) => p.trim()),
                          },
                        ],
                  );
                  setEditing(null);
                  setSaving(false);
                  setNotice("اسلاید ذخیره شد.");
                }}
              >
                <Check size={17} />
                ذخیره اسلاید
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
