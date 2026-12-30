<div align="center">

<img width="128" src="https://github.com/ZekerTop/ai-cli-complete-notify/blob/main/desktop/assets/tray.png?raw=true">

# AI CLI Complete Notify (v2.21.0 · 開発中)

![Version](https://img.shields.io/badge/version-2.21.0-blue.svg)
![License](https://img.shields.io/badge/license-ISC-green.svg)
![Platform](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows%20%7C%20WSL-lightgrey.svg)
[![macOS DMG をダウンロード](https://img.shields.io/github/v/release/ZekerTop/ai-cli-complete-notify?label=macOS%20DMG&logo=apple)](https://github.com/ZekerTop/ai-cli-complete-notify/releases/latest)

[English](README.md) | [简体中文](README_zh.md) | [繁體中文](README_zh-TW.md) | [한국어](README_ko.md) | 日本語

![デスクトップアプリの通知ホーム画面と、通知チャネル・通知音の設定](docs/images/channels-v2.19.0.png)

</div>

## Sponsors

> [👉 このプロジェクトをスポンサー支援しませんか？](mailto:top.zeker@gmail.com)

<table>
  <tr>
    <td align="center" width="180">
      <a href="https://yesainow.com/"><img src="https://yesainow.com/img/icon.svg" alt="yes!ai now" width="100" /></a><br />
      <a href="https://yesainow.com/"><strong>yes!ai now</strong></a>
    </td>
    <td><a href="https://yesainow.com/"><strong>yes!ai now</strong></a> は、ご自身のアカウント向けに ChatGPT Plus / Pro のチャージサービスを提供し、WeChat Pay と Alipay による決済、セルフサービスでの注文、注文状況の確認に対応しています。Claude、Grok、Google Gemini、Muse などの AI サービスも取り扱っています。本オープンソースプロジェクトへのご支援に感謝します。</td>
  </tr>
</table>

### 📖 概要

AI CLI Complete Notify は、Claude Code / Codex / OpenCode / Gemini / ZCode / DeepSeek Harness / Grok CLI / Antigravity 向けのタスク完了通知ツールです。AI アシスタントが長時間の作業を終えたときに、デスクトップ通知、サウンド、Webhook、Telegram、Email など複数の経路で通知します。作業が終わるまで画面の前で待ち続ける必要はありません。

**対応している通知方法:**

📱 Webhook（Feishu / DingTalk / WeCom）• 💬 Telegram Bot • 📧 Email（SMTP）

🖥️ デスクトップ通知 • 🔊 サウンド / TTS 通知 • ⌚ スマートバンド / ウォッチ通知（既存の通知経路を利用）

## ✨ 主な機能

- 🎯 **スマートデバウンス**: タスクの種類に応じて通知タイミングを自動調整します。ツール呼び出しがある場合は基本 60 秒、ない場合は基本 15 秒待ちます。
- 🔀 **ソース別制御**: Claude / Codex / OpenCode / Gemini / ZCode / DeepSeek Harness / Grok CLI / Antigravity ごとに有効化、所要時間しきい値、通知チャネルを設定できます。
- 📡 **複数チャネル通知**: Webhook、Telegram、Email、デスクトップ通知、サウンドを同時に利用できます。
- ⏱️ **所要時間しきい値**: 指定時間を超えたタスクだけ通知し、細かすぎる通知を減らします。
- 🪝 **Hooks + Watch 統合**: Claude Code / Codex / Gemini CLI / ZCode / Grok CLI / Antigravity はネイティブ Hook、OpenCode はグローバルプラグインイベントを利用でき、DeepSeek Harness は macOS Desktop への直接登録または他の profile への手動登録に対応するローカルプラグインを使い、対応ソースでは Watch をフォールバックとして利用できます。
- 🧠 **AI Summary（任意）**: タスク完了後に短い要約を生成し、失敗またはタイムアウト時は元の内容にフォールバックします。
- 🖥️ **デスクトップアプリ**: GUI 設定、言語切り替え、トレイ / macOS メニューバーへの格納、ログイン時起動に対応します。
- 🔐 **設定の分離**: 実行設定と Token / Webhook / Email などの機密情報を分けて管理できます。

## 💡 推奨設定

最適な体験のため、Claude Code / Codex / OpenCode / Gemini を使う際は、AI ツールに十分なファイル読み書き権限を付与することをおすすめします。ZCode は影響を受けません。ネイティブ `Stop` Hook で完了を通知し、Watch 経路がないため、この権限は不要です。

これによりローカルログが安定して記録され、Watch モードがタスク完了をより正確に判断できます。誤通知や通知漏れを減らす効果があります。

## 注意事項

- Claude Code は 1 つの依頼を複数のサブタスクに分けることがあります。通知が多くなりすぎないよう、このツールは全体のターンが完了したときだけ通知します。
- Watch モードはログの変化から完了を推定するため、一定の静かな時間を待ってから通知します。即時通知ではありません。
- より速く正確な通知が必要な場合、Claude Code / Codex / Gemini CLI / ZCode は Hook、OpenCode はグローバルプラグインを優先してください。Codex にはネイティブ hooks 対応版と信頼の承認が必要です。ネイティブ hooks 未対応または hooks が無効のクライアントでは Watch を使い、ハイブリッドモードでも Watch をフォールバックとして維持します。
- ハイブリッドモードを推奨します。Hook と Watch を併用し、同じ完了イベントは一度だけ通知します。問題の切り分けには **Integrations → Advanced settings → Watch only (troubleshooting)** を選びます。このモードでは Claude Code、Codex、Gemini CLI の Hook 通知を停止し、Watch によるログ監視で通知します。OpenCode、Herdr、ZCode、DeepSeek Harness、Grok CLI、Antigravity はそれぞれの Hook またはプラグインを使います。

## Hooks と Watch の違い

- **Hook / プラグインイベント** は AI CLI 自身が発行するライフサイクルイベント（例: Claude Code / Codex / ZCode の `Stop`、Gemini CLI の `AfterAgent`、OpenCode の `session.status` idle）を使うため、実際の完了時点に近い通知ができます。
- **Hook** は対象ツールに対して長時間のバックグラウンドログ監視を常駐させる必要がありません。
- **Watch** は Claude / Codex / Gemini のログ監視によるフォールバックです。ネイティブ hooks 未対応、無効または未設定の Codex クライアントで有用です。

## 🚀 クイックスタート

### デスクトップアプリの初回設定

初めて起動すると、既定で **Quick Start** が表示されます。

1. **Start setup** から **Integrations** を開き、使うツールに必要な Hook やプラグインをインストールします。
2. **Sources** でツールを有効にし、**Notifications** で有効な通知チャネルを選びます。
3. **Integrations → Test notification** でチャネルを確認し、AI ツールで実際に 1 ターン完了させて自動通知を確認します。

**Skip guide** を選ぶと **Notifications** に移動し、次回以降の起動時にはガイドが自動表示されなくなります。サイドバーの **User Guide** から再表示でき、**Back** で元の画面に戻れます。**System → Show user guide** をオフにすると、起動時のガイドとサイドバーの入口が非表示になります。オンに戻すと入口が表示され、スキップの状態は引き継がれます。

### Windows ユーザー

1. [Releases](https://github.com/ZekerTop/ai-cli-complete-notify/releases) から最新の `ai-cli-complete-notify-<version>-portable-win-x64.zip` をダウンロードします。
2. zip を展開し、任意のフォルダに置きます。例: `D:\Tools\`
3. `.env.example` を `.env` にコピーし、通知設定を入力します。
4. デスクトップアプリをダブルクリックして起動します。

### macOS / Linux ユーザー

#### macOS: DMG を直接インストール（推奨）

1. [GitHub Releases](https://github.com/ZekerTop/ai-cli-complete-notify/releases/latest) から、お使いの Mac に合った DMG をダウンロードします。
   - Apple Silicon（M シリーズ）: `ai-cli-complete-notify_<version>_aarch64.dmg`
   - Intel: `ai-cli-complete-notify_<version>_x86_64.dmg`
2. DMG を開き、`ai-cli-complete-notify.app` を「Applications」にドラッグします。
3. 初回起動時に開発元を確認できないと表示された場合は、アプリを右クリックして「開く」を選択します。
4. パッケージ版は `~/.ai-cli-complete-notify/.env` から通知設定を読み込みます。初回起動時に設定がない場合は、同じディレクトリに `.env.example` が作成されます。

> macOS 13.5 以降が必要です（同梱の Node.js ランタイムの最低要件）。「この Mac について」でチップまたはプロセッサを確認できます。アーキテクチャ別の独立したパッケージであり、Universal バイナリではありません。どちらも Node.js を同梱しているため、DMG のインストールに Node.js/npm や Rust/Cargo の追加インストールは不要です。

#### ソースから実行（macOS / Linux）

以下の手順は、Linux、開発、またはソースからビルドしたい場合にのみ必要です。ソース / 開発モードには Node.js/npm と Rust/Cargo が必要です。Tauri は `npm run dev` の実行中に `cargo` を呼び出します。`cargo --version` が失敗する場合は、先に [Rust 公式インストールページ](https://www.rust-lang.org/tools/install) から Rust をインストールしてください。

```bash
# リポジトリを clone
git clone https://github.com/ZekerTop/ai-cli-complete-notify.git
cd ai-cli-complete-notify

# Rust/Cargo が使えることを確認
cargo --version

# 依存関係をインストール
npm install

# 環境変数を設定（ソース / 開発モード）
cp .env.example .env
# .env を編集して通知設定を入力

# デスクトップアプリを起動
npm run dev
```

任意: ソースからダブルクリック可能な macOS アプリをビルドする場合:

```bash
# .app をビルド
npm run dist:mac:app

# 配布用 .dmg をビルド
npm run dist:mac:dmg
```

## 🖥️ デスクトップアプリ

### 画面構成

- **トップバー**: 言語切り替え、Watch トグル、ウィンドウ操作。
- **チャネル設定**: Webhook、Telegram、Email、デスクトップ通知、サウンドを設定。
- **ソース設定**: 9 つのツールをグリッドに表示します。スイッチで有効・無効を切り替え、カードを選ぶと右側で所要時間のしきい値、通知チャネル、ツール固有の設定を変更できます。
- **Orca（macOS・Windows）**: 監視と Orca ソースを有効にすると、メインタスクの完了、返信・承認の待機、タスクの失敗を通知できます。ワーカーの完了通知は既定でオフです。単独で実行するツールには、各ツールの Hook、プラグイン、Watch の設定が適用されます。
- **Integrations** のページ上部で現在の通知モードを確認できます。**Advanced settings** を開くとモードを変更できます。カードには各ツールの設定状態と主な操作が表示されます。イベントや設定ファイルのパスは各カードの **Configuration details** で確認できます。詳細とページ下部の **Command and configuration preview** は、初期表示では折りたたまれています。
- **監視設定**: ポーリング間隔とデバウンス時間を設定。
- **確認通知（デフォルト OFF）**: Codex が選択 / 送信を必要とする対話プロンプトを表示した場合のみ通知します。
- **AI Summary**: API URL、Key、モデル、タイムアウト fallback を設定。
- **詳細設定**: タイトル接頭辞、閉じる動作、自動起動、サイレント起動、Dock アイコンの非表示（macOS のみ）、通知クリックで戻る。

### 画面プレビュー

[通知ホーム画面を見る](docs/images/channels-v2.19.0.png)

![9 つのツールの切り替えスイッチと有効な通知チャネルを表示したソース設定画面](docs/images/sources-v2.21.0.png)

![ポーリング間隔、ログの保存期間、監視ログが表示された Watch 画面](docs/images/交互式监听.png)

![現在の通知モードと、各ツールの Hook・プラグインの設定状態](docs/images/desktop-v2.19.0.png)

![モデルの提供元、API、タイムアウト、テストボタンを含む AI 要約設定](docs/images/AI摘要.png)

![自動起動やウィンドウを閉じるときの動作を設定するシステム画面](docs/images/系统设置.png)

### トレイとメニューバー

「トレイに隠す」を選択すると、ウィンドウを非表示にしてアプリの実行を継続します。Windows ではアイコンがタスクバーの ^ 内に格納される場合があります。macOS ではメニューバーのアイコンからウィンドウを再表示できます。サイレント起動を有効にすると、起動時からウィンドウを非表示にし、ポップアップも表示しません。

macOS では **Advanced → Hide from Dock (show only in macOS menu bar)** で Dock アイコンを非表示にできます。デフォルトは OFF で、設定は `ui.hideDockIcon` に保存されます。サイレント起動やウィンドウを閉じる動作とは独立した設定です。非表示にした後は、メニューバーのアイコンをクリックするか、そのメニューで **Show** を選択してウィンドウを再表示します。Ice などのメニューバー管理ツールを使用していてアイコンが見つからない場合は、非表示セクションとメニューバーの空きスペースを確認し、管理ツールのレイアウトを更新してください。

## 💻 CLI の使い方

Windows portable ビルドでは:

- `ai-cli-complete-notify.exe` はデスクトップ GUI です。
- `ai-reminder.exe` はターミナルで使う CLI / sidecar です。

### ヘルプ

```bash
# ソース / Node
node ai-reminder.js help

# Windows portable EXE
ai-reminder.exe help
```

### 即時通知

```bash
node ai-reminder.js notify --source claude --task "タスク完了"
```

### ネイティブ Hook / プラグインモード

```bash
# Hook 状態を確認
node ai-reminder.js hooks status

# Claude Code Hook をインストール
node ai-reminder.js hooks install --target claude

# Codex Hook をインストール（ユーザーレベル、後で Codex /hooks で review / trust）
node ai-reminder.js hooks install --target codex

# Codex Hook の状態確認、プレビュー、アンインストール
node ai-reminder.js hooks status --target codex
node ai-reminder.js hooks preview --target codex
node ai-reminder.js hooks uninstall --target codex

# Gemini CLI Hook をインストール
node ai-reminder.js hooks install --target gemini

# OpenCode グローバルプラグインをインストール
node ai-reminder.js hooks install --target opencode

# Herdr プラグイン（herdr-ai-notify）をインストールして自動設定
node ai-reminder.js hooks install --target herdr

# ZCode Hook をインストール（ユーザーレベル、ZCode の hooks runner を自動有効化）
node ai-reminder.js hooks install --target zcode
```

Codex は `CODEX_HOME/hooks.json`（デフォルト `~/.codex/hooks.json`）に `UserPromptSubmit` と `Stop` の command hooks を登録し、既存の設定と他の Hook を保持します。アンインストールは本ツールのハンドラーのみ削除します。`UserPromptSubmit` で計時を開始し、`Stop` で所要時間のしきい値を確認します。`0` は各ターン完了時の通知を許可します。**設定済みでも有効とは限りません**。インストールや更新後、ネイティブ hooks 対応の Codex で `/hooks` を開き、新しい定義を review / trust して、hooks が有効になっていることを確認してください。インストーラーは信頼の承認や無効な hooks runner の有効化を行いません。ネイティブ hooks 未対応または hooks が無効のクライアントでは Watch を使い、ハイブリッドモードでも Watch をフォールバックとして維持します。

ZCode は Hook 専用で Watch 経路がなく、デフォルトでは無効です（`sources.zcode.enabled`）。インストール時にユーザーレベルの `~/.zcode/cli/config.json` へ `UserPromptSubmit` と `Stop` の process Hook を登録し、`hooks.enabled` を有効にします。他の Hook と既存の設定を保持し、アンインストールでは本ツールのハンドラーのみ削除します。
ZCode ソースを有効にし、**Hooks / Plugin Integration** で Hook をインストールしてから、新しい ZCode セッションを開始してください。`UserPromptSubmit` で計時を開始し、`Stop` で所要時間のしきい値を確認します。`0` は各ターン完了時の通知を許可し、正の値は指定した分数以上の実行を必要とします。開始時刻がない場合、正のしきい値では通知しません。以前の Stop 専用設定からは Hook の再インストールが必要です。ZCode のチャネル設定は個別に変更できますが、送信には対応するグローバルチャネルの有効化と設定が必要です。
ZCode Hook のインストール・更新後は、**ZCode を完全に終了して再起動し、新しいセッションを開始してください**。インストール前のセッションは、起動時の Hook 設定を保持している場合があります。テスト通知は届くのに実際のタスクでは届かない場合は、ZCode ソースと通知先チャネルの有効化を確認し、しきい値を一時的に `0` にして、再起動後の新しいセッションで試してください。テスト通知は直接送信され、所要時間のしきい値を回避するため、実際の Hook 実行は検証しません。

### DeepSeek Harness（Desktop 登録／profile への手動登録）

DeepSeek Harness は独立したソースで、デフォルトでは無効です（`sources.deepseek.enabled`）。Watch 経路はありません。ユーザーが直接開始したメインセッションのターンが正常完了した場合のみ通知し、返信本文と既存の AI Summary 設定を利用できます。ソースと通知先のソース別／グローバルチャネルを有効にしてください。しきい値 `0` は各ターン完了時の通知を許可し、正の値は記録された実際の所要時間が指定の分数以上であることを必要とします。`DEEPSEEK_WEBHOOK_URLS` でこのソース専用の Webhook URL を設定できます。

macOS で公式 Harness Desktop 同梱の `dsh` と初期化済みの `desktop` profile が検出されると、**Hooks / Plugin Integration → DeepSeek Harness** に **Mount in Desktop / Update Desktop mount** が表示されます。Harness を一度起動して初期化し、**⌘Q で完全に終了**してから登録してください。ローカルプラグインを生成して `desktop` profile のみに登録し、Harness の自動終了や別の profile の選択は行いません。CLI では次を実行します。

```bash
node ai-reminder.js hooks mount --target deepseek --json
```

カードは緑の **Registered** が Desktop profile への登録と必要なローカルファイルの確認、黄色の **Generated** がローカルファイルの生成済み、灰色の **Not generated** が未生成を示します。黄色の **Needs repair** は登録済みでファイルが不足している状態です。**Update Desktop mount** で修復してください。Desktop への登録操作が利用できない場合は **Update plugin** を使います。登録後は Harness を再度開き、DeepSeek Harness ソースと必要なチャネルを有効にして、実際に1ターン実行して通知を確認してください。カードの状態やテスト通知だけでは、Harness でのプラグイン実行は確認できません。

未対応プラットフォーム、Desktop が検出されない場合、または別の profile では、**Generate plugin / Update plugin** と手動登録を利用できます。

```bash
node ai-reminder.js hooks install --target deepseek
node ai-reminder.js hooks status --target deepseek
node ai-reminder.js hooks preview --target deepseek
```

`hooks install` はアプリのデータディレクトリ内の `deepseek-plugin` に `package.json`、`index.js`、`cordis.patch.yml` を生成するだけで、Harness のインストールやプラグイン登録は行いません。プレビューの絶対パスを使い、`YOUR_PROFILE` を実際に使う profile に置き換えてください。

```bash
dsh plugin --profile YOUR_PROFILE add "/ABSOLUTE/PATH/deepseek-plugin"
```

登録中はこのディレクトリを保持してください。Desktop の手動登録でも、初期化後に完全に終了し、**Desktop 同梱の `dsh`** と `--profile desktop` を使います。npm 版 `dsh` で Desktop profile を変更しないでください。完了後は Harness を再度開きます。

macOS Desktop profile への登録が検出されると、本アプリは登録解除までローカル bundle の削除を拒否します。他の profile も削除前に手動で登録解除してください。対応する Harness の `dsh` と実際の profile でパッケージをアンインストールして登録を解除し、その後ローカル bundle を削除します。

```bash
dsh plugin --profile YOUR_PROFILE remove ai-cli-complete-notify-deepseek-plugin
node ai-reminder.js hooks uninstall --target deepseek
```

### Grok CLI（ネイティブ Hook）

Grok CLI は独立したソースで、デフォルトで有効です（`sources.grok.enabled`）。すでに無効にしている場合は、その設定が引き継がれます。どちらの通知モードでもネイティブ Hook を使います。`UserPromptSubmit` で計時を開始し、メインセッションのターンが正常終了すると `Stop` が所要時間のしきい値を確認します。しきい値 `0` では、正常終了したターンごとに通知できます。正の値にすると、記録された所要時間が指定の分数に達した場合に通知します。セッションとプロンプトごとに通知の重複を防ぎます。

`Stop` が最終返信を返した場合は、通知に本文を含められます。**AI Summary** を設定して有効にすると、その本文の要約も利用できます。

**Integrations → Grok CLI** で Hook をインストールするか、以下のコマンドを使ってください。設定は独立したファイル `$GROK_HOME/hooks/ai-cli-complete-notify.json` に保存します。デフォルトは `~/.grok/hooks/ai-cli-complete-notify.json` です。

```bash
node ai-reminder.js hooks install --target grok
node ai-reminder.js hooks status --target grok
node ai-reminder.js hooks preview --target grok
node ai-reminder.js hooks uninstall --target grok
```

**Sources** で Grok CLI と必要な通知チャネルが有効になっていることを確認してください。信頼できるプロジェクトで Hook の内容を確認し、`/hooks-trust` を実行します。`/hooks` を開いて `r` を押して再読み込みするか、Grok CLI を再起動してください。`/hooks` で `Stop` が有効になっていることを確認してください。動作確認には、しきい値を `0` に設定し、Grok CLI で 1 ターン完了させます。`GROK_WEBHOOK_URLS` で専用の Webhook URL を指定できます。

別の Stop Hook が終了をブロックすると、通知後も Grok が作業を続ける場合があります。[Grok CLI 公式 Hook ドキュメント](https://docs.x.ai/build/features/hooks)

### Antigravity（ネイティブ Hook）

**Integrations → Antigravity** で Hook をインストールし、**Sources** で Antigravity と必要な通知チャネルが有効になっていることを確認します。ネイティブ Hook に対応する Antigravity App、CLI または IDE で新しい会話を開始してください。インストールは `~/.gemini/config/hooks.json` に本ツールの定義を追加し、既存の Hook を保持します。

ソースから実行する場合は、CLI でも Hook を管理できます。

```bash
node ai-reminder.js hooks install --target antigravity
node ai-reminder.js hooks status --target antigravity
node ai-reminder.js hooks preview --target antigravity
node ai-reminder.js hooks uninstall --target antigravity
```

Antigravity はデフォルトで有効です（`sources.antigravity.enabled`）。すでに無効にしている場合は、その設定が引き継がれます。どちらの通知モードでもネイティブ Hook を使います。`PreInvocation` で計時を開始し、ターンが正常終了してエージェントが完全にアイドル状態になった時点で、`Stop` が所要時間のしきい値を確認します。

`Stop` に最終返信が含まれていればその本文を使い、含まれていなければ会話ログから該当ターンの最終返信を読み取ります。本文を取得できた場合は、設定済みの **AI Summary** も利用できます。本文を取得できない場合でも完了時刻や所要時間を通知し、既定の Feishu カードには Antigravity で返信を確認する案内が表示されます。専用の Webhook URL は `ANTIGRAVITY_WEBHOOK_URLS` で指定できます。[Antigravity 公式 Hook ドキュメント](https://antigravity.google/docs/hooks/)

### オプションのサードパーティーツール（Herdr）

**Third-party tools → Herdr** を開くと状態を自動確認します。**① Check → ② Install and connect plugin…** の順で操作し、その後に通知を有効にします。Herdr は、同じウィンドウで Codex などの AI ツールを実行・管理する独立したターミナルツールです。通知対象は Herdr 内のタスクのみで、Codex デスクトップ版の利用には不要です。Herdr ≥ 0.7.0、Bash、Python 3 が必要です。macOS アプリは同梱 Node を使用します。準備完了・成功は緑、設定が必要な状態は黄色で表示します。Herdr をオフにするとチャネル操作はグレー表示で無効になり、選択は保持されます。通常の起動や watch では Herdr を呼び出さず、ページを開くだけでインストールすることもありません。カスタム設定と既存の AI 連携を保持し、選択済みかつ全体で有効なチャネルのみを使用します。同じタスクでネイティブ連携と併用すると通知が重複する場合があります。**?** をクリックすると説明を表示・非表示にできます。**Plugin repository** は [herdr-ai-notify](https://github.com/8liang/herdr-ai-notify)、貢献者リンクは [8liang](https://github.com/8liang) の GitHub プロフィールを開きます。

```bash
# Explicit plugin status (ordinary hooks status does not run Herdr)
node ai-reminder.js hooks status --target herdr
# Configuration does not enable this app's Herdr notifications
node ai-reminder.js hooks install --target herdr
# Enable only after reviewing duplicate-notification risks
node ai-reminder.js config --set '{"sources":{"herdr":{"enabled":true}}}'
```

### Watch ログ監視

```bash
# Windows
ai-reminder.exe watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000

# macOS / Linux / WSL
node ai-reminder.js watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000
```

### 自動タイマー

```bash
# Windows
ai-reminder.exe run --source codex -- codex <args...>

# macOS / Linux / WSL
node ai-reminder.js run --source codex -- codex <args...>
```

### 診断

```bash
# settings.json、状態ファイル、watch ログパスを表示
node ai-reminder.js paths

# 現在有効なランタイム設定を表示
node ai-reminder.js config

# .env の存在確認。なければ .env.example を生成
node ai-reminder.js env-status --create-example
```

## ⚙️ 設定

### `.env` の場所

- **Windows portable ビルド**: `ai-cli-complete-notify.exe` と同じフォルダに置きます。
- **パッケージ済み macOS アプリ（.app / .dmg）**: `~/.ai-cli-complete-notify/.env` に置きます。`.app` バンドル内や読み取り専用の `.dmg` ボリュームには依存しないでください。
- **ソース / 開発 / CLI モード**: プロジェクトルートまたはデータディレクトリに置けます。

パッケージ済み macOS アプリは初回起動時に `.env` を自動チェックします。見つからない場合はデータディレクトリに `.env.example` を作成し、設定案内を表示します。Finder で `.env.example` が見えない場合は `Command + Shift + .` で隠しファイルを表示してください。

```env
WEBHOOK_URLS=https://open.feishu.cn/open-apis/bot/v2/hook/XXXXX
# DingTalk カスタムロボットのセキュリティキーワードを「AI提醒」に設定してください。すべての Webhook メッセージにこの文字列が含まれます
# オプション: ソース別の上書き。設定したソースは専用 URL のみに送信します
# CLAUDE_WEBHOOK_URLS=https://example.com/claude-hook
# CODEX_WEBHOOK_URLS=https://example.com/codex-hook
# GEMINI_WEBHOOK_URLS=https://example.com/gemini-hook
# OPENCODE_WEBHOOK_URLS=https://example.com/opencode-hook
# ZCODE_WEBHOOK_URLS=https://example.com/zcode-hook
# DEEPSEEK_WEBHOOK_URLS=https://example.com/deepseek-hook
# GROK_WEBHOOK_URLS=https://example.com/grok-hook
# ANTIGRAVITY_WEBHOOK_URLS=https://example.com/antigravity-hook
NOTIFICATION_ENABLED=true
SOUND_ENABLED=true

TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id

# AI summary(optional)
# SUMMARY_ENABLED=false
# SUMMARY_PROVIDER=openai
# SUMMARY_API_URL=https://api.openai.com
# SUMMARY_API_KEY=your_api_key
# SUMMARY_MODEL=gpt-4o-mini
# SUMMARY_TIMEOUT_MS=30000
```

<a id="telegram-token-と-chat-id"></a>

<details>
<summary><strong>📱 Telegram 設定：Token と Chat ID（クリックで展開）</strong></summary>

[英語の設定ガイド](README.md#telegram-get-your-token-and-chat-id)で、BotFather、Chat ID の取得、空の結果への対処、`.env`、HTTP プロキシ、実際の通知受信までの手順を確認できます。

</details>

### `settings.json`

- **Windows**: `%APPDATA%\ai-cli-complete-notify\settings.json`
- **macOS / Linux**: `~/.ai-cli-complete-notify/settings.json`

このファイルはデスクトップアプリが自動管理し、ソースの有効化状態、しきい値、UI 設定を保存します。

## 🔧 開発とビルド

```bash
# Tauri 開発モード
npm run dev

# フロントエンドのみ
npm run dev:ui

# 現在のプラットフォーム向けにビルド
npm run dist

# Windows portable
npm run dist:portable

# macOS .app
npm run dist:mac:app

# macOS .dmg
npm run dist:mac:dmg
```

macOS の注意:

- Node.js と Rust の対象アーキテクチャを揃えてビルドしてください。sidecar ビルダーはアーキテクチャが一致しない Node.js を拒否します。`--arch x64` だけでは ARM ランタイムを Intel 向けに変換できません。メンテナーは **Actions → Build Intel macOS app** で Intel マシン上のネイティブビルド、アーキテクチャ確認、回帰テストを実行できます。
- 通常利用では `.dmg` から `/Applications` にドラッグして実行してください。
- Desktop や Downloads から `.app` を長期的に直接実行すると、macOS がフォルダアクセス権限を繰り返し求めることがあります。
- 公開配布には Apple Developer 署名と notarization が必要になる場合があります。

## 📝 使い方のヒント

- `notify` は時間しきい値を無視して即時通知します。
- Webhook はデフォルトで Feishu post 形式を使います。WeCom / DingTalk はテキスト形式で送信されます。
- スマートバンド / ウォッチ通知は、通常スマートフォン通知同期、Webhook relay、Telegram、Email を通じて間接的に実現します。
- Hooks / プラグインモードは Claude Code / 対応 Codex クライアント / Gemini CLI / OpenCode / ZCode / DeepSeek Harness / Grok CLI / Antigravity に向いています。対応ソースでは Watch を併用するハイブリッドモードを推奨します。Codex では `/hooks` で review / trust して hooks を有効にしてください。

## 変更履歴

<details>
<summary>バージョン履歴を表示</summary>

> `v2.x` は現在の Tauri ベースのデスクトップラインで、`v1.x` は旧 Electron ラインです。過去の完全な履歴は [English](README.md) または [简体中文](README_zh.md) を参照してください。


### 2.21.0

- macOS 版と Windows 版に独立した通知元として Orca を追加しました。「ソース → Orca」で完了通知の対象を選び、メインタスクの失敗や返信・承認の依頼に対する通知を個別に切り替えられます。通知を受け取るには監視を有効にしてください。
- Orca では、Antigravity から呼び出された Grok CLI など、サブタスクと判別できた作業の完了や失敗を既定で通知しません。返信や選択、承認が必要な場合は引き続き通知できます。単独で実行するツールには各ツールの設定が適用されます。
- Orca 内部の進捗報告や完了報告で余分な完了通知が届く問題を修正しました。候補の自動生成やメモリ整理などのバックグラウンド処理でも完了通知を送りません。
- Orca のセッションが早く閉じた場合、直近 1 分間のローカル記録を確認し、メインタスクの通知漏れを補います。
- Orca の監視と Grok CLI や Antigravity のネイティブ Hook から通知が重複して届く問題を修正しました。Codex と同様、同じセッションの同じターンと判別できた場合は一度だけ通知します。連続するターンの返信内容が同じでも、ターンごとに通知します。
- 「ソース」画面に 9 つのツールをグリッド表示し、各カードにアイコン、スイッチ、有効な通知チャネルをまとめました。カードを選ぶと右側に設定パネルが開きます。他の画面のスイッチも同じサイズにそろえました。
- サイドバーの言語メニューに繁体字中国語、日本語、韓国語を追加しました。簡体字中国語、英語と合わせて 5 言語に対応します。
- 監視ログの保存日数を消してから入力し直せるようになりました。Enter キーを押すか入力欄からフォーカスを移すと保存され、空欄なら既定の 3 日に戻ります。アップグレード時は設定済みの日数を維持します。
- Codex の最終回答がないときに空の完了通知を送らないようにしました。Codex または Orca の返信が `NO_REPLY` のみの場合も完了通知を省略します。AI 要約をオフにすると、通知カードに無効である旨を表示しません。
- Feishu の既定のカードで、Orca の完了、返信待ち、失敗を区別できるようにしました。表の数が上限を超えてカードが拒否された場合は、該当する Webhook にのみリッチテキスト形式で 1 回再送します。

### 2.20.0

- Grok CLI をデフォルトで有効な独立ソースとして追加しました。ネイティブ Hook で所要時間のしきい値、`Stop` が返す最終返信、任意の AI 要約、セッションとプロンプトごとの重複排除に対応します。
- Antigravity をデフォルトで有効な独立ソースとして追加しました。正常終了してアイドル状態になったターンの完了を通知し、該当ターンの最終返信を取得できる場合は本文も使えます。取得できない場合は、既定の Feishu カードに確認先を案内します。
- Grok CLI と Antigravity のロゴをデスクトップアプリと Feishu 通知カードに追加しました。
- デスクトップアプリに初回設定用の **Quick Start** を追加しました。スキップしてもサイドバーから再表示でき、**System** でガイドを非表示にできます。

### 2.19.0

- DeepSeek Harness を独立ソースとして追加しました。ユーザーが直接開始したメインセッションの正常完了ターンを対象に、返信本文、任意の AI Summary、所要時間しきい値、セッション／ターン単位の重複排除に対応します。デフォルト無効で Watch 経路はなく、UI／CLI からローカルプラグインを生成し、検出された公式 macOS Harness Desktop へ登録できます。他の profile は手動登録を維持します。登録前に Harness を完全に終了し、完了後に再起動してください。登録済み表示は有効化を確認せず、ローカルファイルの削除前には Harness 側で登録解除が必要です。
- **Integrations** の 6 つのカードにロゴを追加し、設定の詳細とコマンドのプレビューを初期表示で折りたたみました。現在の通知モードはページ上部に表示し、モードの切り替えは **Advanced settings** に移しました。保存済みの選択は引き継がれます。DeepSeek は登録済みを緑、生成済みを黄色、未生成を灰色で表示し、操作案内を 1 つに絞りました。
- Feishu 通知カードに DeepSeek ロゴを追加しました。
- Windows で Codex の通知予約ディレクトリの名前変更が `EPERM` で失敗する問題を修正しました。ファイルハンドルの保持時間を短縮し、一時的な名前変更の競合を再試行します。
- Codex Watch が `request_user_input_async` に対応し、質問タイトルと文字列の選択肢を扱えるようになりました。非同期ツールの受付応答後もユーザーの返答待ちを維持し、タスク完了とは判定しません。
- Windows で追記中のセッションログの更新時刻が変わらない場合も、ファイルサイズの増加を追跡します。新しいチャットが通常の監視上限を埋めても、増加中の古いセッションを監視します。
- Codex の完了・確認通知がすべてのチャネルで送信に失敗した場合は、配信済みとして記録しません。内容に基づく重複排除を使う送信の失敗時は、その試行自身の予約のみ解除し、古い要求の遅延失敗から新しい成功記録を保護します。
- Feishu カードの出力本文に含まれるローカルパスや通常 URL の画像を、説明文に置き換えます。Webhook は HTTP `429`・`5xx` を最大2回再試行し、Watch ログには Webhook URL を伏せた送信エラーを表示します。
- Watch ログを1回の sidecar 呼び出しで開き、Windows ではメモ帳を使用します。ファイル不在や起動失敗を表示し、ファイル・パス用コマンドでは通知プロバイダーを読み込みません。

[PR #43](https://github.com/ZekerTop/ai-cli-complete-notify/pull/43) と [PR #44](https://github.com/ZekerTop/ai-cli-complete-notify/pull/44) を提供してくださった [w-java123](https://github.com/w-java123) さんに感謝します。

### 2.18.0

- WSL の CLI / Hook から Windows デスクトップ通知を送れるようになりました。既存の Windows PowerShell toast/balloon 経路を再利用するため、外部ネットワーク、MCP、常駐サービスは不要です。純粋な Linux の動作は変わりません。
- [Issue #41](https://github.com/ZekerTop/ai-cli-complete-notify/issues/41) に対応し、Codex のネイティブ hooks を追加しました。**Hooks / Plugin Integration** の Codex カードと CLI から、インストール、アンインストール、状態確認、プレビューを利用できます。他の Hook を保持し、`CODEX_HOME/hooks.json`（デフォルト `~/.codex/hooks.json`）に定義を書き込みます。
- `UserPromptSubmit` が開始時刻を記録し、`Stop` が所要時間のしきい値を確認します。計時は session / turn ごとに分離され、`0` は各ターン完了時の通知を許可します。正のしきい値には有効な所要時間の記録が必要です。
- Codex Hook と Watch は session / turn に基づく完了通知の重複排除を共有します。transcript のメタデータに基づき、明示的な subagent セッションと、goal が `active` または `paused` の間の中間完了イベントを除外します。
- 設定済みでも実行されるとは限りません。インストールや更新後、Codex `/hooks` で定義を review / trust し、hooks を有効にしてください。ハイブリッドモードは Watch フォールバックを維持し、ネイティブ hooks 未対応または無効のクライアントは Watch を引き続き利用できます。Watch のみのモードでは Codex hooks も抑止します。
- Codex Hook / Watch の同時実行候補は、同じ session / turn に対してアトミックな処理枠の確保を行い、重複を排除します。最初の送信がすべてのチャネルで失敗した場合は後続候補が引き継げるため、失敗記録が Watch の再送を妨げません。
- transcript に明示的な `task_complete` 時刻がある場合、非同期 `Stop` は実際の完了時刻で所要時間のしきい値を判定し、処理遅延をタスク実行時間に含めません。
- macOS DMG パッケージ作成時の `LC_ALL` 環境との互換性を修正し、アプリを Applications にドラッグする標準のインストールレイアウトを維持しました。

### 2.17.0

- 明示的に指定した `.env` が古い継承環境変数で上書きされる問題を修正。通知テスト画面の Telegram チェックと `node ai-reminder.js telegram-check` で、メッセージを送らずに Token、チャット、設定元を確認できます。[対処手順](docs/telegram-troubleshooting.md)（Issue #37）。
- アプリとトレイのロゴを更新。「i」の点を音波付きの傾いたベルに変更しました。左上のアプリ名の左にロゴを追加し、タイトル・バージョン表示・サブタイトルの配置を調整しました。
- 起動時と実行中の1時間ごとに、GitHub の最新公開安定版をバックグラウンドで確認します。新しいバージョンがある場合はバージョン表示に赤い点が付き、クリックすると「プロジェクトについて」でバージョン情報とダウンロードリンクを確認できます。手動での再確認も可能です。自動ダウンロード・インストールは行いません。
- 更新確認に10秒のタイムアウトを設け、リクエストの重複を防止しました。バックグラウンド確認に失敗しても、検出済みの更新通知は維持します。
- セクションを切り替えると前のスクロール位置が引き継がれる問題を修正。切り替え時に先頭へ戻るようになりました。
- デフォルト無効の ZCode ソースを追加しました。`node ai-reminder.js hooks install --target zcode` でインストールし、`UserPromptSubmit` で開始時刻を記録、`Stop` で所要時間を判定します。プロジェクトとセッションごとに計時し、重複 Stop は最初の完了時刻を保持して重複排除します。更新後は新しい ZCode セッションを開始してください。
- ZCode Hook は所要時間のしきい値を強制的に回避しなくなりました。無効なイベントや完了以外のイベントは完了通知を送りません。ソース別チャネル、`ZCODE_WEBHOOK_URLS`、AI Summary に対応します。Watch 経路は追加せず、Watch 専用モードでも ZCode Hook を抑制しません。
- ソースに統一サイズのロゴを追加し、Claude と Codex の説明にデスクトップ版を明記しました。Codex は青いロゴを使用し、余白による縮小を補正しています。About Project は折り返し可能なアイコン一覧となり、ホバーで名前を表示します。ソース設定と同じ一覧を共有します。
- Feishu カードに ZCode ロゴを追加しました。グローバルチャネルが無効でも ZCode のチャネル設定を変更できます。送信には引き続きグローバルチャネルの有効化が必要で、他のソースの動作は変わりません。

### 2.16.0

- レイアウトを簡素化。バージョン番号をアプリ名の右側に、文字を大きく太くした角丸バッジで表示します。背景色と枠線で見やすくし、専用の行は使いません。Desktop Console、Workspace Panel、Source Profile の装飾見出しも削除し、設定欄の縦方向のスペースを確保しました。
- 全体のライト・ダーク・システム連動テーマを追加。言語選択の下にある太陽・月・モニターのアイコンで切り替え、選択を保存します。システム連動では OS の外観変更を反映します。
- 任意で利用する Herdr ページを追加。通知は初期状態で無効で、独立したチャネル設定と重複通知の確認を備え、既存の AI 連携には影響しません。
- ページ表示時の自動確認、確認・インストールの手順番号、緑の成功表示と黄色の設定案内を追加。通知をオフにするとチャネル操作をグレー表示で無効化し、選択は保持します。クリックで開く説明、コミュニティタグ、プラグインと貢献者の GitHub リンクも追加しました。
- macOS GUI での Herdr パス検出、再接続時の不要なダウンロード、有効なプラグインの重複有効化、言語切り替えに追従しないメッセージを修正。カスタム設定、パスの引用、同梱ランタイムを維持します。

### 2.15.0

- Intel Mac 向けに独立した `ai-cli-complete-notify_2.15.0_x86_64.dmg` を追加しました。既存の Apple Silicon 用 `_aarch64.dmg` は変更していません。Intel ネイティブビルドのワークフローとランタイムのアーキテクチャチェックを追加し、異なるアーキテクチャが混在するパッケージの生成を防ぎます。
- Codex Desktop で Fork した新しいチャットが、過去の完了通知を再生する問題を修正しました。Fork で複製された履歴は、初期化完了後にユーザーが新しいメッセージを送るまでミュートされ、新しいブランチのターンだけが通知されます。
- Codex Watch が Guardian の内部承認レビューセッションをユーザータスクの完了と誤認する問題を修正しました。`other: "guardian"` を含むオブジェクト形式の `source.subagent` メタデータに既存のサブセッションフィルターを適用し、親セッションの通常の完了通知は維持します。[PR #34](https://github.com/ZekerTop/ai-cli-complete-notify/pull/34) を提供してくださった [Bbbbqsh](https://github.com/Bbbbqsh) さんに感謝します。
- macOS に **Dock アイコンを非表示にする**設定を追加しました。デフォルトは OFF で、起動時に保存済みの設定を適用します。Dock アイコンを非表示にしても、メニューバーのアイコンから操作できます。[PR #31](https://github.com/ZekerTop/ai-cli-complete-notify/pull/31) を提供してくださった [8liang](https://github.com/8liang) さんに感謝します。
- Telegram の `401 / Unauthorized` エラー診断を改善し、無効または失効した Bot Token を `@BotFather` で再生成し、漏えいした Token を失効させるよう案内します。エラー表示の改善であり、無効な認証情報を自動修復するものではありません（[Issue #33](https://github.com/ZekerTop/ai-cli-complete-notify/issues/33)）。
- Vite クライアントの型宣言を追加し、TypeScript が JPG リソースのインポートを認識できない問題を解消しました。画面の変更はありません。
- Fork タイムスタンプの書き換え、Watch 接続後の分割コピー、明確な境界がない場合の継承ターン識別、attach/seed 競合、異なるワークスペース `cwd`、Guardian のフィルタリングと親セッションの正常な完了通知、Telegram の認証エラー診断に関する回帰テストを追加しました。

### 2.14.0

- すべての Webhook テストと実際の通知に可視の `AI提醒` マーカーを追加し、既定のテスト内容にも同じ文字列を含めました。DingTalk カスタムロボットは「AI提醒」を共通のセキュリティキーワードとして使用できます。
- Feishu テストカードの本文が空になる問題を修正しました。AI 要約を使用しない場合は `AI提醒 原文` とタスクまたは出力を表示し、要約成功時は `AI提醒 AI摘要` を表示して既存の原文追加設定を維持します。
- Webhook 失敗時に、URL や Token を公開せず、プロバイダーと返却理由をテスト画面に表示するようにしました。

### 2.13.0

- Codex Watch は `/goal` タスクのネイティブな `thread_goal_updated` 状態を追跡します。Goal が `active` または `paused` の間は中間の完了通知を抑止し、`complete`、`blocked`、`usage_limited`、`budget_limited` になった後に最終通知を一度だけ送信します。
- Goal 状態は Codex のセッションとターンごとに分離され、通常タスク、複数セッション通知、明示的な `request_user_input` 確認通知、および Goal イベントを出力しない旧バージョンの Codex の動作を維持します。
- Claude Watch の `tool_use` / `tool_result` 中に発生する誤った完了通知を修正しました。ツール結果はユーザーの新規入力としてターンをリセットせず、ツール呼び出しや空の Assistant レコードは完了タイマーを開始・保持しません。最終的な空でない Assistant テキストだけが完了通知を発生させます。

### 2.12.0

- [Issue #18](https://github.com/ZekerTop/ai-cli-complete-notify/issues/18) を修正しました。トップレベルの Codex セッションは独立して完了通知を送るため、VSCode で中断または正常終了しなかったセッションが、同じワークスペースにある別セッションの通知を抑止しなくなりました。明確な親子メタデータを持つ subagent セッションは引き続き除外されます。
- Codex の確認通知は、明示的な `request_user_input` イベントでのみ発生します。通常の `task_complete` 応答が「続けますか？」などの質問で終わっていても、完了通知として扱われます。
- [Issue #30](https://github.com/ZekerTop/ai-cli-complete-notify/issues/30) に対応し、ソース別 Webhook ルーティングを追加しました。Claude、Codex、Gemini、OpenCode はそれぞれ `CLAUDE_WEBHOOK_URLS`、`CODEX_WEBHOOK_URLS`、`GEMINI_WEBHOOK_URLS`、`OPENCODE_WEBHOOK_URLS` を使用できます。
- ソース別環境変数または `sources.<source>.webhookUrls` は、そのソースのグローバル URL を置き換え、重複送信しません。未設定の場合は従来の `WEBHOOK_URLS` と `channels.webhook.urls` にフォールバックします。
- 既存の Webhook 形式、Feishu カード、AI 要約、出力処理、Hook/Watch ルーティング、重複排除、その他の通知チャンネルを維持し、Claude/Codex の個別送信とグローバルフォールバックの回帰テストを追加しました。

### 2.11.0

- [Issue #24](https://github.com/ZekerTop/ai-cli-complete-notify/issues/24) を修正し、Claude ソースにデフォルト有効の「対話セッションのみ」オプションを追加して、Agent Team、Workflow、worktree、バックグラウンド Agent、`claude -p` などの SDK 派生セッションによる誤った完了通知を抑制しました。
- Claude Stop Hook と Claude Watch は、制限付きの共通 transcript 解析を使用し、`entrypoint: "sdk-cli"` / `promptSource: "sdk"` を SDK セッション、`entrypoint: "cli"` / `promptSource: "typed"` を対話セッションとして判定します。
- transcript が存在しない、読み取れない、または判定不能な場合は従来の通知経路を維持します。`claude -p` の完了通知が必要な場合は、このオプションを無効にできます。
- 既存の Claude 最終応答抽出、失敗通知、Hook 遅延、Watch フォールバック、要約、チャンネル、重複排除を維持し、Claude の両経路と既存 Gemini 修正の回帰テストを追加しました。
- 「プロジェクトについて」に GitHub Release の更新確認を追加しました。ページを開いた際の自動確認と手動での再確認に対応し、現在のバージョンと最新公開バージョンを表示します。Windows と macOS のどちらでも GitHub Releases を開き、インストールパッケージを選択できます。

### 2.10.0

- ハイブリッドルーティングを改善し、Claude と Gemini の Hook を Watch フォールバックと併用できるようにしました。Codex は Watch、OpenCode はプラグインを引き続き使用します。
- 作業ディレクトリが異なる場合の Gemini Hook/Watch 重複排除を改善し、同じ出力をセッション単位で区別するようにしました。
- 新しいユーザーターンの開始時やアクティブなセッションファイルの切り替え時に、Gemini Watch の古い出力をリセットするようにしました。
- Gemini Hook の stdout を常に有効な JSON にし、通知の診断ログを stderr へ送るよう修正しました。
- Gemini CLI 0.49+ の `AfterAgent` Hook インストールを必須のネスト構造へ修正しました。旧フラット設定は自動移行し、他の Hook は保持され、状態確認とアンインストールも有効な構造を誤判定なく認識します。
- 手動テスト通知が重複排除を回避し、Gemini Hook の `{}` 応答ではなく各チャンネルの実際の成功・失敗結果を表示するよう修正しました。
- 通常の CLI 通知と他のソースの既存出力動作は変更していません。

### 2.9.0

- OpenCode グローバルプラグインで `session.status` idle イベントに対応し、既存の `session.idle` / `session.error` 互換も維持しました。
- OpenCode 完了通知は最新の assistant 返信をタスク文として使えるようになり、常に汎用の `OpenCode 完成` だけを表示する状態を改善しました。
- Gotify トグル切り替え後にチャンネル画面へ青い横スクロールバーが表示されることがある問題を修正しました。
- System の後ろに About Project ページを追加し、プロジェクト紹介、作者の WeChat QR コード、任意の Alipay / WeChat サポートコードを表示しました。

### 2.8.0

- 実際のテスト通知を送信し、AI Summary の生成結果と通知配信結果を UI に表示するテスト経路を追加しました。
- AI Summary API URL 入力の説明を改善し、base URL、完全な endpoint、末尾の `/` / `#` の扱いを明示しました。
- Webhook ログが stdout を汚染して要約テストの JSON 解析を壊す問題を修正しました。
- AI Summary のデフォルトタイムアウトを 30 秒に延長し、旧 15 秒のデフォルト値も 30 秒へ自動移行して、遅い API で意図せず fallback する可能性を減らしました。
- AI Summary テスト結果ボックスに成功 / 失敗の色分けを追加しました。成功は緑、失敗は赤で表示します。
- Webhook に原文出力を含める / 隠すオプションを追加しました。AI Summary が成功した場合、要約のみ送るか原文も一緒に送るかを選べます。一緒に送る場合は区切り線とラベルで AI 要約と原文を明確に分けます。AI Summary が無効または失敗した場合も、空の通知を避けるため原文を残し、失敗理由を `AI Summary: request timed out, original output is shown` のように inline で表示します。
- 非カード Webhook の原文出力長を `WEBHOOK_OUTPUT_MAX_LENGTH` で制限できるようにしました。

### 2.7.0

- macOS デスクトップ互換性を追加しました。パッケージ済み `.app` は Tauri ネイティブ通知でデスクトップ通知を送るため、AppleScript アクセス権限プロンプトの繰り返しを減らします。CLI / ソース実行では fallback として `osascript display notification` を維持します。サウンド通知は `say` / `beep` をサポートし、カスタム音声ファイルは `afplay` を使います。
- macOS Tauri sidecar ビルド経路を追加しました。現在のアーキテクチャに応じて `ai-reminder-aarch64-apple-darwin` または `ai-reminder-x86_64-apple-darwin` を生成し、パッケージ済み macOS ビルドが sidecar を正しく見つけられるようにしました。
- macOS パッケージングスクリプトを追加しました。`npm run dist:mac:app` はダブルクリック可能な `.app` を生成し、`npm run dist:mac:dmg` は配布用 `.dmg` を生成します。
- `npm run dist` は現在のプラットフォームに応じて出力を選ぶようになりました。Windows は portable パッケージを維持し、macOS は `.app` をビルドします。
- macOS パッケージ版の `.env` 位置を `~/.ai-cli-complete-notify/.env` と明確化し、`paths` 出力にも追加しました。Windows portable ビルドは引き続き exe と同じ場所の `.env` をサポートします。
- パッケージ済み macOS アプリは起動時に `.env` を確認します。存在しない場合は `.env.example` を作成して設定案内を表示し、存在する場合は設定読み込み成功状態を表示します。Finder で隠しファイルが見えない場合に `Command + Shift + .` を押してから `.env.example` を `.env` にコピーする案内も含みます。
- Windows 以外で「Open config file」が使えなかった問題を修正しました。macOS ではシステムの `open` コマンドを使います。
- フロントエンドサイドバーのバージョンが古い値のまま残る問題を修正しました。バージョンは手書きせず、ビルド時に `package.json` から注入します。
- macOS でトレイ / メニューバーに隠した後、ウィンドウを再表示しづらい問題を修正しました。
- README に macOS インストール、権限プロンプト、配布時の注意事項を追加しました。

</details>

## 🤝 コントリビュート

Issue と Pull Request を歓迎します。

## コントリビューター

コード、ドキュメント、フィードバック、アイデアを通じてプロジェクトに参加してくださった皆さんに感謝します。

<p>
  <a href="https://github.com/ZekerTop"><img src="docs/images/contributors/ZekerTop.svg" width="64" height="64" alt="ZekerTop" title="ZekerTop" /></a>
  <a href="https://github.com/claude-notes"><img src="docs/images/contributors/claude-notes.svg" width="64" height="64" alt="claude-notes" title="claude-notes" /></a>
  <a href="https://github.com/8liang"><img src="docs/images/contributors/8liang.svg" width="64" height="64" alt="8liang" title="8liang" /></a>
  <a href="https://github.com/Atoony"><img src="docs/images/contributors/Atoony.svg" width="64" height="64" alt="Atoony" title="Atoony" /></a>
  <a href="https://github.com/Windyskr"><img src="docs/images/contributors/Windyskr.svg" width="64" height="64" alt="Windyskr" title="Windyskr" /></a>
  <a href="https://github.com/Bbbbqsh"><img src="docs/images/contributors/Bbbbqsh.svg" width="64" height="64" alt="Bbbbqsh" title="Bbbbqsh" /></a>
  <a href="https://github.com/WALKERKILLER"><img src="docs/images/contributors/WALKERKILLER.svg" width="64" height="64" alt="WALKERKILLER" title="WALKERKILLER" /></a>
  <a href="https://github.com/quecai-niu"><img src="docs/images/contributors/quecai-niu.svg" width="64" height="64" alt="quecai-niu" title="quecai-niu" /></a>
  <a href="https://github.com/lishangwl"><img src="docs/images/contributors/lishangwl.svg" width="64" height="64" alt="lishangwl" title="lishangwl" /></a>
</p>

## 🔗 リンク

- [LINUX DO](https://linux.do/)

## 📈 プロジェクト統計

<a href="https://www.star-history.com/?repos=ZekerTop%2Fai-cli-complete-notify&type=date&legend=top-left">
 <img alt="Star History Chart" src="assets/star-history/star-history.png" />
</a>

## ライセンス

このプロジェクトは [ISC License](LICENSE) の下で提供されています。

---

**スマート通知で、AI に仕事を任せましょう。** 🎉
