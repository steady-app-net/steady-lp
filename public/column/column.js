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


// SNS などのリンク（?ref=ig-post のような形）から来たときは、どこから来たかを、先行登録の画面まで運ぶ。
// このタブを開いているあいだだけ覚え、Cookie は使わない。
const q = new URLSearchParams(location.search);
let from = q.get('ref') || q.get('utm_source') || '';
try { if (from) sessionStorage.setItem('steady-ref', from); else from = sessionStorage.getItem('steady-ref') || ''; } catch { /* 保存できない端末では、このページだけで運ぶ */ }
from = from.toLowerCase().replace(/[^a-z0-9_-]/g, '').split('_col')[0].slice(0, 26);
window.STEADY_REF = from; // 開いた回数を数える時の名前（/assets/count.js）
if (from && !from.startsWith('col')) $$('a[href*="?ref=col"]').forEach(a => { a.href = a.getAttribute('href').replace('?ref=', `?ref=${from}_`); });
