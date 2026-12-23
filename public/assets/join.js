// 先行登録。4画面（あなたのこと → 相手探し → Steadyのこと → 連絡先）。
// 答えは /api/register（netlify/functions/register.mjs）が受け取り、Google フォームの回答シートに入れる。
// 選択肢の文字は Google フォームと同じにしておくこと（違うとシートに入らない）。
const REF = window.STEADY_REF || '';
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd4VJaqeiobR5chhTn4zLf7Yb9ho35Qh_Tz_t3ZA-iA3ZGprQ/viewform';
const PAGES = [
  { h: 'あなたのことを<br>教えてください', q: [
    { k: 'gender', t: '性別', c: 'c3', must: true, o: ['女性', '男性', 'その他'] },
    { k: 'age', t: '年齢', c: 'c2', must: true, o: ['27歳以下', '28〜30歳', '31〜34歳', '35〜38歳', '39歳以上'] },
    { k: 'area', t: 'お住まい', c: 'c2', must: true, o: ['東京23区', '東京都（23区以外）', '神奈川県', '埼玉県', '千葉県', 'その他'] }] },
  { h: '相手探しのことを<br>聞かせてください', skip: true, q: [
    { k: 'status', t: '今のお相手探しの状況に、一番近いものはどれですか？', o: ['真剣に探している', 'いい人がいれば会いたい', '今は探していない'] },
    { k: 'apps', t: 'マッチングアプリを使ったことはありますか？', c: 'c2', o: ['今使っている', '前に使っていた', '使ったことがない'] },
    { k: 'tired', t: 'マッチングアプリや婚活で、一番疲れたことは何ですか？', c: 'c2', o: ['相手探し', 'メッセージのやりとり', '日程の調整', '会ったら考えが違った', '写真や条件で判断される'] }] },
  { h: 'Steady のことを<br>聞かせてください', skip: true, q: [
    { k: 'like', t: 'Steady で一番ひかれたところはどこですか？', o: ['Steady が相手を選んでくれる', '価値観を先に伝えられる', '日程の調整がいらない', 'いいねを送らなくていい', '会ったあとの振り返りがある'] },
    { k: 'price', t: '料金は、入会時に3,000円、会う日が決まったご紹介1回につき2,000円の予定です。どう感じますか？', o: ['この料金なら払ってもよい', '内容しだい', '高いと感じる'] },
    { k: 'talk', t: '30分ほどオンラインで、お話を聞かせていただけますか？', o: ['はい、協力できます', '今回は見送ります'] },
    // リンクから来た経路が分かっているときは聞かない
    ...(REF ? [] : [{ k: 'source', t: 'Steady をどこで知りましたか？', c: 'c2', o: ['Instagram', 'X', 'TikTok', 'YouTube', '知人から', '検索'] }])] },
  { h: 'ご案内の届け先を<br>教えてください', contact: true, q: [] },
];
const A = {};
let page = 0, sending = false;
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '');
const ready = () => {
  const P = PAGES[page];
  return P.contact ? mailOk(A.email) && !!A.name?.trim() && A.adult && A.agree : P.q.every(q => !q.must || A[q.k]);
};
const opts = q => `<fieldset><legend>${q.t}</legend><div class="opts ${q.c || ''}">${q.o.map(o => `<label class="opt"><input type="radio" name="${q.k}" value="${o}" ${A[q.k] === o ? 'checked' : ''}><span class="mk"></span><span>${o}</span></label>`).join('')}</div></fieldset>`;
const contact = () => `
  <label class="field"><span class="lb">メールアドレス</span><input class="in" type="email" name="email" inputmode="email" autocomplete="email" placeholder="you@example.com" maxlength="200" value="${esc(A.email)}"></label>
  <label class="field"><span class="lb">お名前（ニックネームでも可）</span><input class="in" type="text" name="name" autocomplete="nickname" maxlength="60" value="${esc(A.name)}"></label>
  <div class="hp" aria-hidden="true"><label>記入しないでください<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="checks">
    <label class="check"><input type="checkbox" name="adult" ${A.adult ? 'checked' : ''}><span>18歳以上で、結婚していません</span></label>
    <label class="check"><input type="checkbox" name="agree" ${A.agree ? 'checked' : ''}><span><a href="/privacy.html" target="_blank" rel="noopener">プライバシーポリシー</a>に同意し、ご案内のメールを受け取ります</span></label>
  </div>`;

function draw() {
  const P = PAGES[page], last = !!P.contact;
  app.innerHTML = `<header class="top">${page
    ? '<button class="back" type="button" aria-label="戻る"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'
    : '<a href="/"><img src="/img/logo.svg" alt="Steady のトップへ"></a>'}<span class="left">${page + 1} / ${PAGES.length}</span></header>
    <div class="prog" aria-hidden="true">${PAGES.map((_, i) => `<i class="${i <= page ? 'on' : ''}"></i>`).join('')}</div>
    <main><h1 tabindex="-1">${P.h}</h1>${P.skip ? '<p class="sub">答えたいものだけ、お答えください。</p>' : ''}
    <form novalidate>${P.q.map(opts).join('')}${last ? contact() : ''}
      <div class="msg" role="alert"></div>
      ${P.skip ? '<button class="skip" type="button">とばして、連絡先へ</button>' : ''}
      <div class="bar"><button class="btn ${last ? 'go' : 'pri'}" type="submit">${last ? '登録する' : '次へ'}</button></div></form></main>`;
  const f = app.querySelector('form'), b = f.querySelector('.bar .btn');
  const sync = () => { b.disabled = sending || !ready(); };
  f.addEventListener('input', e => { const t = e.target; A[t.name] = t.type === 'checkbox' ? t.checked : t.value; sync(); });
  f.addEventListener('submit', e => { e.preventDefault(); if (!ready() || sending) return; last ? send(f, sync) : go(page + 1); });
  app.querySelector('.back')?.addEventListener('click', () => history.back());
  app.querySelector('.skip')?.addEventListener('click', () => go(PAGES.length - 1));
  sync(); scrollTo(0, 0);
}
function go(n) { page = n; history.pushState({ page }, ''); draw(); app.querySelector('h1').focus({ preventScroll: true }); }
addEventListener('popstate', e => { if (sending) return; page = e.state?.page ?? 0; draw(); });

async function send(f, sync) {
  sending = true; sync();
  const b = f.querySelector('.bar .btn'), msg = f.querySelector('.msg');
  b.textContent = '送っています'; msg.innerHTML = '';
  try {
    const r = await fetch('/api/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...A, ref: REF }) });
    if (!r.ok) throw new Error(r.status);
    sending = false; done();
  } catch {
    sending = false; b.textContent = '登録する'; sync();
    msg.innerHTML = `<p class="err">うまく送れませんでした。もう一度「登録する」を押してください。続くときは、<a href="${FORM}" target="_blank" rel="noopener">こちらのフォーム</a>からも登録できます。</p>`;
    msg.scrollIntoView({ block: 'center' });
  }
}
function done() {
  history.replaceState({ page: 0 }, '');
  const mail = esc(A.email);
  for (const k of Object.keys(A)) delete A[k];
  app.innerHTML = `<main class="done"><svg class="bow" width="134" height="105" viewBox="0 0 161 126" aria-hidden="true"><g transform="translate(-19.5 -30.5)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="13"><path pathLength="1" stroke="#f0527f" d="M100 80 C82 48, 34 38, 34 66 C34 94, 78 96, 100 80"/><path pathLength="1" stroke="#4fb6e6" d="M100 80 C118 48, 166 38, 166 66 C166 94, 122 96, 100 80"/><path pathLength="1" stroke="#f0527f" d="M100 82 C90 102, 76 124, 64 142"/><path pathLength="1" stroke="#4fb6e6" d="M100 82 C110 102, 124 124, 136 142"/></g></svg>
    <h1 tabindex="-1">ご登録ありがとうございます</h1><p>サービスが始まるときに、<b>${mail}</b> に<br>ご案内をお送りします。</p><a class="btn ghost" href="/">トップへ戻る</a></main>`;
  scrollTo(0, 0); app.querySelector('h1').focus({ preventScroll: true });
}
history.replaceState({ page: 0 }, '');
draw();
