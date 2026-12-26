// 先行登録のはじめの100人の特典。受付を終える日は、下の true を false に替える。この1か所で、トップページも記事も替わる。
// ページの側: 受付中に出す所に data-first100="open"、終わったあとに出す所に data-first100="closed" と書き、どちらにも hidden を付けておく。
// このファイルが動かない時は、どちらも出ない。
(() => {
  const OPEN = true;
  const now = OPEN ? 'open' : 'closed', d = document;
  d.documentElement.classList.add('first100-' + now);
  const show = () => d.querySelectorAll('[data-first100="' + now + '"]').forEach(e => { e.hidden = false; });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', show); else show();
})();
