// 先行登録の答えを、ブラウザから Firebase の Firestore（東京）に直接送る。間に入るサーバーは無い。
// 外からできるのは「新しい登録を1件足す」ことだけで、読むことはできない（firestore.rules）。読めるのは、運営がログインした /kanri/ の画面だけ。
// 選択肢は、join.js の画面と firestore.rules と同じにしておくこと。違いは scripts/check-join.mjs が見つける（毎朝と、公開の前に動く）。
export const VERSION = '2026-12-30'; // 質問の版。問いや選択肢の文を直した日に替える。どの質問を直したかは、steady-mvp の scripts/join-counts.mjs に残す
// must は、答えが要るもの
export const Q = {
  gender: { must: true, o: ['女性', '男性', 'その他'] },
  age: { must: true, o: ['27歳以下', '28〜30歳', '31〜34歳', '35〜38歳', '39歳以上'] },
  area: { must: true, o: ['東京23区', '東京都（23区以外）', '神奈川県', '埼玉県', '千葉県', 'その他'] },
  status: { o: ['真剣に探している', 'いい人がいれば会いたい', '今は探していない'] },
  apps: { o: ['今使っている', '前に使っていた', '使ったことがない'] },
  tired: { o: ['相手探し', 'メッセージのやりとり', '日程の調整', '会ったら考えが違った', '写真や条件で判断される'] },
  like: { o: ['Steady が相手を選んでくれる', '価値観を先に伝えられる', '日程の調整がいらない', 'いいねを送らなくていい', '会ったあとの振り返りがある'] },
  price: { o: ['この料金なら払ってもよい', '内容しだい', '高いと感じる'] },
  talk: { o: ['はい、協力できます', '今回は見送ります'] },
  source: { o: ['Instagram', 'X', 'TikTok', 'YouTube', '知人から', '検索'] },
};

const text = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n).trim() : '');
// メールアドレスを、送る形にそろえる。全角の文字は半角にし、間に入った空白は取る
export const mailFix = v => text(v, 200).normalize('NFKC').replace(/\s/g, '');
// 形が確かなものだけを通す（@の前は、点で始まる、点で終わる、点が続くものを通さない。@の後は、英数字の名前を点でつないだ形だけ）
export const mailOk = v => {
  const m = mailFix(v);
  return m.length <= 200 && /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(m);
};

// 答えを、しまう形にする。足りない答えがあれば null
export function toDoc(b, ref = '') {
  const mail = mailFix(b.email), name = text(b.name, 60);
  if (!mailOk(mail) || !name || b.adult !== true || b.agree !== true) return null;
  const d = { day: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), v: VERSION, name, mail, adult: true, agree: true }; // day は、日本の日付（日ごとの人数を数えるため）
  for (const [k, q] of Object.entries(Q)) {
    if (q.o.includes(b[k])) d[k] = b[k];
    else if (q.must) return null;
  }
  if (/^[a-z0-9_-]{1,40}$/.test(ref)) d.ref = ref; // どのリンクから来たか
  if (name.startsWith('テスト')) d.test = true; // 届くかを確かめるための登録。人数に入れない
  return d;
}

const DB = 'projects/steady-lp/databases/(default)/documents';
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), n => 'abcdefghijklmnopqrstuvwxyz234567'[n % 32]).join('');
// 送る形。日時は、届いた時に Firestore が入れる
export const toBody = (d, path) => JSON.stringify({ writes: [{
  update: { name: `${DB}/${path}`, fields: Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v === true ? { booleanValue: true } : { stringValue: v }])) },
  updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }] });
export const COMMIT = `https://firestore.googleapis.com/v1/${DB}:commit`;

// 送れなかったあとに、同じ答えでもう一度押した時は、同じ番号で送る。1回目が届いていても、2件にならない
let last = { key: '', id: '' };
// 公開しているアドレスのほかで開いた画面（手元や、確かめる時）からは、確かめる場所に送る。登録にはならず、お名前が「テスト」で始まるものだけが通る
const path = id => (/^((www\.)?steady-app\.net|steady-lp\.(web\.app|firebaseapp\.com))$/.test(location.hostname) ? 'join/' + id : 'joincheck/daily');

// 送る。電波が無い、つながらない、20秒待っても返事が無い、受け付けられなかった、のどれでも失敗になる
export async function submit(b, ref) {
  if (b.website) return; // 人には見えない欄が埋まっている＝機械の送信。受けたふりをして捨てる
  const d = toDoc(b, ref);
  if (!d) throw new Error('答えが足りません');
  const key = JSON.stringify(d);
  if (last.key !== key) last = { key, id: newId() };
  const r = await fetch(COMMIT, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', body: toBody(d, path(last.id)), signal: AbortSignal.timeout?.(20000) });
  if (!r.ok) throw new Error('受け付けられませんでした ' + r.status);
  last = { key: '', id: '' };
}
