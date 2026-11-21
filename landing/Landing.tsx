import {
  ArrowDown,
  ArrowLeft,
  ArrowUpLeft,
  Check,
  Layers3,
  Play,
  Presentation,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

type Workshop = {
  id: string;
  path: string;
  number: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  chips: string[];
  cta: string;
  variant: 'blue' | 'navy';
  icon: typeof Presentation;
};

// کارگاه های بیشتری را می توان به این فهرست اضافه کرد؛ متن و چیدمان صفحه
// به تعداد مشخصی از کارگاه ها وابسته نیست.
const workshops: Workshop[] = [
  {
    id: 'workplace-ai',
    path: '/workplace-ai/',
    number: '۰۱',
    badge: 'ارائه تعاملی',
    title: 'هوش مصنوعی در محیط کار',
    subtitle: 'Workplace AI Track',
    description:
      'یک ارائه کامل و تعاملی درباره امنیت داده، Google AI Studio، ChatGPT Agents و ابزار های روزمره کاری — همراه با دستیار هوشمند که داخل همان اسلاید به پرسش هایتان پاسخ می دهد.',
    chips: ['محتوای فارسی', 'دستیار هوشمند', 'پرسش و پاسخ در ارائه'],
    cta: 'ورود به ارائه',
    variant: 'blue',
    icon: Presentation,
  },
  {
    id: 'ai-workshop',
    path: '/ai-workshop/',
    number: '۰۲',
    badge: 'کارگاه عملی',
    title: 'هوش کاربردی',
    subtitle: 'Applied AI Workshop',
    description:
      'مجموعه ای از اسلاید های کوتاه، یادداشت مدرس و سناریو های ورودی ← ابزار ← خروجی؛ ساخته شده برای یک جلسه کامل و حرفه ای با مدیران و کارشناسان.',
    chips: ['یادداشت مدرس', 'تمرین عملی', 'قابل ویرایش'],
    cta: 'ورود به کارگاه',
    variant: 'navy',
    icon: Layers3,
  },
];

const facts = [
  { value: 'فارسی', label: 'محتوای بومی' },
  { value: 'عملی', label: 'یادگیری کاربردی' },
  { value: 'گام به گام', label: 'مسیر یادگیری' },
];

function WorkshopCard({
  workshop,
}: {
  workshop: Workshop;
  key?: string | number;
}) {
  const Icon = workshop.icon;
  return (
    <article className={`workshop-card workshop-card--${workshop.variant}`}>
      <div className="card-sticker" aria-hidden="true">
        <span>{workshop.number}</span>
      </div>
      <div className="card-top">
        <span className="card-icon">
          <Icon size={26} strokeWidth={2.4} />
        </span>
        <span className="card-badge">{workshop.badge}</span>
      </div>
      <h3>{workshop.title}</h3>
      <p className="card-subtitle" dir="ltr">
        {workshop.subtitle}
      </p>
      <p className="card-description">{workshop.description}</p>
      <ul className="chip-list">
        {workshop.chips.map((chip) => (
          <li key={chip}>
            <Check size={14} strokeWidth={3} />
            <span>{chip}</span>
          </li>
        ))}
      </ul>
      <a className="card-cta" href={workshop.path}>
        <span>{workshop.cta}</span>
        <ArrowLeft size={20} strokeWidth={2.6} />
      </a>
    </article>
  );
}

export default function Landing() {
  return (
    <div className="page">
      <div className="grid-overlay" aria-hidden="true" />

      <header className="topbar">
        <a className="brand" href="#top" aria-label="AI Workshops — بالای صفحه">
          <span className="brand-mark">AI</span>
          <span className="brand-name" dir="ltr">
            AI Workshops
          </span>
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-tag">کارگاه های هوش مصنوعی</span>
        </a>
        <span className="topbar-note">
          <span className="dot" aria-hidden="true" />
          مسیر های یادگیری · یک هدف
        </span>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={16} strokeWidth={2.6} />
              مجموعه کارگاه های ۱۴۰۴
            </span>
            <h1>
              هوش مصنوعی را
              <br />
              <span className="marker">کاربردی</span> یاد بگیر
            </h1>
            <p className="hero-lead">
              کارگاه‌های عملی با رویکرد‌های متفاوت. مسیر‌تان را انتخاب کنید و آنچه
              امروز یاد میگیرید، فردا در کارتان به کار بگیرید.
            </p>
            <div className="hero-actions">
              <a className="btn btn--primary" href="#workshops">
                <span>انتخاب کارگاه</span>
                <ArrowDown size={19} strokeWidth={2.8} />
              </a>
              <a className="btn btn--ghost" href="/ai-workshop/">
                <span>شروع سریع</span>
                <ArrowUpLeft size={19} strokeWidth={2.8} />
              </a>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="art-card art-card--back">
              <ShieldCheck size={30} strokeWidth={2.2} />
              <span>امنیت داده</span>
            </div>
            <div className="art-card art-card--front">
              <div className="art-card__head">
                <span className="art-led" />
                <span dir="ltr">AI / WORKSHOP</span>
              </div>
              <div className="art-blocks">
                <i />
                <i />
                <i />
              </div>
              <div className="art-card__foot">
                <Play size={16} fill="currentColor" />
                <span>از اینجا شروع کنید</span>
              </div>
            </div>
            <div className="art-sticker">
              <span>READY</span>
            </div>
          </div>
        </section>

        <section className="facts" aria-label="ویژگی های کارگاه ها">
          {facts.map((fact) => (
            <div className="fact" key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </div>
          ))}
        </section>

        <section className="workshops" id="workshops">
          <div className="section-head">
            <div>
              <span className="section-kicker">مسیر های یادگیری</span>
              <h2>کدام کارگاه برای شماست؟</h2>
            </div>
            <p>
              از آشنایی سریع و تعاملی تا اجرای یک جلسه کامل و حرفه ای. همه
              کارگاه ها فارسی و راست به چپ اند.
            </p>
          </div>
          <div className="card-grid">
            {workshops.map((workshop) => (
              <WorkshopCard key={workshop.id} workshop={workshop} />
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>AI Workshops · کارگاه های کاربردی هوش مصنوعی</span>
      </footer>
    </div>
  );
}
