// Firebase Hosting の用意と、いまの状態の確かめ。どちらも、ページの公開はしない。
//   setup  ページを置く場所を2つ作り、steady-app.net を登録して、次に使う値を出す（setup-firebase.sh の最後に動く）
//   state  用意がどこまで進んだかを出す（GitHub で、プルリクエストのたびに動く）
//   TOKEN=入るための一時的な文字列 node scripts/firebase-hosting.mjs state プロジェクトID
import { resolve4, resolveCname, resolveMx, resolveNs, resolveTxt, Resolver } from 'node:dns/promises';
import https from 'node:https';
import tls from 'node:tls';

const DOMAIN = 'steady-app.net', DEMO = 'steady-otameshi', BEFORE = '75.2.60.5'; // BEFORE は、切り替える前の Netlify の A
const [cmd, P] = process.argv.slice(2);
const API = `${process.env.HOSTING_API || 'https://firebasehosting.googleapis.com'}/v1beta1/projects/${P}/`;
const WAIT = Number(process.env.WAIT || 5);
const sleep = s => new Promise(r => setTimeout(r, s * 1000));
const last = name => name.split('/').pop();
const stop = (what, r) => { console.error(`\n${what}（${r.status}）\n${r.j.error?.message || ''}`); process.exit(1); };

// 機能を有効にしたすぐあとは、しばらく断られるので、待ってからやり直す
async function call(path, body) {
  for (let i = 0; ; i++) {
    const r = await fetch(API + path, {
      method: body ? 'POST' : 'GET', body: body && JSON.stringify(body),
      headers: { authorization: `Bearer ${process.env.TOKEN}`, 'content-type': 'application/json', ...(cmd === 'setup' && { 'x-goog-user-project': P }) },
    });
    const text = await r.text();
    if (i < 24 && (r.status === 429 || r.status >= 500 || text.includes('SERVICE_DISABLED'))) { await sleep(WAIT); continue; }
    let j = {}; try { j = JSON.parse(text); } catch { /* 空の返事 */ }
    return { ok: r.ok, status: r.status, j };
  }
}

async function sites() {
  const r = await call('sites?pageSize=100');
  if (!r.ok) stop('Firebase の置き場所を読めませんでした。', r);
  const all = r.j.sites || [];
  return { lp: all.find(s => s.type === 'DEFAULT_SITE') || all.find(s => last(s.name).startsWith(P)), demo: all.find(s => last(s.name).startsWith(DEMO)) };
}

// 置き場所の名前は、ほかの方が使っていると取れない。その時は、後ろに番号を付ける
async function make(name) {
  let r;
  for (let i = 1; i < 10; i++) {
    r = await call(`sites?siteId=${name}${i > 1 ? `-${i}` : ''}`, {});
    if (r.ok) return;
    if (r.status !== 409 && !/invalid name/i.test(r.j.error?.message)) break;
  }
  stop(`ページを置く場所「${name}」を作れませんでした。`, r);
}

const domainPath = lp => `sites/${last(lp.name)}/customDomains`;
// DNS に入れる行。TXT は公開の前に足し、A は公開する日に替える
function rows(d) {
  const host = n => (n || DOMAIN).replace(/\.$/, '').replace(new RegExp(`\\.?${DOMAIN}$`), '') || '@';
  const all = [...(d.requiredDnsUpdates?.desired || []), ...(d.cert?.verification?.dns?.desired || [])];
  return [...new Set(all.flatMap(s => (s.records || []).map(r => ({ domainName: s.domainName, ...r })))
    .filter(r => r.requiredAction !== 'REMOVE' && ['TXT', 'A'].includes(r.type))
    .sort((a, b) => b.type.localeCompare(a.type) || host(a.domainName).length - host(b.domainName).length)
    .map(r => `${r.type} ${host(r.domainName)} ${r.rdata.replace(/^"|"$/g, '')}`))];
}
const certified = d => ['CERT_ACTIVE', 'CERT_EXPIRING_SOON'].includes(d.cert?.state);
const complete = d => certified(d) || rows(d).filter(r => r.startsWith('TXT')).length >= 2;

async function setup() {
  console.log('3/4 ページを置く場所を用意しています。');
  let s = await sites();
  if (!s.lp) await make(P); // はじめに作ったものが、LPの置き場所になる
  if (!s.demo) await make(DEMO);
  s = await sites();

  console.log(`4/4 ${DOMAIN} を登録しています。`);
  const path = domainPath(s.lp);
  let d = await call(`${path}/${DOMAIN}`);
  if (d.status === 404) d = await call(`${path}?customDomainId=${DOMAIN}`, {});
  for (let i = 0; i < 36 && d.ok && !complete(d.j); i++) { await sleep(WAIT); d = await call(`${path}/${DOMAIN}`); }

  console.log(`
次の線から線までを全部コピーして、スレッドに貼ってください。秘密の値は入っていません。
----------------------------------------
FIREBASE_PROJECT=${P}
GCP_PROVIDER=${process.env.GCP_PROVIDER}
GCP_ACCOUNT=github-publish@${P}.iam.gserviceaccount.com
GCP_CHECKER=github-check@${P}.iam.gserviceaccount.com
LP_SITE=${last(s.lp.name)}
DEMO_SITE=${last(s.demo.name)}
${rows(d.j).join('\n')}${complete(d.j) ? '' : `\nSTATE=${JSON.stringify(d.j)}`}
----------------------------------------`);
  if (certified(d.j)) console.log(`${DOMAIN} の証明書は、もうできています。公開する日に、A で始まる行を使います。`);
  else if (complete(d.j)) console.log(`貼ったあと、TXT で始まる2行を、${DOMAIN} の DNS に足してください。足し方は、「やること」のページの4番に書いてあります。\nA で始まる行は、公開する日に使います。まだ替えないでください。`);
  else console.log(`${DOMAIN} の登録だけ、まだ途中です。このまま貼ってください。DNS に足していただく行は、あとからスレッドでお知らせします。`);
}

async function state() {
  const { lp, demo } = await sites();
  console.log(`LPの置き場所: ${lp ? lp.defaultUrl : 'まだ無い'}\nお試し版の置き場所: ${demo ? demo.defaultUrl : 'まだ無い'}`);
  if (!lp) process.exit(1);
  const { ok, j: d } = await call(`${domainPath(lp)}/${DOMAIN}`);
  if (!ok) return console.log(`${DOMAIN}: まだ登録していない`);
  console.log(`${DOMAIN}: 持ち主の確かめ ${d.ownershipState}、証明書 ${d.cert?.state}、行き先 ${d.hostState}\nDNS に入れる行:\n  ${rows(d).join('\n  ')}`);
  for (const i of [...(d.issues || []), ...(d.cert?.issues || [])]) console.log(`  知らせ: ${i.message}`);
  const now = (type, name, look, only = '') => look.then(l => l.flat().filter(v => v.startsWith(only)), () => []).then(l => console.log(`  ${type} ${name} ${l.join('、') || '無し'}`));
  console.log('いまの DNS:');
  await now('A', '@', resolve4(DOMAIN));
  await now('TXT', '@', resolveTxt(DOMAIN), 'hosting-site=');
  await now('TXT', '_acme-challenge', resolveTxt(`_acme-challenge.${DOMAIN}`));
  await now('CNAME', 'www', resolveCname(`www.${DOMAIN}`));
  // メールの行。切り替えの時に消えると、info@ と admin@ に届かなくなる
  await now('MX', '@', resolveMx(DOMAIN).then(l => l.map(m => `${m.priority} ${m.exchange}`)));
  await now('TXT', '@', resolveTxt(DOMAIN), 'v=spf1');
  await now('TXT', '_dmarc', resolveTxt(`_dmarc.${DOMAIN}`));
  await now('TXT', 'google._domainkey', resolveTxt(`google._domainkey.${DOMAIN}`).then(l => l.flat().map(v => v.slice(0, 24))));
  // もとの DNS に直に聞く。ttl は、替えたあとに前の値が残る長さ（秒）
  const ns = new Resolver();
  await resolveNs(DOMAIN).then(async l => { ns.setServers((await Promise.all(l.map(n => resolve4(n)))).flat()); await now('もとの A', '@', ns.resolve4(DOMAIN, { ttl: true }).then(a => a.map(x => `${x.address}（ttl ${x.ttl}）`))); }).catch(e => console.log(`  もとの A を読めませんでした（${e.code}）`));
  const before = await new Promise(done => {
    https.get({ host: BEFORE, servername: DOMAIN, headers: { host: DOMAIN }, path: '/', timeout: 10000 }, r => {
      const c = r.socket.getPeerCertificate(); let b = '';
      r.on('data', x => { b += x; }).on('end', () => done(`${r.statusCode === 200 ? 'はい' : 'いいえ'}（${r.statusCode}、題「${b.match(/<title>([^<]*)/)?.[1] || '無し'}」、証明書は ${c.issuer?.O} の、${c.valid_to} まで）`));
    }).on('error', e => done(`いいえ（${e.code || e.message}）`)).on('timeout', function () { done('いいえ（返事が無い）'); this.destroy(); });
  });
  console.log(`A を ${BEFORE} に戻したら、前のサイトが開けるか: ${before}`);
  const ip = rows(d).find(r => r.startsWith('A '))?.split(' ')[2] || '199.36.158.100';
  const open = await new Promise(done => {
    const c = tls.connect({ host: ip, port: 443, servername: DOMAIN, timeout: 10000 }, () => { done(`はい（証明書を出した所: ${c.getPeerCertificate().issuer.O}）`); c.end(); });
    c.on('error', e => done(`いいえ（${e.code || e.message}）`)).on('timeout', () => { done('いいえ（返事が無い）'); c.destroy(); });
  });
  console.log(`A を ${ip} に替えたら、すぐに開ける証明書があるか: ${open}`);
}

await { setup, state }[cmd]();
