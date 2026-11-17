import { test, expect } from "@playwright/test";
async function ready(page: any) {
  await page.goto("/");
  await expect
    .poll(() =>
      page.evaluate(() => !!localStorage.getItem("butai-workshop-v1")),
    )
    .toBeTruthy();
}
test("presenter navigation, audience sync and note separation", async ({
  page,
  context,
}) => {
  await ready(page);
  await page
    .getByRole("button", { name: "شروع ارائه", exact: true })
    .first()
    .click();
  const frame = page.frameLocator('iframe[title="ارائه HyperFrames"]');
  await expect
    .poll(() =>
      frame
        .locator("hyperframes-slideshow")
        .evaluate(
          (el: any) => !!el.controller && el.dataset.workshopReady === "true",
        ),
    )
    .toBeTruthy();
  await frame
    .locator("hyperframes-slideshow")
    .evaluate((el: any) => el.controller.next());
  await expect
    .poll(() =>
      frame
        .locator("hyperframes-slideshow")
        .evaluate((el: any) => el.controller.counter.index),
    )
    .toBe(2);
  // Reproduce an audience loading after the presenter's initial position burst.
  await context.route(
    "**/vendor/hyperframes-player.global.js",
    async (route) => {
      if (route.request().frame().url().includes("mode=audience"))
        await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.continue();
    },
  );
  const popup = context.waitForEvent("page");
  await frame.locator("hyperframes-slideshow").press("p");
  const audience = await popup;
  await expect
    .poll(
      () =>
        audience
          .locator("hyperframes-slideshow")
          .evaluate((el: any) => el.controller?.counter.index),
      { timeout: 10000 },
    )
    .toBe(2);
  await frame
    .locator("hyperframes-slideshow")
    .evaluate((el: any) => el.controller.goToSlide(5));
  await expect
    .poll(() =>
      audience
        .locator("hyperframes-slideshow")
        .evaluate((el: any) => el.controller.counter.index),
    )
    .toBe(6);
  await expect(audience.locator("[data-hf-presenter-notes]")).toHaveCount(0);
  await audience.close();
});
test("manage, persist, reorder, export and restore slides", async ({
  page,
}) => {
  await ready(page);
  await page.getByRole("button", { name: "مدیریت ارائه" }).click();
  await page
    .getByRole("button", { name: "پنهان کردن", exact: true })
    .first()
    .click();
  await page.reload();
  await page.getByRole("button", { name: "مدیریت ارائه" }).click();
  await expect(page.locator(".is-hidden")).toHaveCount(1);
  await page.getByRole("button", { name: "نمایان کردن" }).click();
  await page.getByRole("button", { name: "اسلاید تازه", exact: true }).click();
  await page.getByLabel("عنوان کوتاه").fill("آزمون اسلاید");
  await page
    .getByLabel("نکته‌های روی اسلاید؛ هر خط یک نکته")
    .fill("نکته اول\nنکته دوم");
  await page.getByRole("button", { name: "ذخیره اسلاید" }).click();
  await expect(page.locator(".slide-card")).toHaveCount(23);
  await page.getByRole("button", { name: "جابه‌جایی به بالا" }).last().click();
  await expect(page.locator(".slide-card").nth(21)).toContainText(
    "آزمون اسلاید",
  );
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "خروجی ارائه" }).click();
  const downloaded = await downloading;
  expect(downloaded.suggestedFilename()).toBe("presentation.json");
  await page
    .getByRole("button", { name: "حذف اسلاید", exact: true })
    .nth(21)
    .click();
  await page
    .locator(".confirm-modal")
    .getByRole("button", { name: "حذف اسلاید" })
    .click();
  await expect(page.locator(".slide-card")).toHaveCount(22);
  await page
    .locator('input[type=file][accept=".json,application/json"]')
    .setInputFiles((await downloaded.path()) as string);
  await expect(page.locator(".slide-card")).toHaveCount(23);
  await page
    .locator('input[type=file][accept=".json,application/json"]')
    .setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from('[{"id":"<script>"}]'),
    });
  await expect(page.getByRole("status")).toContainText("نامعتبر");
  await expect(page.locator(".slide-card")).toHaveCount(23);
});
test("image and video layouts survive deck export; relations follow order", async ({
  page,
}) => {
  await ready(page);
  await page.getByRole("button", { name: "مدیریت ارائه" }).click();
  await page.getByRole("button", { name: "اسلاید تازه", exact: true }).click();
  await page.getByLabel("عنوان کوتاه").fill("رسانه آزمایشی");
  await page.getByLabel("چیدمان", { exact: true }).selectOption("side");
  // A real PNG file tests file reading and embedded export persistence.
  await page.locator('input[type=file][accept^="image/png"]').setInputFiles({
    name: "pixel.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await expect(page.getByLabel("لینک رسانه")).toHaveValue(
    /^data:image\/png;base64,/,
  );
  await page.getByLabel("ChatGPT", { exact: true }).check();
  await page.getByRole("button", { name: "ذخیره اسلاید" }).click();
  await page
    .getByRole("button", { name: "گالری ابزارها", exact: true })
    .click();
  await expect(
    page
      .locator(".tool-card")
      .filter({
        has: page.getByRole("heading", { name: "ChatGPT", exact: true }),
      })
      .locator(".related button")
      .last(),
  ).toHaveText("۲۳");
  await page.getByRole("button", { name: "مدیریت ارائه" }).click();
  await page
    .locator(".slide-card")
    .last()
    .getByRole("button", { name: "ویرایش", exact: true })
    .click();
  await page.getByLabel("نوع رسانه").selectOption("video");
  await page.getByLabel("چیدمان", { exact: true }).selectOption("full");
  await page.getByLabel("لینک رسانه").fill("https://example.com/demo.mp4");
  await page.getByRole("button", { name: "ذخیره اسلاید" }).click();
  await expect(
    page.locator(".slide-card").last().locator("video"),
  ).toHaveAttribute("src", "https://example.com/demo.mp4");
  const deck = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("butai-workshop-v1")!),
  );
  expect(deck.at(-1)).toMatchObject({ layout: "full", mediaType: "video" });
});
test("search, tool filtering and responsive layouts", async ({ page }) => {
  await ready(page);
  await page
    .getByRole("button", { name: "گالری ابزارها", exact: true })
    .click();
  await page
    .getByRole("button", { name: "اسناد و پژوهش", exact: true })
    .click();
  await expect(page.locator(".tool-card")).toHaveCount(1);
  await page.getByRole("button", { name: "شناخت ابزار و راهکار" }).click();
  await expect(page.locator(".tool-modal h2")).toHaveText("NotebookLM");
  await page.getByRole("button", { name: "بستن", exact: true }).click();
  await page
    .getByRole("button", { name: "گالری اسلایدها", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "جست‌وجو", exact: true })
    .fill("ISMS");
  await expect(page.locator(".slide-card")).toHaveCount(1);
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
});

test("uploaded video plays and stops when leaving its slide", async ({
  page,
}) => {
  const { readFileSync } = await import("node:fs");
  const { initialSlides } = await import("../src/data/workshop");
  const video = {
    ...initialSlides[0],
    id: "test-video",
    tools: ["chatgpt"],
    layout: "full",
    mediaType: "video",
    media:
      "data:video/mp4;base64," +
      readFileSync("tests/fixtures/demo.mp4").toString("base64"),
  };
  await ready(page);
  await page.getByRole("button", { name: "مدیریت ارائه" }).click();
  await page
    .locator('input[type=file][accept=".json,application/json"]')
    .setInputFiles({
      name: "video.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify([video, initialSlides[1]])),
    });
  await page.getByRole("button", { name: "خانه", exact: true }).click();
  await page
    .getByRole("button", { name: "شروع ارائه", exact: true })
    .first()
    .click();
  const host = page.frameLocator('iframe[title="ارائه HyperFrames"]');
  await expect
    .poll(() =>
      host
        .locator("hyperframes-slideshow")
        .evaluate(
          (el: any) => !!el.controller && el.dataset.workshopReady === "true",
        ),
    )
    .toBeTruthy();
  const mediaFrame = page.frames().find((f) => f.url().startsWith("blob:"))!;
  await expect(mediaFrame.locator(".media-tool")).toContainText("ChatGPT");
  await expect
    .poll(() =>
      mediaFrame
        .locator("video")
        .evaluate((el: HTMLVideoElement) => el.readyState),
    )
    .toBeGreaterThan(1);
  await mediaFrame.locator("video").evaluate(async (el: HTMLVideoElement) => {
    el.muted = true;
    await el.play();
  });
  await expect
    .poll(() =>
      mediaFrame
        .locator("video")
        .evaluate((el: HTMLVideoElement) => el.currentTime),
    )
    .toBeGreaterThan(0.1);
  await host
    .locator("hyperframes-slideshow")
    .evaluate((el: any) => el.controller.next());
  await expect
    .poll(() =>
      mediaFrame.locator("video").evaluate((el: HTMLVideoElement) => el.paused),
    )
    .toBeTruthy();
});

test("tools, workflow and prompt are usable within the audience slide", async ({
  page,
  context,
}) => {
  await ready(page);
  await page
    .getByRole("button", { name: "شروع ارائه", exact: true })
    .first()
    .click();
  const host = page.frameLocator('iframe[title="ارائه HyperFrames"]');
  await expect
    .poll(() =>
      host
        .locator("hyperframes-slideshow")
        .evaluate(
          (el: any) => !!el.controller && el.dataset.workshopReady === "true",
        ),
    )
    .toBeTruthy();
  await host
    .locator("hyperframes-slideshow")
    .evaluate((el: any) => el.controller.goToSlide(15));
  const source = page.frames().find((f) => f.url().startsWith("blob:"))!;
  const docs = source.locator("#docs");
  await expect(docs).toBeVisible();
  await expect(docs.locator(".stage-tool")).toHaveCount(3);
  await expect(docs.locator(".stage-tool-role")).toHaveText([
    "استخراج و جدول اقدام",
    "مقایسه اسناد",
    "کمک به گزارش آفیس",
  ]);
  await expect(docs.locator(".flow-strip")).toContainText(
    "گزارش Word + جدول Excel",
  );
  await context.route("https://chatgpt.com/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<h1>Tool destination test</h1>",
    }),
  );
  const popup = context.waitForEvent("page");
  await docs
    .getByRole("link", { name: "باز کردن ChatGPT", exact: true })
    .click();
  const toolPage = await popup;
  await toolPage.waitForLoadState();
  expect(toolPage.url()).toBe("https://chatgpt.com/");
  await toolPage.close();
  await expect
    .poll(() =>
      host
        .locator("hyperframes-slideshow")
        .evaluate((el: any) => el.controller.counter.index),
    )
    .toBe(16);
  await host
    .locator("hyperframes-slideshow")
    .evaluate((el: any) => el.controller.next());
  const media = source.locator("#media");
  await media.locator("summary").click();
  await expect(media.locator(".prompt-text")).toBeVisible();
  await media.getByRole("button", { name: "کپی پرامپت", exact: true }).click();
  await expect(media.getByRole("status")).toContainText(/کپی شد|متن انتخاب شد/);
  await media.getByRole("button", { name: "بستن ×", exact: true }).click();
  await expect(media.locator(".prompt-text")).not.toBeVisible();
});

test("custom workflow persists and appears in the rendered slide", async ({
  page,
}) => {
  await ready(page);
  await page.getByRole("button", { name: "مدیریت ارائه" }).click();
  await page.getByRole("button", { name: "اسلاید تازه", exact: true }).click();
  await page.getByLabel("عنوان کوتاه").fill("گردش کار آزمایشی");
  await page.getByLabel("ورودی", { exact: true }).fill("نامه آزمایشی");
  await page.getByLabel("کار با ابزار", { exact: true }).fill("استخراج تعهدات");
  await page.getByLabel("خروجی", { exact: true }).fill("جدول پیگیری");
  await page.getByLabel("ChatGPT", { exact: true }).check();
  await page.getByRole("button", { name: "ذخیره اسلاید" }).click();
  await page.reload();
  await page
    .getByRole("button", { name: "گالری اسلایدها", exact: true })
    .click();
  await page
    .locator(".slide-card")
    .last()
    .getByRole("button", { name: "نمایش اسلاید 23", exact: true })
    .click();
  const host = page.frameLocator('iframe[title="ارائه HyperFrames"]');
  await expect
    .poll(() =>
      host
        .locator("hyperframes-slideshow")
        .evaluate((el: any) => el.controller?.counter.index),
    )
    .toBe(23);
  const source = page.frames().find((f) => f.url().startsWith("blob:"))!;
  await expect(
    source.locator(".scene").last().locator(".flow-step b"),
  ).toHaveText(["نامه آزمایشی", "استخراج تعهدات", "جدول پیگیری"]);
  await expect(
    source.locator(".scene").last().locator(".stage-tool-name"),
  ).toHaveText("ChatGPT");
});
