// 先行登録の画面（form.js と join.js）が、いまの Google フォームと合っているかを確かめる。送信はしない。
// 合っていないと、登録した方の答えがシートに入らない。毎朝と、公開の前に GitHub Actions が流す。
import { readFileSync } from 'node:fs';
import { AGREE, FORM, FORM_NAME, Q, formName, toForm } from '../public/assets/form.js';

const bad = [];
const r = await fetch(FORM + '/viewform', { headers: { 'accept-language': 'ja' }, signal: AbortSignal.timeout(20000) });
const html = await r.text();
const m = html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*(\[[\s\S]*?\]);\s*<\/script>/);
if (!r.ok || !m) { console.error(`フォームを読めません（${r.status}）。受付を止めていないか、公開の設定を確かめてください。`); process.exit(1); }
const items = JSON.parse(m[1])[1][1].filter(i => i?.[4]?.[0]?.[0]);

for (const [k, q] of Object.entries(Q)) {
  const it = items.find(i => i[4][0][0] === q.id);
  if (!it) { bad.push(`${k}: 番号 ${q.id} の問いが、フォームにありません`); continue; }
  if (!it[1].trim().startsWith(q.t)) bad.push(`${k}: フォームの題名が「${it[1].trim()}」に変わっています`);
  if (it[4][0][2] && !q.must) bad.push(`${k}: フォームで必須になっています`);
  const opts = (it[4][0][1] || []).map(o => o[0]);
  for (const o of q.o || (k === 'agree' ? [AGREE] : [])) if (!opts.includes(formName(k, o))) bad.push(`${k}: 選択肢「${formName(k, o)}」が、フォームにありません`);
  if (k === 'source' && !it[4][0][1].some(o => o[4])) bad.push('source: フォームに「その他」の欄がありません');
}
for (const it of items) if (it[4][0][2] && !Object.values(Q).some(q => q.id === it[4][0][0])) bad.push(`フォームに、画面にない必須の問いがあります: ${it[1].trim()}`);
for (const [k, o] of Object.entries(FORM_NAME)) for (const v of Object.keys(o)) if (!Q[k].o.includes(v)) bad.push(`${k}: FORM_NAME の「${v}」が、画面の選択肢にありません`);

// 画面の問い（join.js の PAGES）の選択肢が、form.js と同じか
const src = readFileSync(new URL('../public/assets/join.js', import.meta.url), 'utf8');
for (const [k, q] of Object.entries(Q)) {
  if (!q.o) continue;
  const o = src.match(new RegExp(`k: '${k}',[^\\n]*? o: \\[([^\\]]*)\\]`));
  const shown = o ? [...o[1].matchAll(/'([^']*)'/g)].map(x => x[1].replaceAll('|', '')) : [];
  if (shown.join('/') !== q.o.join('/')) bad.push(`${k}: 画面の選択肢が form.js と違います（${shown.join('、')}）`);
}

// 送る形
const full = { email: 'a@example.com', name: 'テスト', gender: '女性', age: '28〜30歳', area: '東京23区', adult: true, agree: true };
if (!toForm(full)) bad.push('答えがそろっているのに、送る形になりません');
for (const k of Object.keys(full)) if (toForm({ ...full, [k]: undefined })) bad.push(`${k} が無くても送ってしまいます`);
if (!toForm(full, 'ig-profile').toString().includes('ref%3Aig-profile')) bad.push('経路の印が入りません');

if (bad.length) { console.error('先行登録の画面と Google フォームが合っていません。\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`OK: ${Object.keys(Q).length}問が、いまの Google フォームと合っています`);
