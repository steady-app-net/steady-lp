// 先行登録の一覧。Google でログインした方のうち、番号を足した運営だけが読める（firestore.rules の owner）。ここに入れる値は、どれも秘密の値ではない。
// 開くと、同じメールアドレスの2回目に印を付け、確かめた日時を残す。人数だけを数える仕事（steady-mvp の scripts/join-counts.mjs）が、その印を見る。
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { GoogleAuthProvider, browserSessionPersistence, deleteUser, getAuth, onAuthStateChanged, setPersistence, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';

const APP = { apiKey: 'AIzaSyDP519pfwoApQPn7mJYGr3u0PMJlcEdQcw', authDomain: 'steady-lp.firebaseapp.com', projectId: 'steady-lp' }; // apiKey は、Firebase に登録したウェブアプリの値
const DB = 'projects/steady-lp/databases/(default)/documents', API = 'https://firestore.googleapis.com/v1/' + DB;
const FIRST = 100; // はじめの100人の特典
const ASKED = { status: 'お相手探しの状況', apps: 'マッチングアプリを使ったこと', tired: '一番疲れたこと', like: '一番ひかれたところ', price: '料金について', talk: '30分ほどのお話', source: 'どこで知ったか', ref: 'リンクの名前', v: '質問の版' };

const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const when = t => new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(t));
let auth, rows = [], find = '', say = ''; // say は、ログアウトしたあとの画面に出す文

async function call(path, body) {
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', credentials: 'omit', headers: { Authorization: 'Bearer ' + await auth.currentUser.getIdToken() }, body: body && JSON.stringify(body) });
  if (!r.ok) throw Object.assign(new Error('Firestore ' + r.status), { status: r.status });
  return r.json();
}

// 書類があるかどうか。無いときだけ false。電波が無い時などは、失敗にする
const has = path => call(path).then(() => true, e => { if (e.status === 404) return false; throw e; });

// 見られない方。お名前とメールアドレスが、ログインの記録に残らないように、その方のアカウントを消してから、ログアウトする。
// 一覧を開ける人が決まるまでは消さない（scripts/setup-kanri.sh が、ログインの記録から、その方の番号を読むため）
async function leave(user) {
  const ready = await has('/joincheck/ready');
  say = ready ? 'このアカウントでは見られません。運営のアカウントでログインしてください。' : 'まだ、一覧を開ける人が決まっていません。このアカウントで開けるようにするには、scripts/setup-kanri.sh を流してください。';
  if (ready) await deleteUser(user).catch(() => {});
  await signOut(auth);
  login(say);
}

// 読む。登録の早い順に並べ、番号を付ける。テストと2回目には付けない。取り消した方の番号は、空いたまま残す
async function load() {
  const all = [];
  for (let page = ''; ;) {
    const j = await call(`/join?pageSize=300${page && '&pageToken=' + encodeURIComponent(page)}`);
    for (const d of j.documents || []) all.push({ key: d.name, at: d.fields.at.timestampValue, ...Object.fromEntries(Object.entries(d.fields).filter(([k]) => k !== 'at').map(([k, v]) => [k, v.stringValue ?? v.booleanValue])) });
    if (!(page = j.nextPageToken)) break;
  }
  all.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.key < b.key ? -1 : 1));
  const met = new Set(), put = [];
  let no = 0;
  for (const r of all) {
    if (r.test) continue;
    if (r.mail) {
      const m = r.mail.toLowerCase(), mark = met.has(m) ? 'dup' : 'ok';
      met.add(m);
      if (r.mark !== mark) { r.mark = mark; put.push({ update: { name: r.key, fields: { mark: { stringValue: mark } } }, updateMask: { fieldPaths: ['mark'] }, currentDocument: { exists: true } }); }
    }
    if (r.mark !== 'dup') r.no = ++no;
  }
  for (let i = 0; i < put.length; i += 400) await call(':commit', { writes: put.slice(i, i + 400) });
  await call(':commit', { writes: [{ update: { name: DB + '/joincheck/seen', fields: {} }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }] });
  rows = all;
}

// 取り消す。お名前、メールアドレス、答えを消し、日時と印だけを残す（あとの方の番号が変わらないように）。同じメールアドレスの2回目からも、一緒に消す
async function cancel(r) {
  const m = r.mail.toLowerCase();
  await call(':commit', { writes: rows.filter(x => x === r || (x.mail || '').toLowerCase() === m).map(x => ({ update: { name: x.key, fields: { at: { timestampValue: x.at }, mark: { stringValue: x === r ? 'cancel' : 'dup' } } }, currentDocument: { exists: true } })) });
  await load();
}

const live = () => rows.filter(r => r.mark === 'ok' && !r.test);
const hit = r => !find || `${r.name} ${r.mail}`.toLowerCase().includes(find.toLowerCase());
const item = r => (r.mark === 'cancel' && !r.test
  ? `<li class="gone"><span>${r.no}</span><span>取り消した方（${when(r.at)} に登録）</span></li>`
  : `<li><details data-key="${esc(r.key)}"><summary><span class="no">${r.no || ''}</span><span class="who">${esc(r.name)}</span><span class="in">${esc(r.mail)}<br>${esc(r.gender)}、${esc(r.age)}、${esc(r.area)}<br>${when(r.at)}</span></summary>
    <div class="more"><dl>${Object.entries(ASKED).map(([k, t]) => `<div><dt>${t}</dt><dd>${esc(r[k] ?? '答えていません')}</dd></div>`).join('')}</dl>${r.no ? '<button class="small" type="button" data-cancel>登録を取り消す</button>' : ''}</div></details></li>`);

function list() {
  const main = rows.filter(r => r.no && (r.mark === 'cancel' ? !find : hit(r))).reverse(), rest = rows.filter(r => !r.no && r.mail && hit(r)).reverse();
  document.getElementById('list').innerHTML = (main.length ? `<ul class="list">${main.map(item).join('')}</ul>` : `<p class="none">${find ? '見つかりませんでした。' : '登録した方は、まだいません。'}</p>`)
    + (rest.length ? `<h2>人数に入れていない登録</h2><p class="sub">お名前が「テスト」で始まる登録と、同じメールアドレスの2回目です。</p><ul class="list">${rest.map(item).join('')}</ul>` : '');
}

function draw() {
  const a = live(), of = g => a.filter(r => r.gender === g).length, last = rows.reduce((n, r) => Math.max(n, r.no || 0), 0);
  app.innerHTML = `<div class="head"><h1>先行登録の一覧</h1><button class="small" type="button" data-out>ログアウト</button></div>
    <div class="nums"><div><b>${a.length}</b><span>登録した方</span></div><div><b>${of('女性')}</b><span>女性</span></div><div><b>${of('男性')}</b><span>男性</span></div><div><b>${Math.max(0, FIRST - last)}</b><span>はじめの100人の残り</span></div></div>
    <div class="tools"><input type="search" placeholder="お名前、メールで探す" aria-label="お名前かメールアドレスで探す" value="${esc(find)}"><button class="small" type="button" data-csv>CSVで保存</button></div>
    <div id="msg" role="alert"></div><div id="list"></div>`;
  app.querySelector('input').addEventListener('input', e => { find = e.target.value.trim(); list(); });
  list();
}

// 表計算で開いた時に、式として動かないようにする
const cell = v => { const s = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`; };
function csv() {
  const head = ['番号', 'はじめの100人', '登録した日時', 'お名前', 'メールアドレス', '性別', '年齢', 'お住まい', ...Object.values(ASKED)];
  const text = [head, ...live().map(r => [r.no, r.no <= FIRST ? '対象' : '', when(r.at), r.name, r.mail, r.gender, r.age, r.area, ...Object.keys(ASKED).map(k => r[k])])].map(l => l.map(cell).join(',')).join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' })), download: `steady-touroku-${new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)}.csv` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

const wrong = t => { const m = document.getElementById('msg'); if (m) m.innerHTML = `<p class="err">${t}</p>`; };
const login = (note = '') => { app.innerHTML = `<div class="login"><h1>先行登録の一覧</h1><p class="sub">運営だけが見られる画面です。</p>${auth ? '<button class="btn pri" type="button" data-in>Googleでログイン</button>' : ''}<div id="msg" role="alert">${note && `<p class="err">${note}</p>`}</div></div>`; };

app.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const box = b.closest('details'), r = box && rows.find(x => x.key === box.dataset.key);
  if ('in' in b.dataset) { say = ''; signInWithPopup(auth, new GoogleAuthProvider()).catch(() => wrong('ログインできませんでした。もう一度押してください。')); } else if ('out' in b.dataset) { rows = []; find = ''; signOut(auth); }
  else if ('csv' in b.dataset) csv();
  else if ('cancel' in b.dataset) b.outerHTML = `<div class="ask"><p>${esc(r.name)}さんのお名前、メールアドレス、答えを消します。消したものは、元に戻せません。</p><div><button class="small yes" type="button" data-yes>消して、取り消す</button><button class="small" type="button" data-no>戻る</button></div></div>`;
  else if ('no' in b.dataset) b.closest('.ask').outerHTML = '<button class="small" type="button" data-cancel>登録を取り消す</button>';
  else if ('yes' in b.dataset) {
    b.closest('.ask').querySelectorAll('button').forEach(x => { x.disabled = true; });
    try { await cancel(r); draw(); } catch { draw(); wrong('取り消せませんでした。画面を開き直して、もう一度お試しください。'); }
  }
});

if (!APP.apiKey) login('ログインの用意が、まだ終わっていません。');
else {
  auth = getAuth(initializeApp(APP));
  await setPersistence(auth, browserSessionPersistence); // ブラウザのタブを閉じると、ログアウトする
  onAuthStateChanged(auth, async user => {
    if (!user) return login(say);
    app.innerHTML = '<p class="wait">読み込んでいます。</p>';
    try {
      if (!await has('/admin/' + user.uid)) return await leave(user);
      await load(); draw();
    } catch { draw(); wrong('一覧を読めませんでした。電波を確かめて、開き直してください。'); }
  });
}
