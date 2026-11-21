# AI Workshops — کارگاه های هوش مصنوعی

در ریشه ریپو یک لندینگ واحد قرار دارد که کارگاه های مستقل را معرفی می کند. هر کارگاه پوشه و تنظیمات مخصوص به خود را دارد، اما همه با **یک بار** اجرای `npm run dev` در ریشه در دسترس اند.

## ساختار

| مسیر | توضیح |
| --- | --- |
| `/` | لندینگ هدایت به کارگاه ها (نئوبروتالیسم: midnight navy 60% · Power Blue 30% · Sunflower Yellow 10%) |
| `/workplace-ai/` | ارائه تعاملی هوش مصنوعی در محیط کار (نسخه ای که پیشتر در ریشه بود) |
| `/ai-workshop/` | کارگاه «هوش کاربردی» با ویرایشگر ارائه و پخش HyperFrames |

فهرست کارگاه ها در `landing/Landing.tsx` نگه داری می شود و اضافه کردن کارگاه جدید نیازی به تغییر متن یا چیدمان لندینگ ندارد.

## اجرا

پیش نیاز: Node.js 22 یا جدیدتر.

```sh
npm ci
npm run dev
```

سپس:

- لندینگ: <http://localhost:3000/>
- ارائه محیط کار: <http://localhost:3000/workplace-ai/>
- کارگاه هوش کاربردی: <http://localhost:3000/ai-workshop/>

برای دستیار هوشمند داخل `workplace-ai`، مقدار `GEMINI_API_KEY` را در `.env.local` ریشه تنظیم کنید (الگو: `.env.example`). کارگاه `ai-workshop` به کلید API نیازی ندارد.

## Build

```sh
npm run build
npm run preview
```

خروجی `dist/` شامل صفحه ریشه و صفحه هر کارگاه است. فایل های `public/` هر کارگاه نیز به ترتیب در `dist/workplace-ai/` و `dist/ai-workshop/` کپی می شوند.

## اجرای مستقل هر کارگاه

هر پوشه همچنان قابل اجرای جداگانه است:

```sh
cd ai-workshop && npm ci && npm run dev
cd workplace-ai && npm ci && npm run dev
```

در حالت مستقل هر کدام از پوشه خودشان روی پورت ۳۰۰۰ سرو می شوند.
