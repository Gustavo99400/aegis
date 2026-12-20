// Validación visual de las cinco vistas interiores con el inspector de Nox.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const base = process.argv[2] || 'http://127.0.0.1:4187';
const output = process.argv[3] || 'brand/capturas-web/final/despues';
const jobs = ['light', 'dark'].flatMap(theme => [
  ['dashboard', '/dashboard', 'client'], ['crear', '/vaults/new', 'freelancer'],
  ['historial', '/history', 'client'], ['acuerdo', '/vaults/VLT-204', 'client'],
  ['arbitro', '/arbiter', 'arbiter'],
].map(([name, route, role]) => ({ name, route, role, theme })));
let index = 0;
const results = [];
async function worker() {
  while (index < jobs.length) {
    const { name, route, role, theme } = jobs[index++];
    const folder = path.join(output, theme, name);
    await mkdir(folder, { recursive: true });
    const child = spawn(process.execPath, ['scripts/revisar-producto.mjs', base + route,
      '--salida', folder, '--rol', role, '--tema', theme], { windowsHide: true });
    let log = '';
    child.stdout.on('data', x => { log += x; }); child.stderr.on('data', x => { log += x; });
    const exitCode = await new Promise(resolve => child.on('close', resolve));
    await writeFile(path.join(folder, 'revisor.txt'), log);
    results.push({ name, theme, exitCode });
    console.log(`${theme}/${name}: ${exitCode === 0 ? 'BIEN' : 'REVISAR'}\n${log.split('\n').filter(x => /ERROR|AVISO|errores/.test(x)).join('\n')}`);
  }
}
await Promise.all([worker(), worker()]);
await writeFile(path.join(output, 'matriz.json'), JSON.stringify(results, null, 2));
process.exitCode = results.some(x => x.exitCode !== 0) ? 1 : 0;
