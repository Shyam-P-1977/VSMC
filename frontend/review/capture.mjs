import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { readdir } from 'node:fs/promises';
import { fixtureFor, userFor } from './fixtures.mjs';

const [phase = 'baseline', ...specs] = process.argv.slice(2);
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const folder = dirname(fileURLToPath(import.meta.url));
const out = join(folder, phase);
const profile = await mkdtemp(join(tmpdir(), 'vscms-browser-'));
const rules = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const baseline = phase === 'baseline';
const routes = specs.length ? specs : ['/|home', '/login?tab=customer|login', '/register|register'];
const devOrigin = process.env.VSCMS_REVIEW_ORIGIN || 'http://127.0.0.1:5173';
const baselineServer = baseline ? createServer(async (req, res) => {
  const pathname = new URL(req.url, devOrigin).pathname;
  const dist = resolve(folder, '../dist');
  const file = extname(pathname) && pathname !== '/favicon.ico' ? resolve(dist, pathname.slice(1)) : join(dist, 'index.html');
  if (!file.startsWith(dist + sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const content = await readFile(file);
    res.writeHead(200, { 'Content-Type': rules[extname(file)] || 'application/octet-stream' }).end(content);
  }
  catch { res.writeHead(404).end(); }
}) : null;
if (baselineServer) await new Promise(resolve => baselineServer.listen(0, '127.0.0.1', resolve));
const origin = baselineServer ? `http://127.0.0.1:${baselineServer.address().port}` : devOrigin;

const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--disable-background-networking', '--disable-gpu', 'about:blank'], { stdio: 'ignore', windowsHide: true });
const logs = [];
const network = [];
let socket;
let reviewRole = '';
let nextId = 0;
const pending = new Map();
const key = (value) => JSON.stringify(value);

async function waitFor(task, timeout = 10_000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { const value = await task(); if (value) return value; } catch {}
    await sleep(150);
  }
  throw new Error('Timed out waiting for browser state.');
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timed out: ${method}`)); }, 15000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}

try {
  const port = await waitFor(async () => (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split(/\r?\n/)[0]);
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
  socket.addEventListener('message', event => {
    const reply = JSON.parse(event.data);
    if (reply.method === 'Runtime.exceptionThrown') logs.push(reply.params.exceptionDetails.exception?.description || reply.params.exceptionDetails.text);
    if (reply.method === 'Log.entryAdded' && reply.params.entry.level === 'error') network.push(reply.params.entry.text);
    if (reply.method === 'Network.responseReceived' && reply.params.response.status >= 400) network.push(`${reply.params.response.status} ${reply.params.response.url}`);
    if (reply.method === 'Fetch.requestPaused') {
      const { requestId, request } = reply.params;
      const operation = reviewRole
        ? send('Fetch.fulfillRequest', {
          requestId, responseCode: 200,
          responseHeaders: [
            { name: 'Content-Type', value: 'application/json' },
            { name: 'Access-Control-Allow-Origin', value: origin },
            { name: 'Access-Control-Allow-Headers', value: 'authorization, content-type' },
            { name: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          ],
          body: Buffer.from(JSON.stringify(fixtureFor(request.url, reviewRole))).toString('base64'),
        })
        : send('Fetch.continueRequest', { requestId });
      operation.catch(error => network.push(error.message));
    }
    if (!reply.id) return;
    const call = pending.get(reply.id);
    if (!call) return;
    clearTimeout(call.timer);
    pending.delete(reply.id);
    if (reply.error) call.reject(new Error(reply.error.message));
    else call.resolve(reply.result);
  });
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Fetch.enable', { patterns: [{ urlPattern: '*://127.0.0.1:5000/api/*' }] });
  const scenarios = process.env.VSCMS_VERIFY_WIDTHS?.split(',').map(Number) || [1440];
  await mkdir(out, { recursive: true });
  for (const pref of ['light', 'dark']) {
    let previousScript;
    for (const width of scenarios) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: pref }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
      for (const spec of routes) {
        const [route, name, marker, role, expectedRoute = route] = spec.split('|');
        reviewRole = role || '';
        if (previousScript) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: previousScript });
        previousScript = (await send('Page.addScriptToEvaluateOnNewDocument', {
          source: `localStorage.setItem('vscms_theme', ${key(pref)}); ${role
            ? `localStorage.setItem('vscms_token', 'local-fixture'); localStorage.setItem('vscms_user', ${key(JSON.stringify(userFor(role)))});`
            : "localStorage.removeItem('vscms_token'); localStorage.removeItem('vscms_user');"}`,
        })).identifier;
        const before = logs.length;
        await send('Page.navigate', { url: origin + route });
        try {
          await waitFor(async () => evaluate(`location.href === ${key(origin + expectedRoute)} && Boolean(document.querySelector('#root')?.innerText.trim().length > 25) && ${marker ? `Boolean(document.querySelector(${key(marker)}))` : 'true'}`), 30_000);
        } catch (error) {
          const current = await evaluate('({url: location.href, text: document.body?.innerText.slice(0, 350)})').catch(() => null);
          throw new Error(`Could not verify ${route}: ${JSON.stringify(current)} ${[...logs.slice(before), ...network.slice(-8)].join('; ')}`, { cause: error });
        }
        await evaluate('document.fonts.ready.then(() => true)');
        await sleep(180);
        const stats = await evaluate('({title: document.querySelector("h1")?.textContent?.trim() || document.title, overflow: document.documentElement.scrollWidth - innerWidth, error: Boolean(document.querySelector("[data-testid=route-error]"))})');
        if (stats.error || logs.length > before) throw new Error(`Page error on ${route}: ${logs.slice(before).join('; ')}`);
        if (stats.overflow > 1) process.exitCode = 1;
        if (width === 1440 || process.env.VSCMS_SAVE_ALL_WIDTHS) {
          const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
          await writeFile(join(out, `${name || 'page'}-${pref}${width === 1440 ? '' : `-${width}`}.png`), Buffer.from(shot.data, 'base64'));
        }
        console.log(`${pref} ${width} ${route} | ${stats.title} | overflow ${stats.overflow}`);
      }
    }
  }
  console.log(`Saved ${(await readdir(out)).length} screenshots in ${out}`);
} finally {
  socket?.close();
  if (baselineServer) baselineServer.close();
  chrome.kill();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 }).catch(() => {});
}
