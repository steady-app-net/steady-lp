# Steady LP

https://steady-app.net で公開しているページ（静的HTML）と、先行登録の画面です。
`main` に入ると、GitHub Actions（`.github/workflows/publish.yml`）が Firebase Hosting に公開します。

## 構成

- `public/index.html` … LP。見た目は `assets/steady.css`（色とボタン。アプリの Steady 2.0 と同じ決まり）と `assets/lp.css`
- `public/join/` … 先行登録の画面。中身は `assets/join.js` と `assets/join.css`
- `public/privacy.html` … プライバシーポリシー
- `public/404.html` … 無いアドレスを開いたときの画面
- `public/img/was-1〜6.svg`、`now-1〜6.svg` … 6つの場面の絵。was が「今まで」の小さな灰色の絵、now が「これから」の二人の絵
- `public/assets/lp-art.js` … 「これから」の6つの絵を、画面に入ったときに動かす
- `public/assets/form.js` … 先行登録の答えを、ブラウザから Google フォームに直接送る。回答シートに1行増える
- `scripts/check-form.mjs` … 画面と Google フォームが合っているかを確かめる（送信はしない）
- `firebase.json` … 公開の設定。`scripts/setup-firebase.sh` … 公開の準備（最初の一度だけ）

以前の `source/build3.py` での生成はやめました。HTML を直接直してください（前の版は git の履歴にあります）。

## 6つの場面の絵

「これから」の絵は、半分ほど画面に入ると動き出し、3〜4秒で止まります。動きは `public/assets/lp-art.js` に書いてあります。
`now-1〜6.svg` は、動き終わった形と同じ絵です。動きを減らす設定の端末と、JavaScript が動かない所では、この絵がそのまま出ます。

絵を直すときは、両方をそろえます。

1. `lp-art.js` の場面を直す。
2. `now-1〜6.svg` を作り直す。絵の中の文字は線の形にしてあるので、文字を直したときも作り直す。道具は、プロジェクトの共有フォルダの `steady-lp/1224-futari-no-e/作り/` にある。
3. 絵の縦と横の比（`vb`）を変えたら、`index.html` の `width` と `height` も同じ比にする。

## 折り返しの印

iPhone は、日本語を文節で折り返す指定（`word-break: auto-phrase`）にまだ対応していません（2026年12月に確認）。そのままだと「ありま／す。」のように、文字の途中で行が変わります。
2行になることがある文は、折り返してよい所に印を入れます。

- `public/index.html` … `<wbr>` を入れる。効くのは `lp.css` のはじめにある `word-break:keep-all` の行に書いた所だけ
- `public/assets/join.js` … 問いと選択肢の文に `|` を入れる。画面にも、送る答えにも出ない

## 先行登録と Google フォーム

答えの保存先は、今までと同じ「Steady 先行登録（回答）」シートです。
フォームの問いや選択肢を変えると、シートに入らなくなります。変えるときは `form.js` の `Q` と `join.js` の `PAGES` も同じ文字に直し、`node scripts/check-form.mjs` で確かめてください。同じ確認が、毎朝と公開の前に自動で動きます。

ブラウザからは Google の返事の中身を読めません。電波が無いときなど、届かなかったことは画面で分かりますが、フォームの側で断られたことは分かりません。それを防ぐために、上の確認を流しています。

「Steady で一番ひかれたところ」の1つ目の選択肢だけ、画面では「Steady が相手を選んでくれる」、フォームでは前の名前の「AI が相手を選んでくれる」です。`form.js` の `FORM_NAME` が前の名前に置きかえて送ります。フォームの選択肢を画面と同じ名前に直したら、`FORM_NAME` から消してください。

## 経路ごとのリンク

`https://steady-app.net/go/（名前）` で配ると、登録されたときにシートの「Steady をどこで知りましたか」に `ref:（名前）` と入ります。
名前は半角の小文字・数字・`-`・`_`。設定は要らず、新しい名前をそのまま使えます。

| 置く場所 | リンク |
|---|---|
| Instagram のプロフィール | https://steady-app.net/go/ig-profile |
| Instagram のストーリーズ | https://steady-app.net/go/ig-story |
| X のプロフィール | https://steady-app.net/go/x-profile |
| X の投稿 | https://steady-app.net/go/x-post |
| TikTok のプロフィール | https://steady-app.net/go/tt-profile |
| YouTube | https://steady-app.net/go/yt |
| note | https://steady-app.net/go/note |
| 知人に送る | https://steady-app.net/go/friend |
| ヒアリングのあと | https://steady-app.net/go/interview |

記事を案内するときは、記事のアドレスのうしろに `?ref=（名前）` を付けます。登録されたときに、`ref:ig-post_col2-end` のように、来た所と、押したボタンの両方が残ります。
名前は26文字までです。例: https://steady-app.net/column/before-dating/?ref=ig-post
