import { Slide, Tool } from "./data/workshop";

export type SlideFlow = { input: string; action: string; output: string };
const flows: Record<string, SlideFlow> = {
  hook: {
    input: "نامه + یادداشت جلسه",
    action: "استخراج و مقایسه",
    output: "جدول اقدام + خلاصه مدیر",
  },
  sources: {
    input: "بخشنامه و گزارش مجاز",
    action: "پرسش با ارجاع",
    output: "پاسخ قابل پیگیری",
  },
  promptdemo: {
    input: "یادداشت‌های پراکنده",
    action: "درخواست با قالب مشخص",
    output: "گزارش یک‌صفحه‌ای",
  },
  docs: {
    input: "نامه و صورت‌جلسه",
    action: "استخراج، مقایسه، خلاصه",
    output: "گزارش Word + جدول Excel",
  },
  media: {
    input: "یک گزارش تأییدشده",
    action: "سناریو، طرح، پیاده‌سازی",
    output: "متن گوینده + استوری‌بورد",
  },
  technical: {
    input: "جدول رخدادهای ساختگی",
    action: "محاسبه و دسته‌بندی",
    output: "نمودار + گزارش مدیریتی",
  },
  outputs: {
    input: "محتوای بازبینی‌شده",
    action: "قالب‌بندی و خروجی‌گیری",
    output: "فایل قابل استفاده",
  },
};
export function getSlideFlow(slide: Slide): SlideFlow | undefined {
  const flow = slide.flow ?? flows[slide.id];
  return flow && Object.values(flow).some((v) => v.trim()) ? flow : undefined;
}
const roles: Record<string, Record<string, string>> = {
  hook: { chatgpt: "استخراج اقدام‌ها", gemini: "مقایسه و خلاصه‌سازی" },
  capabilities: {
    chatgpt: "نوشتن و بازنویسی",
    notebooklm: "پاسخ با ارجاع",
    copilot: "تحلیل و کمک به کار",
  },
  assistants: {
    chatgpt: "متن و تحلیل فایل",
    gemini: "متن و چندرسانه‌ای",
    copilot: "کار و جست‌وجو",
  },
  sources: { notebooklm: "پرسش از منابع مجاز" },
  visualtools: {
    gamma: "پیش‌نویس ارائه",
    canva: "طرح و استوری‌بورد",
    whisper: "گفتار به متن",
  },
  promptdemo: { chatgpt: "گزارش ساختاریافته", gemini: "پیش‌نویس و اصلاح" },
  docs: {
    chatgpt: "استخراج و جدول اقدام",
    gemini: "مقایسه اسناد",
    copilot: "کمک به گزارش آفیس",
  },
  media: {
    chatgpt: "سناریو و متن گوینده",
    canva: "استوری‌بورد و طرح",
    whisper: "متن و پیش‌نویس زیرنویس",
  },
  technical: { chatgpt: "تحلیل فایل رخدادها", copilot: "گزارش و محاسبه" },
  outputs: {
    gamma: "پیش‌نویس اسلاید",
    canva: "خروجی بصری",
    copilot: "کمک به سند و جدول",
  },
};
export const getToolRole = (slide: Slide, tool: Tool) =>
  roles[slide.id]?.[tool.id] || tool.label;
export type SlideVisual = {
  symbol: string;
  label: string;
  title: string;
  tags: string[];
};
const visuals: Record<string, SlideVisual> = {
  welcome: {
    symbol: "✳",
    label: "همکاری انسان و ابزار",
    title: "شما + هوش مصنوعی",
    tags: ["تخصص شما", "سرعت ابزار", "بازبینی انسان"],
  },
  route: {
    symbol: "↗",
    label: "خروجی این جلسه",
    title: "از شناخت تا تجربه",
    tags: ["گزارش", "محتوا", "شروع امن"],
  },
  basics: {
    symbol: "≠",
    label: "یک تفاوت مهم",
    title: "اطمینان در بیان ≠ صحت",
    tags: ["منبع", "زمینه", "راستی‌آزمایی"],
  },
  security: {
    symbol: "◈",
    label: "پیش از بارگذاری",
    title: "این داده مجاز است؟",
    tags: ["عمومی", "داخلی", "محرمانه"],
  },
  isms: {
    symbol: "✓",
    label: "حاکمیت و مسئولیت",
    title: "داده · دسترسی · تأیید",
    tags: ["مالک داده", "حداقل دسترسی", "گزارش رخداد"],
  },
  privacy: {
    symbol: "•••",
    label: "یک دام رایج",
    title: "بی‌نام ≠ ناشناس",
    tags: ["سمت", "تاریخ", "مبلغ"],
  },
  prompt: {
    symbol: "＋",
    label: "نقشه یک درخواست خوب",
    title: "کار را دقیق تعریف کن",
    tags: ["هدف", "زمینه", "ورودی", "محدودیت", "قالب"],
  },
  iterate: {
    symbol: "↻",
    label: "چرخه کیفیت",
    title: "بنویس. بررسی کن. اصلاح کن.",
    tags: ["وفاداری به منبع", "ابهام‌ها", "مخاطب"],
  },
  editorial: {
    symbol: "◉",
    label: "پیش از انتشار",
    title: "حقیقت + مجوز + شفافیت",
    tags: ["صحت محتوا", "حقوق اشخاص", "برچسب محتوا"],
  },
  questions: {
    symbol: "؟",
    label: "از تجربه شما شروع کنیم",
    title: "کدام کار تکرار می‌شود؟",
    tags: ["اسناد", "رسانه", "گزارش فنی"],
  },
  takeaway: {
    symbol: "↗",
    label: "قدم بعدی شما",
    title: "یک آزمایش کم‌ریسک",
    tags: ["داده مجاز", "ابزار متناسب", "خروجی بررسی‌شده"],
  },
};
export const getSlideVisual = (slide: Slide): SlideVisual =>
  visuals[slide.id] || {
    symbol: "✳",
    label: slide.chapter,
    title: "از ایده تا کاربرد",
    tags: ["هدف روشن", "داده مجاز", "بازبینی نتیجه"],
  };
