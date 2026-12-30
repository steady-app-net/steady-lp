// 先行登録。4画面（あなたのこと → 相手探し → Steadyのこと → 連絡先）。
// 答えは send.js が Firebase に送る。
// 選択肢の文字は、send.js の Q と firestore.rules と同じにしておくこと（違うと送れない）。
// 文の中の | は、折り返してよい所の印（iPhone は文節での折り返しにまだ対応していないため）。画面にも、送る答えにも出ない。
// 質問に d を書くと、質問のすぐ下に、短い説明が小さく出る（書かなければ、何も出ない）。
// 質問に n を書くと、その答えを選んだ時だけ、選択肢のすぐ下に説明が出る。1つの文を、1つの段落にする。
import { mailFix, mailOk, submit } from './send.js';
const REF = window.STEADY_REF || '';
const PAGES = [
  { h: 'あなたのことを<br>教えてください', q: [
    { k: 'gender', t: '性別', d: 'はじめは、|女性と|男性の|ご紹介だけを|行う|予定です。', c: 'c3', must: true, o: ['女性', '男性', 'その他'] },
    { k: 'age', t: '年齢', c: 'c2', must: true, o: ['27歳以下', '28〜30歳', '31〜34歳', '35〜38歳', '39歳以上'] },
    { k: 'area', t: 'お住まい', c: 'c2', must: true, o: ['東京23区', '東京都|（23区以外）', '神奈川県', '埼玉県', '千葉県', 'その他'],
      n: { その他: ['はじめは、|東京・|神奈川・|埼玉・|千葉で|会える方から|ご紹介します。', '会いに|行くのが|難しい方には、|お住まいの|地域で|始めることが|決まったら、|メールで|お知らせします。'] } }] },
  { h: '相手探しのことを<br>聞かせてください', skip: true, q: [
    { k: 'status', t: '今の|お相手探しの|状況に、一番|近いものは|どれですか？', o: ['真剣に探している', 'いい人がいれば会いたい', '今は探していない'] },
    { k: 'apps', t: 'マッチングアプリを|使ったことは|ありますか？', c: 'c2', o: ['今|使っている', '前に|使っていた', '使った|ことがない'] },
    { k: 'tired', t: 'マッチングアプリや|婚活で、一番|疲れたことは|何ですか？', c: 'c2', o: ['相手探し', 'メッセージの|やりとり', '日程の|調整', '会ったら|考えが|違った', '写真や|条件で|判断される'] }] },
  { h: 'Steady のことを<br>聞かせてください', skip: true, q: [
    { k: 'like', t: 'Steady で|一番|ひかれた|ところは|どこですか？', o: ['Steady が相手を選んでくれる', '価値観を先に伝えられる', '日程の調整がいらない', 'いいねを送らなくていい', '会ったあとの振り返りがある'] },
    { k: 'price', t: '料金は、入会時に|2,000円、会う日が|決まった|ご紹介1回につき|4,000円の|予定です。どう感じますか？', d: 'ご自分が|見送ったときは2,000円、|お相手だけが見送ったときは0円です。', o: ['この料金なら払ってもよい', '内容しだい', '高いと感じる'] },
    { k: 'talk', t: '30分ほど|オンラインで、お話を|聞かせて|いただけますか？', o: ['はい、協力できます', '今回は見送ります'] },
    // リンクから来た経路が分かっているときは聞かない
    ...(REF ? [] : [{ k: 'source', t: 'Steady をどこで知りましたか？', c: 'c2', o: ['Instagram', 'X', 'TikTok', 'YouTube', '知人から', '検索'] }])] },
  { h: 'ご案内の届け先を<br>教えてください', contact: true, q: [] },
];
const A = {};
let page = 0, sending = false;
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ready = (n = page) => {
  const P = PAGES[n];
  return P.contact ? mailOk(A.email) && !!A.name?.trim() && A.adult && A.agree : P.q.every(q => !q.must || A[q.k]);
};
const show = s => s.replaceAll('|', '<wbr>'), plain = s => s.replaceAll('|', '');
const hint = q => (q.d ? `<p class="hint" id="${q.k}-d">${show(q.d)}</p>` : '');
const note = q => (q.n?.[A[q.k]] || []).map(t => `<p>${show(t)}</p>`).join('');
const opts = q => `<fieldset${q.d ? ` aria-describedby="${q.k}-d"` : ''}><legend>${show(q.t)}</legend>${hint(q)}<div class="opts ${q.c || ''}">${q.o.map(o => `<label class="opt"><input type="radio" name="${q.k}" value="${plain(o)}" ${A[q.k] === plain(o) ? 'checked' : ''}><span class="mk"></span><span>${show(o)}</span></label>`).join('')}</div>${q.n ? `<div class="note" data-note="${q.k}" role="status">${note(q)}</div>` : ''}</fieldset>`;
// 何度押しても送れない時に使うメール。アドレスを押すと、登録に要る答えが入ったメールが開く。届いたら、運営がこの画面から代わりに登録する
const MAIL = 'info@steady-app.net';
const mailTo = () => `mailto:${MAIL}?subject=${encodeURIComponent('Steady の先行登録')}&body=${encodeURIComponent([
  `メールアドレス: ${mailFix(A.email)}`, `お名前: ${A.name.trim()}`, `性別: ${A.gender}`, `年齢: ${A.age}`, `お住まい: ${A.area}`, '',
  '18歳以上で、結婚していません。', 'プライバシーポリシーに同意し、ご案内のメールを受け取ります。'].join('\r\n'))}`;
const contact = () => `
  <label class="field"><span class="lb">メールアドレス</span><input class="in" type="email" name="email" inputmode="email" autocomplete="email" placeholder="you@example.com" maxlength="200" aria-describedby="mail-err" value="${esc(A.email)}"></label>
  <div id="mail-err" role="alert"></div>
  <label class="field"><span class="lb">お名前（ニックネームでも可）</span><input class="in" type="text" name="name" autocomplete="nickname" maxlength="60" value="${esc(A.name)}"></label>
  <div class="hp" aria-hidden="true"><label>記入しないでください<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="checks">
    <label class="check"><input type="checkbox" name="adult" ${A.adult ? 'checked' : ''}><span>18歳以上で、結婚していません</span></label>
    <label class="check"><input type="checkbox" name="agree" ${A.agree ? 'checked' : ''}><span><a href="/privacy.html" target="_blank" rel="noopener">プライバシーポリシー</a>に<wbr>同意し、ご案内の<wbr>メールを<wbr>受け取ります</span></label>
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
      ${page ? '' : '<p class="pol"><a href="/privacy.html" target="_blank" rel="noopener">プライバシーポリシー</a></p>'}
      ${P.skip && !PAGES[page + 1].contact ? '<button class="skip" type="button">連絡先の入力へ進む</button>' : ''}
      <div class="bar"><button class="btn ${last ? 'go' : 'pri'}" type="submit">${last ? '登録する' : '次へ'}</button></div></form></main>`;
  const f = app.querySelector('form'), b = f.querySelector('.bar .btn');
  const sync = () => { b.disabled = sending || !ready(); };
  // 選んだ答えの説明を出す。下のボタンのうしろに隠れる時だけ、見える所まで画面を送る
  const tell = k => {
    const box = f.querySelector(`[data-note="${k}"]`); if (!box) return;
    box.innerHTML = note(P.q.find(q => q.k === k));
    const over = box.firstChild ? box.getBoundingClientRect().bottom + 16 - f.querySelector('.bar').getBoundingClientRect().top : 0;
    if (over > 0) scrollBy({ top: over, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
  };
  f.addEventListener('input', e => { const t = e.target; A[t.name] = t.type === 'checkbox' ? t.checked : t.value; sync(); tell(t.name); });
  f.addEventListener('submit', e => { e.preventDefault(); if (!ready() || sending) return; last ? send(f, sync) : go(page + 1); });
  // メールアドレスの形が違うときは、入力を終えた所で伝える（「登録する」が薄いままの理由になる）
  const mail = f.querySelector('[name=email]'), mailErr = f.querySelector('#mail-err');
  const tellMail = () => {
    const bad = !!mail.value.trim() && !mailOk(mail.value);
    mail.toggleAttribute('aria-invalid', bad);
    mailErr.innerHTML = bad ? '<p class="err">メールアドレスに<wbr>間違いがないか、<wbr>ご確認ください。</p>' : '';
  };
  mail?.addEventListener('change', () => { mail.value = A.email = mailFix(mail.value); tellMail(); sync(); });
  mail?.addEventListener('input', () => { if (mailErr.firstChild && mailOk(mail.value)) tellMail(); });
  app.querySelector('.back')?.addEventListener('click', () => history.back());
  app.querySelector('.skip')?.addEventListener('click', () => go(PAGES.length - 1));
  sync(); scrollTo(0, 0);
}
// d は、この画面を開いてから「次へ」で進んだ回数。答えが消えたあとに、1枚目までまとめて戻るために覚えておく
const depth = () => history.state?.d ?? 0;
function go(n) { page = n; history.pushState({ page, d: depth() + 1 }, ''); draw(); app.querySelector('h1').focus({ preventScroll: true }); }
// 戻る、進む。前の画面の答えがそろっていないとき（登録を終えたあとに戻ったときなど）は、そろっていない画面から始める
addEventListener('popstate', e => {
  if (sending) return;
  const to = e.state?.page ?? 0, d = e.state?.d ?? 0, gap = PAGES.findIndex((_, n) => !ready(n));
  // 答えが消えているのに途中の画面へ戻ったときは、1枚目までまとめて戻る。「戻る」を何度押しても同じ画面、にしないため
  if (gap >= 0 && gap < to && d > 0) { history.go(-d); return; }
  page = gap < 0 ? to : Math.min(to, gap);
  if (page !== to) history.replaceState({ page, d }, '');
  draw();
});

async function send(f, sync) {
  sending = true; sync();
  const b = f.querySelector('.bar .btn'), msg = f.querySelector('.msg');
  b.textContent = '送っています'; msg.innerHTML = '';
  try {
    await submit(A, REF);
    sending = false; done();
  } catch {
    sending = false; b.textContent = '登録する'; sync();
    msg.innerHTML = `<p class="err">うまく送れませんでした。もう一度<wbr>「登録する」&#8288;を<wbr>押してください。続くときは、メールでも<wbr>登録できます。<a href="${esc(mailTo())}">${MAIL}</a>&nbsp;を押すと、<wbr>お名前や年齢などが<wbr>入ったメールが<wbr>開きます。そのまま<wbr>送ってください。</p>`;
    // この案内が出たあとに直した答えも入るように、メールの中身は、押した時に作り直す
    msg.querySelector('a').addEventListener('click', e => { e.currentTarget.href = mailTo(); });
    msg.scrollIntoView({ block: 'center' });
  }
}
function done() {
  history.replaceState({ page: 0, d: depth() }, '');
  const mail = esc(mailFix(A.email)), far = A.area === 'その他'; // 首都圏以外の方には、お住まいの地域で始める時にもお知らせする
  for (const k of Object.keys(A)) delete A[k];
  app.innerHTML = `<main class="done"><svg class="bow" width="134" height="105" viewBox="0 0 161 126" aria-hidden="true"><g transform="translate(-19.5 -30.5)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="13"><path pathLength="1" stroke="#f0527f" d="M100 80 C82 48, 34 38, 34 66 C34 94, 78 96, 100 80"/><path pathLength="1" stroke="#4fb6e6" d="M100 80 C118 48, 166 38, 166 66 C166 94, 122 96, 100 80"/><path pathLength="1" stroke="#f0527f" d="M100 82 C90 102, 76 124, 64 142"/><path pathLength="1" stroke="#4fb6e6" d="M100 82 C110 102, 124 124, 136 142"/></g></svg>
    <h1 tabindex="-1">ご登録ありがとうございます</h1><p>${far ? 'サービスが始まるときや、<br>お住まいの地域で始めることが<br>決まったときに、' : 'サービスが始まるときに、'}<br><b>${mail}</b>&nbsp;に<br>ご案内をお送りします。</p><a class="btn ghost" href="/">トップへ戻る</a></main>`;
  scrollTo(0, 0); app.querySelector('h1').focus({ preventScroll: true });
}
history.replaceState({ page: 0, d: depth() }, '');
draw();
