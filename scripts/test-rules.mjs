// 開いた回数と先行登録の決まり（firestore.rules）が、書いてあるとおりに動くかを、手元の Firestore で確かめる。本物には何も送らない。
//   npx firebase-tools@16.0.1 emulators:exec --only firestore --project steady-lp 'node scripts/test-rules.mjs'
import { Q, VERSION, toBody, toDoc } from '../public/assets/send.js';

const host = process.env.FIRESTORE_EMULATOR_HOST;
if (!host) { console.error('手元の Firestore の中で流してください（上の書き方）。'); process.exit(1); }
const DB = 'projects/steady-lp/databases/(default)/documents', url = `http://${host}/v1/${DB}`;
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
// 手元の Firestore だけで通る、ログインの形
const login = (uid, provider = 'google.com') => ({ Authorization: `Bearer ${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, aud: 'steady-lp', iss: 'https://securetoken.google.com/steady-lp', iat: 1, exp: 4102444800, firebase: { sign_in_provider: provider, identities: {} } })}.` });
const OWNER = login('unei');
const commit = async (writes, headers = {}) => (await fetch(`${url}:commit`, { method: 'POST', headers, body: typeof writes === 'string' ? writes : JSON.stringify({ writes }) })).status;
const get = async (path, headers = {}) => { const r = await fetch(`${url}/${path}`, { headers }); return { s: r.status, j: await r.json() }; };

let n = 0; const bad = [];
const is = (t, got, want) => { n++; if (got !== want) bad.push(`${t}: ${want} のはずが ${got}`); };
const person = { email: 'hana@example.com', name: 'はな', gender: '女性', age: '28〜30歳', area: '東京23区', adult: true, agree: true };
let c = 0; const id = () => 'a'.repeat(18) + 'abcdefghijklmnopqrstuvwxyz234567'[c >> 5] + 'abcdefghijklmnopqrstuvwxyz234567'[c++ & 31];
const put = (d, path = 'join/' + id(), h) => commit(toBody(d, path), h);
const base = toDoc(person);
is('番号を足す前は、運営も読めない', (await get('join', OWNER)).s, 403);
is('運営の番号を、外から足す', await commit([{ update: { name: `${DB}/admin/unei`, fields: {} } }], OWNER), 403);
is('運営の番号を、管理の画面から足す', await commit([{ update: { name: `${DB}/admin/unei`, fields: {} } }], { Authorization: 'Bearer owner' }), 200);

// 送れる形
is('いちばん短い登録', await put(base), 200);
is('全部に答えた登録', await put(toDoc({ ...person, ...Object.fromEntries(Object.entries(Q).map(([k, q]) => [k, q.o.at(-1)])) }, 'ig-post_col2-end')), 200);
for (const [k, q] of Object.entries(Q)) for (const o of q.o) is(`${k}「${o}」`, await put(toDoc({ ...person, [k]: o })), 200);
is('確かめるための登録', await put(toDoc({ ...person, name: 'テスト 1回目' })), 200);
is('同じメールの2回目（登録済みかどうかが分からない）', await put(base), 200);

// 送れない形
for (const k of ['day', 'v', 'name', 'mail', 'adult', 'agree', 'gender', 'age', 'area']) { const d = { ...base }; delete d[k]; is(`${k} が無い`, await put(d), 403); }
for (const [t, x] of Object.entries({
  '選択肢に無い性別': { gender: '猫' }, '選択肢に無い料金の答え': { price: '安い' }, '知らない欄': { memo: 'あ' }, '長いお名前': { name: 'あ'.repeat(61) }, '空のお名前': { name: '' },
  'メールの形でない': { mail: 'hana' }, 'メールにタグ': { mail: '<b>@example.com' }, '長いメール': { mail: 'a'.repeat(195) + '@example.com' }, '長いリンクの名前': { ref: 'a'.repeat(41) }, 'リンクの名前に日本語': { ref: 'はな' },
  '運営の印': { mark: 'ok' }, 'テストでないのに、テストの印': { test: true }, 'おかしな版': { v: '1' }, '前の日': { day: '2026-12-01' },
})) is(t, await put({ ...base, ...x }), 403);
is('テストの印が無いテスト', await put({ ...base, name: 'テスト' }), 403);
is('短い番号', await put(base, 'join/abc'), 403);
is('ほかの場所', await put(base, 'other/' + id()), 403);
{ const w = JSON.parse(toBody(base, 'join/' + id())); delete w.writes[0].updateTransforms; w.writes[0].update.fields.at = { timestampValue: '2026-12-01T00:00:00Z' }; is('日時を自分で決める', await commit(w.writes), 403); }

// もう一度送る、読む、変える、消す
const one = 'join/' + id(), name = `${DB}/${one}`;
is('1回目', await put(base, one), 200);
is('同じ答えを、もう一度', await put(base, one), 200);
is('同じ番号で、違う答え', await put({ ...base, name: 'たろう' }, one), 403);
is('外から消す', await commit([{ delete: name }]), 403);
for (const [t, h] of Object.entries({ 'ログインしていない方': {}, 'ほかの方': login('hoka'), 'ほかの入り方': login('unei', 'password') })) {
  is(`${t}が、一覧を読む`, (await get('join', h)).s, 403);
  is(`${t}が、1件を読む`, (await get(one, h)).s, 403);
  is(`${t}が、取り消す`, await commit([{ update: { name, fields: { mark: { stringValue: 'cancel' } } }, updateMask: { fieldPaths: ['mark'] } }], h), 403);
  is(`${t}が、最後に確かめた日時を読む`, (await get('joincheck/seen', h)).s, 403);
}

// 運営
const all = await get('join?pageSize=300', OWNER), doc = all.j.documents?.find(d => d.name === name);
is('運営が、一覧を読む', all.s, 200); is('運営に、お名前が見える', doc?.fields.name.stringValue, 'はな'); is('版が入る', doc?.fields.v.stringValue, VERSION);
const mark = (m, h = OWNER) => commit([{ update: { name, fields: { mark: { stringValue: m } } }, updateMask: { fieldPaths: ['mark'] }, currentDocument: { exists: true } }], h);
is('確かめた印', await mark('ok'), 200); is('2回目の印', await mark('dup'), 200); is('知らない印', await mark('hoka'), 403);
is('運営が、お名前を変える', await commit([{ update: { name, fields: { name: { stringValue: 'たろう' } } }, updateMask: { fieldPaths: ['name'] } }], OWNER), 403);
const cancel = at => commit([{ update: { name, fields: { at, mark: { stringValue: 'cancel' } } }, currentDocument: { exists: true } }], OWNER);
is('日時を変えて取り消す', await cancel({ timestampValue: '2026-12-01T00:00:00Z' }), 403);
is('取り消す', await cancel(doc.fields.at), 200);
is('残るのは、日時と印だけ', Object.keys((await get(one, OWNER)).j.fields).sort().join(), 'at,mark');
is('運営が、まるごと消す', await commit([{ delete: name }], OWNER), 403);
const seen = [{ update: { name: `${DB}/joincheck/seen`, fields: {} }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }];
is('確かめた日時を残す', await commit(seen, OWNER), 200); is('外から、確かめた日時を残す', await commit(seen), 403);

// 毎朝の確かめ
is('確かめる場所に送る', await put(toDoc({ ...person, name: 'テスト' }), 'joincheck/daily'), 200);
is('確かめる場所に、もう一度送る', await put(toDoc({ ...person, name: 'テスト 2' }), 'joincheck/daily'), 200);
is('確かめる場所を読む', (await get('joincheck/daily')).s, 403);
is('確かめる場所に、本当のお名前で送る', await put(base, 'joincheck/daily'), 403);

// 一覧を開ける人
is('自分の番号があるか', (await get('admin/unei', OWNER)).s, 200); is('番号が無い方の、自分の番号', (await get('admin/hoka', login('hoka'))).s, 404);
is('ほかの方が、運営の番号を読む', (await get('admin/unei', login('hoka'))).s, 403); is('外から、運営の番号を読む', (await get('admin/unei')).s, 403); is('運営が、番号の一覧を読む', (await get('admin', OWNER)).s, 403);
is('一覧を開ける人が決まる前', (await get('joincheck/ready', login('hoka'))).s, 404);
const ready = [{ update: { name: `${DB}/joincheck/ready`, fields: {} } }];
is('決まったことを、外から書く', await commit(ready), 403); is('決まったことを、運営が画面から書く', await commit(ready, OWNER), 403);
is('決まったことを、管理の画面から書く', await commit(ready, { Authorization: 'Bearer owner' }), 200); is('決まったあと', (await get('joincheck/ready', login('hoka'))).s, 200);

// 開いた回数
const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), old = new Date(Date.now() - 48 * 3600e3).toISOString().slice(0, 10);
const open = (id, v = '1') => commit([{ transform: { document: `${DB}/open/${id}`, fieldTransforms: [{ fieldPath: 'n', increment: { integerValue: v } }] } }]);
is('開いた回数、1回目', await open(`${day}_join_none`), 200); is('開いた回数、2回目', await open(`${day}_join_none`), 200);
is('まとめて2回', await open(`${day}_join_none`, '2'), 403); is('前の日', await open(`${old}_join_none`), 403); is('知らないページ', await open(`${day}_hoka_none`), 403);
is('開いた回数を読む', (await get(`open/${day}_join_none`)).s, 403);

if (bad.length) { console.error(`${n}個のうち、${bad.length}個が違います。\n- ${bad.join('\n- ')}`); process.exit(1); }
console.log(`OK: 決まりの ${n}個が、書いてあるとおりに動きます`);
