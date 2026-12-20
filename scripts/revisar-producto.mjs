// Revisor de Nox con sesión de prueba y tema. El inspector se conserva sin cambios.
// Opens a page in the installed Chrome or Edge at phone, tablet and desktop sizes, saves screenshots and lists what can be
// measured: overflow, contrast, focus, names, console errors and some tells of generated design. No dependencies (CDP over
// Node's WebSocket). Used by the front-* skills. It cannot tell whether a page is good: someone has to look at the screenshots.
// --recorrido also saves what the screen shows while scrolling (phone and desktop): pinned scenes and scroll animations
// do not appear in a full-page screenshot.
// node scripts/revisar-front.js <archivo.html | http(s)://…> --salida <carpeta> [--recorrido] [--espera 1500] [--json]
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const fail = message => { console.error(message); process.exit(2); };
const { values, positionals: [page] } = parseArgs({ allowPositionals: true, options: { salida: { type: 'string' }, espera: { type: 'string', default: '1500' }, json: { type: 'boolean', default: false }, recorrido: { type: 'boolean', default: false }, rol: { type: 'string', default: 'client' }, tema: { type: 'string', default: 'light' } } });
if (!page || !values.salida || !/^\d{1,5}$/.test(values.espera)) fail('Uso: node scripts/revisar-front.js <archivo.html o URL> --salida <carpeta> [--recorrido] [--espera 1500] [--json]');
const remote = /^https?:\/\//i.test(page); const [file, query = ''] = remote ? [page] : page.split(/(?=[?#])/);
if (!remote && !existsSync(file)) fail(`No existe: ${file}`);
const url = remote ? page : pathToFileURL(path.resolve(file)).href + query;
const browser = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean)
  .flatMap(base => [path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]).find(existsSync);
if (!browser) fail('No hay Chrome ni Edge instalado');
const SIZES = [{ name: 'movil', width: 390, height: 844, mobile: true }, { name: 'tableta', width: 768, height: 1024, mobile: true }, { name: 'escritorio', width: 1280, height: 800, mobile: false }];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Runs inside the page. Returns [level, rule, detail] rows.
// width is the emulated one: on a phone innerWidth grows with the overflow and would hide it.
function inspect({ mobile, desktop, width }) {
  const rows = []; const add = (level, rule, detail) => rows.push([level, rule, detail]);
  const name = el => { const id = el.id ? `#${el.id}` : ''; const cls = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : ''; const text = (el.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 40); return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` «${text}»` : ''}`; };
  const seen = el => { const box = el.getBoundingClientRect(); const style = getComputedStyle(el); return box.width > 1 && box.height > 1 && style.visibility !== 'hidden' && style.display !== 'none' && el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false; };
  const list = (level, rule, items, limit = 5) => { if (items.length) add(level, rule, `${items.slice(0, limit).join('; ')}${items.length > limit ? `; y ${items.length - limit} más` : ''}`); };
  const all = [...document.body.querySelectorAll('*')].filter(el => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)); const visible = all.filter(seen);
  const doc = document.documentElement;

  const clipped = [doc, document.body].some(el => ['clip', 'hidden'].includes(getComputedStyle(el).overflowX));
  const wide = visible.filter(el => { const box = el.getBoundingClientRect(); if (box.right <= width + 1) return false; for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) if (getComputedStyle(up).overflowX !== 'visible') return false; return getComputedStyle(el).position !== 'fixed'; });
  if (doc.scrollWidth > width + 1) add('ERROR', 'desplazamiento lateral', `la página mide ${doc.scrollWidth} px en ${width}. ${wide.slice(0, 3).map(name).join('; ')}`);
  else if (clipped) { const cut = wide.filter(el => [...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim())); list('AVISO', 'texto cortado por el borde derecho', cut.map(name), 3); }

  // Contrast, only over solid colours: pictures and gradients must be judged by eye.
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1; const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = value => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1); const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3]));
  const light = color => { const [r, g, b] = color.map(value => { const x = value / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const backdrop = el => { const layers = []; for (let up = el; up; up = up.parentElement) { const style = getComputedStyle(up); if (style.backgroundImage !== 'none' || style.backdropFilter && style.backdropFilter !== 'none') return null; const color = rgba(style.backgroundColor); if (color[3] > 0) layers.push(color); if (color[3] > 0.99) break; if (style.position === 'absolute' || style.position === 'fixed') return layers.length && layers.at(-1)[3] > 0.99 ? layers.reduceRight((under, top) => over(top, under), [255, 255, 255]) : null; } return layers.reduceRight((under, top) => over(top, under), [255, 255, 255]); };
  const texts = visible.filter(el => [...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim()));
  const low = []; const small = []; let unknown = 0;
  for (const el of texts) {
    const style = getComputedStyle(el); const size = parseFloat(style.fontSize); const big = size >= 24 || size >= 18.66 && Number(style.fontWeight) >= 700;
    if (size < 12 && !el.closest('sup,sub,svg')) small.push(`${name(el)} ${size} px`);
    if (el.closest('svg') || el.matches(':disabled, [aria-disabled=true]') || el.closest('[aria-hidden=true]')) continue;
    const under = backdrop(el); if (!under) { unknown++; continue; }
    const color = over(rgba(style.color), under); const [a, b] = [light(color), light(under)].sort((x, y) => y - x); const ratio = (a + 0.05) / (b + 0.05);
    if (ratio < (big ? 3 : 4.5)) low.push(`${name(el)} ${ratio.toFixed(1)}:1`);
  }
  list('ERROR', 'contraste bajo', low); list('AVISO', 'letra menor de 12 px', small, 3);
  if (unknown) add('NOTA', 'contraste sin medir', `${unknown} textos sobre imagen, degradado o capa: míralos en la captura`);

  const controls = visible.filter(el => el.matches('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [tabindex="0"]'));
  if (mobile) list('AVISO', 'zona táctil menor de 24 px', controls.filter(el => { const box = el.getBoundingClientRect(); return (box.width < 24 || box.height < 24) && !(el.tagName === 'A' && getComputedStyle(el).display === 'inline') && !el.matches('input[type=checkbox], input[type=radio]'); }).map(name));
  if (!desktop) return rows;

  // The rest does not change with the size: reported once.
  const label = el => el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') || el.labels?.length || el.innerText?.trim() || el.querySelector?.('img[alt]:not([alt=""]), svg title') || (el.matches('input[type=submit], input[type=button]') && el.value);
  list('ERROR', 'control sin nombre accesible', controls.filter(el => !label(el)).map(el => el.outerHTML.slice(0, 80)));
  list('ERROR', 'imagen sin alt', visible.filter(el => el.tagName === 'IMG' && !el.hasAttribute('alt')).map(el => (el.currentSrc || el.src).split('/').pop().slice(0, 60)));
  list('ERROR', 'imagen rota', all.filter(el => el.tagName === 'IMG' && el.complete && !el.naturalWidth && (el.currentSrc || el.src)).map(el => el.src.slice(-60)));
  if (!doc.lang) add('ERROR', 'falta lang en html', ''); if (!document.title.trim()) add('ERROR', 'falta title', '');
  if (!document.querySelector('meta[name=viewport]')) add('ERROR', 'falta meta viewport', 'en móvil se verá encogida');
  const heads = visible.filter(el => el.tagName === 'H1'); if (heads.length !== 1) add('AVISO', 'debería haber un solo h1', `hay ${heads.length}`);
  if (heads[0] && heads[0].getBoundingClientRect().bottom + scrollY > innerHeight) add('AVISO', 'el título no cabe en la primera pantalla', `${innerWidth}×${innerHeight}`);

  const ring = el => { const s = getComputedStyle(el); return [s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? `${s.outlineStyle}${s.outlineWidth}${s.outlineColor}` : '', s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.color].join('|'); };
  const still = document.createElement('style'); still.textContent = '*,*::before,*::after{transition:none!important}';
  const instant = visible.filter(el => { const s = getComputedStyle(el); return s.transitionProperty === 'all' && parseFloat(s.transitionDuration) > 0; });
  const moves = visible.filter(el => { const s = getComputedStyle(el); return s.animationName !== 'none' || s.transitionDuration.split(',').some(value => parseFloat(value) > 0); });
  const noFocus = []; const at = scrollY; document.head.append(still);
  for (const el of controls.filter(item => !item.disabled).slice(0, 40)) { document.activeElement?.blur?.(); const before = ring(el); el.focus({ focusVisible: true, preventScroll: true }); if (document.activeElement === el && ring(el) === before) noFocus.push(name(el)); }
  document.activeElement?.blur?.(); still.remove(); scrollTo(0, at); list('ERROR', 'foco no visible con el teclado', noFocus);

  let css = ''; let hidden = 0;
  for (const sheet of document.styleSheets) { try { css += [...sheet.cssRules].map(rule => rule.cssText).join('\n'); } catch { hidden++; } }
  if (moves.length && !/prefers-reduced-motion/.test(css)) add('AVISO', 'sin alternativa para prefers-reduced-motion', hidden ? 'hay hojas de estilo externas que no se pudieron leer' : `${moves.length} elementos con movimiento`);
  if (instant.length) add('AVISO', 'transition: all', `${instant.length} elementos: enumera las propiedades`);

  // Tells of generated design: the brief or DESIGN.md may ask for them, so they are only notices.
  const hue = ([r, g, b]) => { const max = Math.max(r, g, b); const d = max - Math.min(r, g, b); if (d < 40) return -1; return (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; };
  const purple = []; const gradientText = [];
  for (const el of visible) { const s = getComputedStyle(el); if (!/gradient/.test(s.backgroundImage)) continue; const hues = (s.backgroundImage.match(/(?:rgba?|oklch|oklab|hsla?|color)\([^()]*\)/g) ?? []).map(value => hue(rgba(value))); if (hues.some(h => h >= 250 && h <= 300) && hues.some(h => h >= 195 && h < 250 || h > 300 && h <= 345)) purple.push(name(el)); if (s.webkitBackgroundClip === 'text' || s.backgroundClip === 'text') gradientText.push(name(el)); }
  list('AVISO', 'degradado morado típico', purple, 3); list('AVISO', 'texto con degradado', gradientText, 3);
  const own = el => [...el.childNodes].filter(node => node.nodeType === 3).map(node => node.textContent).join('').trim();
  list('AVISO', 'etiqueta en mayúsculas espaciadas', texts.filter(el => { const s = getComputedStyle(el); return s.textTransform === 'uppercase' && parseFloat(s.fontSize) <= 15 && parseFloat(s.letterSpacing) > parseFloat(s.fontSize) * 0.03; }).map(name), 3);
  list('AVISO', 'datos unidos con puntos', texts.filter(el => (own(el).match(/ · /g) ?? []).length >= 2).map(name), 3);
  list('AVISO', 'flecha pegada al enlace', controls.filter(el => /[→➜➔›»]$/.test(el.innerText?.trim() ?? '')).map(name), 3);
  list('AVISO', 'emoji en título o botón', visible.filter(el => /^(H[1-4]|BUTTON|A)$/.test(el.tagName) && /\p{Extended_Pictographic}/u.test(el.innerText ?? '')).map(name), 3);
  return rows;
}

const output = path.resolve(values.salida); await mkdir(output, { recursive: true });
const profile = await mkdtemp(path.join(tmpdir(), 'nox-front-'));
const child = spawn(browser, ['--headless=new', `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--use-angle=d3d11', '--hide-scrollbars', 'about:blank'], { windowsHide: true, stdio: 'ignore' });
const closed = new Promise(resolve => child.once('close', resolve)); const results = []; let socket; let broken = '';
const guard = setTimeout(() => { child.kill(); console.error('El navegador tardó más de 2 minutos'); process.exit(2); }, 120000);
try {
  let port; for (let i = 0; i < 100 && !port; i++) { await sleep(100); port = (await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0].trim(); }
  if (!port) throw new Error('El navegador no respondió');
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(item => item.type === 'page');
  socket = new WebSocket(target.webSocketDebuggerUrl); await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = () => reject(new Error('Sin conexión con el navegador')); });
  let next = 0; const waiting = new Map(); let events = []; let loaded = () => {};
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) { const { resolve, reject } = waiting.get(message.id); waiting.delete(message.id); if (message.error) reject(new Error(message.error.message)); else resolve(message.result); return; }
    const { method, params } = message;
    if (method === 'Page.loadEventFired') loaded();
    if (method === 'Page.javascriptDialogOpening') void send('Page.handleJavaScriptDialog', { accept: false });
    if (method === 'Runtime.exceptionThrown') events.push(params.exceptionDetails.exception?.description?.split('\n')[0] ?? params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') events.push(params.args.map(item => item.value ?? item.description ?? '').join(' ').split('\n')[0]);
    if (method === 'Log.entryAdded' && params.entry.level === 'error' && !/favicon\.ico/.test(params.entry.url ?? '')) events.push(`${params.entry.text} ${params.entry.url ?? ''}`.trim());
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++next; waiting.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async expression => { const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text); return result.value; };
  for (const domain of ['Page', 'Runtime', 'Log']) await send(`${domain}.enable`);
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await send('Page.navigate', { url: new URL('/login', url).href });
  await sleep(1500);
  await evaluate(`localStorage.setItem('aegis_theme_v2', ${JSON.stringify(values.tema)}); fetch('/api/auth/login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({mode:'demo',role:${JSON.stringify(values.rol)}})}).then(r => {if(!r.ok) throw Error('Login failed'); return r.json()})`);
  for (const size of SIZES) {
    events = []; await send('Emulation.setDeviceMetricsOverride', { width: size.width, height: size.height, deviceScaleFactor: 1, mobile: size.mobile }); await send('Emulation.setTouchEmulationEnabled', { enabled: size.mobile });
    const load = new Promise(resolve => { loaded = resolve; }); const { errorText } = await send('Page.navigate', { url });
    if (errorText) throw new Error(`No se pudo abrir ${url}: ${errorText}`);
    await Promise.race([load, sleep(20000)]);
    // Scroll through so lazy pictures and reveals are in the screenshot, as a person would see them.
    await evaluate(`(async () => { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]); for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 15000); y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); })()`);
    await sleep(Number(values.espera));
    const rows = await evaluate(`(${inspect})(${JSON.stringify({ mobile: size.name === 'movil', desktop: size.name === 'escritorio', width: size.width })})`);
    const height = Math.min(Math.max(await evaluate('Math.ceil(document.documentElement.scrollHeight)'), size.height), 9000);
    const image = path.join(output, `${size.name}.png`);
    const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: size.width, height, scale: 1 } });
    await writeFile(image, Buffer.from(data, 'base64'));
    const steps = [];
    if (values.recorrido && size.name !== 'tableta') {
      const end = await evaluate('document.documentElement.scrollHeight - innerHeight'); const count = end > 10 ? Math.min(8, Math.ceil(end / size.height) + 1) : 1;
      for (let i = 0; i < count; i++) {
        await evaluate(`scrollTo({ top: ${count > 1 ? Math.round(end * i / (count - 1)) : 0}, behavior: 'instant' })`); await sleep(700);
        const shot = await send('Page.captureScreenshot', { format: 'png' }); const step = path.join(output, `${size.name}-${i + 1}.png`); await writeFile(step, Buffer.from(shot.data, 'base64')); steps.push(step);
      }
    }
    for (const text of new Set(events)) rows.push(['ERROR', 'error en la consola', text.slice(0, 300)]);
    results.push({ ...size, height, image, steps, rows });
  }
} catch (error) { broken = error.message; }
finally { clearTimeout(guard); socket?.close(); child.kill(); await Promise.race([closed, sleep(5000)]); await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {}); }
if (broken) fail(broken);

// The same finding at several sizes is one line.
const found = new Map();
for (const { name, rows } of results) for (const [level, rule, detail] of rows) { const key = `${level}|${rule}|${rule === 'desplazamiento lateral' ? name : detail}`; const item = found.get(key) ?? { nivel: level, regla: rule, detalle: detail, en: [] }; item.en.push(name); found.set(key, item); }
const findings = [...found.values()].sort((a, b) => ['ERROR', 'AVISO', 'NOTA'].indexOf(a.nivel) - ['ERROR', 'AVISO', 'NOTA'].indexOf(b.nivel));
const errors = findings.filter(item => item.nivel === 'ERROR').length;
if (values.json) console.log(JSON.stringify({ url, capturas: results.map(({ image, width, height, steps }) => ({ image, width, height, ...(steps.length ? { recorrido: steps } : {}) })), hallazgos: findings }, null, 2));
else {
  writeFileSync(path.join(output, 'resultado.json'), JSON.stringify({ url, capturas: results, hallazgos: findings }, null, 2));
  for (const { image, width, height, steps } of results) console.log(`Captura: ${image} (${width}×${height})${steps.length ? `\nRecorrido: ${steps[0]} … ${path.basename(steps.at(-1))}` : ''}`);
  console.log(findings.length ? findings.map(item => `${item.nivel.padEnd(5)} ${item.regla} [${item.en.join(', ')}]${item.detalle ? `: ${item.detalle}` : ''}`).join('\n') : 'Sin defectos medibles.');
  console.log(`${errors} errores, ${findings.filter(item => item.nivel === 'AVISO').length} avisos. Esto no juzga si la página es buena: abre las capturas.`);
}
process.exitCode = errors ? 1 : 0;
