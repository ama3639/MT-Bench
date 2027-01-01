import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile, mkdtemp } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const artifacts = path.join(root, "artifacts");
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
let launchError;
browser.on("error", error => { launchError = error; });

let socket;
const errors = [];

async function until(probe) {
  for (let attempt = 0; attempt < 80; attempt++) {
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
  assert.equal(await evaluate("document.querySelectorAll('main section').length"), 8);
  assert.equal(await evaluate("document.documentElement.dir"), "ltr");
  assert.ok(await evaluate("[...document.querySelectorAll('#leaderboard-rows tr')].every(row => row.cells[4].textContent === '—' && row.cells[5].textContent === 'NOT BENCHMARKED')"));
  assert.equal(await evaluate("document.querySelector('#system-filter').options.length"), 1);
  assert.equal(await evaluate("document.querySelector('#evidence-content p').textContent"), "No evaluation evidence has been published for this selection.");
  assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
  await saveScreenshot("desktop-en.png");

  await evaluate("document.querySelectorAll('.market-card')[1].click()");
  assert.equal(await evaluate("location.hash"), "#leaderboard");
  assert.equal(await evaluate("document.querySelector('#market-filter').value"), "MT-Gold-IR");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('#leaderboard-rows tr')].map(row => row.cells[0].textContent)"), ["MT-Gold-IR"]);
  await evaluate("document.querySelector('[data-lang=fa]').click()");
  assert.equal(await evaluate("document.documentElement.lang + '/' + document.documentElement.dir"), "fa/rtl");
  assert.equal(await evaluate("document.querySelector('#market-filter').value"), "MT-Gold-IR");
  await send("Page.navigate", { url: address });
  await until(() => evaluate("document.querySelectorAll('#leaderboard-rows tr').length === 5 && document.documentElement.dir === 'rtl'"));

  for (const [width, height] of [[390, 844], [320, 720]]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: true });
    assert.ok(await evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
    assert.ok(await evaluate("document.querySelector('.table-wrap').scrollWidth > document.querySelector('.table-wrap').clientWidth"));
  }
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await saveScreenshot("mobile-fa.png");
  await evaluate("document.querySelector('[data-lang=en]').click()");
  assert.ok(await evaluate("document.documentElement.dir === 'ltr' && document.documentElement.scrollWidth === document.documentElement.clientWidth"));
  const documentation = await evaluate("[...document.querySelectorAll('#documentation a')].map(link => link.href).filter(url => url.startsWith(location.origin))");
  assert.equal(documentation.length, 5);
  for (const url of documentation) {
    const response = await fetch(url);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /^# /);
  }
  assert.deepEqual(errors, []);
  console.log("PASS desktop 1440px and mobile 390px/320px, EN/LTR and FA/RTL");
  console.log("PASS eight sections, market filter, system control, five local docs, empty evidence and scores");
} finally {
  socket?.close();
  browser.kill();
  server.close();
}
