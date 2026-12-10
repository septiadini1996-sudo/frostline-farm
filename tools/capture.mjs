// Screenshot capture for the dossier stage (v1.0.2): drives the
// locally installed chrome-headless-shell over raw CDP (Node 22's
// built-in WebSocket — no dependencies), serves game/ with serve.ts,
// stages each ?shot= scene, waits for window.__shotReady, and takes
// the frame. Every shot is captured three times and the PNG bytes
// must be identical (the determinism contract), then ffmpeg encodes
// the JPEGs: screenshots/ at full 1280x720 under the 256 KiB cap,
// report/ copies plus 1024- and 512-wide judge-eye versions.
//
// Run: node tools/capture.mjs

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
const PORT_HTTP = 8911;
const PORT_CDP = 9231;
const SIZE_LIMIT = 250 * 1024; // stay a clear margin under the 256 KiB dossier cap
const TMP = '/tmp/frostline-cap';
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
const sha = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 12);

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}: ${err.slice(-400)}`))));
  });
}

async function waitHttp(url, tries = 60) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error(`no answer from ${url}`);
}

// ---- minimal CDP client ----
class CDP {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId;
    this.nextId += 1;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

async function jpegEncode(pngPath, outPath, scale) {
  for (const q of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) {
    const args = ['-y', '-loglevel', 'error', '-i', pngPath];
    if (scale) args.push('-vf', `scale=${scale}:-2`);
    args.push('-q:v', `${q}`, outPath);
    await run('ffmpeg', args);
    const size = fs.statSync(outPath).size;
    if (size <= SIZE_LIMIT) return size;
  }
  return fs.statSync(outPath).size;
}

async function main() {
  const server = spawn('node', ['serve.ts', '--port', `${PORT_HTTP}`], { cwd: ROOT, stdio: 'ignore' });
  const chrome = spawn(CHROME, [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    `--remote-debugging-port=${PORT_CDP}`,
    '--user-data-dir=/tmp/frostline-profile',
    '--window-size=1280,800',
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--mute-audio',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    'about:blank',
  ], { stdio: 'ignore' });
  try {
    await waitHttp(`http://127.0.0.1:${PORT_HTTP}/index.html`);
    const version = await (await waitHttp(`http://127.0.0.1:${PORT_CDP}/json/version`)).json();
    const ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.addEventListener('open', res, { once: true });
      ws.addEventListener('error', rej, { once: true });
    });
    const browser = new CDP(ws);
    const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
    // Session-scoped send over the same socket.
    const page = {
      send: (method, params = {}) => new Promise((resolve, reject) => {
        const id = browser.nextId;
        browser.nextId += 1;
        browser.pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params, sessionId }));
      }),
    };
    await page.send('Page.enable');
    await page.send('Runtime.enable');

    const shots = JSON.parse(fs.readFileSync(path.join(ROOT, 'shots.json'), 'utf8'));
    const jobs = shots.map((s) => ({ file: s.name, query: s.query, dest: 'screenshots' }));

    for (const job of jobs) {
      const url = `http://127.0.0.1:${PORT_HTTP}/index.html${job.query}`;
      const hashes = [];
      let png = null;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        await page.send('Page.navigate', { url });
        let ready = false;
        for (let i = 0; i < 150 && !ready; i += 1) {
          const res = await page.send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
          ready = res.result && res.result.value === true;
          if (!ready) await sleep(200);
        }
        if (!ready) throw new Error(`${job.file}: __shotReady never set`);
        await sleep(120);
        const shot = await page.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
        png = Buffer.from(shot.data, 'base64');
        hashes.push(sha(png));
      }
      const deterministic = hashes.every((h) => h === hashes[0]);
      const pngPath = path.join(TMP, job.file.replace(/\.jpg$/, '.png'));
      fs.writeFileSync(pngPath, png);
      const base = job.file.replace(/\.jpg$/, '');
      const mainOut = job.dest === 'screenshots'
        ? path.join(ROOT, 'screenshots', job.file)
        : path.join(ROOT, 'report', job.file);
      const size = await jpegEncode(pngPath, mainOut);
      let scaled = '';
      if (job.dest === 'screenshots') {
        await jpegEncode(pngPath, path.join(ROOT, 'report', job.file));
      }
      for (const w of [1024, 512]) {
        const out = path.join(ROOT, 'report', `${base}-${w}.jpg`);
        const s = await jpegEncode(pngPath, out, w);
        scaled += ` ${w}px=${s}B`;
      }
      console.log(`${job.file}: png ${png.length}B sha=${hashes.join('/')} deterministic=${deterministic} jpeg=${size}B${scaled}`);
      if (!deterministic) process.exitCode = 1;
      if (size > SIZE_LIMIT) process.exitCode = 1;
    }
  } finally {
    chrome.kill();
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
