// 先行登録の受け口。答えを確かめて、Google フォーム「Steady 先行登録（所要2分）」に送る（回答シートに1行増える）。
// 問いの番号（entry.〜）はフォームのページから題名で探すので、フォームの題名を変えたら下の Q も直す。
const FORM = process.env.STEADY_FORM_BASE || 'https://docs.google.com/forms/d/e/1FAIpQLSd4VJaqeiobR5chhTn4zLf7Yb9ho35Qh_Tz_t3ZA-iA3ZGprQ';
const AGREE = 'プライバシーポリシーを読み、同意します';
const Q = {
  name: { t: 'お名前' },
  gender: { t: '性別', must: true, o: ['女性', '男性', 'その他'] },
  age: { t: '年齢', must: true, o: ['27歳以下', '28〜30歳', '31〜34歳', '35〜38歳', '39歳以上'] },
  area: { t: 'お住まい', must: true, o: ['東京23区', '東京都（23区以外）', '神奈川県', '埼玉県', '千葉県', 'その他'] },
  source: { t: 'Steady をどこで知りましたか', o: ['Instagram', 'X', 'TikTok', 'YouTube', '知人から', '検索'] },
  status: { t: '今のお相手探しの状況に', o: ['真剣に探している', 'いい人がいれば会いたい', '今は探していない'] },
  apps: { t: 'マッチングアプリを使ったことは', o: ['今使っている', '前に使っていた', '使ったことがない'] },
  tired: { t: 'これまでの出会い方で', o: ['相手探し', 'メッセージのやりとり', '日程の調整', '会ったら考えが違った', '写真や条件で判断される'] },
  like: { t: 'Steady で一番ひかれた', o: ['Steady が相手を選んでくれる', '価値観を先に伝えられる', '日程の調整がいらない', 'いいねを送らなくていい', '会ったあとの振り返りがある'] },
  price: { t: '料金', o: ['この料金なら払ってもよい', '内容しだい', '高いと感じる'] },
  talk: { t: '30分ほどオンラインで', o: ['はい、協力できます', '今回は見送ります'] },
  agree: { t: 'プライバシーポリシーへの同意' },
};
// 画面の選択肢の名前を変えたが、フォームの選択肢は前の名前のままのもの（画面の名前 → フォームの名前）。
// フォームに画面と同じ名前の選択肢があればそれを送り、無ければ前の名前で送る。フォームの選択肢を直したら、ここから消してよい。
const OLD = { like: { 'Steady が相手を選んでくれる': 'AI が相手を選んでくれる' } };
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const text = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');

// 送られてきた答えを確かめる。だめなら null
export function check(b) {
  const a = { email: text(b?.email, 200), name: text(b?.name, 60), ref: text(b?.ref, 40).toLowerCase().replace(/[^a-z0-9_-]/g, '') };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) || !a.name || b.adult !== true || b.agree !== true) return null;
  for (const [k, q] of Object.entries(Q)) {
    if (!q.o) continue;
    if (q.o.includes(b[k])) a[k] = b[k];
    else if (q.must) return null;
  }
  return a;
}
// フォームのページに入っている問いの一覧から、題名 → entry の番号
export function entryIds(html) {
  const m = html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*(\[[\s\S]*?\]);\s*<\/script>/);
  if (!m) throw new Error('フォームの中身を読めません');
  const items = JSON.parse(m[1])[1][1].filter(i => i?.[1] && i?.[4]?.[0]?.[0]);
  const ids = {}, opts = {};
  for (const [k, q] of Object.entries(Q)) {
    const it = items.find(i => i[1].trim().startsWith(q.t));
    if (!it) throw new Error('フォームに問いがありません: ' + q.t);
    ids[k] = it[4][0][0];
    if (q.o) opts[k] = (it[4][0][1] || []).map(o => o?.[0]); // フォームにいまある選択肢
  }
  return Object.assign(ids, { opts });
}
export function toForm(a, ids) {
  const p = new URLSearchParams({ emailAddress: a.email });
  const set = (k, v) => p.set('entry.' + ids[k], v);
  set('name', a.name); set('agree', AGREE);
  const formName = (k, v) => (OLD[k]?.[v] && !ids.opts?.[k]?.includes(v) ? OLD[k][v] : v);
  for (const [k, q] of Object.entries(Q)) if (q.o && a[k]) set(k, formName(k, a[k]));
  // どのリンクから来たかは「どこで知りましたか」の「その他」に ref:〜 と入れる
  if (a.ref) { set('source', '__other_option__'); p.set(`entry.${ids.source}.other_option_response`, 'ref:' + a.ref); }
  return p;
}

let cache = null, cachedAt = 0;
async function ids() {
  if (cache && Date.now() - cachedAt < 10 * 60e3) return cache;
  const r = await fetch(FORM + '/viewform', { headers: { 'accept-language': 'ja' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('viewform ' + r.status);
  cache = entryIds(await r.text()); cachedAt = Date.now();
  return cache;
}

export default async req => {
  if (req.method !== 'POST') return reply(405, { ok: false });
  let b; try { b = await req.json(); } catch { return reply(400, { ok: false }); }
  if (b?.website) return reply(200, { ok: true }); // 人には見えない欄が埋まっている＝機械の送信。受けたふりをして捨てる
  const a = check(b);
  if (!a) return reply(400, { ok: false });
  try {
    const r = await fetch(FORM + '/formResponse', { method: 'POST', body: toForm(a, await ids()), headers: { 'accept-language': 'ja' }, signal: AbortSignal.timeout(8000) });
    const html = await r.text();
    // 受け付けられないと、Google は問いの画面をもう一度返す（入力欄が残る）
    if (!r.ok || /name="entry\.\d+/.test(html)) throw new Error('formResponse ' + r.status);
    return reply(200, { ok: true });
  } catch (e) {
    cache = null;
    console.error('先行登録を送れませんでした:', e.message); // 個人の情報は記録しない
    return reply(502, { ok: false });
  }
};
export const config = { path: '/api/register' };
