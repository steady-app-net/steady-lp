// どのリンクから来たかを覚えて、先行登録の画面まで運ぶ（/go/ig-profile や ?ref=ig-profile など）。
// /go/（名前）では、LP（index.html）がそのまま出る（firebase.json の rewrites）。名前を覚えたら、アドレスを / に直す。
// このタブを開いているあいだだけ覚え、Cookie は使わない。
(() => {
  const clean = v => (v || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  const q = new URLSearchParams(location.search);
  const go = location.pathname.match(/^\/go\/([^/]+)/)?.[1];
  let ref = clean(go || q.get('ref') || q.get('utm_source'));
  try { if (ref) sessionStorage.setItem('steady-ref', ref); else ref = clean(sessionStorage.getItem('steady-ref')); } catch { /* 保存できない端末では、URL だけで運ぶ */ }
  if (/^\/go(\/|$)/.test(location.pathname)) history.replaceState(null, '', '/' + location.hash);
  window.STEADY_REF = ref;
  if (ref) document.querySelectorAll('a[data-join]').forEach(a => { a.href = '/join/?ref=' + ref; });
})();
