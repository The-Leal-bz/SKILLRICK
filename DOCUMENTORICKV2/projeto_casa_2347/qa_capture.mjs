import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const PORT = 4179;
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'out', 'qa');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));

const SHOTS_TO_CAPTURE = [
  { name: 'qa_01_set01_aerial', t: 0.8 },
  { name: 'qa_02_set01_clock_tower', t: 2.9 },
  { name: 'qa_03_set01_chars_night', t: 8.4 },
  { name: 'qa_04_set01_walk_night', t: 10.6 },
  { name: 'qa_05_set02_house_reveal', t: 15.6 },
  { name: 'qa_06_set02_entering_house', t: 31.2 },
  { name: 'qa_07_set03_cctv_tv', t: 25.9 },
  { name: 'qa_08_set03_shock_reaction', t: 28.4 },
  { name: 'qa_09_set04_hallway_photos', t: 34.0 },
  { name: 'qa_10_set04_creepy_photo', t: 43.0 },
  { name: 'qa_11_set04_backs_turned', t: 48.2 },
  { name: 'qa_12_set03_tv_eye_voice', t: 63.5 },
];

// Use Puppeteer/Playwright if available, or Chrome DevTools Protocol via headless chrome
const chromeBin = '/usr/local/lib/chrome-headless-shell/chrome-headless-shell';

async function runWithCDP() {
  const proc = spawn(chromeBin, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--remote-debugging-port=9229',
    '--window-size=1080,1920',
    'about:blank',
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch('http://127.0.0.1:9229/json/list');
      const targets = await r.json();
      if (targets.length && targets[0].webSocketDebuggerUrl) {
        wsUrl = targets[0].webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  if (!wsUrl) throw new Error('Chrome CDP did not start');

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let msgId = 1;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const data = JSON.parse(ev.data);
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data);
      pending.delete(data.id);
    }
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    const id = msgId++;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1080,
    height: 1920,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
  // Wait for __renderFrame to be ready
  for (let i = 0; i < 50; i++) {
    const res = await send('Runtime.evaluate', {
      expression: 'typeof window.__renderFrame === "function"',
      returnByValue: true,
    });
    if (res.result?.result?.value === true) break;
    await new Promise((r) => setTimeout(r, 150));
  }

  for (const s of SHOTS_TO_CAPTURE) {
    const evalRes = await send('Runtime.evaluate', {
      expression: `window.__renderFrame(${s.t}); JSON.stringify(window.__QA_STATE__);`,
      returnByValue: true,
    });
    const qa = JSON.parse(evalRes.result.result.value);
    const shotRes = await send('Page.captureScreenshot', { format: 'png' });
    const outFile = path.join(OUT_DIR, `${s.name}.png`);
    fs.writeFileSync(outFile, Buffer.from(shotRes.result.data, 'base64'));
    console.log(`[QA] ${s.name} (t=${s.t}s) | set=${qa.setId} | drawCalls=${qa.drawCalls} | chars=${JSON.stringify(qa.chars)}`);
  }

  ws.close();
  proc.kill('SIGTERM');
}

try {
  await runWithCDP();
} finally {
  server.close();
}
