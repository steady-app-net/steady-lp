// 先行登録の画面（join.js）、送る所（send.js）、受ける決まり（firestore.rules）の選択肢が、同じかを確かめる。違うと、登録した方の答えが届かない。
//   node scripts/check-join.mjs        ファイルどうしを比べるだけ。何も送らない
//   node scripts/check-join.mjs send   本物の Firestore の、確かめる場所（joincheck/daily）に1件送り、受け付けられるかも見る。登録にはならない
// 1つ目はプルリクエストと公開の前に、2つ目は公開の時と毎朝、GitHub Actions が流す。
import { readFileSync } from 'node:fs';
import { COMMIT, Q, VERSION, toBody, toDoc } from '../public/assets/send.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), screen = read('public/assets/join.js'), rules = read('firestore.rules');
const words = s => [...(s || '').matchAll(/'([^']*)'/g)].map(x => x[1].replaceAll('|', '')), bad = [];
for (const [k, q] of Object.entries(Q)) {
  const a = words(screen.match(new RegExp(`k: '${k}',[^\\n]*? o: \\[([^\\]]*)\\]`))?.[1]), b = words(rules.match(new RegExp(`pick\\(d, '${k}', \\[([^\\]]*)\\]`))?.[1]);
  if (a.join('/') !== q.o.join('/')) bad.push(`${k}: 画面の選択肢が send.js と違います（${a.join('、')}）`);
  if (b.join('/') !== q.o.join('/')) bad.push(`${k}: firestore.rules の選択肢が send.js と違います（${b.join('、')}）`);
}
for (const [, k] of screen.matchAll(/\{ k: '(\w+)'/g)) if (!Q[k]) bad.push(`${k}: 画面にある問いが、send.js にありません`);

const full = { email: 'a@example.com', name: 'テスト', gender: '女性', age: '28〜30歳', area: '東京23区', adult: true, agree: true };
if (!toDoc(full)) bad.push('答えがそろっているのに、送る形になりません');
for (const k of Object.keys(full)) if (toDoc({ ...full, [k]: undefined })) bad.push(`${k} が無くても送ってしまいます`);
if (toDoc(full, 'ig-profile')?.ref !== 'ig-profile') bad.push('リンクの名前が入りません');

if (process.argv[2] === 'send' && !bad.length) {
  const all = Object.fromEntries(Object.entries(Q).map(([k, q]) => [k, q.o[0]]));
  let r;
  // 決まりを入れてすぐは、前の決まりが残っていることがあるので、しばらくやり直す
  for (let i = 0; i < 8; i++) {
    if (i) await new Promise(ok => setTimeout(ok, 15000));
    r = await fetch(COMMIT, { method: 'POST', body: toBody(toDoc({ ...full, ...all }, 'kakunin'), 'joincheck/daily'), signal: AbortSignal.timeout(20000) }).catch(e => ({ status: e.message }));
    if (r.ok) break;
  }
  if (!r.ok) bad.push(`Firestore が、登録を受け付けません（${r.status}）`);
  // 読めてはいけない
  const s = await fetch(COMMIT.replace(':commit', '/join?pageSize=1'), { signal: AbortSignal.timeout(20000) });
  if (s.status !== 403) bad.push(`登録の一覧が、外から読める形になっています（${s.status}）`);
}
if (bad.length) { console.error('先行登録が、届かないおそれがあります。\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`OK: ${Object.keys(Q).length}問の選択肢が、画面、送る所、受ける決まりで同じです（質問の版は ${VERSION}）${process.argv[2] === 'send' ? '。Firestore が受け付け、外からは読めません' : ''}`);
