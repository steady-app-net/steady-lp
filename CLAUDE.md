# Steady LP で作業するときの決まり

ページの文を足す、直すときは、Steady の「日本語の基本ルール」に沿って書く。

1. 書く前にルールを読む。正本は `/mnt/project-files/steady-voice/日本語の基本ルール.md`、写しは steady-mvp の `style/style-guide.md`。
2. 書いた文を画面の順に並べ、省略しすぎていないか、問いが最後まで言い切れているかを読んで確かめる。
3. `python3 -I /mnt/project-files/steady-voice/check.py public` を流し、「直す」を 0 にする。「見て確かめる」は一つずつ読んで判断する。
4. プルリクエストの説明に、足した文と直した文の一覧と、確認の結果を書く。

どちらのファイルも読めない環境では、文を変える前に、読めないことを依頼した人に伝える。

## 記事（public/column/）を足す、直すとき

1. 書く前に `/mnt/project-files/steady-column/記事の決まり.md` を読む。何を書くか、1本ごとの基準、ページの作りが決めてある。
2. 書いたら `python3 -I /mnt/project-files/steady-column/check_article.py public/column` を流し、「直す」を 0 にする。言葉は上の check.py でも確かめる。
3. 公開するときに、公開日を入れ、noindex を外し、`public/sitemap.xml` に記事のURLを足す。

## 見た目を変えるとき

ページの形、色、文字の大きさ、余白、動きを足す、直すときは、Steady の「デザインの基本ルール」に沿って作る。

1. 作る前にルールを読む。正本は `/mnt/project-files/steady-design/デザインの基本ルール.md`、写しは steady-mvp の `style/design-guide.md`。
2. 幅360、390、1280で撮り、上から順に見る。
3. `python3 -I /mnt/project-files/steady-design/check_css.py public` と `NODE_PATH=$(npm root -g) node /mnt/project-files/steady-design/check_screens.cjs 開いたページのURL` を流す。変えた所の「直す」を 0 にする。
4. プルリクエストの説明に、変えた画面の一覧と、確認の結果を書く。

ルールどおりに作ると違和感が残る所は、そのまま出さず、ルールどおりの形と変えた形を画面の絵で並べて提案する。採用された形で、ルールも直す。

ルールを読めない環境では、見た目を変える前に、読めないことを依頼した人に伝える。
