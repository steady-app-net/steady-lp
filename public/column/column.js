// 記事（/column/）に共通の動き。どの記事でも読み込み、その記事に無いものは何もしない
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const nav = document.getElementById('nav'), bar = document.getElementById('bar');
const paint = () => { nav.classList.toggle('on', scrollY > innerHeight * .6); if (bar) bar.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
addEventListener('scroll', paint, { passive: true }); paint();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// 画面に入ったら一度だけ動くもの
const once = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(e.target.id === 'pick' ? 'on' : 'in'); once.unobserve(e.target); } }), { threshold: .15 });
$$('.rv, #pick').forEach(el => once.observe(el));

// 絵と動画は、画面に入っているあいだだけ動かす
const live = new IntersectionObserver(es => es.forEach(({ target: t, isIntersecting: on }) => {
  if (t.tagName === 'VIDEO') { if (calm) t.controls = true; else if (on) t.play().catch(() => { t.controls = true; }); else t.pause(); }
  else t.classList.toggle('on', on);
}), { threshold: .35 });
$$('.scene, video').forEach(el => live.observe(el));

// 1本目: 写真が1枚流れるたびに、人数を1つ増やす
const cnt = document.getElementById('cnt');
if (cnt) { let n = 47; $$('.s1 .cd').forEach(c => c.addEventListener('animationiteration', () => { cnt.textContent = n = n > 98 ? 47 : n + 1; })); }

// 閉じている説明の中へのリンクは、開いてから移る
const openTo = () => { const d = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
addEventListener('hashchange', openTo); openTo();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href') === location.hash) openTo(); }));

// コピーのボタン。data-copy に写す文、または写す要素（#id）を書く
$$('[data-copy]').forEach(b => { const label = b.textContent; let t; b.addEventListener('click', async () => {
  const v = b.dataset.copy, text = v.startsWith('#') ? $$('li', document.querySelector(v)).map((e, i) => `${i + 1}. ${e.textContent.trim()}`).join('\n') : v;
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  b.textContent = 'コピーしました'; clearTimeout(t); t = setTimeout(() => { b.textContent = label; }, 2000);
}); });

// 2本目: 話せたことを押すと、数と、次に聞くことが変わる。選んだことは、この画面の外に出さない
const nine = document.getElementById('nine');
if (nine) {
  const B = $$('button', nine), box = document.getElementById('nx'), [num, cap, ask, copy, more] = ['num', 'cap', 'ask', 'copy', 'more'].map(k => box.querySelector(`[data-${k}]`));
  const draw = () => {
    const done = B.filter(b => b.getAttribute('aria-pressed') === 'true').length, next = B.find(b => b.getAttribute('aria-pressed') !== 'true');
    num.textContent = done; box.classList.toggle('all', !next);
    cap.textContent = next ? `次に聞くなら「${next.dataset.t}」` : '9つとも話せています';
    ask.textContent = next ? next.dataset.q : 'お付き合いが始まってからも、ときどき同じことを聞いてみてください。考えは、少しずつ変わります。';
    copy.hidden = more.hidden = !next; if (next) { copy.dataset.copy = next.dataset.q; more.href = '#' + next.dataset.to; }
  };
  B.forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); draw(); }));
  draw();
}
