// 記事の「二人の絵」。紹介動画（案6）と同じ人の形と動きを、時刻だけで決まる絵として書いてある。
// 同じファイルを、ページを組むとき（Node。止めた絵をHTMLに入れておく）と、ページの中（動かす）の両方で使う。
// 決まり: 人は丸と、頭と肩の形だけ。左がピンク、右がブルー。疲れると、色が灰色に近づいて、うつむく。
//         同じ考えの印はリボンで、下は明るい地にする。人には重ねない。
(() => {
  const cl = x => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k, n1 = x => +x.toFixed(1), n3 = x => +x.toFixed(3);
  const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };                       // なめらかに 0 から 1 へ
  const back = (a, b, t) => { const x = cl((t - a) / (b - a)), c = 1.6; return x <= 0 ? 0 : 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }; // 少し行きすぎてから止まる
  const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
  const W = '#f0527f', M = '#4fb6e6', INK = '#26262e', LINE = '#ececf1', DIM = '#a4a4b0', PK = '#d63a68';
  const Wc = [240, 110, 146], Mc = [95, 186, 230], Gc = [190, 192, 204];
  const col = (a, b, k) => `rgb(${[0, 1, 2].map(i => Math.round(mix(a[i], b[i], k))).join()})`;
  const g = (x, y, s, o, c, r = 0) => o < .004 || s < .004 ? '' : `<g transform="translate(${n1(x)} ${n1(y)})${r ? ` rotate(${n1(r)})` : ''}${s === 1 ? '' : ` scale(${n3(s)})`}"${o < 1 ? ` opacity="${n3(o)}"` : ''}>${c}</g>`;
  const st = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const txt = (x, y, size, s, c = INK, more = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${c}"${more}>${s}</text>`;
  const pop = (a, b, t) => [back(a, a + .4, t), cl((t - a) / .12) * (1 - ss(b - .25, b, t))];
  const P = (x, y, s, a, b, t, c, r = 0) => { const [k, o] = pop(a, b, t); return g(x, y, s * k, o, c, r); };       // a秒に現れて、b秒に消える
  const talk = (t, a, d = 1.6) => Math.abs(Math.sin((t - a) * 3.4)) * ss(a, a + .4, t) * (1 - ss(a + d, a + d + .4, t)); // 話しているあいだの、うなずき

  // ---- 小さな絵（中心が 0,0、だいたい±45）
  const heart = c => `<path transform="translate(-45 -41) scale(3.75)" d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z" fill="${c}"/>`;
  const home = c => `<path d="M-38-4L0-38L38-4V34H-38Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/><rect x="-10" y="6" width="20" height="30" rx="4" fill="#fff"/>`;
  const coin = c => `<circle r="40" fill="${c}"/><path d="M-15-20L0 0L15-20M0 0V22M-14 4H14M-14 14H14" ${st('#fff', 7)}/>`;
  const child = c => `<circle cy="-20" r="20" fill="${c}"/><path d="M-30 38V30A30 28 0 0 1 30 30V38Z" fill="${c}"/><path d="M-7-18a8 8 0 0 0 14 0" ${st('#fff', 5)}/>`;
  const mount = () => '<path d="M-42 28L-10-24L8 4L20-12L44 28Z" fill="#8cc7a2"/><path d="M-10-24L-20-8L-10-2L-1-9Z" fill="#fff"/>';
  const note = c => `<path d="M-14 22V-24L24-32V14" fill="none" stroke="${c}" stroke-width="8"/><circle cx="-24" cy="22" r="12" fill="${c}"/><circle cx="14" cy="14" r="12" fill="${c}"/>`;
  const cal = c => `<rect x="-37" y="-31" width="74" height="68" rx="15" fill="${c}"/><path d="M-17-42V-24M17-42V-24" ${st(c, 9)}/><path d="M-24-7H24M-24 11H4" ${st('#fff', 7)}/>`;
  const chat = c => `<rect x="-41" y="-34" width="82" height="60" rx="24" fill="${c}"/><path d="M-20 18V42L8 20Z" fill="${c}"/>${g(0, -4, .7, 1, dots('#fff'))}`;
  const wash = c => `<rect x="-33" y="-41" width="66" height="82" rx="14" fill="${c}"/><circle cy="9" r="19" fill="none" stroke="#fff" stroke-width="7"/><circle cx="-17" cy="-25" r="5" fill="#fff"/>`;
  const cafe = c => `<path d="M-32-20H20V6a24 24 0 0 1-24 24H-8A24 24 0 0 1-32 6Z" fill="${c}"/><path d="M20-12h8a11 11 0 0 1 0 24H18" fill="none" stroke="${c}" stroke-width="7"/>`;
  const lock = c => `<path d="M-18-8V-22a18 18 0 0 1 36 0V-8" ${st(c, 9)}/><rect x="-30" y="-8" width="60" height="48" rx="12" fill="${c}"/><circle cy="14" r="7" fill="#fff"/>`;
  const pin = c => `<path d="M0 44C-26 10-34 0-34-14A34 34 0 0 1 34-14C34 0 26 10 0 44Z" fill="${c}"/><circle cy="-14" r="13" fill="#fff"/>`;
  const dots = c => `<circle cx="-24" r="8" fill="${c}"/><circle r="8" fill="${c}"/><circle cx="24" r="8" fill="${c}"/>`;
  const cup = (x, y, s, line) => g(x, y, s, 1, `<path d="M0 0H76V34a34 34 0 0 1-34 34H34A34 34 0 0 1 0 34Z" fill="#fff"${line ? ` stroke="${line}" stroke-width="4"` : ''}/><path d="M76 12h10a14 14 0 0 1 0 30H74" fill="none" stroke="${line ? '#e3b79c' : '#fff'}" stroke-width="9"/>`);
  const steam = (L, y, t, c, h = 34) => L.map((x, i) => { const v = (t * .55 + i * .37) % 1; return `<path d="M${x} ${n1(y - v * h)}c-14-20 14-34 0-56" opacity="${n3(Math.sin(v * Math.PI) * .95)}" ${st(c, 7)}/>`; }).join('');

  // ---- 人。av は丸の中、body は頭と肩
  const SH = 'M-69.8 89.1A70 64 0 0 1 69.8 89.1A113.2 113.2 0 0 1-69.8 89.1Z';
  const av = (c, tired = 0, d = 1) => `<circle r="112" fill="${c}"/>` + (tired < .01 ? `<circle cy="-26" r="37" fill="#fff"/><path d="${SH}" fill="#fff"/>`
    : `<g clip-path="url(#fu-ac)"><g transform="translate(0 ${n1(20 * tired)}) rotate(${n1(d * 12 * tired)})" fill="#fff"><circle cy="-26" r="37"/><path d="M-70 160V94A70 64 0 0 1 70 94V160Z"/></g></g>`);
  const body = (c, hx = 0, hy = 0) => `<circle cx="${n1(hx)}" cy="${n1(hy)}" r="72" fill="${c}"/><path d="M-122 330V218A122 128 0 0 1 122 218V330Z" fill="${c}"/>`;
  // 大勢の人。丸と、頭と肩を、2つの形にまとめて描く（1コマずつ描き直しても軽いように）
  const crowd = (L, s, c) => { const q = r => n1(r * s), d = (x, y, r) => `M${n1(x - r * s)} ${n1(y)}a${q(r)} ${q(r)} 0 1 0 ${q(2 * r)} 0a${q(r)} ${q(r)} 0 1 0-${q(2 * r)} 0`;
    return `<path fill="${c}" d="${L.map(([x, y]) => d(x, y, 112)).join('')}"/><path fill="#fff" d="${L.map(([x, y]) => d(x, y - 26 * s, 37) + `M${n1(x - 69.8 * s)} ${n1(y + 89.1 * s)}A${q(70)} ${q(64)} 0 0 1 ${n1(x + 69.8 * s)} ${n1(y + 89.1 * s)}A${q(113.2)} ${q(113.2)} 0 0 1 ${n1(x - 69.8 * s)} ${n1(y + 89.1 * s)}Z`).join('')}"/>`; };
  // 吹き出し（しっぽの先が 0,0）。s=1 は左の人、-1 は右の人。白い面に置くときは、細い線で囲む
  const say = (s, ic, line) => { const f = `<rect x="${s * 58 - 82}" y="-168" width="164" height="130" rx="54"/><path d="M${s * 8}-62Q${s * 10}-22 0 0Q${s * 34}-14 ${s * 54}-44Z"/>`;
    return (line ? `<g fill="${line}" stroke="${line}" stroke-width="9" stroke-linejoin="round">${f}</g>` : '') + `<g fill="#fff">${f}</g><g transform="translate(${s * 58} -103)">${ic}</g>`; };
  const chip = (ic, r = 66) => `<circle r="${r}" fill="#fff" stroke="${LINE}" stroke-width="5"/><g transform="scale(${n3(r / 72)})">${ic}</g>`;
  const RP = [['M100 80C82 48 34 38 34 66C34 94 78 96 100 80', W, 0], ['M100 80C118 48 166 38 166 66C166 94 122 96 100 80', M, 0], ['M100 82C90 102 76 124 64 142', W, .42], ['M100 82C110 102 124 124 136 142', M, .42]];
  const rib = (x, y, s, a, t, w = 13) => t <= a ? '' : g(x, y, s, 1, `<g transform="translate(-100 -90)" fill="none" stroke-width="${w}" stroke-linecap="round">${RP.map(([d, c, l]) => { const k = ss(a + l, a + l + .55, t); return k <= 0 ? '' : `<path pathLength="1" stroke="${c}"${k < 1 ? ` stroke-dasharray="1 2" stroke-dashoffset="${n3(1 - k)}"` : ''} d="${d}"/>`; }).join('')}</g>`);
  const phone = c => `<rect x="-36" y="-64" width="72" height="128" rx="17" fill="${c}"/><rect x="-26" y="-48" width="52" height="78" rx="7" fill="#fff"/><circle cy="47" r="7" fill="#fff"/>`;
  const pill = (x, y, w, s, bg = '#fff', c = '#4b4b57') => `<rect x="${x - w / 2}" y="${y - 32}" width="${w}" height="64" rx="32" fill="${bg}"/>${txt(x, y + 10, 29, s, c)}`;
  const HALF = ['M12 7A4.3 4.3 0 0 0 4 9.3C4 15 12 20 12 20l-1.4-4.2 2.2-2.6-2.2-2.8z', 'M12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20l-1.4-4.2 2.2-2.6-2.2-2.8z'];
  const WHOLE = 'M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20z';
  const words = (x, y, a, L, t) => P(x, y, 1, a, 99, t, `<g fill="#fff"><rect x="-150" y="-164" width="300" height="124" rx="46"/><path d="M-19-46Q-6-16 0 0Q6-16 19-46Z"/></g>${txt(0, -110, 31, L[0])}${txt(0, -65, 31, L[1])}`);
  const ends = (t, d) => ss(0, .3, t) * (1 - ss(d - .35, d, t));                                                // くり返す絵の、始めと終わり

  // ---- 場面。vb=絵の範囲、dur=長さ（秒）、loop=くり返す、from=動き始める所、still=止めた絵にする所、f=絵
  const S = {};
  const scene = (name, o) => { S[name] = { from: 0, still: o.dur, ...o }; };

  // ==== 1本目: 疲れる場面 ====
  // 寝る前に、スマホの中の人を次々に見る。流れる速さが上がり、色が抜けて、うつむく
  scene('photo', { vb: '0 0 692 540', dur: 8, loop: 1, from: .5, still: 5.4, f(t) {
    const k = ss(2.4, 6.4, t), v = t * 100 + t * t * 72, i0 = Math.floor(v / 176), c = ['#c4c6d2', '#b4b7c6', '#cfd1db'];
    return g(0, 0, 1, ends(t, 8), `<path d="M118 58a46 46 0 1 0 44 62 38 38 0 0 1-44-62z" fill="#ffc861"/>` + [[212, 66, 6], [60, 168, 5], [306, 120, 5]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc861" opacity="${n3(.55 + .45 * Math.sin(t * 2.4 + i * 2))}"/>`).join('')
      + g(206, 284, .98, 1, body(col(Wc, Gc, .1 + .9 * k), 12 + 10 * k, 2 * Math.sin(t * 2.2) + 26 * k), 4)
      + `<rect x="397" y="35" width="226" height="460" rx="41" fill="#fff" stroke="#c9cad4" stroke-width="10"/><g clip-path="url(#fu-sc)">`
      + R(5, i => g(510, 120 + i * 176 - v % 176, 1, 1, `<rect x="-84" y="-76" width="168" height="152" rx="26" fill="#f1f2f6"/>${g(0, 0, .56, 1, av(c[(i0 + i) % 3]))}`)) + '</g>'
      + pill(510, 446, 190, `今日${20 + i0}人目`, `#fff" stroke="#c9cad4" stroke-width="4`));
  } });
  // いいねが集まりすぎて選べない人と、送っても返ってこない人
  scene('like', { vb: '0 0 692 540', dur: 8, loop: 1, from: .5, still: 5.6, f(t) {
    const k = ss(3, 6, t), X = [62, 167, 272], Y = 92, o = ends(t, 8); let h = '';
    const n = 1 + Math.floor(98 * cl((t - .4) / 4.6) ** 1.7);
    let l = X.map((x, i) => g(x, Y, .34, 1, av(col(Mc, Gc, .35), 0, 1))).join('');
    for (let i = 0; i < 84; i++) { const a = -.5 + 6.7 * (i / 84) ** .66, q = cl((t - a) / 1.05); if (q <= 0 || q >= 1) continue; const e = q * q * (3 - 2 * q), x0 = X[i % 3];
      l += g(mix(x0, 167, e) + Math.sin(e * Math.PI) * (rnd(i) - .5) * 90, mix(Y + 34, 330, e), .46 * (1 - .5 * ss(.8, 1, q)), ss(0, .15, q), heart(W)); }
    l += g(167, 342, .78 * (1 + .04 * Math.sin(t * 11) * (1 - .6 * k)), 1, av(col(Wc, Gc, .85 * k), .9 * k, -1));
    l += g(258, 262, 1, 1, `<rect x="-46" y="-28" width="92" height="56" rx="28" fill="#80808d"/><text y="13" text-anchor="middle" font-size="36" font-weight="600" class="o" fill="#fff">${n >= 99 ? '99+' : n}</text>`);
    let r = X.map(x => g(x, Y, .34, 1, av('#c4c6d2'))).join('');
    [[.5, 1], [1.6, 0], [2.7, 2], [3.8, 1]].forEach(([a, j]) => { const q = cl((t - a) / .95), e = q * q * (3 - 2 * q), f = cl((t - a - .95) / 1.1); if (q <= 0 || f >= 1) return; const x = mix(167, X[j], e);
      r += f > 0 ? g(x + (j - 1 || .4) * 16 * f, mix(Y + 46, 236, f * f), .5, 1 - ss(.45, 1, f), heart('#bdbdc8'), (j - 1 || .6) * 34 * f) : g(x, mix(262, Y + 46, e), .5, ss(0, .15, q), heart(M)); });
    r += g(167, 342, .78, 1, av(col(Mc, Gc, .9 * k), .9 * k, 1));
    const half = (x, c, s) => `<g transform="translate(${x} 0)"><rect width="334" height="540" rx="52" fill="#f6f6f9"/><g opacity="${n3(o)}">${c}</g>${txt(167, 494, 30, s, '#4b4b57')}</g>`;
    return half(0, l, '多すぎる') + half(358, r, '返ってこない');
  } });
  // 話が続いたと思ったら、相手がいなくなる。日にちだけが増えていく
  scene('reply', { vb: '0 0 692 540', dur: 9, loop: 1, from: .3, still: 7.6, f(t) {
    const away = ss(4, 5, t), k = ss(5.6, 7.6, t), inn = 1 - back(0, .7, t), d = Math.min(4, 1 + Math.floor((t - 5.2) / .6));
    const p = (x, s, c, a, more) => g(x - s * inn * 260, 296, .86, more, body(c, s * (5 + 3 * Math.sin(t * 2.2 + s)), 4 + 22 * (s > 0 ? k : 0) - 12 * a));
    return g(0, 0, 1, ends(t, 9), p(172, 1, col(Wc, Gc, .75 * k), talk(t, .5, 1) + talk(t, 2.4, 1), 1)
      + g(110 * away, 0, 1, 1 - .72 * away, p(520, -1, col(Mc, Gc, away), talk(t, 1.4, 1), 1) + g(496, 474, .86, 1, phone('#8f93a8'), -8))
      + g(196, 474, .86, 1, phone('#8f93a8'), 8)
      + P(212, 216 + 3 * Math.sin(t * 2), .92, .5, 2.2, t, say(1, cafe('#c98f6b'))) + P(480, 216 + 3 * Math.sin(t * 2 + 1), .92, 1.4, 3.6, t, say(-1, note(M))) + P(212, 216 + 3 * Math.sin(t * 2), .92, 2.4, 4.6, t, say(1, mount()))
      + P(212, 216 + 3 * Math.sin(t * 2), .92, 5, 99, t, say(1, dots(DIM)))
      + P(560, 60, 1, 5.1, 99, t, pill(0, 0, 214, `既読　${Math.max(1, d)}日前`)));
  } });
  // カフェで話していて、考えの違いに気づく。ハートが二つに割れる
  scene('differ', { vb: '0 0 692 540', dur: 8.4, loop: 1, from: .5, still: 6.4, f(t) {
    const inn = 1 - back(0, .7, t), k = ss(3.7, 5.2, t), f = ss(3.6, 4.4, t), beat = 1 + .05 * Math.abs(Math.sin(t * 4)) * (1 - k);
    const p = (x, s, c, a) => g(x - s * inn * 260, 296, .8, 1, body(c, s * (6 + 3 * Math.sin(t * 2.2 + s) - 20 * k), 14 * k - 12 * talk(t, a, 1.2)));
    return g(0, 0, 1, ends(t, 8.4), `<g clip-path="url(#fu-tc)">${p(180, 1, col(Wc, Gc, .7 * k), 1)}${p(512, -1, col(Mc, Gc, .7 * k), 2.3)}</g>`
      + words(178, 216, 1, ['子どもは、', 'ほしい'], t) + words(514, 216, 2.3, ['子どもは、', '考えていない'], t)
      + g(346, 300, 4.7 * back(.3, .75, t) * beat, 1, `<g transform="translate(-12 -12.6)">${f <= 0 ? `<path d="${WHOLE}" fill="${W}"/>` : HALF.map((d, i) => { const s = i ? 1 : -1; return `<path d="${d}" fill="${col([240, 82, 127], [178, 180, 194], f)}" transform="translate(${n3(s * 2.3 * f)} ${n3(.6 * f)}) rotate(${n1(s * 9 * f)} 12 20)"/>`; }).join('')}</g>`)
      + `<rect x="42" y="474" width="608" height="26" rx="13" fill="#d9b9a4"/><rect x="326" y="500" width="40" height="60" fill="#c9a68f"/>` + cup(238, 414, .88) + cup(386, 414, .88) + steam([258, 282, 406, 430], 402, t, '#fff', 26));
  } });

  // ==== 2本目: 二人で話す場面 ====
  const duo = (t, inn, k, a1, a2, y = 374) => [[170, 1, Wc, a1], [522, -1, Mc, a2]].map(([x, s, c, a]) => g(x - s * inn * 260, y, .72, 1, body(col(c, Gc, k), s * (6 + 3 * Math.sin(t * 2.2 + s)), 12 * k - 13 * a))).join('');
  // 休みの日。家でゆっくりしたい人と、出かけたい人。午前と午後に分ける
  scene('holiday', { vb: '0 0 692 580', dur: 8.4, loop: 1, from: .5, still: 6.8, f(t) {
    const fly = (a, x1, y1, x2, y2, ic) => { const q = ss(a, a + .8, t); return g(mix(x1, x2, q), mix(y1, y2, q) - Math.sin(q * Math.PI) * 26, mix(.7, .94, q), 1, ic); };
    const slot = (x, s, w, a) => `<rect x="${x - 122}" y="22" width="244" height="188" rx="38" fill="#fff"/>${txt(x, 62, 28, s, '#6b6b78')}${t > a ? txt(x, 190, 30, w, INK, ` opacity="${n3(ss(a, a + .3, t))}"`) : ''}`;
    const both = talk(t, 5, 1.3);
    return g(0, 0, 1, ends(t, 8.4), slot(216, '午前', '家でゆっくり', 3.7) + slot(476, '午後', 'お出かけ', 4.5) + duo(t, 1 - back(0, .7, t), 0, talk(t, .8, 1) + both, talk(t, 1.8, 1) + both, 398)
      + P(202, 338, .7, .8, 3.15, t, say(1, t < 2.95 ? home(W) : '')) + P(490, 338, .7, 1.8, 3.95, t, say(-1, t < 3.75 ? mount() : ''))
      + (t >= 2.95 ? fly(2.95, 243, 266, 216, 118, home(W)) : '') + (t >= 3.75 ? fly(3.75, 449, 266, 476, 122, mount()) : '') + rib(346, 412, .7, 5.3, t));
  } });
  // 住む場所。もしもの話の中で、印が二人の家のあいだを動いて、まん中に家が建つ
  scene('live', { vb: '0 0 692 580', dur: 8.4, loop: 1, from: .8, still: 7, f(t) {
    const x = t < 2.6 ? mix(200, 492, ss(1.3, 2.4, t)) : t < 4 ? mix(492, 200, ss(2.8, 3.9, t)) : mix(200, 346, ss(4.1, 4.9, t)), hop = Math.abs(Math.sin((x - 200) / 292 * Math.PI * 2)) * 10, look = (x - 346) / 146;
    const both = talk(t, 5.6, 1.3), done = back(5, 5.45, t), inn = 1 - back(0, .7, t);
    return g(0, 0, 1, ends(t, 8.4), P(346, 118, 1, .4, 99, t, `<g fill="#fff"><rect x="-296" y="-100" width="592" height="212" rx="88"/><circle cx="-150" cy="140" r="15"/><circle cx="-164" cy="176" r="8"/><circle cx="150" cy="140" r="15"/><circle cx="164" cy="176" r="8"/></g>${txt(0, -52, 30, 'もし一緒に暮らすなら')}<path d="M-164 66H164" stroke="#c9cad4" stroke-width="7" stroke-dasharray="2 17" stroke-linecap="round" fill="none"/>${g(-222, 40, .86, 1, home(W))}${g(222, 40, .86, 1, home(M))}`)
      + (t > 1 ? g(x, 140 - hop - 16 * done, .8 * back(1, 1.35, t), 1 - ss(5.1, 5.4, t), pin(DIM)) : '') + (done ? g(346, 148, 1.06 * done, 1, home('#8cc7a2')) : '')
      + [[170, 1, Wc], [522, -1, Mc]].map(([px, s, c]) => g(px - s * inn * 260, 394, .72, 1, body(col(c, Gc, 0), 14 * look * ss(1, 1.4, t) + s * 6 * ss(5, 5.4, t), -3 - 13 * both))).join('')
      + rib(346, 408, .7, 5.9, t));
  } });
  // 聞きにくい話。二人とも言い出せない。片方が先に自分の考えを話すと、もう片方も話し始める
  scene('ask', { vb: '0 0 692 560', dur: 9, loop: 1, from: .9, still: 7.4, f(t) {
    const k = .6 * ss(1.4, 2.6, t), kl = k * (1 - ss(3.4, 4.2, t)), kr = k * (1 - ss(5, 5.8, t)), inn = 1 - back(0, .7, t), near = ss(5, 6, t);
    const p = (x, s, c, q, a) => g(x - s * inn * 260, 316, .84, 1, body(col(c, Gc, q), s * (6 + 3 * Math.sin(t * 2.2 + s) + 6 * near), 26 * q - 13 * a));
    const turn = (a, b, x, s, ic) => { const f = ss(a + .7, a + 1, t); return P(x, 248 + 3 * Math.sin(t * 2 + s), .86, a, b, t, say(s, `<g opacity="${n3(1 - f)}">${ic}</g><g opacity="${n3(f)}">${dots(DIM)}</g>`)); };
    return g(0, 0, 1, ends(t, 9), p(170, 1, Wc, kl, talk(t, 3.7, 1.2)) + p(522, -1, Mc, kr, talk(t, 5.2, 1.2))
      + turn(.8, 3.5, 208, 1, child(W)) + turn(1.3, 5, 484, -1, child(M)) + words(178, 234, 3.6, ['子どもは、', 'ほしいです'], t) + words(514, 234, 5.1, ['まだ', '分からないです'], t));
  } });

  // ==== Steady の場面（紹介動画の 1、2、3、5） ====
  // 紹介: 大事にしたいことを伺い、たくさんの人の中からSteadyが一人を選ぶ。二人のあいだにリボン
  const PPL = Array.from({ length: 35 }, (_, i) => [150 + (i % 7) * 120, 1260 + Math.floor(i / 7) * 96]).filter((_, i) => i !== 17);
  scene('pick', { vb: '34 600 952 1100', dur: 4.1, from: .72, f(u) {
    const go = ss(.25, .7, u), sel = ss(2, 2.7, u), dim = 1 - .4 * ss(2.7, 3.3, u);
    let h = g(0, 0, 1, .72 * go * dim, crowd(PPL, .33, '#c9cad4')) + g(510, 1452, 1, ss(2.1, 2.5, u), `<circle r="37" fill="#ffebf1" stroke="${PK}" stroke-width="4"/>`);
    const sq = [[270, 1260], [750, 1356], [390, 1548], [510, 1452]], q = cl((u - .9) / 1) * 3, j = Math.min(2, Math.floor(q)), z = ss(0, 1, q - j);
    h += g(mix(sq[j][0], sq[j + 1][0], z), mix(sq[j][1], sq[j + 1][1], z), 1, ss(.75, .95, u) * (1 - ss(2, 2.2, u)), `<circle r="52" fill="none" stroke="${PK}" stroke-width="8"/>`);
    h += g(290, 900, 1.3 * back(.1, .5, u), cl((u - .1) / .12), av('#f06e92'));
    [[122, 736, home(W), .35], [290, 682, coin(W), .5], [458, 736, child(W), .65]].forEach(([x, y, ic, a]) => { const k = ss(1.15, 1.65, u); h += P(mix(x, 290, k), mix(y, 900, k), 1.1 * (1 - .7 * k), a, 1.5, u, chip(ic)); });
    const c = ss(1.85, 2.05, u);
    h += g(mix(510, 730, sel), mix(1452, 900, sel), mix(.33, 1.3, sel), mix(.72, 1, c) * go, av(col([201, 202, 212], Mc, c)));
    return h + rib(510, 900, .95, 3, u);
  } });
  // 紹介: お相手の答えと、自分の答えが並ぶ。同じ考えにリボン
  const rows = L => ({ vb: '180 700 660 850', dur: 4.7, from: 1.7, f(u) {
    let h = g(510, 868, 1.2 * back(.1, .55, u), cl((u - .1) / .25), av('#5fbae6'));
    L.forEach(([ic, w], i) => { const y = 1120 + i * 150, a = .75 + i * .4;
      h += P(510, y, 1, a, 99, u, `<rect x="-290" y="-62" width="580" height="124" rx="62" fill="#fff" stroke="${LINE}" stroke-width="5"/>${g(-214, 0, .82 * back(a + .3, a + .6, u), 1, ic(W))}${g(-116, 0, .82 * back(a + .15, a + .45, u), 1, ic(M))}<text x="-46" y="15" font-size="42" font-weight="700" fill="${INK}">${w}</text>`) + rib(694, y + 4, .48, 2.6 + i * .5, u); });
    return h;
  } });
  scene('match', rows([[child, '子ども'], [coin, 'お金'], [home, '住まい']]));
  scene('daily', rows([[cal, '休みの日'], [chat, '連絡'], [coin, 'お金']]));
  // 会う: 水曜日のご紹介から翌週の日曜日までの2週間に、お二人の会える日が出そろい、二人とも都合がいい日にリボン。カフェで会う（会う日の候補は、ご紹介の翌日から11日。前の絵は3週間あり、先のことに見えた）
  const INTRO = (x, y) => `<text x="${x - 73}" y="${y + 9}" font-size="25" font-weight="700" fill="${INK}" text-anchor="middle">ご紹介</text><rect x="${x - 21.5}" y="${y - 21.5}" width="43" height="43" rx="11" fill="#fff" stroke="#a4a4b0" stroke-width="3"/><g fill="#8f93a8"><circle cx="${x}" cy="${y - 6.5}" r="7"/><path d="M${x - 12.5} ${y + 14}v-1a12.5 11 0 0 1 25 0v1Z"/></g>`; // 水曜日のマス。ことばは、始まる前の月曜日と火曜日の空いた所に置く
  const WD = ['4,0', '6,0', '2,1', '5,1'], MD = ['3,0', '5,0', '1,1', '5,1'];
  scene('meet', { vb: '40 600 940 1130', dur: 5.7, from: .7, f(u) {
    let c = R(7, d => `<text x="${d * 53 + 23}" y="-14" text-anchor="middle" font-size="27" font-weight="700" fill="#4b4b57">${'月火水木金土日'[d]}</text>`);
    const at = (d, r, k, inner) => k <= 0 ? '' : `<g transform="translate(${d * 53 + 23} ${r * 53 + 23}) scale(${n3(k)})">${inner}</g>`, sq = f => `<rect x="-23" y="-23" width="46" height="46" rx="12" ${f}/>`;
    for (let r = 0; r < 2; r++) for (let d = 0; d < 7; d++) { const k = d + ',' + r, hit = k === '5,1', wi = WD.indexOf(k), mi = MD.indexOf(k);
      if (k === '2,0') { c += INTRO(d * 53 + 23, 23); continue; }
      if (r < 1 && d < 2) continue;
      c += `<rect x="${d * 53}" y="${r * 53}" width="46" height="46" rx="12" fill="#f1f2f6"/>`;
      if (wi >= 0 && !(hit && u > 3.2)) c += at(d, r, back(.45 + wi * .13, .8 + wi * .13, u), sq(`fill="${W}"`));
      if (mi >= 0 && !(hit && u > 3.2)) c += at(d, r, back(1.1 + mi * .14, 1.45 + mi * .14, u), hit ? `<path d="M0-23H11a12 12 0 0 1 12 12V11a12 12 0 0 1-12 12H0Z" fill="${M}"/>` : sq(`fill="${M}"`));
      if (hit && u > 2.5) c += `<g opacity="${n3(ss(2.5, 2.8, u))}">${at(d, r, 1 + .25 * Math.sin(cl((u - 2.5) / .5) * Math.PI), sq(`fill="#fff" stroke="${PK}" stroke-width="4"`))}</g>` + rib(d * 53 + 23, r * 53 + 25, .27, 2.65, u, 17); }
    const m = ss(3.4, 4.1, u), cal = g(510, mix(1120, 736, m), 2.25, cl((u - .1) / .25), `<g transform="translate(-182 0)">${c}</g>`);
    const inn = 1 - back(3.6, 4.4, u), p = (x, s, cc) => g(x - s * inn * 420, 1000, 1, 1, body(cc, s * (5 + 2 * Math.sin(u * 2.2 + s)), 0));
    return (u > 3.5 ? g(0, 120, 1, ss(3.5, 4, u), `<g fill="#e3b79c"><rect x="172" y="1120" width="150" height="214" rx="46"/><rect x="698" y="1120" width="150" height="214" rx="46"/></g>${p(262, 1, W)}${p(758, -1, M)}<rect x="100" y="1330" width="820" height="34" rx="17" fill="#c98f6b"/><rect x="488" y="1364" width="44" height="220" fill="#b57d5a"/><rect x="390" y="1575" width="240" height="24" rx="12" fill="#b57d5a"/>${cup(384, 1262, 1, '#c9cad4')}${cup(560, 1262, 1, '#c9cad4')}${steam([408, 438, 584, 614], 1245, u, '#e3b79c')}`) : '') + rib(510, 1222, 1.2, 4.6, u) + cal;
  } });
  // お互いを知る: Steadyが一つ聞き、二人が別々に答え、同時に開く（問いと答えは、アプリの登録の問い kakei の文）
  scene('open', { vb: '90 690 840 822', dur: 4.4, from: 1.5, f(u) {
    const f = ss(2.5, 3.1, u), open = f > .5, fx = Math.max(.03, Math.abs(Math.cos(f * Math.PI)));
    const c = (x, cc, a) => g(x, 1390, back(a, a + .4, u), cl((u - a) / .12), `<g transform="scale(${n3(fx)} 1)"><rect x="-162" y="-106" width="324" height="212" rx="44" fill="${open ? '#fff' : cc}" stroke="${cc}" stroke-width="8"/>${open ? txt(0, -10, 50, 'ひとつに') + txt(0, 54, 50, 'まとめたい') : `<g transform="scale(1.25)">${lock('#fff')}</g>`}</g>`);
    return g(510, 800, back(.15, .6, u), cl((u - .15) / .15), `<rect x="-412" y="-104" width="824" height="208" rx="60" fill="#e7f6fd"/><text x="-352" y="-14" font-size="50" font-weight="700" fill="${INK}">一緒に暮らすなら、</text><text x="-352" y="54" font-size="50" font-weight="700" fill="${INK}">お金をどう管理したいですか？</text>`)
      + g(270, 1110, 1.15, ss(.05, .35, u), av('#f06e92')) + g(750, 1110, 1.15, ss(.05, .35, u), av('#5fbae6')) + c(270, W, .95) + c(750, M, 1.35) + rib(510, 1390, .9, 3.3, u);
  } });

  // お会いしたあと、お二人のスマートフォンに出る、同じ話題カード（問いと答えは、アプリの問い t6 の文。答えは、お二人とも押すと並ぶ）
  scene('cards', { vb: '0 0 760 800', dur: 4.6, from: 1.2, f(u) {
    const a1 = ss(2, 2.3, u), a2 = ss(2.5, 2.8, u);
    const box = (y, c, f, k, w) => `<rect x="-144" y="${y}" width="288" height="92" rx="26" fill="${f}" stroke="${c}" stroke-width="4"/>` + (k > 0 ? `<g opacity="${n3(k)}">${txt(0, y + 58, 33, w)}</g>` : '') + (k < 1 ? `<g opacity="${n3(1 - k)}">${g(0, y + 46, .62, 1, dots('#b9bac8'))}</g>` : '');
    const ph = (x, d) => g(x, 510, back(d, d + .45, u), cl((u - d) / .15), `<rect x="-174" y="-278" width="348" height="556" rx="52" fill="#fff" stroke="#c9cad4" stroke-width="8"/><rect x="-46" y="-252" width="92" height="12" rx="6" fill="#dfe0e7"/>`
      + g(0, 24 * (1 - ss(1.1, 1.5, u)), 1, ss(1.1, 1.5, u), `<rect x="-154" y="-222" width="308" height="210" rx="34" fill="#e7f6fd"/>${txt(0, -152, 36, '予定のない')}${txt(0, -102, 36, '休みの日は、')}${txt(0, -52, 36, 'どう過ごす？')}` + box(14, W, '#fff', a1, '家でゆっくり') + box(126, M, '#fff', a2, '家でゆっくり')));
    return g(196, 112, .86, ss(.05, .35, u), av('#f06e92')) + g(564, 112, .86, ss(.05, .35, u), av('#5fbae6')) + ph(196, .3) + ph(564, .42) + rib(380, 118, .86, 3.2, u);
  } });

  // ==== 3本目: 選び方の場面 ====
  // 登録のときに、考え方や暮らし方を伺う。鍵は、ご紹介のときに相手に見せない答え（家の最寄り駅と、お相手への希望）
  scene('listen', { vb: '86 664 848 792', dur: 3.6, from: .35, f(u) {
    const L = [[250, 760, home(W), 1], [770, 760, child(M)], [190, 1080, coin('#f5b942')], [830, 1080, cafe('#c98f6b')], [330, 1364, mount()], [690, 1364, heart(W), 1]];
    return g(510, 1060, 1.6 * back(0, .4, u), 1, av('#f06e92')) + L.map(([x, y, ic, pv], i) => P(x, y + 5 * Math.sin(u * 2 + i) * (1 - ss(3, 3.6, u)), 1.25, .3 + i * .28, 99, u, chip(ic) + (pv ? g(48, 46, .5 * back(2.4 + i * .1, 2.8 + i * .1, u), 1, `<circle r="50" fill="#1b74a3"/><g transform="translate(0 -4) scale(.62)">${lock('#fff')}</g>`) : ''))).join('');
  } });
  // どの答えの方をご紹介してほしいかを選ぶ。選んだ答えの方だけに色がつく（問いと5つの答えは、アプリの登録の問い kodomo の文。数字は、その答えの方の人数の例）
  const ANS = [['ほしくない', 1], ['あまりほしくない', 2], ['どちらとも言えない', 2], ['どちらかといえば、ほしい', 2], ['ぜひほしい', 2]];
  scene('choose', { vb: '-4 0 688 776', dur: 4, from: .75, f(u) {
    const inn = a => ss(a, a + .35, u);
    return g(340, 62 - 14 * (1 - inn(.05)), 1, inn(.05), `<rect x="-340" y="-58" width="680" height="116" rx="42" fill="#e7f6fd"/>${txt(0, 15, 41, '子どもは、ほしいですか？')}`)
      + ANS.map(([w, n], i) => { const on = i > 2, a = .3 + i * .12, b = 2.1 - (i - 3) * .5, k = on ? ss(b, b + .2, u) : 0, c = on ? ss(2.6, 3.1, u) : 0, off = on ? 1 : 1 - .5 * ss(2.6, 3.1, u);
        return g(340, 200 + i * 126 + 22 * (1 - inn(a)), 1, inn(a), `<rect x="-338" y="-52" width="490" height="104" rx="30" fill="${col([255, 255, 255], [255, 235, 241], k)}" stroke="${col([236, 236, 241], [214, 58, 104], k)}" stroke-width="5"/><rect x="-306" y="-22" width="44" height="44" rx="13" fill="${col([255, 255, 255], [214, 58, 104], k)}" stroke="${col([201, 202, 212], [214, 58, 104], k)}" stroke-width="5"/>${k > 0 ? g(-284, 0, back(b, b + .3, u), 1, `<path d="M-11 1L-3 9L12-8" ${st('#fff', 6)}/>`) : ''}<text x="-240" y="11" font-size="31" font-weight="700" fill="${INK}">${w}</text>`)
          + R(n, j => g(554 + j * 86, 200 + i * 126, .355 * back(a + .15 + j * .06, a + .55 + j * .06, u) * (1 + .12 * Math.sin(cl((u - 2.6) / .5) * Math.PI) * (on ? 1 : 0)), off, av(col([201, 202, 212], Mc, c)))); }).join('');
  } });
  // 全員の組み合わせを一度に考えて、お互いに合う方どうしを、おひとりずつ
  const PR = [2, 0, 3, 1], ROW = [84, 228, 372, 516];
  scene('pairs', { vb: '0 0 670 600', dur: 5.3, from: .7, f(u) {
    const mv = ss(2.7, 3.7, u), line = 1 - ss(2.2, 2.8, u), side = a => 540 + Math.min(1, 3 * Math.sin(mv * Math.PI)) * (PR[a] < a ? -72 : 62); let h = '';
    if (line > 0) h += `<g opacity="${n3(line)}" fill="none" stroke="#c9cad4" stroke-width="4">${R(16, i => { const a = i >> 2, b = i & 3, k = ss(.6 + i * .06, 1.1 + i * .06, u); return k <= 0 ? '' : `<path pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${n3(1 - k)}" d="M194 ${ROW[a]}L476 ${ROW[b]}"/>`; })}</g>`;
    if (u > 1.9) h += `<g fill="none" stroke="${PK}" stroke-width="7" stroke-linecap="round" opacity="${n3(ss(1.9, 2.2, u) * (1 - ss(3.5, 3.8, u)))}">${R(4, a => `<path pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${n3(1 - ss(1.9 + a * .1, 2.4 + a * .1, u))}" d="M194 ${ROW[a]}L${n1(side(a) - 64)} ${n1(mix(ROW[PR[a]], ROW[a], mv))}"/>`)}</g>`;
    h += R(4, a => g(130, ROW[a], .56 * back(a * .08, .4 + a * .08, u), 1, av('#f06e92')) + g(side(a), mix(ROW[PR[a]], ROW[a], mv), .56 * back(.15 + a * .08, .55 + a * .08, u), 1, av('#5fbae6')));
    return h + R(4, a => rib(335, ROW[a] + 4, .72, 3.8 + a * .16, u));
  } });

  const DEFS = '<clipPath id="fu-ac"><circle r="112"/></clipPath><clipPath id="fu-sc"><rect x="402" y="40" width="216" height="450" rx="36"/></clipPath><clipPath id="fu-tc"><path d="M-400 0H1200V480H-400Z"/></clipPath>';
  if (typeof module !== 'undefined') { module.exports = { S, DEFS, K: { g, st, av, heart, dots, coin, wash, HALF, R } }; return; }

  // ---- ページの中で動かす。絵が見えているあいだだけ進める。くり返さない絵は最後の形で止まり、画面から出て戻ると、もう一度動く
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const P0 = [...document.querySelectorAll('svg[data-fu]')].map(el => { const s = S[el.dataset.fu]; return { el, s, box: el.firstElementChild, t: s.from, on: false }; });
  const draw = p => { p.box.innerHTML = p.s.f(p.t); };
  let last = 0, raf = 0;
  const tick = now => { raf = 0; const dt = (now - last) / 1000;
    if (dt >= .03) { last = now; P0.forEach(p => { if (!p.on) return; p.t += Math.min(dt, .1) * (p.s.loop ? 1 : .85); if (p.t >= p.s.dur) { if (p.s.loop) p.t %= p.s.dur; else { p.t = p.s.dur; p.on = false; } } draw(p); }); }
    if (P0.some(p => p.on)) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver(es => es.forEach(e => { const p = P0.find(x => x.el === e.target);
    if (e.intersectionRatio >= .3) p.on = p.s.loop || p.t < p.s.dur; else if (!e.isIntersecting) { p.on = false; if (!p.s.loop && p.t > p.s.from) { p.t = p.s.from; draw(p); } } else if (p.s.loop) p.on = false;
    if (p.on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }), { threshold: [0, .3] });
  P0.forEach(p => { if (!p.s.loop) draw(p); io.observe(p.el); });
})();
