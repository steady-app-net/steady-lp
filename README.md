# Steady LP

https://steady-app.net で公開している先行登録ページ（静的HTML）です。

## 構成

- `public/` … 公開するファイル一式（Netlify はこのフォルダをそのまま出します。`netlify.toml` で指定済み）
  - `index.html` LP本体、`privacy.html` プライバシーポリシー
  - `steady-30s.mp4` / `steady-30s.jpg` 紹介動画とその表紙
  - `favicon.svg`、`apple-touch-icon.png`、`steady-ogp.png`（共有時の画像）、`sns-*.png`（SNS用画像）
- `source/` … LPを作り直すためのもの（公開されません）
  - `build3.py` で `index.html` を生成します: `cd source && python3 build3.py ../public/index.html`
  - `preview/` はスマホ表示の確認画像

## 更新のしかた

`public/` の中身を直して `main` に上げると、Netlify が自動で公開し直します（Netlify をこのリポジトリにつないだ後）。
先行登録フォームのURLなどは `index.html` 末尾の `const STEADY` にあります（`source/build3.py` 側も同じ値にそろえてください）。

12/20 から Netlify（プロジェクト steady-app-net）がこのリポジトリの main とつながっています。
