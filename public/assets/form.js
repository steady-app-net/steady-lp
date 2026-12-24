// 先行登録の答えを、Google フォーム「Steady 先行登録（所要2分）」に送る（回答シートに1行増える）。
// ブラウザから直接送るので、間に入るサーバーは無い。
// 問いの番号（id）と選択肢は、フォームと同じにしておくこと。違いは scripts/check-form.mjs が見つける（毎朝と、公開の前に動く）。
export const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd4VJaqeiobR5chhTn4zLf7Yb9ho35Qh_Tz_t3ZA-iA3ZGprQ';
export const AGREE = 'プライバシーポリシーを読み、同意します';
// t は、フォームの問いの題名の始まり。must は、答えが要るもの
export const Q = {
  name: { id: 871842235, t: 'お名前', must: true },
  gender: { id: 1926737838, t: '性別', must: true, o: ['女性', '男性', 'その他'] },
  age: { id: 766717255, t: '年齢', must: true, o: ['27歳以下', '28〜30歳', '31〜34歳', '35〜38歳', '39歳以上'] },
  area: { id: 464535079, t: 'お住まい', must: true, o: ['東京23区', '東京都（23区以外）', '神奈川県', '埼玉県', '千葉県', 'その他'] },
  source: { id: 1658954485, t: 'Steady をどこで知りましたか', o: ['Instagram', 'X', 'TikTok', 'YouTube', '知人から', '検索'] },
  status: { id: 957113105, t: '今のお相手探しの状況に', o: ['真剣に探している', 'いい人がいれば会いたい', '今は探していない'] },
  apps: { id: 899339473, t: 'マッチングアプリを使ったことは', o: ['今使っている', '前に使っていた', '使ったことがない'] },
  tired: { id: 371402688, t: 'これまでの出会い方で', o: ['相手探し', 'メッセージのやりとり', '日程の調整', '会ったら考えが違った', '写真や条件で判断される'] },
  like: { id: 833099228, t: 'Steady で一番ひかれた', o: ['Steady が相手を選んでくれる', '価値観を先に伝えられる', '日程の調整がいらない', 'いいねを送らなくていい', '会ったあとの振り返りがある'] },
  price: { id: 658911047, t: '料金', o: ['この料金なら払ってもよい', '内容しだい', '高いと感じる'] },
  talk: { id: 1704286572, t: '30分ほどオンラインで', o: ['はい、協力できます', '今回は見送ります'] },
  agree: { id: 1354618173, t: 'プライバシーポリシーへの同意', must: true },
};
// 画面と名前が違う、フォームの選択肢（画面の名前 → フォームの名前）。フォームの選択肢を画面と同じ名前に直したら、ここから消す
export const FORM_NAME = { like: { 'Steady が相手を選んでくれる': 'AI が相手を選んでくれる' } };
export const formName = (k, v) => FORM_NAME[k]?.[v] ?? v;

const text = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');
// メールアドレスを、送る形にそろえる。全角の文字は半角にし、間に入った空白は取る
export const mailFix = v => text(v, 200).normalize('NFKC').replace(/\s/g, '');
// 形が確かなものだけを通す。フォームに断られても画面では分からないので、厳しめにする
// （@の前は、点で始まる、点で終わる、点が続くものを通さない。@の後は、英数字の名前を点でつないだ形だけ）
export const mailOk = v => {
  const m = mailFix(v);
  return m.length <= 200 && /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(m);
};

// 答えを、フォームに送る形にする。足りない答えがあれば null
export function toForm(b, ref = '') {
  const email = mailFix(b.email), name = text(b.name, 60);
  if (!mailOk(email) || !name || b.adult !== true || b.agree !== true) return null;
  const p = new URLSearchParams({ emailAddress: email });
  const set = (k, v) => p.set('entry.' + Q[k].id, v);
  set('name', name); set('agree', AGREE);
  for (const [k, q] of Object.entries(Q)) {
    if (!q.o) continue;
    if (q.o.includes(b[k])) set(k, formName(k, b[k]));
    else if (q.must) return null;
  }
  // どのリンクから来たかは「どこで知りましたか」の「その他」に ref:〜 と入れる
  if (ref) { set('source', '__other_option__'); p.set(`entry.${Q.source.id}.other_option_response`, 'ref:' + ref); }
  return p;
}

// 送る。電波が無い、つながらない、20秒待っても返事が無いときは失敗になる。
// Google の返事の中身はブラウザからは読めない（no-cors）ので、受け付けられる形かどうかは、送る前に toForm で確かめておく。
export async function submit(b, ref) {
  if (b.website) return; // 人には見えない欄が埋まっている＝機械の送信。受けたふりをして捨てる
  const body = toForm(b, ref);
  if (!body) throw new Error('答えが足りません');
  await fetch(FORM + '/formResponse', { method: 'POST', mode: 'no-cors', credentials: 'omit', body, signal: AbortSignal.timeout?.(20000) });
}
