import {spawn} from 'node:child_process';
import {globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import WebSocket from 'ws';

// From the app root, run npm run web -- --localhost --port 8081.
const origin = process.env.ECHORIPEN_CAPTURE_ORIGIN ?? 'http://localhost:8081';
const demo = fileURLToPath(new URL('../', import.meta.url));
const [chrome] = globSync('node_modules/.remotion/**/chrome-headless-shell.exe', {cwd: demo});
if (!chrome) throw new Error('Run Remotion Studio to install its capture browser.');

const profile = mkdtempSync(join(tmpdir(), 'echoripen-capture-'));
const browser = spawn(join(demo, chrome), [
  '--remote-debugging-port=0', '--no-first-run', '--disable-gpu', '--no-sandbox',
  `--user-data-dir=${profile}`, 'about:blank',
], {windowsHide: true, stdio: ['ignore', 'ignore', 'inherit']});
const closed = new Promise(resolve => browser.once('close', resolve));

async function waitFor(check, label, timeout = 60000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const result = await check();
    if (result) return result;
    await pause(35);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

try {
  const port = await waitFor(() => {
    try {
      return readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0];
    } catch {
      return false;
    }
  }, 'capture browser');
  const [page] = await fetch(`http://127.0.0.1:${port}/json/list`).then(res => res.json());
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  const pending = new Map();
  let counter = 0;
  let pageError = '';
  socket.addEventListener('close', ({code, reason}) => {
    for (const request of pending.values()) {
      request.reject(new Error(`Capture connection closed (${code}): ${reason}`));
    }
    pending.clear();
  });
  socket.addEventListener('message', ({data}) => {
    const {id, result, error, method, params} = JSON.parse(data);
    if (method === 'Runtime.exceptionThrown') {
      pageError = params.exceptionDetails.exception?.description ?? params.exceptionDetails.text;
    }
    const request = pending.get(id);
    if (!request) return;
    pending.delete(id);
    if (error) request.reject(new Error(error.message));
    else request.resolve(result);
  });
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, {once: true});
    socket.addEventListener('error', reject, {once: true});
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++counter;
    pending.set(id, {resolve, reject});
    socket.send(JSON.stringify({id, method, params}));
  });
  const evaluate = async expression => {
    const answer = await send('Runtime.evaluate', {expression, returnByValue: true});
    if (answer.exceptionDetails) throw new Error(answer.exceptionDetails.exception?.description);
    return answer.result.value;
  };
  const find = label => `[...document.querySelectorAll('div,span,a,button')].find(el =>
    !el.children.length && el.textContent.trim() === ${JSON.stringify(label)} &&
    el.checkVisibility() && el.getBoundingClientRect().width > 0)`;
  const waitText = label => waitFor(async () => {
    if (pageError) throw new Error(pageError);
    return evaluate(`Boolean(${find(label)})`);
  }, label);
  const click = async label => {
    await waitText(label);
    const {x, y} = await evaluate(`(() => {
      const box = (${find(label)}).getBoundingClientRect();
      return {x: box.x + box.width / 2, y: box.y + box.height / 2};
    })()`);
    await clickAt(x, y);
  };
  const clickAt = async (x, y) => {
    await send('Input.dispatchMouseEvent', {type: 'mousePressed', x, y, button: 'left', clickCount: 1});
    await send('Input.dispatchMouseEvent', {type: 'mouseReleased', x, y, button: 'left', clickCount: 1});
  };
  const go = async (path, label) => {
    pageError = '';
    const {errorText} = await send('Page.navigate', {url: origin + path});
    if (errorText) throw new Error(errorText);
    await waitFor(() => evaluate(`location.pathname === ${JSON.stringify(path)}`), path);
    await waitText(label);
    await pause(175);
    await waitFor(() => evaluate(`!(${find('Acoustic durian ripeness assessment')})`), 'splash to dismiss');
  };
  const output = join(demo, 'public', 'app-captures');
  const capture = async (name, settle = true) => {
    if (settle) {
      await waitFor(() => evaluate("document.fonts.status === 'loaded'"), 'app fonts');
      await pause(300);
    }
    if (await evaluate(`Boolean(${find('Acoustic durian ripeness assessment')})`)) {
      throw new Error(`The app splash obscured the ${name} capture.`);
    }
    // Keep Expo's development overlays out of app screenshots.
    await evaluate(`(() => {
      if (document.getElementById('capture-style')) return;
      const style = document.createElement('style');
      style.id = 'capture-style';
      style.textContent = '#error-toast, .__expo_fast_refresh { display: none !important }';
      document.head.append(style);
    })()`);
    const {data} = await send('Page.captureScreenshot', {format: 'png'});
    writeFileSync(join(output, `${name}.png`), Buffer.from(data, 'base64'));
    console.log(`Captured ${name}`);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setBlockedURLs', {urls: [
    'http://10.42.0.1:*/*', 'http://192.168.4.1:*/*',
    'http://echoripen.local:*/*', 'http://raspberrypi.local:*/*',
  ]});
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390, height: 780, deviceScaleFactor: 2, mobile: true,
  });
  // Use the app's built-in sample records and its default assessment sequence.
  await send('Page.addScriptToEvaluateOnNewDocument', {source: `
    if (location.origin === ${JSON.stringify(origin)} && !localStorage.getItem('echoripen.native.v2')) {
      localStorage.setItem('echoripen.native.v2', JSON.stringify({
        cfg: {onboarded: true, mode: 'simulation', demoMode: true},
      }));
    }
  `});
  mkdirSync(output, {recursive: true});

  await go('/', 'Add Durian');
  await capture('home');
  await click('Add Durian');
  await waitText('Simulation Mode Ready');
  await capture('add');
  await clickAt(218, 387);
  await capture('add-batch');
  await click('Start Assessment');
  await waitText('Running Simulation');
  await pause(100);
  await capture('processing', false);
  await waitText('Assessment Result');
  await waitText('Hinog · 89% confidence');
  await capture('result');
  await click('Save Result');
  await waitText('Add Another Durian');
  await capture('saved');

  await go('/history', 'History');
  await waitText('DUR-1011');
  await capture('history');
  await clickAt(192, 289);
  await waitText('6 records');
  await capture('history-ripe');
  await go('/batches', 'Tibungco Harvest A');
  await capture('batches');
  await click('Tibungco Harvest A');
  await waitFor(() => evaluate("location.pathname === '/batches/BATCH-001'"), 'batch detail');
  await capture('batch-detail');
  await go('/reports', 'Reports');
  await capture('reports');
  await click('WEEK');
  await capture('reports-week');
  await go('/diagnostics', 'Safe Self-Test');
  await capture('diagnostics');
  await go('/settings', 'Appearance');
  await capture('settings');
  await click('Dark');
  await capture('settings-dark');
  await go('/settings/data', 'Data Management');
  await capture('data-dark');
  socket.close();
} finally {
  browser.kill();
  await closed;
  rmSync(profile, {recursive: true, force: true, maxRetries: 5, retryDelay: 200});
}
