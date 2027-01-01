// 6つの場面の「これから」の絵を、画面に入ったときに動かす。動きは紹介動画と同じで、3〜4秒で止まる。
// はじめに置いてある絵（/img/now-1〜6.svg）は、動き終わった形と同じ。JavaScript が動かない所と、動きを減らす設定の人には、その絵がそのまま出る。
// 絵を直すときは、ここの場面を直してから now-1〜6.svg も作り直す（README の「6つの場面の絵」）。
// 決まり: 人は丸と、頭と肩の形だけ。左がピンク、右がブルー。同じ考えの印はリボンで、人には重ねない。
(() => {
  const W = '#f0527f', M = '#4fb6e6', AW = '#f06e92', AM = '#5fbae6', INK = '#26262e', PK = '#d63a68', LINE = '#ececf1';
  const cl = x => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k, n1 = x => +x.toFixed(1), n3 = x => +x.toFixed(3);
  const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  // 時刻 t が a から b へ進むあいだに 0 から 1 へ。ss はなめらかに、back は少し行きすぎてから止まる
  const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const back = (a, b, t) => { const x = cl((t - a) / (b - a)), c = 1.6; return x <= 0 ? 0 : 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  const bump = (a, b, t) => Math.sin(cl((t - a) / (b - a)) * Math.PI);                                   // 0 から 1 へふくらんで、0 に戻る
  const col = (a, b, k) => `rgb(${[0, 1, 2].map(i => Math.round(mix(a[i], b[i], k))).join()})`;

  // ---- 部品。g は「場所・大きさ・濃さ・傾き」をつけて置く。pop は a 秒に現れる
  const g = (x, y, s, o, c, r = 0) => o < .004 || s < .004 ? '' : `<g transform="translate(${n1(x)} ${n1(y)})${r ? ` rotate(${n1(r)})` : ''}${s === 1 ? '' : ` scale(${n3(s)})`}"${o < 1 ? ` opacity="${n3(o)}"` : ''}>${c}</g>`;
  const pop = (x, y, s, a, t, c, r) => g(x, y, s * back(a, a + .4, t), cl((t - a) / .12), c, r);
  const st = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const txt = (x, y, size, s, more = 'text-anchor="middle"') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${INK}" ${more}>${s}</text>`;
  const HEART = `<path transform="translate(-45 -41) scale(3.75)" d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z" fill="${W}"/>`;
  const DOTS = '<g fill="#a4a4b0"><circle cx="-24" r="8"/><circle r="8"/><circle cx="24" r="8"/></g>';
  const home = c => `<path d="M-38-4L0-38L38-4V34H-38Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/><rect x="-10" y="6" width="20" height="30" rx="4" fill="#fff"/>`;
  const coin = c => `<circle r="40" fill="${c}"/><path d="M-15-20L0 0L15-20M0 0V22M-14 4H14M-14 14H14" ${st('#fff', 7)}/>`;
  const child = c => `<circle cy="-20" r="20" fill="${c}"/><path d="M-30 38V30A30 28 0 0 1 30 30V38Z" fill="${c}"/><path d="M-7-18a8 8 0 0 0 14 0" ${st('#fff', 5)}/>`;
  const LOCK = `<path d="M-18-8V-22a18 18 0 0 1 36 0V-8" ${st('#fff', 9)}/><rect x="-30" y="-8" width="60" height="48" rx="12" fill="#fff"/><circle cy="14" r="7" fill="currentColor"/>`;
  const phone = c => `<rect x="-36" y="-64" width="72" height="128" rx="17" fill="${c}"/><rect x="-26" y="-48" width="52" height="78" rx="7" fill="#fff"/><circle cy="47" r="7" fill="#fff"/>`;
  const chip = ic => `<circle r="58" fill="#fff" stroke="${LINE}" stroke-width="5"/><g transform="scale(.82)">${ic}</g>`;
  const SUN = `<g ${st('#ffc861', 16)}>${R(8, i => `<path d="M0-104V-128" transform="rotate(${i * 45})"/>`)}</g><circle r="74" fill="#ffc861"/>`;
  // 人。av は丸の中の人、body は頭と肩。hx と hy で頭を動かす
  const av = c => `<circle r="112" fill="${c}"/><circle cy="-26" r="37" fill="#fff"/><path d="M-69.9 90.1A70 64 0 0 1 69.9 90.1A114 114 0 0 1-69.9 90.1Z" fill="#fff"/>`;
  const body = (c, hx, hy) => `<circle cx="${n1(hx)}" cy="${n1(hy)}" r="72" fill="${c}"/><path d="M-122 330V218A122 128 0 0 1 122 218V330Z" fill="${c}"/>`;
  // 吹き出し。しっぽの先が 0,0。s が 1 なら左の人、-1 なら右の人
  const say = (s, ic) => `<g filter="url(#art-sh)" fill="#fff"><rect x="${s * 58 - 82}" y="-168" width="164" height="130" rx="54"/><path d="M${s * 8}-62Q${s * 10}-22 0 0Q${s * 34}-14 ${s * 54}-44Z"/></g><g transform="translate(${s * 58} -103)">${ic}</g>`;
  // リボン。a 秒から1秒ほどで結ばれる
  const BOW = [['M100 80C82 48 34 38 34 66C34 94 78 96 100 80', W, 0], ['M100 80C118 48 166 38 166 66C166 94 122 96 100 80', M, 0], ['M100 82C90 102 76 124 64 142', W, .42], ['M100 82C110 102 124 124 136 142', M, .42]];
  const rib = (x, y, s, a, t, w = 13) => t <= a ? '' : g(x, y, s, 1, `<g transform="translate(-100 -90)" fill="none" stroke-width="${w}" stroke-linecap="round">${BOW.map(([d, c, l]) => { const k = ss(a + l, a + l + .55, t); return k <= 0 ? '' : `<path pathLength="1" stroke="${c}"${k < 1 ? ` stroke-dasharray="1 2" stroke-dashoffset="${n3(1 - k)}"` : ''} d="${d}"/>`; }).join('')}</g>`);

  // ---- 6つの場面。vb は絵の範囲、dur は長さ（秒）、f は t 秒のときの絵。f(0) が動き出す前、f(dur) が動き終わった形
  // 1 紹介: 大事にしたいことを伺い、たくさんの人の中からSteadyが一人を選ぶ
  // 大勢の人は、丸と、頭と肩を、2つの形にまとめておく（1コマずつ描き直しても軽いように）
  const CROWD = (() => {
    const L = Array.from({ length: 35 }, (_, i) => [150 + (i % 7) * 120, 1260 + Math.floor(i / 7) * 96]).filter((_, i) => i !== 17), z = v => n1(v * .32);
    const dot = (x, y, r) => `M${n1(x - r * .32)} ${n1(y)}a${z(r)} ${z(r)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r)} 0 1 0-${z(2 * r)} 0`;
    return `<path fill="#d3d3db" d="${L.map(([x, y]) => dot(x, y, 112)).join('')}"/><path fill="#fff" d="${L.map(([x, y]) => dot(x, y - 8.3, 37) + `M${n1(x - 22.4)} ${n1(y + 28.8)}A${z(70)} ${z(64)} 0 0 1 ${n1(x + 22.4)} ${n1(y + 28.8)}A${z(114)} ${z(114)} 0 0 1 ${n1(x - 22.4)} ${n1(y + 28.8)}Z`).join('')}"/>`;
  })();
  const STOPS = [[270, 1260], [750, 1356], [510, 1452]];
  const pick = t => {
    const q = cl((t - .75) / .8) * 2, j = Math.min(1, Math.floor(q)), z = ss(0, 1, q - j), up = ss(1.65, 2.35, t), blue = ss(1.5, 1.7, t), k = ss(.2, .65, t);
    return g(0, 0, 1, mix(.95, .55, ss(2.25, 2.85, t)), CROWD)
      + g(510, 1452, 1, ss(1.75, 2.15, t), `<circle r="37" fill="#ffebf1" stroke="${PK}" stroke-width="4"/>`)
      + g(mix(STOPS[j][0], STOPS[j + 1][0], z), mix(STOPS[j][1], STOPS[j + 1][1], z), 1, ss(.55, .75, t) * (1 - ss(1.65, 1.85, t)), `<circle r="52" fill="none" stroke="${PK}" stroke-width="8"/>`)
      + g(290, 950, 1.3 + .08 * bump(.35, .85, t), 1, av(AW))
      + [[504, 822, home(W)], [548, 950, coin(W)], [504, 1078, child(W)]].map(([x, y, ic]) => g(mix(x, 290, k), mix(y, 950, k), 1 - .6 * k, 1 - ss(.4, .65, t), chip(ic))).join('')
      + g(mix(510, 730, up), mix(1452, 950, up), mix(.32, 1.3, up), mix(.95, 1, blue), av(col([211, 211, 219], [95, 186, 230], blue)))
      + rib(510, 950, .95, 2.5, t);
  };
  // 2 紹介: お相手が大事にしていることに、自分の答えが並ぶ。同じ考えにリボン
  const know = t => g(510, 868, 1.2, 1, av(AM)) + [[child, '子ども'], [coin, 'お金'], [home, '住まい']].map(([ic, w], i) => { const y = 1120 + i * 150, a = .1 + i * .2;
    return g(510, y, 1, 1, `<rect x="-290" y="-62" width="580" height="124" rx="62" fill="#fff" stroke="${LINE}" stroke-width="5"/>${pop(-214, 0, .82, a, t, ic(W))}${g(-116, 0, .82, 1, ic(M))}${txt(-46, 15, 42, w, '')}`) + rib(694, y + 4, .48, .95 + i * .4, t); }).join('');
  // 3 会う: 水曜日のご紹介から翌週の日曜日までの2週間に、お二人の会える日が出そろい、二人とも都合がいい日にリボン。その日に、カフェで会う
  // 会う日の候補は、ご紹介の翌日の木曜日から、翌週の日曜日までの11日。記事の絵（column/futari.js の meet）と、マスも大きさも同じにする
  const INTRO = (x, y) => `<text x="${x - 73}" y="${y + 9}" font-size="25" font-weight="700" fill="${INK}" text-anchor="middle">ご紹介</text><rect x="${x - 21.5}" y="${y - 21.5}" width="43" height="43" rx="11" fill="#fff" stroke="#a4a4b0" stroke-width="3"/><g fill="#8f93a8"><circle cx="${x}" cy="${y - 6.5}" r="7"/><path d="M${x - 12.5} ${y + 14}v-1a12.5 11 0 0 1 25 0v1Z"/></g>`; // 水曜日のマス。ことばは、始まる前の月曜日と火曜日の空いた所に置く
  const HERS = ['4,0', '6,0', '2,1', '5,1'], HIS = ['3,0', '5,0', '1,1', '5,1'];
  const meet = t => {
    const cell = (x, y, k, f) => k <= 0 ? '' : g(x, y, k, 1, `<rect x="-23" y="-23" width="46" height="46" rx="12" ${f}/>`);
    let c = R(7, d => `<text x="${d * 53 + 23}" y="-14" font-size="27" font-weight="700" fill="#4b4b57" text-anchor="middle">${'月火水木金土日'[d]}</text>`);
    for (let r = 0; r < 2; r++) for (let d = r ? 0 : 2; d < 7; d++) {
      const k = d + ',' + r, x = d * 53 + 23, y = r * 53 + 23, w = HERS.indexOf(k), m = HIS.indexOf(k), both = w >= 0 && m >= 0, on = both ? ss(1.05, 1.3, t) : 0;
      if (k === '2,0') { c += INTRO(x, y); continue; }
      c += cell(x, y, 1, 'fill="#f1f2f6"');
      if (w >= 0 && on < 1) c += cell(x, y, 1, `fill="${W}"`);
      if (m >= 0 && on < 1) c += both ? g(x, y, back(.1 + m * .12, .45 + m * .12, t), 1, `<path d="M0-23H11a12 12 0 0 1 12 12V11a12 12 0 0 1-12 12H0Z" fill="${M}"/>`) : cell(x, y, back(.1 + m * .12, .45 + m * .12, t), `fill="${M}"`);
      if (on > 0) c += g(x, y, 1 + .25 * bump(1.05, 1.55, t), on, `<rect x="-23" y="-23" width="46" height="46" rx="12" fill="#fff" stroke="${PK}" stroke-width="4"/>`) + rib(x, y + 2, .27, 1.15, t, 17);
    }
    const up = ss(1.6, 2.2, t), cafe = ss(1.95, 2.35, t), far = 1 - back(1.95, 2.65, t);
    const cup = x => `<g transform="translate(${x} 1262)"><path d="M0 0H76V34a34 34 0 0 1-34 34H34A34 34 0 0 1 0 34Z" fill="#fff" stroke="#c9cad4" stroke-width="5"/><path d="M76 12h10a14 14 0 0 1 0 30H74" fill="none" stroke="#e3b79c" stroke-width="9"/></g>`;
    const steam = ss(2.4, 3.4, t), line = [408, 438, 584, 614].map((x, i) => `<path d="M${x} ${n1(1238 - i % 2 * 8 + 26 * (1 - steam))}c-14-20 14-34 0-56" opacity="${n3(.9 * steam)}" ${st('#e3b79c', 7)}/>`).join('');
    return g(0, 120, 1, cafe, `<g fill="#e3b79c"><rect x="172" y="1120" width="150" height="214" rx="46"/><rect x="698" y="1120" width="150" height="214" rx="46"/></g>${g(262 - far * 420, 1000, 1, 1, body(W, 6, 0))}${g(758 + far * 420, 1000, 1, 1, body(M, -6, 0))}<rect x="100" y="1330" width="820" height="34" rx="17" fill="#c98f6b"/><rect x="488" y="1364" width="44" height="220" fill="#b57d5a"/><rect x="390" y="1575" width="240" height="24" rx="12" fill="#b57d5a"/>${cup(384)}${cup(560)}${line}`)
      + rib(510, 1224, 1.2, 2.6, t) + g(510, mix(1120, 736, up), 2.25, 1, `<g transform="translate(-182 0)">${c}</g>`);
  };
  // カレンダー。上の帯と、日にちのマス。on のマスにリボンがつく
  const CAL = `<rect x="-146" y="-128" width="292" height="272" rx="40" fill="#fff" filter="url(#art-sh)"/><path d="M-146-62V-88a40 40 0 0 1 40-40H106a40 40 0 0 1 40 40V-62Z" fill="#8f93a8"/><path d="M-72-150V-108M72-150V-108" ${st('#b9bdcb', 18)}/>`
    + R(6, i => i === 4 ? '' : `<rect x="${-122 + (i % 3) * 84}" y="${-42 + Math.floor(i / 3) * 88}" width="76" height="76" rx="18" fill="#e9eaf0"/>`);
  // 4 次に会う約束: 帰りの駅。それぞれに伺い、二人とも「また会いたい」。次に会う日に、リボンがつく（12/30。前は、二人のスマホが結ばれて、連絡先を交換しているように見えた）
  const TRAIN = `<rect x="-32" y="-40" width="64" height="66" rx="16" fill="#8f93a8"/><rect x="-20" y="-26" width="40" height="24" rx="6" fill="#fff"/><circle cx="-14" cy="12" r="5" fill="#fff"/><circle cx="14" cy="12" r="5" fill="#fff"/><path d="M-20 28L-30 42M20 28L30 42" ${st('#8f93a8', 7)}/>`;
  const again = t => {
    const yes = ss(.4, .7, t), hop = -10 * Math.abs(Math.sin((t - .4) * 4)) * ss(.4, .7, t) * (1 - ss(1.2, 1.6, t));
    const ask = (x, s) => g(x, 918, 1, 1, say(s, g(0, 0, 1, 1 - yes, DOTS) + g(0, 0, back(.4, .85, t), yes, HEART)));
    return g(0, 120, 1, 1, `<rect y="500" width="1080" height="34" fill="#d5d8e2"/><path d="M838 534V582M220 534V574M380 534V574" stroke="#c4c8d4" stroke-width="8"/>`
      + g(838, 656, 1, 1, `<circle r="74" fill="#fff" stroke="#b9bdcb" stroke-width="12"/><g ${st('#c4c8d4', 6)}>${R(12, i => `<path d="M0-54V-46" transform="rotate(${i * 30})"/>`)}</g><path d="M0 0V-44" transform="rotate(${n1(60 - 18 * (2.8 - t))})" ${st('#8f93a8', 8)}/><path d="M0 0V-28" transform="rotate(${n1(60 - 1.5 * (2.8 - t))})" ${st('#8f93a8', 10)}/><circle r="7" fill="#8f93a8"/>`)
      + g(300, 628, 1, 1, `<rect x="-150" y="-56" width="300" height="112" rx="22" fill="#fff" stroke="#c4c8d4" stroke-width="7"/><g transform="translate(-72 0) scale(.82)">${TRAIN}</g><path d="M4 0H86M58-26L86 0L58 26" ${st('#8f93a8', 11)}/>`)
      + g(232, 1000, 1, 1, body(W, 6, hop)) + g(788, 1000, 1, 1, body(M, -6, hop))
      + '<rect y="1326" width="1080" height="594" fill="#e6e8ef"/><rect y="1326" width="1080" height="16" fill="#d5d8e2"/><rect y="1412" width="1080" height="26" fill="#ffd97a"/>'
      + [[22, W], [986, M]].map(([x, c]) => `<rect x="${x}" y="1166" width="72" height="164" rx="18" fill="#b9bdcb"/><rect x="${x + 14}" y="1188" width="44" height="14" rx="7" fill="${c}"/>`).join('')
      + ask(276, 1) + ask(744, -1) + pop(510, 1168, 1.02, 1.1, t, CAL) + g(510, 1168, 1.02, ss(1.6, 1.8, t), `<rect x="-44" y="40" width="88" height="88" rx="22" fill="#fff" stroke="${PK}" stroke-width="7"/>`) + rib(510, 1256, .52, 1.75, t, 16));
  };
  // 5 お互いを知る: Steadyが一つ聞き、二人が別々に答え、同時に開く（問いと答えは、アプリの問いと同じ文）
  const open = t => {
    const f = ss(.5, 1.1, t), seen = f > .5, w = Math.max(.03, Math.abs(Math.cos(f * Math.PI)));
    const card = (x, c) => g(x, 1390, 1, 1, `<g transform="scale(${n3(w)} 1)" color="${c}"><rect x="-165" y="-100" width="330" height="200" rx="44" fill="${seen ? '#fff' : c}" stroke="${c}" stroke-width="8"/>${seen ? txt(0, -10, 50, 'ひとつに') + txt(0, 52, 50, 'まとめたい') : `<g transform="scale(1.25)">${LOCK}</g>`}</g>`);
    return g(510, 800, 1, 1, `<rect x="-420" y="-92" width="840" height="184" rx="60" fill="#fff" filter="url(#art-sh)"/>${rib(-342, 4, .5, -9, t, 15)}${txt(-260, -14, 44, '一緒に暮らすなら、', '')}${txt(-260, 48, 44, 'お金をどう管理したいですか？', '')}`)
      + g(270, 1110, 1.15, 1, av(AW)) + g(750, 1110, 1.15, 1, av(AM)) + card(270, W) + card(750, M) + rib(510, 1390, .95, 1.35, t);
  };
  // 6 お付き合いのあと: 節目（3か月）の質問をきっかけに、公園のベンチでこれからのことを話す
  const bench = t => {
    const nod = a => -12 * Math.abs(Math.sin((t - a) * 3.4)) * ss(a, a + .3, t) * (1 - ss(a + .9, a + 1.3, t));
    const tree = (x, s) => g(x, 1420, s, .75, '<rect x="-13" y="-120" width="26" height="124" rx="8" fill="#c9a184"/><circle cy="-215" r="112" fill="#cfe6d3"/><circle cx="-56" cy="-155" r="70" fill="#cfe6d3"/><circle cx="58" cy="-152" r="66" fill="#c3dfc9"/>');
    return g(0, 120, 1, 1, g(900, 640, .62, 1, SUN, 306 - 14 * (2.9 - t)) + tree(70, 1.25) + tree(985, 1.45) + '<rect y="1416" width="1080" height="504" fill="#dcebd9"/><rect x="120" y="1150" width="780" height="30" rx="15" fill="#d9a983"/><rect x="120" y="1206" width="780" height="30" rx="15" fill="#d9a983"/>'
      + g(262, 1000, 1, 1, body(W, 7, 6 + nod(.25))) + g(758, 1000, 1, 1, body(M, -7, 6 + nod(.85)))
      + '<rect x="90" y="1322" width="840" height="38" rx="19" fill="#c98f6b"/><rect x="170" y="1360" width="34" height="120" rx="8" fill="#b57d5a"/><rect x="816" y="1360" width="34" height="120" rx="8" fill="#b57d5a"/>'
      + pop(306, 918, 1, .2, t, say(1, home(W))) + pop(714, 918, 1, .8, t, say(-1, child(M))) + rib(510, 1066, 1.05, 1.8, t))
      + g(510, 770, 1, 1, `<rect x="-180" y="-66" width="360" height="132" rx="66" fill="#fff" filter="url(#art-sh)"/>${rib(-112, 6, .42, -9, t, 15)}<text x="38" y="27" text-anchor="middle" fill="url(#art-ms)" font-weight="700"><tspan class="o" font-size="78" font-weight="600">3</tspan><tspan font-size="52" dx="4">か月</tspan></text>`);
  };
  // 7 結婚相談所も考えたことがある方へ: 期限を決めずに、二人で歩きながら、子ども、お金、住まいのことを1つずつ話す道
  const walk = t => {
    const step = (a, i) => -9 * Math.abs(Math.sin(t * 3 + i * 1.6)) * (1 - ss(2.6, 3.1, t));
    const tree = (x, y, s) => g(x, y, s, .8, '<rect x="-13" y="-120" width="26" height="124" rx="8" fill="#c9a184"/><circle cy="-215" r="112" fill="#cfe6d3"/><circle cx="-56" cy="-155" r="70" fill="#cfe6d3"/><circle cx="58" cy="-152" r="66" fill="#c3dfc9"/>');
    return g(0, 120, 1, 1, g(150, 640, .5, 1, SUN) + '<path d="M0 900Q300 770 620 850T1080 800V1920H0Z" fill="#dcebd9"/>' + tree(930, 930, .8) + tree(70, 1010, .9)
      + '<path d="M250 1920C330 1560 960 1420 800 1180C690 1020 330 1060 400 890C420 846 470 836 520 834L556 832C540 850 500 868 500 900C500 1010 940 1000 1000 1190C1060 1420 800 1560 850 1920Z" fill="#f6e7d6"/>'
      + pop(452, 948, .92, .5, t, chip(home('#8f93a8'))) + pop(720, 1052, 1.02, 1.1, t, chip(coin('#8f93a8'))) + pop(930, 1180, 1.12, 1.7, t, chip(child('#8f93a8')))
      + g(300, 1290, .92, 1, body(W, 5, step(0, 0))) + g(640, 1290, .92, 1, body(M, -5, step(0, 1))) + rib(470, 1330, .82, 2.3, t));
  };
  const S = [{ vb: '10 740 1000 985', dur: 3.6, f: pick }, { vb: '130 716 760 810', dur: 2.8, f: know }, { vb: '10 600 1000 1150', dur: 3.7, f: meet }, { vb: '0 620 1080 1000', dur: 2.8, f: again }, { vb: '60 660 900 890', dur: 2.4, f: open }, { vb: '0 640 1080 1040', dur: 2.9, f: bench }, { vb: '0 640 1080 1060', dur: 3.4, f: walk }];
  const DEFS = '<filter id="art-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#26262e" flood-opacity=".1"/></filter><linearGradient id="art-ms" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d63a68"/><stop offset=".5" stop-color="#b04a93"/><stop offset="1" stop-color="#2a8fc8"/></linearGradient>';
  if (typeof module !== 'undefined') { module.exports = { S, DEFS }; return; } // now-1〜6.svg を作るとき（Node）

  // ---- ページの中で動かす
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>`);
  const L = [...document.querySelectorAll('[data-art]')].map(el => {
    const s = S[el.dataset.art - 1], label = el.querySelector('img').alt;
    el.innerHTML = `<svg viewBox="${s.vb}" role="img" aria-label="${label}"><g>${s.f(0)}</g></svg>`;
    return { el, s, box: el.querySelector('g'), t: 0, on: false };
  });
  let last = 0, raf = 0;
  const tick = now => {
    const dt = mix(0, .09, cl((now - last) / 100)); last = now; raf = 0; // 紹介動画の9割の速さ。止まっていたあとも、1コマで進むのは0.1秒まで
    L.forEach(p => { if (!p.on) return; p.t = Math.min(p.s.dur, p.t + dt); p.on = p.t < p.s.dur; p.box.innerHTML = p.s.f(p.t); });
    if (L.some(p => p.on)) raf = requestAnimationFrame(tick);
  };
  const at = e => L.find(p => p.el === e.target);
  // 絵の半分が画面に入ったら動かし、画面からすっかり出たら、はじめの形に戻す
  const start = new IntersectionObserver(es => es.forEach(e => {
    const p = at(e); if (p.t || e.intersectionRatio < .5 && e.intersectionRect.height < innerHeight * .7) return; // 絵より背の低い画面では、画面の7割を占めたら
    p.on = true; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }), { rootMargin: '0px 0px -12%', threshold: [.3, .5, .7] });
  const leave = new IntersectionObserver(es => es.forEach(e => { const p = at(e); if (e.isIntersecting || !p.t) return; p.on = false; p.t = 0; p.box.innerHTML = p.s.f(0); }));
  L.forEach(p => { start.observe(p.el); leave.observe(p.el); });
})();
