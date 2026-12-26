// 公開したページが、手元のファイルと同じかを、1つずつ開いて確かめる。違う所があれば、失敗で終わる。
//   node scripts/check-published.mjs https://steady-app.net
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const base = process.argv[2].replace(/\/$/, ''), root = join(import.meta.dirname, '..', 'public');
const read = f => readFileSync(join(root, f));
const files = readdirSync(root, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !f.name.startsWith('.'))
  .map(f => join(f.parentPath, f.name).slice(root.length + 1));
// アドレス、返ってくるはずの番号とファイル
const pages = [
  ...files.filter(f => f !== '404.html').map(f => [`/${f.replace(/(^|\/)index\.html$/, '$1')}`, 200, f]),
  ['/go/tashikame', 200, 'index.html'], // 経路ごとのリンク
  ['/nai-page', 404, '404.html'],
];

async function look([path, status, file]) {
  try {
    const r = await fetch(base + path, { redirect: 'manual', headers: { 'cache-control': 'no-cache' } });
    if (r.status !== status) return `${path}: ${status} のはずが ${r.status}`;
    if (!Buffer.from(await r.arrayBuffer()).equals(read(file))) return `${path}: 中身が ${file} と違う`;
  } catch (e) { return `${path}: 開けない（${e.cause?.code || e.message}）`; }
}

// 公開してすぐは、前の版が残っていることがあるので、違った所だけ、しばらくやり直す
let left = pages, bad = [];
for (let i = 0; i < 6 && left.length; i++) {
  if (i) await new Promise(r => setTimeout(r, 10000));
  bad = await Promise.all(left.map(look));
  left = left.filter((_, k) => bad[k]);
}
bad = bad.filter(Boolean);
console.log(bad.length ? `${base} の ${pages.length} か所のうち、${bad.length} か所が違います。\n${bad.join('\n')}` : `${base} の ${pages.length} か所は、手元のファイルと同じです。`);
process.exit(bad.length ? 1 : 0);
