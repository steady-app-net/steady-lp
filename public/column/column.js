// 記事（/column/）に共通の動き。どの記事でも読み込み、その記事に無いものは何もしない
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const nav = document.getElementById('nav'), bar = document.getElementById('bar');
const paint = () => { nav.classList.toggle('on', !bar || scrollY > innerHeight * .6); if (bar) bar.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
addEventListener('scroll', paint, { passive: true }); paint();

// 画面に入ったら一度だけ動くもの
const once = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(e.target.id === 'pick' ? 'on' : 'in'); once.unobserve(e.target); } }), { threshold: .15 });
$$('.rv, #pick').forEach(el => once.observe(el));

// 閉じている説明の中へのリンクは、開いてから移る
const openTo = () => { const d = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
addEventListener('hashchange', openTo); openTo();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href') === location.hash) openTo(); }));

