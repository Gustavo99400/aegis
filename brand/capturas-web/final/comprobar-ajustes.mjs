// Recorrido de regresión sobre la simulación local. Usa un perfil de navegador aislado.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
const base = process.argv[2] || 'http://127.0.0.1:4187';
const output = path.resolve(process.argv[3] || 'brand/capturas-web/final/recorrido');
await mkdir(output, { recursive: true });
const executable = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean)
  .flatMap(p => [path.join(p, 'Google/Chrome/Application/chrome.exe'), path.join(p, 'Microsoft/Edge/Application/msedge.exe')]).find(existsSync);
if (!executable) throw Error('No hay navegador instalado');
const profile = await mkdtemp(path.join(os.tmpdir(), 'aegis-flujo-'));
const browser = spawn(executable, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const results = [], errors = [], downloads = [];
let socket;
const guard = setTimeout(() => { browser.kill(); console.error('Se agotó el plazo del recorrido'); process.exit(2); }, 240000);
try {
  let port;
  for (let i = 0; i < 100 && !port; i++) { await delay(100); port = (await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0].trim(); }
  if (!port) throw Error('El navegador no respondió');
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let n = 0; const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const handler = waiting.get(m.id); waiting.delete(m.id); m.error ? handler.reject(Error(m.error.message)) : handler.resolve(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Browser.downloadWillBegin') downloads.push(m.params);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { waiting.set(++n, { resolve, reject }); socket.send(JSON.stringify({ id: n, method, params })); });
  const evaluate = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const until = async (expression, limit = 8000) => { const start = Date.now(); while (Date.now() - start < limit) { if (await evaluate(`!!(${expression})`)) return true; await delay(100); } return false; };
  const check = (name, ok, detail) => { results.push({ name, ok: !!ok, ...(detail === undefined ? {} : { detail }) }); console.log(`${ok ? 'BIEN' : 'MAL'} ${name}`); if (!ok) throw Error(`${name}: ${JSON.stringify(detail)}`); };
  const go = async route => { await send('Page.navigate', { url: base + route }); check(`abre ${route}`, await until('document.querySelector("main h1")')); await delay(350); };
  const click = async (text, twice = false) => {
    await evaluate(`(()=>{const b=[...document.querySelectorAll('dialog[open] button, main button, main a')].find(b=>b.textContent.trim()===${JSON.stringify(text)}); if(!b) throw Error('Falta botón '+${JSON.stringify(text)}); b.focus();b.click();${twice ? 'b.click();' : ''}})()`); await delay(100);
  };
  const input = (selector, value) => evaluate(`(()=>{const c=document.querySelector(${JSON.stringify(selector)}); if(!c) throw Error('Falta campo'); const proto=c.tagName==='SELECT'?HTMLSelectElement.prototype:c.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(c,${JSON.stringify(value)});c.dispatchEvent(new Event('input',{bubbles:true}));c.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const saved = () => evaluate('JSON.parse(localStorage.getItem("aegis-demo-v2"))');
  const photo = async name => { await delay(150); const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); await writeFile(path.join(output, `${name}.png`), Buffer.from(r.data, 'base64')); };
  const login = async role => { await evaluate(`fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'demo',role:${JSON.stringify(role)}})}).then(r=>{if(!r.ok)throw Error('Login');return r.json()})`); };
  const escape = async () => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await delay(100); };
  for (const domain of ['Page', 'Runtime']) await send(`${domain}.enable`);
  await send('Emulation.setFocusEmulationEnabled', {enabled:true});
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: output, eventsEnabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await go('/login'); await login('client'); await go('/vaults/VLT-204');
  check('acción de revisión visible en la primera pantalla', await evaluate('[...document.querySelectorAll("header a")].some(a=>a.textContent==="Revisar entrega"&&a.getBoundingClientRect().bottom<innerHeight)'));
  await click('Revisar entrega');
  check('el acceso directo lleva a la entrega en revisión', await until('location.hash.startsWith("#entrega-") && document.getElementById(decodeURIComponent(location.hash.slice(1)))?.getBoundingClientRect().top<innerHeight'));
  await photo('acceso-revision');
  await go('/vaults/new'); await input('#project-title',''); await click('Ir a entregas');
  check('campo inválido asociado al mensaje', await evaluate('document.querySelector("#project-title").getAttribute("aria-invalid")==="true"&&document.querySelector("#project-title").getAttribute("aria-describedby")==="create-error"'));
  await go('/history'); await evaluate('document.querySelector(".cabecera .ajustes button").click()'); await delay(150); await click('Open receipt');
  check('cerrar recibo tiene etiqueta en inglés', await evaluate('!!document.querySelector("dialog button[aria-label=Close]")'));
  await escape();
  await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:true});
  await go('/history'); await click('Open receipt'); await photo('recibo-movil');
  check('recibo usable en móvil sin desbordamiento', await evaluate('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth'));
  await escape(); await go('/vaults/VLT-204'); await click('Open dispute'); await photo('disputa-movil');
  check('disputa usable en móvil sin desbordamiento', await evaluate('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth'));
  await escape(); await go('/vaults/new');
  const enter = async () => { await evaluate('document.querySelector("form button[type=submit]").focus()'); await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'}); await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13}); await delay(350); };
  await enter(); check('avanza participantes con Enter', await evaluate('!!document.querySelector("input[type=number]")'));
  await enter(); check('avanza entregas con Enter', await evaluate('!!document.querySelector("form select")'));
  await enter(); check('avanza revisión con Enter', await evaluate('document.querySelector("form button[type=submit]").textContent==="Create agreement"'));
  await enter(); check('crea acuerdo con Enter', await until('location.pathname.startsWith("/vaults/VLT-")'));
  check('sin excepciones', errors.length===0, errors);
} catch (error) {
  results.push({ name: 'Interrupción del recorrido', ok: false, detail: error.message }); console.error(error.stack);
} finally {
  clearTimeout(guard); socket?.close(); browser.kill();
  await writeFile(path.join(output, 'resultado.json'), JSON.stringify({ results, errors }, null, 2));
  await delay(500);
  const resolved = path.resolve(profile), temp = path.resolve(os.tmpdir()) + path.sep;
  if (resolved.startsWith(temp) && path.basename(resolved).startsWith('aegis-flujo-')) await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
}
console.log(`${results.filter(x => x.ok).length} comprobaciones correctas; ${results.filter(x => !x.ok).length} fallos`);
process.exitCode = results.some(x => !x.ok) ? 1 : 0;
