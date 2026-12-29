/* Chạy: node tests/e2e.js  (cần Playwright). Tự dựng server tĩnh. */
const http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert/strict");
const { chromium } = require("playwright");
const S = require("../js/scoring.js"), D = require("../js/data.js");
const { answersFor, PROFILES } = require("./helpers.js");
const root = path.join(__dirname, ".."), shots = process.env.SHOTS;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css" };

const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/`;
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost" } : undefined;
  const browser = await chromium.launch({ proxy });
  const errors = [];
  const open = async viewport => {
    const ctx = await browser.newContext({ viewport, acceptDownloads: true, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => m.type() === "error" && errors.push(m.text()));
    await page.goto(url);
    return page;
  };
  const noOverflow = async (page, where) => {
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(extra <= 0, `${where}: tràn ngang ${extra}px`);
  };
  const shot = async (page, name, full) => shots && page.screenshot({ path: `${shots}/${name}.png`, fullPage: full });
  const next = page => page.click('[data-act="next"]');
  const at = async (page, n) => page.waitForFunction(n => document.querySelector(".progress b")?.textContent === String(n), n);

  for (const [device, viewport] of [["mobile", { width: 360, height: 740 }], ["desktop", { width: 1280, height: 800 }]]) {
    const page = await open(viewport);
    await page.evaluate(() => document.fonts.ready);
    await noOverflow(page, "trang đầu"); await shot(page, device + "-home");
    await page.click('[data-act="start"]');
    const answers = answersFor(PROFILES.engine);
    for (let i = 0; i < 32; i++) {
      await at(page, i + 1);
      assert.equal(await page.textContent("#qtext"), D.QUESTIONS[i].text);
      assert.equal(await page.locator(".ans").count(), 4);
      assert.ok(await page.locator('[data-act="next"]').isDisabled());
      await noOverflow(page, "câu " + (i + 1));
      await page.locator(".ans").nth((answers[i] + 1) % 4).click();
      await page.locator(".ans").nth(answers[i]).click();
      assert.equal(await page.locator('.ans[aria-checked="true"]').count(), 1);
      if (i === 9) {
        await shot(page, device + "-quiz");
        // quay lại, giữ đáp án; nút back của trình duyệt; tải lại trang
        await page.click('[data-act="prev"]'); await at(page, 9);
        assert.equal(await page.locator(".ans").nth(answers[8]).getAttribute("aria-checked"), "true");
        await next(page); await at(page, 10);
        await page.goBack(); await at(page, 9); await page.goForward(); await at(page, 10);
        await page.reload(); await at(page, 10);
        assert.equal(await page.locator(".ans").nth(answers[9]).getAttribute("aria-checked"), "true");
        await page.goto(url); await page.click('[data-act="resume"]'); await at(page, 11);
        await page.goto(url + "#cau-30"); await at(page, 11); // không nhảy cóc
        await page.goto(url + "#ket-qua"); await at(page, 11);
        await page.goto(url + "#cau-10"); await at(page, 10);
      }
      await next(page);
    }
    await page.waitForSelector(".verdict", );
    await page.close();
  }

  // Sáu kiểu: trang kết quả, thẻ, tải ảnh
  for (const [id, dims] of Object.entries(PROFILES)) {
    for (const [device, viewport] of [["mobile", { width: 360, height: 740 }], ["desktop", { width: 1280, height: 800 }]]) {
      const page = await open(viewport);
      await page.evaluate(a => localStorage.setItem("hh:v1", JSON.stringify({ answers: a, at: 31 })), answersFor(dims));
      await page.reload();
      await page.goto(url + "#ket-qua");
      await page.waitForSelector(".verdict");
      const want = S.score(answersFor(dims));
      assert.equal(await page.textContent(".verdict h1"), D.ARCHETYPES[id].name);
      assert.equal(await page.textContent(".scorebox b"), String(want.overall));
      assert.deepEqual(await page.locator(".dimhead span").allTextContents(), S.KEYS.map(k => dims[k] + "/12"));
      assert.equal(await page.locator(".blocks i.on").count(), want.total);
      await page.evaluate(() => document.fonts.ready);
      await noOverflow(page, "kết quả " + id);
      if (id === "engine") await shot(page, device + "-result", true);
      await page.click('a[href="#the"] >> nth=0');
      await page.waitForSelector("#dl:not([disabled])");
      const size = await page.$eval("#cardimg", i => [i.naturalWidth, i.naturalHeight]);
      assert.deepEqual(size, [1080, 1350]);
      assert.ok(+(await page.getAttribute("#cardimg", "data-text-bottom")) < 1155, "chữ trên thẻ đè lên nhãn: " + id);
      const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#dl")]);
      assert.equal(dl.suggestedFilename(), `how-hustle-${id}.png`);
      const file = await dl.path();
      assert.ok(fs.statSync(file).size > 30000);
      if (shots && device === "mobile") await dl.saveAs(`${shots}/card-${id}.png`);
      await noOverflow(page, "thẻ " + id);
      await page.close();
    }
  }

  // Bàn phím, làm lại (bấm 2 lần), trang cách tính, lưu trữ hỏng
  const page = await open({ width: 800, height: 800 });
  await page.click('[data-act="start"]'); await at(page, 1);
  await page.keyboard.press("2");
  assert.equal(await page.locator(".ans").nth(1).getAttribute("aria-checked"), "true");
  await page.keyboard.press("ArrowDown");
  assert.equal(await page.locator(".ans").nth(2).getAttribute("aria-checked"), "true");
  await page.keyboard.press("Enter"); await at(page, 2);
  await page.locator(".ans").nth(3).focus(); await page.keyboard.press("Enter");
  assert.equal(await page.locator(".ans").nth(3).getAttribute("aria-checked"), "true");
  await page.goto(url);
  await page.click('[data-act="reset"]');
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem("hh:v1")).answers[0] !== null));
  await page.click('[data-act="reset"]'); await at(page, 1);
  assert.equal(await page.locator('.ans[aria-checked="true"]').count(), 0);
  await page.click(".toplink"); await page.waitForSelector(".doc"); await noOverflow(page, "cách tính");
  await page.evaluate(() => localStorage.setItem("hh:v1", "{hỏng"));
  await page.goto(url + "#trang-chu"); await page.reload();
  await page.waitForSelector('[data-act="start"]');

  await browser.close(); server.close();
  assert.deepEqual(errors, []);
  console.log("E2E: tất cả đạt");
})().catch(e => { console.error(e); process.exit(1); });
