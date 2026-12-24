// どのリンクから来たかを覚えて、先行登録の画面まで運ぶ（?ref=ig-profile など。/go/ig-profile も同じ）。
// このタブを開いているあいだだけ覚え、Cookie は使わない。
(() => {
  const clean = v => (v || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  const q = new URLSearchParams(location.search);
  let ref = clean(q.get('ref') || q.get('utm_source'));
  try { if (ref) sessionStorage.setItem('steady-ref', ref); else ref = clean(sessionStorage.getItem('steady-ref')); } catch { /* 保存できない端末では、URL だけで運ぶ */ }
  window.STEADY_REF = ref;
  if (ref) document.querySelectorAll('a[data-join]').forEach(a => { a.href = '/join/?ref=' + ref; });
})();
