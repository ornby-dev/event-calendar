// Ежедневная выкладка: вставляет в index.html только письма, дата которых уже наступила (Алматы).
// Запуск: node release.mjs        — обновить index.html
//         node release.mjs --push — обновить, закоммитить и запушить
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const dir = new URL('.', import.meta.url).pathname;
const START = 2;
const L = JSON.parse(readFileSync(dir + 'letters.private.json', 'utf8'));
const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Almaty', year: 'numeric', month: '2-digit', day: '2-digit' })
  .format(new Date()).split('-').map(Number);
const n = y > 2026 ? L.length : (y < 2026 || m < 12) ? 0 : Math.max(0, Math.min(L.length, d - START + 1));
const file = dir + 'index.html';
const html = readFileSync(file, 'utf8');
const out = html.replace(/\/\*LETTERS\*\/[\s\S]*?\/\*END\*\//, () => `/*LETTERS*/const L=${JSON.stringify(L.slice(0, n))};/*END*/`);
if (out === html) { console.log(`Без изменений: на сайте ${n} из ${L.length}.`); process.exit(0); }
writeFileSync(file, out);
console.log(`Выложено писем: ${n} из ${L.length} (по ${START + n - 1} желтоқсан).`);
if (process.argv.includes('--push')) {
  execSync(`git -C "${dir}" add index.html && git -C "${dir}" commit -q -m "Хат: ${START + n - 1} желтоқсан" && git -C "${dir}" push -q`, { stdio: 'inherit' });
  console.log('Запушено.');
}
