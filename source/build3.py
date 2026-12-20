import json,sys
I=json.load(open('icons.json',encoding='utf-8'))
LOGO=open('logo_nav.svg',encoding='utf-8').read()
LOGOTAG=open('logo_tag.svg',encoding='utf-8').read()
def ic(k): return I[k]
FONT="'Noto Sans JP','Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic UI','Yu Gothic','Meiryo',sans-serif"
html = r'''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Steady｜大事にしたいことが、重なる人に会える。</title>
<meta name="description" content="写真で選ぶのも、いいねを送るのも、もう終わりにしませんか。最初に20分お話を聞かせていただければ、水曜日に、AIがあなたに合う方をおひとり選んでご紹介します。首都圏から先行登録受付中。">
<meta property="og:title" content="Steady｜大事にしたいことが、重なる人に会える。">
<meta property="og:description" content="写真で選ばない、いいねを送らない。水曜日に、AIがあなたに合う方をおひとりご紹介します。">
<meta property="og:image" content="steady-ogp.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600&family=Noto+Sans+JP:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>
/* 色は白＋ピンク・ブルー。イエロー（--ac）はアクセントだけ */
:root{color-scheme:light;--p:#f0527f;--pt:#d33866;--pl:#ffebf1;--pm:#ffc6d6;--b:#4fb6e6;--bt:#1d7aad;--bl:#e7f6fd;--bm:#bfe6f8;--ac:#ffc93c;--ink:#26262e;--ink2:#4b4b57;--mute:#6b6b78;--line:#ececf1;--page:#f6f6f9;--w:#fff;--jp:FONT}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:72px;scroll-behavior:smooth}
body{margin:0;background:var(--w);color:var(--ink);font:17px/1.85 var(--jp);font-feature-settings:"palt" 0;overflow-x:clip;-webkit-font-smoothing:antialiased}
h1,h2,h3,p{margin:0}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
section{padding:112px 0;position:relative}
/* 見出し：英字ラベル＋日本語、中央揃え */
.hd{text-align:center;margin-bottom:56px}
.hd .en{display:block;font:600 15px/1 'Outfit',sans-serif;letter-spacing:.18em;text-transform:uppercase;background:linear-gradient(90deg,var(--p),var(--b));-webkit-background-clip:text;background-clip:text;color:transparent}
.hd h2{margin-top:16px;font-size:clamp(28px,4vw,42px);line-height:1.45;font-weight:700}
.nw{white-space:nowrap}
h1,h2,h3,.et,.why3 b,.answer{word-break:auto-phrase}
.hd p{margin:18px auto 0;max-width:680px;color:var(--ink2);font-size:18px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:58px;padding:0 34px;border-radius:999px;background:linear-gradient(90deg,var(--pt),#e0607f);color:#fff;font:700 16px/1 var(--jp);text-decoration:none;border:0;box-shadow:0 12px 28px -12px rgba(211,56,102,.6);transition:transform .2s,box-shadow .2s}
.btn:hover{transform:translateY(-2px);box-shadow:0 16px 30px -12px rgba(211,56,102,.7)}
.btn:focus-visible{outline:3px solid var(--b);outline-offset:3px}
.btn .ar{transition:transform .2s}.btn:hover .ar{transform:translateX(4px)}
.btn.o{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
/* nav */
nav{position:fixed;inset:0 0 auto 0;z-index:9;transition:background .3s,box-shadow .3s}
nav.on{background:rgba(255,255,255,.92);backdrop-filter:blur(10px);box-shadow:0 1px 0 var(--line)}
nav .wrap{display:flex;align-items:center;gap:24px;height:72px;max-width:1240px}
nav .brand svg{height:38px;width:auto;display:block}
nav .links{display:flex;gap:26px;margin-left:auto;font-size:14px;font-weight:500}
nav .links a{color:var(--ink);text-decoration:none}
nav .links a:hover{color:var(--pt)}
nav .btn{min-height:44px;padding:0 22px;font-size:14px}
@media(max-width:860px){nav .links{display:none}nav .btn{margin-left:auto}}
/* hero：Onebox のような淡いぼかしと細い線の輪、中央に大きく */
.hero{position:relative;min-height:100svh;display:grid;place-items:center;text-align:center;padding:110px 24px 90px;overflow:hidden;
 background:radial-gradient(42% 46% at 6% 8%,rgba(240,82,127,.20),transparent 70%),radial-gradient(46% 50% at 96% 92%,rgba(79,182,230,.24),transparent 70%),#fff}
.hero:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(38,38,46,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(38,38,46,.035) 1px,transparent 1px);background-size:80px 80px;mask-image:radial-gradient(70% 70% at 50% 50%,#000,transparent)}
/* リボンがヒュッと結ばれて、名前が出る */
.hero .logo .rp,.hero .logo .rb{opacity:0;animation:flyp 1.25s cubic-bezier(.3,.1,.2,1) .1s forwards}
.hero .logo .rb{animation-name:flyb}
@keyframes flyp{0%{opacity:0;transform:translate(-520px,-160px) rotate(-400deg) scale(.4)}15%{opacity:1}78%{transform:translate(3px,1px) rotate(8deg) scale(1.02)}90%{transform:translate(-2px,0) rotate(-3deg) scale(1.07)}100%{opacity:1;transform:none}}
@keyframes flyb{0%{opacity:0;transform:translate(520px,160px) rotate(400deg) scale(.4)}15%{opacity:1}78%{transform:translate(-3px,-1px) rotate(-8deg) scale(1.02)}90%{transform:translate(2px,0) rotate(3deg) scale(1.07)}100%{opacity:1;transform:none}}
.hero .logo g path{stroke-dasharray:1;stroke-dashoffset:1;animation:draw .9s cubic-bezier(.5,0,.3,1) .15s forwards}
.hero .logo g path.t{animation-duration:.45s;animation-delay:.85s}
.hero .logo svg>path{opacity:0;animation:fadein .6s .5s ease forwards}.hero .logo svg>path:last-of-type{animation-delay:.65s}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes fadein{to{opacity:1}}
.hero .in{position:relative;z-index:1}
.hero .logo{width:min(86vw,520px);margin:0 auto}
.hero .logo svg{width:100%;height:auto;display:block;overflow:visible}
.hero .eyebrow{margin-top:34px;font-size:clamp(15px,1.7vw,18px);font-weight:700;letter-spacing:.06em;color:var(--ink2);opacity:0;animation:up .6s .1s ease forwards}.hero .eyebrow+h1{margin-top:8px}
.hero h1{margin-top:40px;font-size:clamp(28px,7.6vw,60px);line-height:1.35;font-weight:900;letter-spacing:.02em}
.hero h1 .c{display:inline-block;opacity:0;transform:translateY(.4em);animation:chr .6s ease forwards}
.hero h1 .ln{white-space:nowrap}.hero h1 .p{color:var(--pt)}.hero h1 .b{color:var(--bt)}
.hero .sub{margin:24px auto 0;max-width:620px;font-size:clamp(16px,1.8vw,19px);color:var(--ink2);opacity:0;animation:up .7s .75s ease forwards}
.hero .ctas{margin-top:34px;display:flex;gap:14px;justify-content:center;flex-wrap:wrap;opacity:0;animation:up .7s .9s ease forwards}
.hero .fine{margin-top:14px;font-size:13px;color:var(--mute);opacity:0;animation:up .7s 1s ease forwards}
@keyframes chr{to{opacity:1;transform:none}}
@keyframes up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.scroll{position:absolute;left:50%;bottom:22px;translate:-50% 0;font:500 11px/1 'Outfit';letter-spacing:.3em;color:var(--mute);text-align:center}
.scroll i{display:block;width:1px;height:46px;margin:10px auto 0;background:linear-gradient(var(--p),var(--b));transform-origin:top;animation:sc 2s ease-in-out infinite}
@keyframes sc{0%{transform:scaleY(0)}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}
/* 出てくる動き */
.rv{opacity:0;transform:translateY(28px);transition:opacity .9s ease,transform .9s ease}
.rv.in{opacity:1;transform:none}
.rv.d1{transition-delay:.12s}.rv.d2{transition-delay:.24s}.rv.d3{transition-delay:.36s}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rv,.hero h1 .c,.hero .logo,.hero .eyebrow,.hero .sub,.hero .ctas,.hero .fine{opacity:1;transform:none}.hero .logo g path{stroke-dashoffset:0}.hero .logo .rp,.hero .logo .rb{opacity:1;transform:none}.hero .logo svg>path{opacity:1}}
/* アプリの部品 */
.phone{width:min(100%,330px);margin:0 auto;border-radius:42px;background:#fff;box-shadow:0 0 0 8px #17151b,0 40px 80px -30px rgba(30,10,30,.45);padding:22px 18px 20px;font-size:15px;line-height:1.6;text-align:left;animation:float 6s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-10px)}}
.ph-top{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--mute);margin-bottom:14px}
.ph-top b{font-family:'Outfit';font-weight:600;font-size:17px;color:var(--ink)}
.uc{background:#fff;border:1px solid var(--line);border-radius:22px;padding:16px;margin-bottom:12px}
.uc.p{background:var(--pl);border-color:transparent}.uc.b{background:var(--bl);border-color:transparent}
.un{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700}
.dot{width:10px;height:10px;border-radius:50%;background:var(--ac);flex:none}
.who{margin-top:10px;font-size:22px;font-weight:700}.who small{font-size:13px;color:var(--mute);font-weight:500;margin-left:8px}
.why{margin-top:10px;font-size:12px;color:var(--mute)}
.rs{list-style:none;margin:6px 0 0;padding:0}
.rs li{padding:7px 0 7px 12px;border-left:3px solid var(--p);margin-top:6px;font-size:14px;background:#fff;border-radius:0 10px 10px 0}
.rs li:nth-child(2){border-color:var(--b)}
.ub{display:flex;gap:8px;margin-top:14px}
.ub span{flex:1;text-align:center;border-radius:999px;padding:11px 0;font-size:14px;font-weight:700;background:var(--pt);color:#fff}
.ub span.o{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
.ub span.s{background:var(--bl);color:var(--bt)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.chip{border:1.5px solid var(--line);border-radius:999px;padding:5px 12px;font-size:13px;background:#fff}
.chip.on{background:var(--pt);border-color:var(--pt);color:#fff;font-weight:700}
.chip.bon{background:var(--bt);border-color:var(--bt);color:#fff;font-weight:700}
.tag{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;background:var(--page);color:var(--ink2)}
/* 吹き出し */
.bub{position:relative;background:#fff;border:1px solid var(--line);border-radius:20px;padding:14px 18px;font-size:15px;line-height:1.7;box-shadow:0 14px 30px -22px rgba(30,10,30,.4)}
.bub{border-top-left-radius:6px}.bub.r{border-top-left-radius:20px;border-top-right-radius:6px}
.bub.pk{background:var(--pl);border-color:var(--pl)}.bub.pk:after{background:var(--pl);border-color:var(--pl)}
.bub.bl{background:var(--bl);border-color:var(--bl)}.bub.bl:after{background:var(--bl);border-color:var(--bl)}
.bub .who2{display:block;font-size:12px;color:var(--mute);margin-bottom:2px}
/* 2.0 */
.concept{background:linear-gradient(180deg,#fff,var(--page))}
.vs{display:grid;grid-template-columns:1fr auto 1fr;gap:28px;align-items:center;max-width:960px;margin:0 auto}
@media(max-width:860px){.vs{grid-template-columns:1fr}.vs .ar .h{display:none}}
.vcol{border-radius:28px;padding:30px}
.vcol.old{background:#fff;border:1px dashed #d6d4de;color:var(--mute)}
.vcol.new{background:#fff;box-shadow:0 30px 60px -36px rgba(211,56,102,.45);border:1.5px solid var(--pm)}
.vcol .lb{font:600 14px/1 'Outfit',var(--jp);letter-spacing:.06em}
.vcol.new .lb{color:var(--pt)}
.vcol h3{margin-top:10px;font-size:24px;line-height:1.45}
.vcol.new h3{color:var(--ink)}
.vcol ul{margin:18px 0 0;padding:0;list-style:none}
.vcol li{padding:12px 0;border-top:1px solid var(--line);font-size:16px}
.vcol.new li{font-weight:700}
.vcol.new li:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--p);margin-right:10px;vertical-align:middle}
.vcol.new li:nth-child(even):before{background:var(--b)}
.vs .ar{font:600 34px/1 'Outfit';color:var(--pm);text-align:center}
.vs .ar .v{display:none}@media(max-width:860px){.vs .ar .v{display:inline}}
/* 疲れ */
.pains{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
@media(max-width:860px){.pains{grid-template-columns:1fr 1fr}}
@media(max-width:520px){.pains{grid-template-columns:1fr;gap:12px}.pain{display:grid;grid-template-columns:68px 1fr;column-gap:12px;align-items:center;text-align:left;padding:16px 16px 16px 12px}.pain svg{width:68px!important;height:auto;margin:0 auto;grid-row:1/3;justify-self:center}.pain h3,.pain p{text-align:left}.pain h3{font-size:15px;line-height:1.5;align-self:end}.pain p{margin-top:4px;font-size:13px;align-self:start}}
.pain{background:#fff;border:1px solid var(--line);border-radius:24px;padding:22px 22px 24px;text-align:center}
.pain svg{width:110px;height:auto;display:block;margin:0 auto 10px}
.pain h3{font-size:18px}
.pain p{margin-top:8px;font-size:14px;color:var(--ink2);line-height:1.75}
.hd .v2{margin-top:18px;font-weight:700;font-size:clamp(20px,3vw,28px);letter-spacing:.06em;color:var(--ink)}
.hd .v2 b{display:block;font:600 clamp(72px,13vw,132px)/1 'Outfit',sans-serif;letter-spacing:.02em;margin-top:6px;background:linear-gradient(90deg,var(--p),var(--b));-webkit-background-clip:text;background-clip:text;color:transparent}
.hd .v2+h2{margin-top:22px}
.answer{margin-top:64px;text-align:center;font-size:clamp(22px,3vw,32px);font-weight:700;line-height:1.7}
.why3{max-width:960px;margin:48px auto 0;background:#fff;border:1px solid var(--line);border-radius:24px;padding:28px clamp(20px,4vw,40px)}
.why3 .w3h{text-align:center;font-weight:700;font-size:15px;color:var(--mute);letter-spacing:.06em}
.why3 ol{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:24px;counter-reset:w}
.why3 li{counter-increment:w}.why3 li:before{content:'0' counter(w);display:block;font:600 22px/1 'Outfit';color:var(--pm);margin-bottom:8px}
.why3 b{display:block;font-size:17px}.why3 span{display:block;margin-top:6px;font-size:14px;line-height:1.8;color:var(--ink2)}
@media(max-width:760px){.why3 ol{grid-template-columns:1fr;gap:18px}.why3 li{display:grid;grid-template-columns:36px 1fr}.why3 li:before{grid-row:1/3;margin:2px 0 0}}
.answer em{font-style:normal;background:linear-gradient(transparent 62%,var(--pm) 62%)}
/* 使い方 */
.how{background:var(--page)}
.steps{display:grid;gap:96px}
.step{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center}
@media(max-width:860px){.step{grid-template-columns:1fr;gap:28px}}
.num{display:inline-flex;align-items:center;gap:10px;font:600 15px/1 'Outfit';color:var(--bt);letter-spacing:.08em}
.num b{font-size:44px;background:linear-gradient(135deg,var(--p),var(--b));-webkit-background-clip:text;background-clip:text;color:transparent}
.step h3{margin-top:12px;font-size:clamp(24px,2.8vw,31px);line-height:1.5}
.step .why2{margin-top:18px;padding:16px 18px;border-radius:16px;background:#fff;font-size:15px;line-height:1.8}
.step .why2 b{display:block;font-size:13px;color:var(--pt);margin-bottom:4px;letter-spacing:.04em}
.step p.t{margin-top:16px;color:var(--ink2)}
.scene{position:relative;max-width:420px;margin:0 auto;width:100%}
.mini{background:#fff;border:1px solid var(--line);border-radius:28px;padding:20px;box-shadow:0 24px 50px -32px rgba(30,10,30,.4);font-size:15px}
.scene .icon{position:absolute;width:120px;right:-14px;top:-56px;opacity:.95}
br.sp{display:none}
@media(max-width:640px){br.sp{display:inline}.scene .icon{width:72px;right:6px;top:-40px}.hd h2{font-size:clamp(23px,6.4vw,28px);}}
.scene .icon svg{width:100%;height:auto}
.scene .bub{margin-top:18px}
.q{font-size:17px;font-weight:700;line-height:1.55}
.qhint{font-size:12px;color:var(--mute);margin-top:4px}
.prog{height:6px;border-radius:3px;background:var(--line);margin-bottom:14px;overflow:hidden}.prog i{display:block;height:100%;width:44%;background:linear-gradient(90deg,var(--p),var(--b))}
.slots{display:grid;grid-template-columns:44px repeat(3,1fr);gap:6px;margin-top:12px;font-size:12px;align-items:center;text-align:center;color:var(--mute)}
.slots i{display:block;height:28px;border-radius:8px;background:var(--page)}
.slots i.m{background:var(--pl)}.slots i.y{background:var(--bl)}.slots i.both{background:linear-gradient(90deg,var(--p),var(--b))}
.hit{margin-top:12px;font-size:14px;font-weight:700;display:flex;align-items:center;gap:6px}
.pts{display:grid;grid-template-columns:64px repeat(5,1fr);gap:6px;align-items:center;margin-top:10px;font-size:13px;font-weight:700;color:var(--ink2)}
.pts i{display:block;justify-self:center;width:24px;height:24px;border-radius:50%;border:1.5px solid var(--line);background:#fff}
.pts i.on{background:var(--pt);border-color:var(--pt)}
/* 1週間のタイムライン */
.tl{position:relative;max-width:900px;margin:0 auto}
.tl:before{content:"";position:absolute;left:9px;top:0;bottom:0;width:2px;translate:-50% 0;background:linear-gradient(var(--p),var(--b))}
.tli{position:relative;display:grid;grid-template-columns:240px 1fr;gap:28px;margin-bottom:44px;padding-left:44px}
.tli:last-child{margin-bottom:0}
.tli .nd{position:absolute;left:9px;top:6px;translate:-50% 0;width:18px;height:18px;border-radius:50%;background:#fff;border:4px solid var(--p)}
.tli:nth-child(even) .nd{border-color:var(--b)}
.tli .day{font:600 15px/1.2 'Outfit',var(--jp);color:var(--bt);text-align:left;padding-top:2px}
.tli .day b{display:block;font-size:26px;color:var(--ink)}
.tli .day span{display:block;margin-top:6px;font:500 14px/1.6 var(--jp);color:var(--mute)}

.tli .bs{display:grid;gap:12px}
.tli .bs .bub.r{justify-self:end}
@media(max-width:760px){.tl:before{left:9px}.tli{grid-template-columns:1fr;gap:12px;padding-left:40px}.tli .nd{left:9px}.tli .day,.tli:nth-child(even) .day{text-align:left;order:0}}
/* 声 */
.voices{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media(max-width:860px){.voices{grid-template-columns:1fr}}
.vc{background:#fff;border:1px solid var(--line);border-radius:26px;padding:28px;position:relative}
.vc:before{content:"“";position:absolute;right:22px;top:6px;font:600 72px/1 'Outfit';color:var(--pm)}
.vc:nth-child(2):before{color:var(--bm)}
.vc p{font-size:16px;line-height:1.9}
.vc .by{margin-top:16px;font-size:13px;color:var(--mute)}
.tmp{margin-top:20px;text-align:center;font-size:12px;color:var(--mute)}
/* 比較 */
table{width:100%;max-width:960px;margin:0 auto;border-collapse:separate;border-spacing:0;font-size:16px}
th,td{padding:18px 20px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
thead th{font-size:14px;color:var(--mute);font-weight:500;text-align:center}
tbody th{width:20%;font-weight:700}
td.old{color:var(--mute)}
td.us,thead th.us{background:var(--pl);font-weight:700}
thead th.us{color:var(--pt);border-radius:18px 18px 0 0}
tbody tr:last-child td.us{border-radius:0 0 18px 18px}
@media(max-width:600px){table{font-size:14px}thead{display:none}tbody,tbody tr{display:block}tbody tr{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:16px 0;border-bottom:1px solid var(--line)}tbody th,tbody td{border:0;padding:0;width:auto}tbody th{grid-column:1/-1;font-size:15px}tbody td{border-radius:14px;padding:10px 12px}td.old{background:#f5f5f7}td.old::before,td.us::before{display:block;font-size:11px;font-weight:500;margin-bottom:2px}td.old::before{content:'これまで';color:var(--mute)}td.us::before{content:'Steady';color:var(--pt)}tbody tr td.us{border-radius:14px!important}}
/* 料金 */
.price{background:var(--page)}
.pgrid{display:grid;grid-template-columns:1fr 1fr;gap:20px;max-width:760px;margin:0 auto}
@media(max-width:640px){.pgrid{grid-template-columns:1fr}}
.pbox{background:#fff;border-radius:28px;padding:32px;text-align:center}
.pbox.a{border-top:6px solid var(--p)}.pbox.c{border-top:6px solid var(--b)}
.pl{font-size:15px;color:var(--mute)}
.pv{margin-top:8px;font:600 56px/1.1 'Outfit',var(--jp)}.pv small{font:500 17px/1 var(--jp);margin-left:4px}
.pbox p{margin-top:12px;font-size:15px;color:var(--ink2)}
.pfoot{margin-top:28px;text-align:center;font-size:15px;color:var(--ink2)}
/* 約束 */
.prom{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
@media(max-width:960px){.prom{grid-template-columns:1fr 1fr}}
@media(max-width:520px){.prom{grid-template-columns:1fr}}
.pr{border-radius:24px;padding:26px;background:#fff;border:1px solid var(--line);text-align:center}
.pr .n{font:600 13px/1 'Outfit';letter-spacing:.1em;color:var(--pt)}
.pr h3{margin-top:10px;font-size:18px}
.pr p{margin-top:8px;color:var(--ink2);font-size:14px}
/* FAQ */
.qs{display:grid;gap:12px;max-width:860px;margin:0 auto}
details{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px 24px}
summary{cursor:pointer;font-weight:700;list-style:none;display:flex;justify-content:space-between;gap:16px}
summary::-webkit-details-marker{display:none}
summary:before{content:"Q";font:600 18px/1.4 'Outfit';color:var(--pt);margin-right:4px}
summary span{flex:1}
summary::after{content:"+";color:var(--pt);font-size:22px;line-height:1}
details[open] summary::after{content:"−"}
details p{margin-top:12px;color:var(--ink2);padding-left:22px}
/* 先行登録 */
.join{background:radial-gradient(50% 60% at 0% 0%,rgba(240,82,127,.18),transparent 70%),radial-gradient(50% 60% at 100% 100%,rgba(79,182,230,.22),transparent 70%),#fff}
.join .card{background:rgba(255,255,255,.85);backdrop-filter:blur(6px);border:1px solid var(--line);border-radius:36px;padding:clamp(32px,6vw,64px);max-width:860px;margin:0 auto;text-align:center}
.join .card h2{font-size:clamp(26px,3.6vw,38px)}
.join .card p{margin-top:14px;color:var(--ink2)}
.join .ctas{margin-top:30px;display:flex;flex-wrap:wrap;gap:14px;justify-content:center}
.join .talk{margin-top:40px;padding-top:30px;border-top:1px solid var(--line)}
.join .talk h3{font-size:18px}
.join small{display:block;margin-top:20px;color:var(--mute);font-size:13px}
.join small a{color:var(--pt);text-decoration:underline;text-underline-offset:3px}
footer{padding:48px 0;border-top:1px solid var(--line)}
footer .cols{display:flex;flex-wrap:wrap;gap:24px 48px;align-items:center;justify-content:space-between}
footer svg{height:36px;width:auto}
footer ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px 22px}
footer a{color:var(--ink2);text-decoration:none;font-size:14px}footer a:hover{text-decoration:underline}
footer .op{margin-top:20px;color:var(--mute);font-size:13px}
[data-k][hidden]{display:none!important}
.cmp2{max-width:980px;margin:0 auto}
.cmh,.cmr{display:grid;grid-template-columns:150px 1fr 1fr;gap:14px;align-items:center}
.cmh{font-size:13px;font-weight:700;padding:0 0 10px}.cmh .o{color:var(--mute);padding-left:18px}.cmh .n{color:var(--pt);padding-left:18px}
.cmr{padding:10px 0;border-top:1px solid var(--line)}.cmr b{font-size:15px}
.cmr .o{color:var(--mute);background:#f5f5f7;border-radius:14px;padding:12px 18px;font-size:15px;line-height:1.6;height:100%}
.cmr .n{font-weight:700;background:var(--pl);border-radius:14px;padding:12px 18px;font-size:15px;line-height:1.6;height:100%}
@media(max-width:760px){.cmh{display:none}.cmr{grid-template-columns:1fr;gap:6px;padding:14px 0}.cmr b{font-size:14px;color:var(--ink2)}
 .cmr .o,.cmr .n{padding:10px 14px;font-size:14px}.cmr .o:before,.cmr .n:before{display:block;font-size:11px;font-weight:700;margin-bottom:2px}.cmr .o:before{content:'これまで'}.cmr .n:before{content:'Steady';color:var(--pt)}}

/* スマホ: 見せる量を絞る */
.hero .scroll{display:none}
@media(max-width:760px){.step p.t.spv{display:block;margin-top:12px;font-size:14px;line-height:1.75}}
.sp-only{display:none}
@media(max-width:760px){
 .pc{display:none!important}.sp-only{display:block}
 .step .scene,.step p.t{display:none}
 .steps{gap:14px}.step{background:#fff;border-radius:22px;padding:20px 18px;gap:0}
 .step .num b{font-size:34px}.step h3{font-size:20px;margin-top:6px}.step .why2{background:#f6f6f9;margin-top:12px;font-size:14px}
 .pgrid{grid-template-columns:1fr 1fr;gap:10px}.pbox{padding:20px 10px 18px;border-radius:20px}.pv{font-size:34px}.pv small{font-size:12px;margin-left:2px}.pbox p{font-size:12px;line-height:1.6}.pl{font-size:13px}
}

.cal{display:grid;grid-template-columns:repeat(7,1fr);max-width:1080px;margin:0 auto;background:#fff;border:1px solid var(--line);border-radius:26px;overflow:hidden;box-shadow:0 30px 60px -40px rgba(30,10,30,.35)}
.cd{border-left:1px solid var(--line);padding:14px 10px 16px;min-height:320px;display:flex;flex-direction:column;gap:10px}.cd:first-child{border-left:0}
.cd.we{background:#fbfbfd}
.dh{display:flex;align-items:baseline;gap:6px;padding:0 4px}.dh b{font-size:18px;font-weight:700}.dh span{font:600 12px/1 'Outfit',var(--jp);color:var(--mute)}
.ec{border-radius:14px;padding:12px 12px 14px;background:var(--bl)}.cd.two{grid-column:span 2}.ev.y .ec{background:#fff;border:1px dashed var(--line)}.ev.p .ec{background:var(--pl)}.ev.g .ec{background:linear-gradient(160deg,var(--pl),var(--bl))}
.et{font-weight:700;font-size:15px}.em{margin-top:6px;font-size:13px;line-height:1.7;color:var(--ink2)}
.ey{margin-top:10px;font-size:12.5px;line-height:1.5;background:#fff;border-radius:10px;padding:7px 9px}.ey i{display:block;font-style:normal;font-size:11px;color:var(--pt);font-weight:700}
.calnote{margin-top:22px;text-align:center;color:var(--ink2);font-size:15px}
@media(max-width:760px){.cal{grid-template-columns:1fr;border-radius:22px}.cd.two{grid-column:auto}.cd.two .dh b{font-size:15px;white-space:nowrap}.cd{border-left:0;border-top:1px solid var(--line);min-height:0;flex-direction:row;align-items:flex-start;gap:12px;padding:14px 14px}.cd:first-child{border-top:0}.dh{flex-direction:column;align-items:center;gap:4px;width:40px;flex:none;padding:4px 0 0}.dh b{font-size:20px}.ec{flex:1}.cd.off{padding:8px 14px}.cd.off .dh{padding:0}.cd.off .dh b{font-size:15px;color:var(--mute)}}
.say{margin:14px 0 0;background:var(--bl);border-radius:6px 16px 16px 16px;padding:12px 14px;font-size:14px;line-height:1.7}.say b{display:block;font-size:12px;color:var(--bt);font-weight:600;margin-bottom:2px}.say p{margin:0}
.flow{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;max-width:960px;margin:0 auto 56px;counter-reset:f}
.fl{background:#fff;border:1px solid var(--line);border-radius:22px;padding:22px 22px 20px;position:relative}
.fl .fn{font:600 30px/1 'Outfit';background:linear-gradient(90deg,var(--p),var(--b));-webkit-background-clip:text;background-clip:text;color:transparent}
.fl h3{font-size:17px;margin-top:8px}.fl p{margin-top:6px;font-size:14px;color:var(--ink2);line-height:1.75}
@media(max-width:760px){.flow{grid-template-columns:1fr;gap:10px}.fl{display:grid;grid-template-columns:40px 1fr;column-gap:8px;padding:16px 18px}.fl .fn{grid-row:1/3;align-self:start}.fl h3{margin-top:0;font-size:16px}}
/* 12/20 読みやすさ: 説明の文字を一回り大きく */
.step .why2,.cmr .o,.cmr .n,.calnote,.pfoot,.pbox p,.fl p,.pain p,.why3 span,.pr p{font-size:16px}
.step .why2 b{font-size:14px}.et{font-size:16px}.em{font-size:14.5px}.ey{font-size:13.5px}
.hero .fine,.join small,footer .op,.pl{font-size:14px}footer a{font-size:15px}
@media(max-width:760px){
 .step .why2,.step p.t.spv{font-size:16px}
 .cmr .o,.cmr .n,.fl p,.pain p{font-size:15.5px}.cmr b{font-size:15px}
 .em{font-size:14px}.pbox p{font-size:13.5px}.pfoot{font-size:15px}
}
/* 12/20 30秒の紹介動画 */
.movie{padding:72px 0 104px;background:#fff}
.movie .hd{margin-bottom:36px}
.mv{position:relative;width:min(100%,320px);margin:0 auto;border-radius:40px;overflow:hidden;aspect-ratio:9/16;background:#f3f3f6;box-shadow:0 0 0 8px #17151b,0 40px 80px -30px rgba(30,10,30,.45);cursor:pointer}
.mv video{display:block;width:100%;height:100%;object-fit:cover}
.mvnote{margin-top:22px;text-align:center;font-size:14px;color:var(--mute)}
@media(max-width:640px){.movie{padding:56px 0 80px}.mv{width:min(100%,280px);border-radius:36px}}
</style>
</head>
<body id="top">

<nav id="nav" aria-label="ページ内の移動">
  <div class="wrap">
    <a class="brand" href="#top" aria-label="Steady">LOGO</a>
    <div class="links"><a href="#concept">2.0とは</a><a href="#how">使い方</a><a href="#week">1週間</a><a href="#price">料金</a><a href="#faq">よくある質問</a></div>
    <a class="btn" href="#join">先行登録</a>
  </div>
</nav>

<header class="hero">
  <div class="in">
    <div class="logo">LOGOTAG</div>
    <p class="eyebrow">出会いの当たり前を、見直そう。</p>
    <h1>H1</h1>
    <p class="sub">最初に、あなたの価値観をじっくり伺います。<br class="pc">そのうえで AI が、あなたに合う一人を選んでご紹介します。</p>
    <div class="ctas"><a class="btn" href="#join">先行登録する<span class="ar">→</span></a><a class="btn o" href="#how">使い方を見る</a></div>
    <p class="fine">首都圏から始めます。今はお支払いは発生しません。</p>
  </div>
  <div class="scroll">SCROLL<i></i></div>
</header>

<section class="movie" id="movie">
  <div class="wrap">
    <div class="hd rv"><span class="en">Movie</span><h2>30秒で、<br class="sp">Steady のことがわかります</h2></div>
    <div class="mv rv"><video src="steady-30s.mp4" poster="steady-30s.jpg" muted loop playsinline preload="none" aria-label="Steady の紹介動画（30秒・音声なし）"></video></div>
    <p class="mvnote">音声はありません。画面を押すと止まります。</p>
  </div>
</section>

<section class="concept" id="concept">
  <div class="wrap">
    <div class="hd rv"><span class="en">What's new</span><p class="v2">シン・マッチングアプリ<b>2.0</b></p><h2><span class="nw">相手を選ぶのは、AI です。</span><br>ここが、これまでと<br class="sp">すべて違います</h2><p>AI が選べるのは、最初にあなたの価値観をきちんと登録していただくからです。家族やお金、仕事の考え方、性格診断、会いやすい駅まで。プロフィールには書きにくいことも、ここで伺います。</p></div>
    <div class="flow"><div class="fl rv"><span class="fn">1</span><h3>価値観を登録する</h3><p>約20分の聞き取りと、性格診断に答えます。相手には見せません。</p></div><div class="fl rv d1"><span class="fn">2</span><h3>AI が会員全員から選ぶ</h3><p>いちばん大事にしていることが重なり、譲れない条件も満たす方を探します。</p></div><div class="fl rv d2"><span class="fn">3</span><h3>選んだ理由を添えて届く</h3><p>どこが合いそうかを添えてご紹介します。会うかどうかは、あなたが決めます。</p></div></div>
    <div class="cmp2">
      <div class="cmh"><span></span><span class="o">これまでのアプリ</span><span class="n">Steady</span></div>
      <div class="cmr rv"><b>相手の見つけ方</b><span class="o">写真と条件で、何百人の中から自分で探す</span><span class="n">登録した価値観をもとに、AI が選ぶ</span></div>
      <div class="cmr rv d1"><b>届く人の数</b><span class="o">いいねが多すぎて、一人ひとりを見られない</span><span class="n">届くのは週にひとり。理由を添えてご紹介</span></div>
      <div class="cmr rv d2"><b>料金</b><span class="o">男性だけ有料のアプリが多く、気持ちに差が出る</span><span class="n">男性も女性も、同じ料金</span></div>
      <div class="cmr rv"><b>会うまで</b><span class="o">探り合うメッセージが続き、会う前に疲れる</span><span class="n">空いている時間が重なる方だけ。日時と場所はすぐ決まる</span></div>
      <div class="cmr rv d1"><b>大事な考え</b><span class="o">会ってから、違いに気づく</span><span class="n">会う前に、合うかどうか確かめてある</span></div>
      <div class="cmr rv d2"><b>会うときの形</b><span class="o">男性がおごる前提になりがちで、最初から対等に話しにくい</span><span class="n">カフェか軽いお食事、お会計は割り勘をおすすめ</span></div>
    </div>
    <div style="margin-top:72px" class="rv pc">
      <div class="phone" aria-label="アプリの紹介画面の例">
        <div class="ph-top"><b>Steady</b><span>水曜 12:00</span></div>
        <div class="uc p"><div class="un"><span class="dot"></span>今週の紹介が届きました</div><div class="who">Aさん<small>32歳・会社員・東京都</small></div><div class="why">紹介した理由</div><ul class="rs"><li>子どもについての考えが近い</li><li>結婚後も共働きを続けたい</li><li>休日はゆっくり過ごしたい</li></ul></div>
        <div class="uc"><div class="why" style="margin-top:0">Steadyから</div><p style="font-size:14px;margin-top:4px">お話を伺って、家族との時間を大事にされる方だと感じました。Aさんとは、そこがよく重なります。</p></div>
        <div class="ub"><span>会ってみたい</span><span class="o">今回は見送る</span></div>
      </div>
    </div>
  </div>
</section>

<section id="tired">
  <div class="wrap">
    <div class="hd rv"><span class="en">Tired?</span><h2>相手探しに、<br class="sp">疲れていませんか</h2></div>
    <div class="pains">
      <div class="pain rv">I1<h3>いいねは、ほぼ一方通行</h3><p>男性は送り続けても返事が少なく、女性には届きすぎて一人ひとりを見られません。</p></div>
      <div class="pain rv d1">I2<h3>本音をプロフィールに書けない</h3><p>子どもや働き方の考えを書くと、反応が減る気がして書けません。</p></div>
      <div class="pain rv d2">I5<h3>会ってから、考えが違うと分かる</h3><p>一番大事なところが合わないと分かるのは、何度か会ったあと。</p></div>
    </div>
    <p class="answer rv">疲れの原因は、<br class="sp">あなたではありません。<br><em>探して選ぶ仕組み</em>のほうです。</p>
  </div>
</section>

<section class="how" id="how">
  <div class="wrap">
    <div class="hd rv"><span class="en">How it works</span><h2>あなたがすることは、<br class="sp">4つだけです</h2><p>探す、選ぶ、待つ、調整する。これまで自分でやっていたことは、Steady が引き受けます。</p></div>
    <div class="steps">

      <div class="step">
        <div class="txt rv"><p class="num"><b>01</b>STEP</p><h3>最初に20分、<br>AI にあなたのことを話します</h3>
          <div class="why2"><b>なぜ20分なのか</b>あなたの代わりに相手を探すためです。毎晩プロフィールを眺めていた時間を、最初の20分にまとめてしまいます。</div>
          <div class="why2"><b>プロフィールは、AI が作ります</b>趣味は、アプリ一覧のスクショ1枚や YouTube の登録チャンネルから AI が選びます。プロフィール文も、伺った内容をもとに AI が作ります。よく見せるための文章は、もう考えなくて大丈夫です。考えていただきたいのは、これからどう生きていきたいかだけです。</div>
          <p class="t spv">聞き手は AI なので、子どもを望むか、仕事をどうしたいか、お金や家族のことなど、人には言いにくい前提も気兼ねなく話せます。話した内容は相手には見せず、組み合わせだけに使います。だから、会ってから「そこが違った」が起きにくくなります。</p></div>
        <div class="scene rv d1"><div class="icon">S1</div>
          <div class="mini" aria-label="聞き取りの画面の例"><div class="prog"><i></i></div><span class="tag">子どもと家族 ・ 12 / 25</span><p class="q" style="margin-top:10px">子どもについて、今の気持ちに近いのはどれですか。</p><p class="qhint">相手には見せません。合うかどうかだけを見ます。</p><div class="chips"><span class="chip">ほしい</span><span class="chip on">できればほしい</span><span class="chip">どちらでも</span><span class="chip">考えていない</span></div><div class="chips" style="margin-top:14px"><span class="tag">大事さ</span><span class="chip">譲れない</span><span class="chip bon">できれば</span><span class="chip">こだわらない</span></div></div>
                  </div>
      </div>

      <div class="step">
        <div class="txt rv"><p class="num"><b>02</b>STEP</p><h3>水曜日に、<br>AI が選んだ一人をご紹介します</h3>
          <div class="why2"><b>なぜ週にひとりなのか</b>AI が、いま登録している方全員を見て、あなたと前提がいちばん重なる方を選ぶからです。何百人を見比べる必要は、もうありません。</div>
          <p class="t">紹介には、どこが合いそうだと思ったのかを添えます。その週に会える方全員を見て組むので、人気の人に偏りません。合わないと思ったら、見送ってかまいません。</p></div>
        <div class="scene rv d1"><div class="icon">S2</div>
          <div class="mini" aria-label="紹介の画面の例"><div class="un"><span class="dot"></span>今週の紹介</div><div class="who" style="font-size:20px">Bさん<small>35歳・横浜市</small></div><div class="why">紹介した理由</div><ul class="rs"><li>お金の使い方の考えが近い</li><li>住む場所は都心にこだわらない</li><li>なかなか重ならないところが、お二人で同じです</li></ul><div class="say"><b>Steadyから</b>Bさんとは、お金の使い方の考えがよく重なります。</div><div class="ub"><span>会ってみたい</span><span class="o">見送る</span></div></div>
        </div>
      </div>

      <div class="step">
        <div class="txt rv"><p class="num"><b>03</b>STEP</p><h3>会う前提で、<br>空いている時間を重ねてあります</h3>
          <div class="why2"><b>なぜ点をつけて決めるのか</b>どちらかが案を出す形だと、どちらが決めるのかで迷ってしまいます。お二人の都合を同じ重さで足して決めるので、どちらかだけに合わせることもありません。</div>
          <p class="t">空いている時間は、宅配の時間指定のように2時間ごとの枠で選んでおきます。お二人が重なる枠ごとに、都合のよさを1〜5でつけていただくと、合計がいちばん高い枠に日時が決まります。会い方は時間帯から、場所は行きやすい駅のあたりでお知らせします。</p></div>
        <div class="scene rv d1"><div class="icon">S3</div>
          <div class="mini" aria-label="会う日を決める画面の例"><p class="q">都合のよさを、1〜5で</p><p class="qhint">お二人の空いている時間が重なっている枠です。5がいちばん都合のいい時間です。</p>
            <div class="pts"><span>金 20:00</span><i></i><i></i><i class="on"></i><i></i><i></i></div><div class="pts"><span>土 12:00</span><i></i><i></i><i></i><i></i><i class="on"></i></div><div class="pts"><span>日 18:00</span><i></i><i></i><i></i><i class="on"></i><i></i></div>
            <div class="ub"><span>この点で出す</span></div><p class="hit"><span class="dot"></span>合計がいちばん高い、土曜の12時に決まりました</p><div class="say"><b>Steadyから</b>池袋駅のあたりで、ランチはいかがでしょう。お店はお二人で決めてください。お会計は割り勘をおすすめしています。</div></div>
        </div>
      </div>

      <div class="step">
        <div class="txt rv"><p class="num"><b>04</b>STEP</p><h3>会ったあとの振り返りで、<br>次も会うかを決めます</h3>
          <div class="why2"><b>なぜ振り返るのか</b>次も会いたいかは、Steady にだけ伝えます。お二人とも会いたいときだけ、連絡先をお渡しします。合わなかったときも、相手には感謝とよかったところをお届けするので、お互い気持ちよく次へ進めます。</div>
          <p class="t spv">振り返りは、AI が次の紹介を選ぶときに生かします。振り返りを重ねるほど、あなたに合う方を選びやすくなります。</p></div>
        <div class="scene rv d1"><div class="icon">S4</div>
          <div class="mini" aria-label="会ったあとの画面の例"><p class="q">Bさんと、また会いたいですか。</p><p class="qhint">答えは相手には見せません。</p><div class="ub"><span>また会いたい</span><span class="o">今回はここまで</span></div>
            <div class="say" style="margin-bottom:0"><b>Steadyから</b><p style="font-size:14px">お二人とも「また会いたい」でした。Bさんの連絡先をお知らせします。</p><div class="ub"><span class="s">連絡先を見る</span></div></div></div>
                  </div>
      </div>

    </div>
  </div>
</section>

<section id="week">
  <div class="wrap">
    <div class="hd rv"><span class="en">One week</span><h2>Steady の1週間は、<br class="sp">こう進みます</h2><p>水曜に紹介が届いて、週末に会う。いいねを送っていた時間は、もういりません。</p></div>
    <div class="cal rv">
      <div class="cd ev p"><div class="dh"><b>水</b><span>12:00</span></div><div class="ec"><p class="et">紹介が届く</p><p class="em">今週は、Bさんをご紹介します。お金の使い方の考えが、よく重なる方です。</p><p class="ey"><i>あなた</i>会ってみたいです</p></div></div>
      <div class="cd ev b"><div class="dh"><b>木</b><span>20:00</span></div><div class="ec"><p class="et">会う日を決める</p><p class="em">Bさんも会ってみたいそうです。重なっている時間に、都合のよさを1〜5でつけてください。</p><p class="ey"><i>あなた</i>土曜のお昼に5をつけました</p></div></div>
      <div class="cd off"><div class="dh"><b>金</b></div><div class="ec"><p class="em">見送られた方には、木曜にもう一人を紹介します。</p></div></div>
      <div class="cd we ev g"><div class="dh"><b>土</b><span>12:00</span></div><div class="ec"><p class="et">会う</p><p class="em">今日はBさんとのランチですね。楽しんできてください。</p></div></div>
      <div class="cd we ev b"><div class="dh"><b>日</b><span>10:00</span></div><div class="ec"><p class="et">振り返る</p><p class="em">お二人とも、また会いたいとのことでした。連絡先をお知らせします。</p></div></div>
      <div class="cd two ev y"><div class="dh"><b>月・火</b></div><div class="ec"><p class="et">来週の予定を選ぶ</p><p class="em">来週、会える日と時間帯を選んでおきます。次の紹介が届いたら、そのまま日にちを決められます。</p></div></div>
    </div>
    <p class="calnote rv">合う方が見つかれば、次の水曜日にまたご紹介します。続けたい方がいるときは、紹介をお休みにもできます。</p>
  </div>
</section>



<section class="price" id="price">
  <div class="wrap">
    <div class="hd rv"><span class="en">Price</span><h2>男性も女性も、<br class="sp">同じ料金です</h2><p>払うのは、はじめの初期費用と、会う日時が決まったときの紹介料だけです。</p></div>
    <div class="pgrid">
      <div class="pbox a rv"><div class="pl">初期費用</div><div class="pv">3,000<small>円</small></div><p>入会のときに1回だけ。本人確認と聞き取りの費用です。月会費はありません。</p></div>
      <div class="pbox c rv d1"><div class="pl">紹介 1 回ごと</div><div class="pv">2,000<small>円</small></div><p>会う日時が決まったときだけ、かかります。</p></div>
    </div>
    <p class="pfoot rv">今は先行登録のみで、お支払いは発生しません。</p>
  </div>
</section>


<section class="how" id="faq">
  <div class="wrap">
    <div class="hd rv"><span class="en">FAQ</span><h2>よくある質問</h2></div>
    <div class="qs rv">
      <details><summary><span>相手の写真は見られますか？</span></summary><p>見られます。ただ、組み合わせは写真ではなく、話した考え方で決めます。</p></details>
      <details><summary><span>AI に話したことは、相手に伝わりますか？</span></summary><p>そのままは伝わりません。紹介のときに、どこが合いそうかだけをお伝えします。</p></details>
      <details><summary><span>紹介を見送ったら、どうなりますか？</span></summary><p>合う方が見つかれば、翌週の水曜日に次の方をご紹介します。「会ってみる」と答えたのに見送られた方には、同じ週の木曜に、もう一人を紹介します。</p></details>
      <details><summary><span>会ったあと、断るのは気まずくないですか？</span></summary><p>次も会いたいかは Steady にだけ伝えます。相手には感謝とよかったところだけをお届けします。</p></details>
      <details><summary><span>料金はいくらですか？</span></summary><p>入会のときの初期費用が 3,000 円、会う日時が決まった紹介 1 回ごとに 2,000 円です。月会費はありません。男女とも同じ料金です。</p></details>
      <details><summary><span>紹介された方とは、必ず会うのですか？</span></summary><p>原則お会いいただきます。お返事は24時間のうちにお願いします。お二人とも「会ってみる」なら、重なっている時間に24時間のうちに点をつけていただくと、会う日時が決まります。点をつけなかったときや、決まった後に理由なく会わないときは、紹介料と見守りのカードの対象になります。</p></details>
      <details><summary><span>お会計は、どうすればいいですか？</span></summary><p>割り勘をおすすめしています。どちらかが多く払うと、話す前から立場に差ができてしまうからです。決まりではないので、お二人で決めてください。</p></details>
      <details><summary><span>どこで使えますか？</span></summary><p>まずは首都圏（東京・神奈川・埼玉・千葉）から始めます。</p></details>
      <details><summary><span>結婚相談所とは何が違いますか？</span></summary><p>担当者との面談はなく、お話は AI が伺います。費用も手続きも、相談所より軽くしています。</p></details>
    </div>
  </div>
</section>

<section class="join" id="join">
  <div class="wrap">
    <div class="card rv">
      <h2>先行登録を、<br class="sp">受け付けています</h2>
      <p>まずは首都圏にお住まいの方からご案内します。始まるときに、先に登録された方から順に、ご登録のメールアドレスにお知らせします。</p>
      <p>登録のときに、この料金で始めたいと思うかどうかも伺います。今はお支払いは発生しません。</p>
      <div class="ctas"><a class="btn" data-k="form" href="#" target="_blank" rel="noopener">メールで登録する<span class="ar">→</span></a><a class="btn o" data-k="line" href="#" target="_blank" rel="noopener">LINE で友だち追加</a></div>
      <div class="talk" data-k="talk"><h3>お話を聞かせてくれる方も、<br class="sp">探しています</h3><p>これまでの出会い方で困ったことを、30 分ほどオンラインで聞かせてください。</p><div class="ctas"><a class="btn o" data-k="talk" href="#" target="_blank" rel="noopener">お話ししてもいい方はこちら</a></div></div>
      <small>登録は無料です。いただいた情報は<a href="privacy.html">プライバシーポリシー</a>に沿って扱います。</small>
    </div>
  </div>
</section>

<footer>
  <div class="wrap">
    <div class="cols"><div>LOGO</div>
      <ul><li><a data-k="mail" href="#">お問い合わせ（メール）</a></li><li><a data-k="instagram" href="#" target="_blank" rel="noopener">Instagram</a></li><li><a data-k="x" href="#" target="_blank" rel="noopener">X</a></li><li><a data-k="tiktok" href="#" target="_blank" rel="noopener">TikTok</a></li><li><a href="privacy.html">プライバシーポリシー</a></li></ul>
    </div>
    <p class="op">運営：<span data-v="operator"></span>　© 2026 Steady</p>
  </div>
</footer>

<script>
/* ===== ここだけ書き換えてください（空欄のものはページに出ません） ===== */
const STEADY = {
  line:      "",   // LINE公式アカウントの友だち追加URL（例: https://lin.ee/xxxxxxx）
  form:      "https://docs.google.com/forms/d/e/1FAIpQLSd4VJaqeiobR5chhTn4zLf7Yb9ho35Qh_Tz_t3ZA-iA3ZGprQ/viewform",   // 先行登録フォームのURL（Googleフォームなど）
  talk:      "https://docs.google.com/forms/d/e/1FAIpQLSd4VJaqeiobR5chhTn4zLf7Yb9ho35Qh_Tz_t3ZA-iA3ZGprQ/viewform",   // ヒアリングに協力してくれる人のフォームURL（なければ空欄）
  mail:      "info@steady-app.net",
  instagram: "",   // 例: https://www.instagram.com/steady_app_jp/
  x:         "",   // 例: https://x.com/steady_app_jp
  tiktok:    "",   // 例: https://www.tiktok.com/@steady_app_jp
  operator:  "Steady 運営事務局"
};
/* ===================================================================== */
document.querySelectorAll('[data-k]').forEach(el=>{
  const v=STEADY[el.dataset.k];
  if(!v){el.hidden=true;return}
  if(el.tagName==='A') el.href = el.dataset.k==='mail' ? 'mailto:'+v : v;
});
document.querySelectorAll('[data-v]').forEach(el=>el.textContent=STEADY[el.dataset.v]||'');
/* 動き：スクロールで出てくる、ナビの背景 */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
const nav=document.getElementById('nav');
addEventListener('scroll',()=>nav.classList.toggle('on',scrollY>40),{passive:true});

// 12/20 紹介動画は見えているときだけ再生する
(()=>{const v=document.querySelector('.mv video');if(!v)return;let user=false;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(calm){v.controls=true;return}
new IntersectionObserver(es=>es.forEach(e=>{if(user)return;if(e.isIntersecting){v.play().catch(()=>{})}else{v.pause()}}),{threshold:.4}).observe(v);
v.parentElement.addEventListener('click',()=>{user=true;if(v.paused){v.play().catch(()=>{})}else{v.pause()}});})();
</script>
</body>
</html>
'''
# 見出しを一文字ずつ
def chars(t,cls=''):
    return ''.join(f'<span class="c{(" "+cls) if cls else ""}" style="animation-delay:{0.9+i*0.05:.2f}s">{c}</span>' for i,c in enumerate(t))
h1 = '<span class="ln">' + chars('大事にしたいことが、') + '</span><br><span class="ln">' + chars('重なる','p') + chars('人に') + chars('会える','b') + chars('。') + '</span>'
# 遅延を通しで振り直す
import re
n=[0]
def redelay(m):
    d=0.2+n[0]*0.03; n[0]+=1; return f'animation-delay:{d:.2f}s'
h1=re.sub(r'animation-delay:[0-9.]+s',redelay,h1)
html=html.replace('H1',h1)
html=html.replace('FONT',FONT)
def ribbon(svg):
    ps=re.findall(r'<path stroke="(#[0-9a-f]+)" d="([^"]+)"/>',svg)
    assert len(ps)==4
    def P(i,t=''): return f'<path pathLength="1"{" class=\"t\"" if t else ""} stroke="{ps[i][0]}" d="{ps[i][1]}"/>'
    inner=('<g transform="translate(100 80)"><g class="rp"><g transform="translate(-100 -80)">'+P(0)+P(2,1)+'</g></g></g>'
           '<g transform="translate(100 80)"><g class="rb"><g transform="translate(-100 -80)">'+P(1)+P(3,1)+'</g></g></g>')
    return re.sub(r'(<g transform="translate\(24\.00 24\.00\)[^>]*>).*?(</g>)',lambda m:m.group(1)+inner+m.group(2),svg,count=1,flags=re.S)
html=html.replace('LOGOTAG',ribbon(LOGOTAG)).replace('LOGO',LOGO)
icons=['候補がたくさん並んだスマホと、汗のしずく','書きかけで止まったプロフィールとペン','途中で返事が止まったメッセージ','何度も行き来する日程調整のカレンダー','考えていることの形が違う二人の吹き出し','積み重なった書類と費用']
for i,k in enumerate(icons,1): html=html.replace(f'>I{i}<',f'>{ic(k)}<')
sc=['本音を話す吹き出しと、聞き取る AI の吹き出し','リボンで留めた水曜日の紹介の手紙','日付に印をつけたカレンダーとコーヒー','振り返りのメモと、次につなぐ矢印']
for i,k in enumerate(sc,1): html=html.replace(f'>S{i}<',f'>{ic(k)}<')
open(sys.argv[1],'w',encoding='utf-8').write(html)
print('ok',len(html))
