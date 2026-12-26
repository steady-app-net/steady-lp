// ページを開いた回数を、1つ足す。残すのは「日付、ページ、どのリンクから来たか」の3つごとの回数だけ。
// Cookie は使わない。だれが開いたかが分かるものは、送らない。同じタブで読み直した時は、数えない。
// 数えられなくても、ページはいつもどおり動く。足せるのは「今日の回数を1つ増やす」ことだけで、読むことはできない（firestore.rules）。
(() => {
  if (location.hostname !== 'steady-app.net' || navigator.webdriver) return; // 手元や、確かめの道具で開いた分は数えない
  const page = document.currentScript.dataset.page, key = 'steady-open-' + page, db = 'projects/steady-lp/databases/(default)/documents';
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch { return; } // 覚えられない端末では、読み直しと見分けられないので数えない
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 日本の日付
  const send = () => fetch(`https://firestore.googleapis.com/v1/${db}:commit`, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
    body: JSON.stringify({ writes: [{ transform: { document: `${db}/open/${day}_${page}_${window.STEADY_REF || 'none'}`, fieldTransforms: [{ fieldPath: 'n', increment: { integerValue: '1' } }] } }] }) }).catch(() => {});
  if (document.readyState === 'complete') send(); else addEventListener('load', send, { once: true });
})();
