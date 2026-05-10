import puppeteer from "puppeteer";

export const challenge = {
  name: "secret-campus-notes",
  appUrl: new URL("http://web:80/dashboard"),
  rateLimit: 3, // max requests per 1 minute
};

export const flag = {
  value: process.env.FLAG || "FORESTY{dummy_flag_1234}",
  validate: (flag) =>
    typeof flag === "string" &&
    flag.length < 64 &&
    /^FORESTY\{[a-zA-Z0-9_]+\}$/.test(flag),
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const visit = async (url) => {
  console.log(`start: ${url}`);

  const browser = await puppeteer.launch({
    headless: "new",
    executablePath: "/usr/bin/chromium",
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--js-flags=--noexpose_wasm,--jitless",
      "--disable-features=HttpsFirstBalancedModeAutoEnable",
    ],
  });

  const context = await browser.createBrowserContext();

  try {
    // Create a flag note
    const page1 = await context.newPage();
    await page1.goto(challenge.appUrl, { timeout: 10_000 });
    await page1.waitForSelector("#create");
    await page1.type("#create input[name=content]", flag.value);
    await page1.click("#create input[type=submit]");
    await sleep(1_000);
    await page1.close();
    await sleep(1_000);

    // Visit the given URL
    const page2 = await context.newPage();
    await page2.goto(url, { timeout: 10_000 });
    await sleep(60_000);
    await page2.close();
  } catch (e) {
    console.error(e);
  }

  await context.close();
  await browser.close();

  console.log(`end: ${url}`);
};
