# Kong-Htop

[![Hugo 0.101.0+](https://img.shields.io/badge/Hugo-0.101.0+-179BD7?style=flat&logo=hugo)](https://gohugo.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](./README.md) | [简体中文](./README.cn.md) | **日本語**

> Kong-Htop は、グラスモーフィズムを取り入れたすっきりとした個人ブログ向け Hugo テーマです。[Poison](https://github.com/lukeorth/poison) テーマをベースに、読みやすさ重視のレイアウト、ローカル検索、執筆支援機能、多言語 UI テキスト、そしてインタラクティブなクモのデスクトップペットを追加しています。

![20261216154222](https://cdn.jsdelivr.net/gh/yezihack/assets/b/20261216154222.png)

> **デスクトップペットの出典：** 本テーマに組み込まれているクモのデスクトップペットは [Araneae](https://jaaasonho.github.io/Araneae/) に由来します。原作者に感謝いたします。Kong-Htop ではこれをベースに、ページレベルの操作、テーマスタイルへの統合、設定スイッチ、および任意のエサやり報酬機能を追加しています。

## Kong-Htop の特徴

- **完結した静的ブログ：** 記事は Markdown で執筆し、Hugo が `public/` を生成します。データベースやバックエンドサービスは不要です。
- **読みやすさ優先：** サイドバーナビゲーション、カード形式のホームページ、年別グループの記事一覧、目次、関連記事、落ち着いたライト／ダーク配色を備えています。
- **豊富なインタラクション：** ローカル JSON 検索、インタラクティブなタグ可視化ビュー、ランダム記事、記事投稿ヒートマップ、ブラウザローカルのお気に入り、フローティングメニュー、トップへ戻るボタンを搭載しています。
- **すぐに使える執筆支援：** オンデマンド読み込みのローカル KaTeX アセット、Markdown 画像の遅延読み込み、コードコピーボタン、タブ、Mermaid・PlantUML ショートコード、YouTube・Bilibili 動画埋め込みに対応しています。
- **必要に応じて控えめに調整可能：** クモのデスクトップペット、エサやり報酬、ヒートマップ、関連記事、Busuanzi アクセス統計、目次はすべて設定変更や無効化が可能です。

## 動作要件

- Hugo **0.101.0 以降**
- Git（サブモジュール追加またはクローンで導入する場合）
- npm やフロントエンドのビルドツールチェーンは不要

KaTeX、Fuse.js、フォント、およびクモ用の Three.js モジュールはすべてテーマ内にローカル同梱されています。動画埋め込みと任意のアクセス統計スクリプトは各プロバイダから読み込まれます。

## クイックスタート

### 方法 A：GitHub テンプレートリポジトリでワンクリック作成（推奨・ローカル環境不要）

公式スターターテンプレート [**kong-htop-starter**](https://github.com/yezihack/kong-htop-starter)（Hugo Modules + GitHub Actions 自動デプロイ構成）を利用できます：

1. [yezihack/kong-htop-starter](https://github.com/yezihack/kong-htop-starter) を開き、**Use this template → Create a new repository** をクリックします。
2. 作成したリポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択します。
3. `hugo.toml` を編集し、`content/posts/` に記事を追加してプッシュするだけで GitHub Pages に自動公開されます。

### 方法 B：完全なスターターサイト ZIP をダウンロードして使う

[GitHub Releases](https://github.com/yezihack/kong-htop/releases) の各リリースでは、すぐに使える 2 種類の ZIP パッケージ（および `SHA256SUMS.txt`）が自動でビルド・公開されます：

| パッケージ | 内容 | おすすめの用途 |
| --- | --- | --- |
| `kong-htop-site-<バージョン>.zip` | `themes/kong-htop/` にテーマを組み込み済み・設定済みの完全な Hugo サイト一式（検索ページ・サンプル記事付き） | ローカルですぐ新規ブログを始めたい場合（Git 不要） |
| `kong-htop-theme-<バージョン>.zip` | テーマ単体の `kong-htop/` フォルダ | 既存の Hugo サイトへ `themes/` に配置して導入・更新したい場合 |

1. [GitHub Releases](https://github.com/yezihack/kong-htop/releases) から `kong-htop-site-<バージョン>.zip` をダウンロードして展開します。
2. 展開したディレクトリに移動してプレビューサーバーを起動します：

```bash
cd kong-htop-site
hugo server
```

3. ブラウザで <http://localhost:1313> を開いて確認します。
4. `hugo.toml`（`baseURL`、`title`、`author`、`brand`、`description` など。日本語をデフォルト言語にする場合は `defaultContentLanguage = "ja"`）を編集し、`content/posts/` 内のサンプル記事を差し替えてご利用ください。

### 方法 C：Hugo サイトにテーマを導入する

すでに Hugo サイトをお持ちの場合は、手順 2 から始めてください。

#### 1. サイトを作成

```bash
hugo new site myblog
cd myblog
git init
```

#### 2. テーマをインストール

Hugo Modules を使う場合（Go が必要、更新が簡単）：

```bash
hugo mod init github.com/<your-name>/<your-repo>
```

`hugo.toml` に以下を追加します：

```toml
[module]
  [[module.imports]]
    path = "github.com/yezihack/kong-htop"
```

または Git サブモジュールを使う場合：

```bash
git submodule add https://github.com/yezihack/kong-htop.git themes/kong-htop

# 更新する場合
git submodule update --remote
```

直接クローンすることもできます：

```bash
git clone https://github.com/yezihack/kong-htop.git themes/kong-htop
```

または、[GitHub Releases](https://github.com/yezihack/kong-htop/releases) からテーマ単体パッケージ `kong-htop-theme-<バージョン>.zip` をダウンロードし、`kong-htop/` フォルダをサイトの `themes/kong-htop/` に展開してください。

#### 3. サンプル設定と検索ページをコピー

```bash
cp themes/kong-htop/exampleSite/hugo.toml ./hugo.toml
mkdir -p content/search
cp themes/kong-htop/content/search/_index.md content/search/_index.md
```

`hugo.toml` のうち、少なくとも以下の項目を編集します：

```toml
baseURL = "https://your-domain.com/"
title = "My Blog"
theme = "kong-htop"

[params]
  author = "あなたの名前"
  brand = "My Blog"
  description = "ブログの簡単な説明"
```

重要：コピーしたサンプル設定には `theme = "../.."` と記述されていますが、これは `exampleSite/` 内でしか機能しません。ご自身のサイトでは必ず `theme = "kong-htop"` に変更してください（日本語をデフォルト言語にしたい場合は `defaultContentLanguage = "ja"` も設定してください）。

#### 4. 記事を作成してプレビュー

```bash
hugo new posts/hello-world.md
hugo server
```

ブラウザで <http://localhost:1313> を開いて確認します。

## 機能一覧

### ページとナビゲーション

- ブランド画像、メニュー、SNS リンク、任意の RSS アイコンを備えたサイドバー
- 記事カードとページネーションを備えたホームページ
- 折りたたみ可能な年別グループの記事一覧
- カテゴリ・タグ・シリーズのタクソノミーと、タグ一覧ページのインタラクティブなタグ可視化ビュー
- ランダム記事機能およびビルド時に計算される関連記事
- 目次、フローティングメニュー、トップへ戻る、記事投稿ヒートマップ
- 訪問者のブラウザに `localStorage` で保存されるお気に入り機能
- 簡体字中国語・English・日本語の UI テキストを内蔵（サンプルサイトには 7 言語の記事も含まれます）

### 執筆とコンテンツ

Front matter の例：

```yaml
---
title: "はじめての記事"
date: 2024-01-15
description: "短い要約"
tags: ["Hugo", "ブログ"]
categories: ["メモ"]
series: ["入門"]
draft: false
---
```

KaTeX 数式：

```markdown
インライン数式：$E = mc^2$

ブロック数式：

$$
\int_{a}^{b} f(x) \, dx
$$
```

記事本文の任意の場所に動画を埋め込めます：

```markdown
{{< youtube "https://www.youtube.com/watch?v=aqz-KE-bpKQ" >}}
{{< bilibili "https://www.bilibili.com/video/BV1xx411c7mD" >}}
```

動画ショートコードは完全な URL、ID のみ、または `id`・`start`・`page`・`title`・`autoplay` などの名前付きパラメータを受け付けます。完全な URL は引用符で囲む必要があります。`b23.tv` の短縮 URL には対応していません。`autoplay=true` を指定しない限り、動画は初期状態で一時停止のままになります。

タブ、Mermaid 図表、PlantUML 図表のショートコードも利用可能です。詳細は `layouts/shortcodes/` を参照してください。

## 主な設定項目

コメント付きの完全な設定は [`exampleSite/hugo.toml`](exampleSite/hugo.toml) にあります。よく使うオプションは以下の通りです：

| オプション | サンプル初期値 | 説明 |
| --- | --- | --- |
| `dark_mode` | `true` | サイトをダークモードで開始する |
| `mainSections` | `["posts"]` | 記事投稿ヒートマップの集計対象セクション |
| `rss_icon` / `rss_section` | `true` / `"posts"` | サイドバーの RSS リンク表示と対象セクション |
| `related_enable` | `true` | 記事末尾に関連記事を表示する |
| `related_count` | `5` | 関連記事の最大件数（スコア：共通タグ × 2 + 共通カテゴリ × 1） |
| `heatmap_enable` | `true` | `/posts/` 一覧ページに記事投稿ヒートマップを表示する |
| `busuanzi_enable` | `false` | Busuanzi アクセス統計を有効にする |
| `hideToc` | 未設定 | `true` にすると目次スクリプトを無効化 |
| `menu` | フラットな `{Name, URL}` 配列 | サイドバーのナビゲーションメニュー |
| `brand`、`brand_image`、`description`、`favicon` | サンプル設定を参照 | サイトのブランド情報とメタデータ |

### Araneae クモのデスクトップペット

デフォルトで有効です。クモはページ上を自由に巡回し、ページをクリックするとカーソルに向かって移動して追従します。カーソルが 8 秒間静止すると巡回を再開します。訪問者はフローティングメニュー上部のボタンから表示／非表示を切り替えられ、選択状態は `localStorage` の `kong-htop-spider-enabled` に保存されます。非表示の場合は Three.js モジュールを読み込みません。

```toml
[params]
  spider_enable = true            # false にするとペットと切替ボタンを削除
  spider_size = 0.5               # 体のサイズ（0.35 ～ 2.1）
  spider_speed = 1.25             # 移動速度（0.35 ～ 3）
  spider_follow_idle_timeout = 8  # 追従中に巡回へ戻るまでの静止秒数
```

エサやり報酬もデフォルトで有効です。アクティブに閲覧している間、60 秒ごとにエサが 1 つ落下し、クモが糸を吐いて引き寄せたり追いかけたりして捕食し、回数をカウントします。3 回／8 回／15 回の達成時は見た目のみ変化します。HUD パネルはコンパクトなピル表示に折りたたむことができ（状態は `localStorage` の `kong-htop.spider.hud.collapsed` に保存）、エサやり進捗は `kong-htop.spider.reward.v1` に保存されます。

```toml
[params]
  spider_reward_enable = true
  spider_reward_interval = 60
```

出典・謝辞：[Araneae](https://jaaasonho.github.io/Araneae/)。

## 検索

サンプル設定ではホームページから JSON インデックスが出力され、`content/search/_index.md` によって検索ページが有効になります。検索にはテーマ同梱のローカル Fuse.js が使われ、検索ページでのみオンデマンドで読み込まれます。

## デプロイ

```bash
hugo --minify
```

生成された `public/` ディレクトリを GitHub Pages、Netlify、Vercel、または任意の静的 Web サーバーにデプロイしてください。

## ドキュメント

- [クイックスタートガイド](GETTING_STARTED.md)
- [ドキュメント一覧](docs/README.md)
- [設定リファレンス](docs/CONFIGURATION.md)
- [機能と執筆ガイド](docs/FEATURES.md)
- [プロジェクト構造とカスタマイズ](docs/STRUCTURE.md)
- [サンプルサイト設定](exampleSite/hugo.toml)

## クレジットとライセンス

- オリジナルテーマ：[Poison](https://github.com/lukeorth/poison)（Luke Orth 氏）
- デザインインスピレーション：[Hyde](https://github.com/mdo/hyde)
- デスクトップペット出典：[Araneae](https://jaaasonho.github.io/Araneae/)
- 数式レンダリング：[KaTeX](https://katex.org/)
- 3D ペットレンダリング：[Three.js](https://threejs.org/)
- Hugo コミュニティ：[Hugo](https://gohugo.io/)

本プロジェクトは [MIT ライセンス](LICENSE) の下で公開されています。
