# Steady LP

https://steady-app.net で公開しているページ（静的HTML）と、先行登録の画面です。
`main` に入ると、GitHub Actions（`.github/workflows/publish.yml`）が Firebase Hosting に公開します。

## 構成

- `public/index.html` … LP。見た目は `assets/steady.css`（色とボタン。アプリの Steady 2.0 と同じ決まり）と `assets/lp.css`
- `public/join/` … 先行登録の画面。中身は `assets/join.js` と `assets/join.css`
- `public/privacy.html` … プライバシーポリシー
- `public/404.html` … 無いアドレスを開いたときの画面
- `public/img/was-1〜7.svg`、`now-1〜7.svg` … 7つの場面の絵。7つ目は、料金のすぐ上の結婚相談所の場面。was が「今まで」の小さな灰色の絵、now が「これから」の二人の絵
- `public/assets/lp-art.js` … 「これから」の7つの絵を、画面に入ったときに動かす
- `public/img/shop.mp4`、`shop.webp` … 開発中の画面（お店を選ぶ所）。見えている間だけ流し、動きを減らす設定の端末には、止まった絵だけを出す
- `public/assets/send.js` … 先行登録の答えを、ブラウザから Firebase の Firestore（東京）に直接送る
- `public/kanri/` … 登録した方の一覧。運営がログインした時だけ読める
- `firestore.rules` … だれが、何を、書けるか、読めるか。外からは、先行登録を足すことと、開いた回数を1つ増やすことだけができる
- `scripts/check-join.mjs` … 画面、送る所、受ける決まりの選択肢が同じかを確かめる
- `scripts/test-rules.mjs` … `firestore.rules` が、書いてあるとおりに動くかを、手元の Firestore で確かめる
- `firebase.json` … 公開の設定
- `.github/firebase.env` … Firebase に置く時に使う値（秘密の値ではない）。空のあいだは、`main` に入れても公開されない
- `scripts/setup-firebase.sh`、`scripts/firebase-hosting.mjs` … 公開の準備（最初の一度だけ）
- `scripts/setup-kanri.sh` … 登録した方の一覧を開ける方と、人数を数える役を用意する
- `scripts/check-published.mjs` … 公開したページが、ここのファイルと同じかを、1つずつ開いて確かめる

以前の `source/build3.py` での生成はやめました。HTML を直接直してください（前の版は git の履歴にあります）。

## 公開の準備と、公開する日

1. Firebase のプロジェクトを作り、作ったアカウントの [Cloud Shell](https://shell.cloud.google.com) で `bash scripts/setup-firebase.sh` を流す。ページを置く場所が2つ（LPと、アプリのお試し版）でき、steady-app.net が登録される。ここでは何も公開されない。
2. 最後に出る行のうち、`FIREBASE_PROJECT` から `DEMO_SITE` までを `.github/firebase.env` に入れる。ここからは、プルリクエストのたびに `ready` が動き、GitHub から Firebase に入れるかと、切り替えの用意がどこまで進んだかを出す。
3. `TXT` で始まる2行を、steady-app.net の DNS に足す。いまのページは、そのまま開ける。証明書ができるまで1日ほどかかることがあるので、公開する日の2日前までに足す。
4. 公開する日に `main` に入れる。`https://（LP_SITE の値）.web.app` に公開され、全部のページがここのファイルと同じかを、自動で確かめる。
5. DNS の `@` の `A` を、`A` で始まる行の値に替える。証明書は先にできているので、開けない時間はできない。替えたあと、`node scripts/check-published.mjs https://steady-app.net` で確かめる。

`www.steady-app.net` は、前の公開先（Netlify）が steady-app.net に送っています。前の公開先をやめる前に、こちらも Firebase に移します。

## 7つの場面の絵

「これから」の絵は、半分ほど画面に入ると動き出し、3〜4秒で止まります。動きは `public/assets/lp-art.js` に書いてあります。
`now-1〜7.svg` は、動き終わった形と同じ絵です。動きを減らす設定の端末と、JavaScript が動かない所では、この絵がそのまま出ます。

絵を直すときは、両方をそろえます。

1. `lp-art.js` の場面を直す。
2. `now-1〜7.svg` を作り直す。絵の中の文字は線の形にしてあるので、文字を直したときも作り直す。道具は、プロジェクトの共有フォルダの `steady-lp/1224-futari-no-e/作り/` にある。
3. 絵の縦と横の比（`vb`）を変えたら、`index.html` の `width` と `height` も同じ比にする。

## 折り返しの印

iPhone は、日本語を文節で折り返す指定（`word-break: auto-phrase`）にまだ対応していません（2026年12月に確認）。そのままだと「ありま／す。」のように、文字の途中で行が変わります。
2行になることがある文は、折り返してよい所に印を入れます。

- `public/index.html` … `<wbr>` を入れる。効くのは `lp.css` のはじめにある `word-break:keep-all` の行に書いた所だけ
- `public/assets/join.js` … 問い、短い説明、選択肢の文に `|` を入れる。画面にも、送る答えにも出ない

## 先行登録

答えは、Firestore の `join` に、1件ずつ入ります。番号は、でたらめな文字です。同じメールアドレスで2回登録しても、同じように受けます（登録済みかどうかが、ほかの人に分からないように）。

問いや選択肢を変えるときは、`join.js` の `PAGES`、`send.js` の `Q`、`firestore.rules` の `pick` を同じ文字に直し、`send.js` の `VERSION` をその日の日付に替えて、`node scripts/check-join.mjs` で確かめてください。人数を数える側（steady-mvp の `scripts/join-counts.mjs`）の `VERSIONS` にも、どの質問を直したかを足します。

質問のすぐ下に短い説明を出すときは、`join.js` の `PAGES` の、その質問に `d: '説明の文'` を足します。書かなければ、何も出ません。

公開しているアドレス（`steady-app.net` と `steady-lp.web.app`）のほかで開いた画面から送ると、確かめる場所（`joincheck/daily`）に入り、登録にはなりません。ここには、お名前を「テスト」で始めた時だけ送れます。毎朝の確認も、同じ場所を使います。お名前を「テスト」で始めた登録には印が付き、人数に入りません。

### 登録した方の一覧（/kanri/）

Google でログインした方のうち、Firestore の `admin` に番号（uid）がある方だけが読めます。足すときは、一度ログインしてから、Cloud Shell で `bash scripts/setup-kanri.sh` を流します。
ほかの方がログインすると、画面がその方のログインの記録（お名前とメールアドレス）を消します。2人目の運営を足すときは、Firestore の `joincheck/ready` を消してからログインし、もう一度同じコマンドを流します。
開くと、同じメールアドレスの2回目に印が付きます。取り消すと、お名前、メールアドレス、答えが消え、日時と印だけが残ります。

## 経路ごとのリンク

`https://steady-app.net/go/（名前）` で配ると、登録されたときに、リンクの名前（`ref`）として残ります。
名前は半角の小文字・数字・`-`・`_`。設定は要らず、新しい名前をそのまま使えます。

記事を案内するときは、記事のアドレスのうしろに `?ref=（名前）` を付けます。登録されたときに、`ig-post_col2-end` のように、来た所と、押したボタンの両方が残ります。
名前は26文字までです。例: https://steady-app.net/column/before-dating/?ref=ig-post

| 置く場所 | リンク |
|---|---|
| Instagram のプロフィール | https://steady-app.net/go/ig-profile |
| Instagram のストーリーズ | https://steady-app.net/go/ig-story |
| X のプロフィール | https://steady-app.net/go/x-profile |
| X の投稿 | https://steady-app.net/go/x-post |
| TikTok のプロフィール | https://steady-app.net/go/tt-profile |
| YouTube | https://steady-app.net/go/yt |
| note | https://steady-app.net/go/note |
| Threads のプロフィール | https://steady-app.net/go/th-profile |
| Threads の投稿 | https://steady-app.net/go/th-post |
| 知人に送る | https://steady-app.net/go/friend |
| 知人から友人に送っていただく文 | https://steady-app.net/go/friend-share |
| 手でお渡しするカード | https://steady-app.net/go/card |
| 友人を招くリンク | https://steady-app.net/go/invite |
| 5つの質問 | https://steady-app.net/go/five |
| ヒアリングのあと | https://steady-app.net/go/interview |
| アプリの中から、先行登録の画面を開くリンク | https://steady-app.net/join/?ref=app-wait |

SNSの投稿は、`ig-story-07` のように、うしろに動画の番号を付けます。

## 開いた回数

LP、先行登録の画面、記事を開いた回数を、Firebase の Firestore（東京、無料の分だけ）に残します。残るのは「日付、ページの名前、リンクの名前」ごとの回数だけで、1回ごとの記録は残りません。
送るのは `public/assets/count.js`、足せる形を決めているのは `firestore.rules` です。`firestore.rules` は、main に入ると自動で入ります。

- ページの名前は、`top`（LP）、`join`（先行登録）、`col`（記事の一覧）、`col1` のような記事の番号（`?ref=col1` と同じ番号）です。
- 新しい記事では、`column.js` を読み込む行のすぐ下に `<script src="/assets/count.js" data-page="col4" defer></script>` を、その記事の番号で入れます。`col99` までは、`firestore.rules` を変えずに使えます。
- 記事のほかにページを増やす時は、`firestore.rules` にそのページの名前を足します。送るものを増やす時は、先にプライバシーポリシーの4を直します。
- リンクの名前に、人のお名前を入れません。Google Cloud の「データアクセスの監査ログ」も入れません。入れると、開いた方の IPアドレスが記録に残ります。
- 手元で開いた分と、確かめの道具で開いた分は、数えません。
