import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile, mkdtemp } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";

const root = fileURLToPath(new URL("../", import.meta.url));
const artifacts = path.join(root, "artifacts", "platform-0.2.0");
await mkdir(artifacts, { recursive: true });
const profile = await mkdtemp(path.join(artifacts, "chrome-"));
const source = path.join(root, "docs");
const prefix = "/MT-Bench/";
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".md": "text/plain" };
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const filename = pathname.startsWith(prefix) && path.resolve(source, pathname.slice(prefix.length) || "index.html");
  if (filename && filename.startsWith(source + path.sep)) {
    try {
      const content = await readFile(filename);
      response.writeHead(200, { "Content-Type": `${mime[path.extname(filename)]}; charset=utf-8` });
      response.end(content);
      return;
    } catch (error) {
      if (error.code !== "ENOENT") console.error(error.message);
    }
  }
  response.writeHead(404).end();
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const address = `http://127.0.0.1:${server.address().port}${prefix}`;
const executable = process.argv[2] ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = spawn(executable, [
  "--headless=new", "--no-first-run", "--disable-background-networking", "--remote-debugging-port=0",
  `--user-data-dir=${profile}`, "about:blank"
], { windowsHide: true, stdio: "ignore" });
const python = process.env.MT_BENCH_TEST_PYTHON;
const adminPreview = python ? spawn(python, [path.join(root, "tests", "preview_admin.py")], {
  windowsHide: true, stdio: ["ignore", "pipe", "inherit"]
}) : null;
const adminConfig = adminPreview && new Promise((resolve, reject) => {
  const lines = createInterface({ input: adminPreview.stdout });
  lines.once("line", line => {
    try { resolve(JSON.parse(line)); } catch { reject(new Error("Invalid preview handshake")); }
  });
  adminPreview.once("error", reject);
  adminPreview.once("exit", code => reject(new Error(`Admin preview exited with ${code}`)));
});
adminConfig?.catch(() => {});
let launchError;
browser.on("error", error => { launchError = error; });

let socket;
const errors = [];

async function until(probe) {
  for (let attempt = 0; attempt < 150; attempt++) {
    const result = await probe();
    if (result) return result;
    await delay(100);
  }
  throw new Error("Timed out waiting for the browser");
}

try {
  const port = await until(async () => {
    if (launchError) throw launchError;
    if (browser.exitCode !== null) throw new Error(`Browser exited with ${browser.exitCode}`);
    const info = await readFile(path.join(profile, "DevToolsActivePort"), "utf8").catch(() => "");
    return info.split(/\r?\n/)[0];
  });
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(tabs.find(tab => tab.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let counter = 0;
  const callbacks = new Map();
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const { resolve, reject } = callbacks.get(message.id);
      callbacks.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
    if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.text);
  });
  function send(method, params = {}) {
    const id = ++counter;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error(`Browser command timed out: ${method}`));
      }, 8000);
      timeout.unref();
      callbacks.set(id, {
        resolve(value) { clearTimeout(timeout); resolve(value); },
        reject(error) { clearTimeout(timeout); reject(error); }
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const response = await send("Runtime.evaluate", { expression, returnByValue: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description);
    return response.result.value;
  }
  async function saveScreenshot(name) {
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    await writeFile(path.join(artifacts, name), Buffer.from(data, "base64"));
  }

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: address });
  await until(() => evaluate("document.querySelectorAll('#leaderboard-rows tr').length === 5"));

  const markets = ["MT-Crypto", "MT-Gold-IR", "MT-Gold-Global", "MT-Forex", "MT-TSE"];
  assert.deepEqual(await evaluate("[...document.querySelectorAll('#leaderboard-rows tr')].map(row => row.cells[0].textContent)"), markets);
  assert.equal(await evaluate("document.querySelectorAll('#market-cards button').length"), 5);
  assert.equal(await evaluate("document.querySelectorAll('#domain-list li').length"), 7);
  assert.equal(await evaluate("document.querySelectorAll('main section').length"), 11);
  assert.equal(await evaluate("document.documentElement.dir"), "ltr");
  assert.ok(await evaluate("[...document.querySelectorAll('#leaderboard-rows tr')].every(row => row.cells[4].textContent === '—' && row.cells[6].textContent === 'NOT BENCHMARKED')"));
  assert.equal(await evaluate("document.querySelector('#system-filter').options.length"), 8);
  assert.equal(await evaluate("document.querySelectorAll('#profiles details').length"), 7);
  assert.ok(await evaluate("document.querySelector('#compare-output').textContent.includes('No comparable verified')"));
  assert.ok(await evaluate("document.querySelector('#sort-filter option[value=value]').disabled"));
  assert.equal(await evaluate("document.querySelector('#evidence-content p').textContent"), "No evaluation evidence has been published for this selection.");
  assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
  await saveScreenshot("desktop-en.png");
  await evaluate("document.querySelector('#theme').click()");
  assert.equal(await evaluate("document.documentElement.dataset.theme"), "light");
  await saveScreenshot("desktop-light-en.png");
  await evaluate("document.querySelector('#theme').click()");
  await evaluate("document.querySelector('#profile-search').value = 'FinRL-X'; document.querySelector('#profile-search').dispatchEvent(new Event('input'))");
  assert.equal(await evaluate("document.querySelectorAll('#profiles details').length"), 1);
  await evaluate("document.querySelector('#evolution-system').value = 'tradingagents'; document.querySelector('#evolution-system').dispatchEvent(new Event('change'))");
  assert.equal(await evaluate("document.querySelectorAll('#evolution-output .timeline li a').length"), 2);

  await evaluate("document.querySelectorAll('.market-card')[1].click()");
  assert.equal(await evaluate("location.hash"), "#leaderboard");
  assert.equal(await evaluate("document.querySelector('#market-filter').value"), "MT-Gold-IR");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('#leaderboard-rows tr')].map(row => row.cells[0].textContent)"), ["MT-Gold-IR"]);
  await evaluate("document.querySelector('[data-lang=fa]').click()");
  assert.equal(await evaluate("document.documentElement.lang + '/' + document.documentElement.dir"), "fa/rtl");
  assert.equal(await evaluate("document.querySelector('#market-filter').value"), "MT-Gold-IR");
  assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
  await send("Page.navigate", { url: address });
  await until(() => evaluate("document.querySelectorAll('#leaderboard-rows tr').length === 5 && document.documentElement.dir === 'rtl'"));

  for (const [width, height] of [[820, 1024], [390, 844], [320, 720]]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: true });
    assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
    if (width <= 390) assert.ok(await evaluate("document.querySelector('.table-wrap').scrollWidth > document.querySelector('.table-wrap').clientWidth"));
    if (width === 820) await saveScreenshot("tablet-fa.png");
    await evaluate("document.querySelector('[data-lang=en]').click()");
    assert.ok(await evaluate("document.documentElement.dir === 'ltr' && document.documentElement.scrollWidth === document.documentElement.clientWidth"));
    await evaluate("document.querySelector('[data-lang=fa]').click()");
  }
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await saveScreenshot("mobile-fa.png");
  await evaluate("document.querySelector('[data-lang=en]').click()");
  assert.ok(await evaluate("document.documentElement.dir === 'ltr' && document.documentElement.scrollWidth === document.documentElement.clientWidth"));
  const documentation = await evaluate("[...document.querySelectorAll('#documentation a')].map(link => link.href).filter(url => url.startsWith(location.origin))");
  assert.equal(documentation.length, 6);
  for (const url of documentation) {
    const response = await fetch(url);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /^# /);
  }
  assert.ok(await evaluate(`(() => {
    const renderer = window.MTAnalysis;
    const common = {status: "VERIFIED", runId: "isolated", systemId: "isolated", version: "v1", denominator: 3,
      marketId: "MT-Crypto", mode: "historical", protocolVersion: "qa", protocolDigest: "a", datasetRevision: "a",
      datasetDigest: "a", start: "2024-01-01", end: "2024-01-02", engine: "qa", id: "qa", unit: "%", value: 15};
    if (renderer.eligible({evidence: [], results: [common]}).length) return false;
    if (renderer.eligible({evidence: [common], results: [{...common, datasetDigest: "b"}]}).length) return false;
    if (renderer.cohortKey(common) === renderer.cohortKey({...common, end: "2024-01-03"})) return false;
    const rows = ["v1", "v2"].flatMap((version, offset) => ["a","b","c"].map((id, index) =>
      ({...common, version, id, value: 15 + index + offset})));
    const host = document.createElement("div");
    const config = {rows, metric: renderer.metricKey(rows[0]), secondary: renderer.metricKey(rows[1]),
      names: row => row.version, releases: [{version: "v1", released: "2024-01-01"}, {version: "v2", released: "2024-02-01"}],
      theme: {text: "#111", grid: "#aaa"}, strings: {language: "en", number: String, noReleases: "empty",
      release: "versions", delta: "change", points: "pp", empty: "empty"}};
    return ["bar", "line", "radar", "heat", "scatter", "matrix", "timeline", "versions"].every(type => {
      renderer.render(host, {...config, type});
      return type === "timeline" ? host.querySelectorAll("li").length === 2 : host.querySelectorAll("tbody tr").length === 2;
    });
  })()`));
  console.log("PASS desktop 1440px, tablet 820px and mobile 390px/320px, themes and EN/LTR and FA/RTL");
  console.log("PASS public sections, filters, profiles, empty evidence and eight isolated analytical renderers");

  if (adminConfig) {
    const preview = await adminConfig;
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: `${preview.url}/admin/` });
    await until(() => evaluate("document.querySelector('#id_username') !== null"));
    await saveScreenshot("admin-login-en.png");
    await evaluate(`document.querySelector('#id_username').value = ${JSON.stringify(preview.user)};
      document.querySelector('#id_password').value = ${JSON.stringify(preview.password)};
      document.querySelector('#login-form').requestSubmit()`);
    await until(() => evaluate("document.querySelector('#workspace-grid') !== null"));
    await saveScreenshot("admin-desktop-en.png");
    await evaluate("(() => { const button = document.querySelector('.mt-languages button[value=fa]'); button.form.requestSubmit(button); })()");
    try {
      await until(() => evaluate("document.documentElement?.dir === 'rtl' && document.documentElement.lang === 'fa'"));
    } catch (error) {
      const state = await evaluate("({page: location.pathname, title: document.title, language: document.documentElement?.lang})");
      throw new Error(`Admin locale did not switch: ${JSON.stringify(state)}`, { cause: error });
    }
    assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
    await send("Emulation.setDeviceMetricsOverride", { width: 820, height: 1024, deviceScaleFactor: 1, mobile: true });
    assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
    await saveScreenshot("admin-tablet-fa.png");
    await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
    await saveScreenshot("admin-mobile-fa.png");
    await evaluate("(() => { const button = document.querySelector('.mt-languages button[value=en]'); button.form.requestSubmit(button); })()");
    await until(() => evaluate("document.documentElement?.lang === 'en'"));
    assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
    await send("Emulation.setDeviceMetricsOverride", { width: 820, height: 1024, deviceScaleFactor: 1, mobile: true });
    assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: `${preview.url}/admin/bench/run/${preview.run}/change/` });
    await until(() => evaluate("document.body?.textContent.includes('Replay complete')"));
    await saveScreenshot("engine-run-en.png");
    console.log("PASS private Admin browser login, EN/FA desktop/tablet/mobile and Engine run evidence view");
  } else {
    console.log("SKIP private browser preview, MT_BENCH_TEST_PYTHON is unset");
  }
  assert.deepEqual(errors, []);
} finally {
  socket?.close();
  browser.kill();
  adminPreview?.kill();
  server.close();
}
