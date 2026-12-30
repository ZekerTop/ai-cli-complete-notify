<div align="center">

<img width="128" src="https://github.com/ZekerTop/ai-cli-complete-notify/blob/main/desktop/assets/tray.png?raw=true">

# AI CLI Complete Notify (v2.21.0 · 開發中)

![Version](https://img.shields.io/badge/version-2.21.0-blue.svg)
![License](https://img.shields.io/badge/license-ISC-green.svg)
![Platform](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows%20%7C%20WSL-lightgrey.svg)
[![下載 macOS DMG](https://img.shields.io/github/v/release/ZekerTop/ai-cli-complete-notify?label=macOS%20DMG&logo=apple)](https://github.com/ZekerTop/ai-cli-complete-notify/releases/latest)

[English](README.md) | [简体中文](README_zh.md) | 繁體中文 | [한국어](README_ko.md) | [日本語](README_ja.md)

![通知首頁，顯示全域通知管道與提示音設定](docs/images/channels-v2.19.0.png)

</div>

## Sponsors

> [👉 想贊助本專案？](mailto:top.zeker@gmail.com)

<table>
  <tr>
    <td align="center" width="180">
      <a href="https://yesainow.com/"><img src="https://yesainow.com/img/icon.svg" alt="yes!ai now" width="100" /></a><br />
      <a href="https://yesainow.com/"><strong>yes!ai now</strong></a>
    </td>
    <td><a href="https://yesainow.com/"><strong>yes!ai now</strong></a> 提供 ChatGPT Plus / Pro 自有帳號儲值服務，支援微信支付與支付寶、自助下單及訂單進度查詢。另有 Claude、Grok、Google Gemini、Muse 等 AI 服務。感謝其對本開源專案的支持。</td>
  </tr>
</table>

### 📖 簡介

AI CLI Complete Notify 是面向 Claude Code / Codex / OpenCode / Gemini / ZCode / DeepSeek Harness / Grok CLI / Antigravity 的任務完成提醒工具。它可以在 AI 助手完成長時間任務後，透過桌面通知、聲音、Webhook、Telegram、Email 等方式提醒你，不必一直守在電腦前等待。

**支援的通知方式：**

📱 Webhook（飛書 / 釘釘 / 企業微信）• 💬 Telegram Bot • 📧 Email（SMTP）

🖥️ 桌面通知 • 🔊 聲音 / TTS 提醒 • ⌚ 手環 / 手錶提醒（透過既有通知鏈路間接接入）

## ✨ 核心特性

- 🎯 **智慧去抖**：依任務類型自動調整提醒時機，有工具呼叫時等待 60 秒，無工具呼叫時僅需 15 秒。
- 🔀 **來源控制**：Claude / Codex / OpenCode / Gemini / ZCode / DeepSeek Harness / Grok CLI / Antigravity 可分別設定啟用狀態、耗時閾值與通知通道。
- 📡 **多通道推送**：Webhook、Telegram、Email、桌面通知與聲音可以同時啟用。
- ⏱️ **耗時閾值**：只在任務超過指定時長後提醒，避免頻繁打擾。
- 🪝 **Hooks + Watch 混合模式**：Claude Code / Codex / Gemini CLI / ZCode / Grok CLI / Antigravity 可使用原生 Hook，OpenCode 可使用全域插件事件，DeepSeek Harness 使用本地插件，支援 macOS Desktop 一鍵掛載或其他 profile 手動安裝；支援 Watch 的來源保留備援。
- 🧠 **AI 摘要（可選）**：任務完成後產生短摘要，逾時或失敗時會回退到原始內容。
- 🖥️ **桌面應用**：圖形化配置、語言切換、隱藏到托盤 / macOS 選單列、開機自啟。
- 🔐 **設定分離**：執行設定與敏感憑證分離，`.env` 優先保存 Token、Webhook、Email 等資訊。

## 💡 建議設定

為了獲得最佳體驗，使用 Claude Code / Codex / OpenCode / Gemini 時，建議授予 AI 助手完整的檔案讀寫權限。ZCode 不受影響：它透過原生 `Stop` Hook 完成提醒、沒有 Watch 路徑，不需要此權限。

這樣可以確保任務日誌被正確寫入本機檔案，讓 Watch 模式更準確地判斷任務是否真正完成，減少誤報或漏報。

## 注意事項

- Claude Code 經常會把一個請求拆成多個子任務。為避免每個子任務都提醒，本工具只在整輪完成後發送提醒。
- Watch 模式依賴日誌變化，需要一段去抖靜默時間確認結束，因此提醒不是即時觸發。
- 若想要更快、更準確的提醒：Claude Code / Codex / Gemini CLI / ZCode 優先使用 Hook，OpenCode 優先使用全域插件。Codex 需用戶端版本支援原生 hooks 並完成信任；未支援或未啟用原生 hooks 的用戶端繼續使用 Watch；混合模式保留 Watch 備援。
- 混合模式可同時使用 Hook 與 Watch，並對同一完成事件去重。從「整合 → 進階設定」選擇 **僅 Watch（排障）**，可暫停 Claude Code、Codex、Gemini CLI 的 Hook 提醒，這三個來源改由日誌監聽。OpenCode、Herdr、ZCode、DeepSeek Harness、Grok CLI、Antigravity 仍使用各自的 Hook 或插件。

## Hooks 與 Watch 的差異

- **Hook / 插件事件** 直接使用 AI CLI 自身發出的生命週期事件（例如 Claude Code / Codex / ZCode / Grok CLI / Antigravity 的 `Stop`、Gemini CLI 的 `AfterAgent`、OpenCode 的 `session.status` idle），完成時機更接近真實狀態。
- **Hook** 不需要為對應工具長期常駐背景監聽器，空閒開銷更低。
- **Watch** 為 Claude / Codex / Gemini 提供日誌備援，適合未支援或未啟用原生 hooks 的 Codex 用戶端，也適合尚未設定 Hook 的場景。

## 🚀 快速開始

### Windows 使用者

1. 從 [Releases](https://github.com/ZekerTop/ai-cli-complete-notify/releases) 下載最新的 `ai-cli-complete-notify-<版本號>-portable-win-x64.zip`。
2. 解壓縮到任意目錄，例如 `D:\Tools\`。
3. 複製 `.env.example` 為 `.env`，並填入通知設定。
4. 雙擊執行桌面應用。

### macOS / Linux 使用者

#### macOS：直接安裝 DMG（建議）

1. 從 [GitHub Releases](https://github.com/ZekerTop/ai-cli-complete-notify/releases/latest) 下載符合 Mac 晶片架構的安裝包：
   - Apple Silicon（M 系列）：`ai-cli-complete-notify_<版本號>_aarch64.dmg`
   - Intel：`ai-cli-complete-notify_<版本號>_x86_64.dmg`
2. 開啟 DMG，將 `ai-cli-complete-notify.app` 拖入「應用程式（Applications）」。
3. 首次啟動時，如果 macOS 提示無法驗證開發者，請右鍵應用程式並選擇「開啟」。
4. 打包版會從 `~/.ai-cli-complete-notify/.env` 讀取通知設定；首次啟動發現設定缺失時，會在該目錄建立 `.env.example`。

> 需要 macOS 13.5 或更新版本（內建 Node.js 執行環境的最低要求）。可在「關於這台 Mac」查看晶片或處理器。這是兩個獨立架構的安裝包，並非 Universal 通用包。兩者均內建 Node.js，安裝 DMG 不需額外安裝 Node.js/npm 或 Rust/Cargo。

#### 從原始碼執行（macOS / Linux）

以下步驟僅適用於 Linux、開發除錯或希望自行建置的使用者。原始碼 / 開發模式需要 Node.js/npm 和 Rust/Cargo。Tauri 執行 `npm run dev` 時會呼叫 `cargo`；如果 `cargo --version` 失敗，請先從 [Rust 官方安裝頁面](https://www.rust-lang.org/tools/install) 安裝 Rust。

```bash
# 複製專案
git clone https://github.com/ZekerTop/ai-cli-complete-notify.git
cd ai-cli-complete-notify

# 確認 Rust/Cargo 可用
cargo --version

# 安裝依賴
npm install

# 設定環境變數（原始碼 / 開發模式）
cp .env.example .env
# 編輯 .env，填入通知設定

# 啟動桌面應用
npm run dev
```

可選：從原始碼建置可雙擊開啟的 macOS 應用：

```bash
# 產生 .app
npm run dist:mac:app

# 產生 .dmg（用於分發）
npm run dist:mac:dmg
```

## 🖥️ 桌面應用

### 桌面版快速開始

首次開啟桌面視窗時，應用程式會顯示「快速開始」。點選「開始設定」或「選工具」，即可前往「整合」安裝所需的 Hook 或插件。「開提醒」會開啟「來源」，請在該頁啟用工具，並勾選已在「通知」中開啟的管道。「試一條」會開啟「整合」中的測試面板。測好管道後，在 AI 工具中完成一回合，確認能收到自動提醒。

點選「跳過引導」會回到「通知」，之後啟動時不再自動顯示。仍可從側欄的「使用指南」重新開啟，並用「返回」回到上一頁。關閉「系統 → 顯示使用指南」會同時隱藏側欄入口與啟動引導。重新開啟後會恢復側欄入口，並保留跳過記錄。

### 介面說明

- **頂部列**：語言切換、Watch 監聽開關、視窗控制。
- **通道設定**：設定 Webhook、Telegram、Email、桌面通知與聲音。
- **來源設定**：九個工具集中顯示。可直接切換卡片上的開關，點選卡片後可在右側調整耗時門檻、通知管道與專屬設定。
- **Orca（macOS、Windows）**：開啟監聽和 Orca 來源後，可接收主任務完成、等待回覆或授權、任務失敗的通知。預設略過子任務完成通知。獨立執行的工具沿用各自的 Hook、外掛或 Watch 設定。
- **監聽設定**：設定輪詢間隔與去抖時間。
- **確認提醒（預設關閉）**：僅在 Codex 出現需要選擇 / 提交的互動提示時提醒。
- **AI 摘要**：設定 API URL、Key、模型與逾時回退。
- **進階選項**：標題前綴、關閉行為、開機自啟、無感啟動、隱藏 Dock 圖示（僅 macOS）、點擊通知切回。

### 介面預覽

[查看通知首頁的全域通知管道與提示音](docs/images/channels-v2.19.0.png)

![新版來源設定，顯示九個工具的快速開關和已啟用的通知管道](docs/images/sources-v2.21.0.png)

![Watch 監聽面板，左側是輪詢與日誌設定，右側是監聽日誌](docs/images/交互式监听.png)

![整合頁，顯示通知模式、六個工具的 Hook 或插件狀態，以及收合的設定詳細資料](docs/images/desktop-v2.19.0.png)

![AI 摘要設定，顯示模型平台、API、逾時與測試選項](docs/images/AI摘要.png)

![系統設定，顯示關閉行為、開機自動啟動、無感啟動與點擊通知切回工作介面的選項](docs/images/系统设置.png)

### 托盤與選單列

選擇「隱藏到托盤」後，應用程式會隱藏視窗並繼續執行。Windows 圖示可能位於工作列的 ^ 摺疊區域；macOS 可透過選單列圖示重新開啟視窗。開啟「無感啟動」後，啟動時即隱藏視窗，且不彈出提示。

macOS 可在 **Advanced → Hide from Dock (show only in macOS menu bar)** 隱藏 Dock 圖示。此選項預設關閉，儲存為 `ui.hideDockIcon`，與「無感啟動」及「關閉行為」獨立。隱藏後，點擊選單列圖示或在其選單中選擇 **Show** 即可重新開啟視窗。如果使用 Ice 等選單列管理工具卻找不到圖示，請檢查隱藏區域及選單列可用空間，並重新整理管理工具的配置。

## 💻 命令列使用

Windows 便攜版：

- `ai-cli-complete-notify.exe` 是桌面 GUI。
- `ai-reminder.exe` 是 CLI / sidecar，可在終端中使用。

### 查看說明

```bash
# 原始碼 / Node
node ai-reminder.js help

# Windows 便攜版
ai-reminder.exe help
```

### 直接通知

```bash
node ai-reminder.js notify --source claude --task "任務完成"
```

### 原生 Hook / 插件模式

```bash
# 查看 Hook 狀態
node ai-reminder.js hooks status

# 安裝 Claude Code Hook
node ai-reminder.js hooks install --target claude

# 安裝 Codex Hook（使用者層級；之後需在 Codex /hooks 中 review / trust）
node ai-reminder.js hooks install --target codex

# 查看、預覽或解除安裝 Codex Hook
node ai-reminder.js hooks status --target codex
node ai-reminder.js hooks preview --target codex
node ai-reminder.js hooks uninstall --target codex

# 安裝 Gemini CLI Hook
node ai-reminder.js hooks install --target gemini

# 安裝 OpenCode 全域插件
node ai-reminder.js hooks install --target opencode

# 安裝 Herdr 插件（herdr-ai-notify）並自動寫入設定
node ai-reminder.js hooks install --target herdr

# 安裝 ZCode Hook（使用者層級；自動啟用 ZCode 的 hooks runner）
node ai-reminder.js hooks install --target zcode
```

Codex 會在 `CODEX_HOME/hooks.json`（預設 `~/.codex/hooks.json`）註冊 `UserPromptSubmit` 與 `Stop` command hooks，保留其他 Hook 與既有設定；解除安裝僅移除本工具的處理器。`UserPromptSubmit` 開始計時，`Stop` 檢查耗時閾值，`0` 表示每輪完成皆可提醒。**已設定不代表已啟用**：安裝或更新後，須在支援原生 hooks 的 Codex 中開啟 `/hooks`，review / trust 新定義，並確認 hooks 已開啟。安裝器不會修改信任決定或開啟已關閉的 hooks runner。未支援或未啟用原生 hooks 的 Codex 用戶端繼續使用 Watch；混合模式保留 Watch 備援。

ZCode 僅使用 Hook，沒有 Watch 路徑，來源預設關閉（`sources.zcode.enabled`）。安裝會在使用者層級的 `~/.zcode/cli/config.json` 註冊 `UserPromptSubmit` 與 `Stop` 兩個 process Hook，並啟用 `hooks.enabled`；保留其他 Hook 與既有設定，解除安裝僅移除本工具的處理器。
啟用 ZCode 來源後，在「Hooks / 插件整合」安裝 ZCode Hook，再建立新的 ZCode 工作階段。`UserPromptSubmit` 開始計時，`Stop` 檢查耗時閾值：`0` 表示每輪完成皆可提醒，正數表示至少執行相應分鐘數；沒有開始時間記錄時，正數閾值下不會傳送提醒。舊版僅安裝 `Stop` 的使用者需重新安裝 Hook。ZCode 管道偏好可獨立調整，實際傳送仍要求對應全域管道已啟用並完成設定。
安裝或更新 ZCode Hook 後，請**完全結束 ZCode，重新開啟並建立新的工作階段**，不要繼續使用安裝前的舊工作階段。舊工作階段可能仍使用啟動時載入的 Hook 設定。若「測試通知」成功但實際任務沒有提醒，先確認 ZCode 來源與目標管道已啟用，暫時將閾值設為 `0`，再重新啟動並使用新的工作階段測試。「測試通知」會直接傳送並略過耗時閾值，無法驗證真正的 Hook 是否執行。

### DeepSeek Harness（Desktop 一鍵掛載／手動 profile 安裝）

DeepSeek Harness 透過插件接收使用者直接發起的主工作階段完成事件，支援回覆正文與選用的 AI 摘要。來源預設關閉（`sources.deepseek.enabled`），無 Watch 路徑。閾值 `0` 時，每回合成功完成皆可提醒。設為正數時，耗時須達指定分鐘數。`DEEPSEEK_WEBHOOK_URLS` 可單獨指定此來源的 Webhook 位址。

**macOS Desktop 一鍵掛載**

1. 啟動一次 Harness Desktop 完成初始化，再按 **⌘Q** 完全結束。
2. 在提醒工具的「整合 → DeepSeek Harness」點選「一鍵掛載」。工具會產生插件，並透過內建 `dsh` 註冊到 `desktop` profile。
3. 看到綠色「已註冊」後，重新開啟 Harness。在提醒工具中啟用 DeepSeek 來源與所需管道，然後在 Harness 完成一輪對話，確認收到提醒。

綠色「已註冊」表示 Desktop profile 已註冊且本機插件檔案齊全，是否觸發以實際通知為準。黃色「已產生」表示本機插件檔案已就緒。黃色「待修復」表示已註冊但檔案不完整，可點選「更新掛載」修復，掛載無法使用時可點選「更新插件」。灰色「未產生」表示還沒有本機插件。

CLI 也可執行相同的掛載操作。

```bash
node ai-reminder.js hooks mount --target deepseek --json
```

**手動安裝**

未偵測到 Desktop 或使用其他 profile 時，可點選「產生插件」，再依預覽中的路徑手動註冊。將 `YOUR_PROFILE` 和範例目錄替換成實際值。

```bash
node ai-reminder.js hooks install --target deepseek
node ai-reminder.js hooks status --target deepseek
node ai-reminder.js hooks preview --target deepseek
dsh plugin --profile YOUR_PROFILE add "/ABSOLUTE/PATH/deepseek-plugin"
```

註冊會連結本機的 `deepseek-plugin` 目錄，請保留它並重新啟動 Harness。手動操作 `desktop` profile 時，同樣要先結束 Harness Desktop，並使用 **Desktop 內建的 `dsh`**。

**解除安裝**

先從實際 profile 解除註冊，再移除本機檔案。偵測到 macOS Desktop profile 仍有註冊時，應用程式會保留插件目錄。

```bash
dsh plugin --profile YOUR_PROFILE remove ai-cli-complete-notify-deepseek-plugin
node ai-reminder.js hooks uninstall --target deepseek
```

### Grok CLI（原生 Hook）

Grok CLI 預設啟用（`sources.grok.enabled`）。若先前已在「來源」中關閉，升級後仍會維持關閉。兩種通知模式都使用原生 Hook。`UserPromptSubmit` 開始計時，主要工作階段的 `Stop` 回報 `end_turn` 時會檢查耗時閾值。閾值為 `0` 時，每個正常完成的回合皆可提醒。設為正數時，記錄的耗時須達指定分鐘數。提醒會依工作階段與提示去重。

`Stop` 提供最終回覆時，提醒可附上原文，也可依「AI 摘要」的設定產生摘要。若要在 Webhook 摘要成功時一併保留原文，請設定 `WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY=true`。

在「整合 → Grok CLI」安裝 Hook，或執行下方指令。整合會寫入獨立檔案 `$GROK_HOME/hooks/ai-cli-complete-notify.json`，預設位置為 `~/.grok/hooks/ai-cli-complete-notify.json`。

```bash
node ai-reminder.js hooks install --target grok
node ai-reminder.js hooks status --target grok
node ai-reminder.js hooks preview --target grok
node ai-reminder.js hooks uninstall --target grok
```

在「來源」中確認 Grok CLI 已啟用，並勾選已在「通知」中開啟的管道。在你信任的專案中檢查 Hook，執行 `/hooks-trust`。開啟 `/hooks` 並按 `r` 重新載入，或重新啟動 Grok CLI，再到 `/hooks` 確認 `Stop` 已啟用。驗證實際 Hook 時，可將耗時閾值設為 `0`，在 Grok CLI 中完成一回合。可用 `GROK_WEBHOOK_URLS` 指定專用 Webhook 位址。

如果其他 Stop Hook 阻止回合結束，Grok 可能在提醒送出後繼續工作。[Grok CLI 官方 Hook 文件](https://docs.x.ai/build/features/hooks)

### Antigravity（原生 Hook）

Antigravity 預設啟用（`sources.antigravity.enabled`）。若先前已在「來源」中關閉，升級後仍會維持關閉。兩種通知模式都使用原生 Hook。在「整合 → Antigravity」安裝 Hook，或執行下方指令。安裝會在 `~/.gemini/config/hooks.json` 新增本工具的設定項目，保留其他 Hook。

```bash
node ai-reminder.js hooks install --target antigravity
node ai-reminder.js hooks status --target antigravity
node ai-reminder.js hooks preview --target antigravity
node ai-reminder.js hooks uninstall --target antigravity
```

在「來源」中確認 Antigravity 已啟用，並勾選已在「通知」中開啟的管道。接著在支援原生 Hook 的 Antigravity App、CLI 或 IDE 中開啟新對話。`PreInvocation` 開始計時。回合成功結束、代理程式完全閒置且達到耗時閾值時，`Stop` 會觸發完成提醒。可用 `ANTIGRAVITY_WEBHOOK_URLS` 指定專用 Webhook 位址。[Antigravity 官方 Hook 文件](https://antigravity.google/docs/hooks/)

應用程式會使用 `Stop` 提供的最終回覆，或從本機對話記錄讀取相符回合的最終回覆。取得回覆後可附上原文，也可依「AI 摘要」的設定產生摘要。無法讀取回覆時，預設飛書卡片會保留完成資訊，並提示到 Antigravity 查看回覆。

### 可選第三方工具（Herdr）

開啟 **第三方工具 → Herdr** 時會自動檢查狀態，也可依 **① 檢查 → ② 安裝並連接外掛…** 操作，再單獨啟用通知。Herdr 是獨立的終端工具，可在同一視窗執行、管理 Codex 等 AI 工具。僅通知在 Herdr 中執行的任務；Codex 桌面版使用者無需啟用。需要 Herdr ≥ 0.7.0、Bash 與 Python 3，macOS 應用使用內建 Node。就緒或成功顯示綠色，需要設定顯示黃色。關閉 Herdr 後，管道會灰顯並停用，但保留選擇。正常啟動與 watch 不探測 Herdr，進入頁面不會自動安裝。保留外掛自訂設定，不改變既有 AI 整合；僅使用選取且全域已啟用的管道。同一任務同時使用 Herdr 與原生整合可能重複通知。點擊 **?** 可展開或收合說明；外掛專案倉庫連結前往 [herdr-ai-notify](https://github.com/8liang/herdr-ai-notify)，貢獻者連結前往 [8liang](https://github.com/8liang) 的 GitHub 首頁。

```bash
# Explicit plugin status (ordinary hooks status does not run Herdr)
node ai-reminder.js hooks status --target herdr
# Configuration does not enable this app's Herdr notifications
node ai-reminder.js hooks install --target herdr
# Enable only after reviewing duplicate-notification risks
node ai-reminder.js config --set '{"sources":{"herdr":{"enabled":true}}}'
```

### Watch 日誌監聽

```bash
# Windows
ai-reminder.exe watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000

# macOS / Linux / WSL
node ai-reminder.js watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000
```

### 自動計時

```bash
# Windows
ai-reminder.exe run --source codex -- codex <args...>

# macOS / Linux / WSL
node ai-reminder.js run --source codex -- codex <args...>
```

### 診斷

```bash
# 查看 settings.json、狀態檔與 watch 日誌路徑
node ai-reminder.js paths

# 查看目前生效設定
node ai-reminder.js config

# 檢查 .env；缺失時產生 .env.example
node ai-reminder.js env-status --create-example
```

## ⚙️ 設定

### `.env` 放置位置

- **Windows 便攜版**：放在 `ai-cli-complete-notify.exe` 同目錄。
- **macOS 打包版（.app / .dmg）**：放在 `~/.ai-cli-complete-notify/.env`。不要放進 `.app` 包內，也不要依賴 `.dmg` 的唯讀目錄。
- **原始碼 / CLI 模式**：可放在專案根目錄或資料目錄。

macOS 桌面版首次啟動會自動檢查 `.env`。如果找不到，會在資料目錄建立 `.env.example` 並提示你設定；如果 Finder 看不到 `.env.example`，按 `Command + Shift + .` 顯示隱藏檔案。

```env
WEBHOOK_URLS=https://open.feishu.cn/open-apis/bot/v2/hook/XXXXX
# 釘釘自訂機器人請將安全關鍵字設為「AI提醒」，所有 Webhook 測試與實際訊息都會包含此標識
# 可選：依來源覆寫。設定後，該來源只會傳送到自己的 URL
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

# AI 摘要（可選）
# SUMMARY_ENABLED=false
# SUMMARY_PROVIDER=openai
# SUMMARY_API_URL=https://api.openai.com
# SUMMARY_API_KEY=your_api_key
# SUMMARY_MODEL=gpt-4o-mini
# SUMMARY_TIMEOUT_MS=30000
```

<a id="telegram-token-與-chat-id"></a>

<details>
<summary><strong>📱 Telegram 設定教學：Token 與 Chat ID（點擊展開）</strong></summary>

完整步驟請見 [中文設定教學](README_zh.md#telegram获取-tokenchat-id-并测试通知)：建立或尋找機器人、取得 Token、查詢 Chat ID、處理空結果、填寫 `.env`、設定 HTTP 代理及驗證實際收件。

</details>

### `settings.json`

- **Windows**：`%APPDATA%\ai-cli-complete-notify\settings.json`
- **macOS / Linux**：`~/.ai-cli-complete-notify/settings.json`

此檔案由桌面應用自動管理，包含來源啟用狀態、閾值與 UI 設定。

## 🔧 開發與建置

```bash
# Tauri 開發模式
npm run dev

# 僅前端
npm run dev:ui

# 依目前平台選擇產物
npm run dist

# Windows 便攜版
npm run dist:portable

# macOS .app
npm run dist:mac:app

# macOS .dmg
npm run dist:mac:dmg
```

macOS 建議：

- 建置時，Node.js 與 Rust 的目標架構必須一致。sidecar 打包器會拒絕架構不符的 Node.js；僅指定 `--arch x64` 不會將 ARM 執行環境轉換為 Intel。維護者可執行 **Actions → Build Intel macOS app**，在 Intel 建置機上完成原生建置、架構檢查與回歸測試。
- 日常使用請從 `.dmg` 拖到 `/Applications` 後執行。
- 不建議長期直接從 Desktop 或 Downloads 執行 `.app`，否則 macOS 可能反覆提示允許存取桌面 / 下載資料夾。
- 正式公開分發時，可能還需要 Apple Developer 簽名與 notarization 公證。

## 📝 使用提示

- `notify` 會忽略耗時閾值並直接發送提醒。
- Webhook 預設使用飛書 post 格式；企業微信 / 釘釘會自動使用文字格式。
- 手環 / 手錶提醒通常透過手機通知同步、Webhook 中轉、Telegram 或 Email 間接實現。
- Hooks / 插件模式適合 Claude Code / 支援原生 hooks 的 Codex 用戶端 / Gemini CLI / OpenCode / ZCode / DeepSeek Harness / Grok CLI / Antigravity；建議混合模式，為支援的來源保留 Watch 備援。Codex 需在 `/hooks` review / trust 並開啟 hooks。

## 版本歷史

<details>
<summary>展開 / 收合版本歷史</summary>

> `v2.x` 是目前的 Tauri 桌面版本線；`v1.x` 是舊 Electron 版本線。完整舊版本歷史可參考 [English](README.md) 或 [简体中文](README_zh.md)。


### 2.21.0

- macOS 和 Windows 新增獨立的 Orca 來源。開啟監聽後，可在「來源 → Orca」設定完成通知的範圍，分別開啟或關閉主任務失敗、等待回覆或授權的通知。
- Orca 預設略過已識別的子任務完成與失敗通知，包括 Antigravity 呼叫的 Grok CLI。需要你回覆、選擇或授權時，子任務仍可傳送通知。獨立執行的工具沿用各自的設定。
- Orca 的內部進度與完工回報不再觸發完成通知。自動產生建議與整理記憶等背景工作也不會傳送完成通知。
- Orca 會檢查最近一分鐘的本機紀錄，嘗試補發工作階段提前關閉時遺漏的主任務通知。
- 修正 Orca 監聽與 Grok CLI、Antigravity 的原生 Hook 重複通知的問題。和 Codex 一樣，比對到同一工作階段的同一回合時，只會傳送一次通知。即使連續兩回合的回覆相同，也會分別通知。
- 「來源」頁以九宮格顯示九個工具的圖示、開關和已啟用的通知管道。點選卡片即可開啟右側設定面板，其他頁面的滑動開關也採用相同尺寸。
- 側邊欄的語言選單新增繁體中文、日文和韓文，連同簡體中文與英文共支援五種介面語言。
- 監聽日誌的保留天數可以清空後重新輸入。按 Enter 或移開焦點時儲存，留空則恢復預設的 3 天。升級時會保留已設定的天數。
- Codex 沒有最終回覆時不再傳送空白的完成通知。Codex 或 Orca 僅回覆 `NO_REPLY` 時也會略過完成通知。關閉 AI 摘要後，通知卡片不再顯示摘要已關閉的提示。
- 飛書預設卡片可區分 Orca 主任務完成、等待回覆與失敗。若飛書因表格數量超過上限而拒收卡片，僅向受影響的 Webhook 改送一次富文字訊息。

### 2.20.0

- 新增預設啟用的 Grok CLI 來源。原生 Hook 支援耗時閾值、回覆正文、選用的 AI 摘要，以及依工作階段和提示進行原子去重。
- 新增預設啟用的 Antigravity 來源。回合成功結束且代理程式完全閒置時，原生 Hook 依耗時閾值發送去重後的提醒。可從 Hook 或相符回合的本機對話記錄取得最終回覆。
- 飛書卡片新增 Grok CLI 與 Antigravity 圖示。無法取得 Antigravity 回覆時，預設卡片會顯示提示。
- 桌面版首次開啟會顯示「快速開始」。可從側欄重新開啟，也可在「系統」關閉「顯示使用指南」。

### 2.19.0

- 新增獨立 DeepSeek Harness 來源，僅通知使用者直接發起且成功完成的主工作階段回合，支援回覆正文、可選 AI 摘要、耗時閾值與工作階段／回合去重。預設關閉、無 Watch 路徑；UI／CLI 可產生本地插件，並掛載至偵測到的官方 macOS Harness Desktop；其他 profile 保留手動流程。掛載前須完全結束 Harness，完成後重新開啟；已註冊不代表實際啟用，刪除本地檔案前須先在 Harness 解除註冊。
- 更新「整合」頁。六張卡片加入 Logo，設定詳細資料與命令預覽預設摺疊，DeepSeek 的「已註冊」以綠色標記。頂端保留目前通知模式，「僅 Watch（排障）」移至進階設定。
- 飛書通知卡片新增 DeepSeek 圖示。
- 修復 Windows 下 Codex 通知佔位目錄重新命名時出現 `EPERM` 的問題：縮短檔案控制代碼佔用時間，並對暫時的重新命名衝突重試。
- Codex Watch 支援 `request_user_input_async`，相容問題標題與字串選項；非同步工具傳回接收確認（ACK）後，仍維持等待使用者回覆，不會誤判為任務完成。
- Codex 工作階段日誌即使因 Windows 持續寫入而未更新修改時間，也會依檔案增長繼續追蹤，避免近期仍增長的舊工作階段被較新的聊天擠出監聽範圍。
- Codex 完成與確認提醒的所有管道傳送失敗時，不再提前標記為已送達；採用內容去重的提醒傳送失敗後只撤銷本次佔位，避免舊請求延遲失敗時刪除較新的成功記錄。
- 飛書卡片將輸出正文中的本機路徑與一般 URL 圖片降級為文字說明；Webhook 對 HTTP `429`、`5xx` 最多追加兩次重試，Watch 日誌保留傳送失敗原因並隱藏 Webhook URL。
- 開啟 Watch 日誌改為單次 sidecar 呼叫，Windows 使用記事本；明確回報檔案不存在或啟動失敗，檔案與路徑工具不再載入通知管道。

感謝 [w-java123](https://github.com/w-java123) 貢獻 [PR #43](https://github.com/ZekerTop/ai-cli-complete-notify/pull/43) 與 [PR #44](https://github.com/ZekerTop/ai-cli-complete-notify/pull/44)。

### 2.18.0

- 新增 WSL CLI 與 Hook 呼叫 Windows 桌面通知：沿用既有 Windows PowerShell toast/balloon 流程，不需要外網、MCP 或額外常駐服務；純 Linux 行為維持不變。
- 支援 [Issue #41](https://github.com/ZekerTop/ai-cli-complete-notify/issues/41) 提出的 Codex 原生 hooks：「Hooks / 插件整合」新增 Codex 卡片，CLI 支援安裝、解除安裝、狀態與預覽。定義寫入 `CODEX_HOME/hooks.json`（預設 `~/.codex/hooks.json`），保留其他 Hook。
- `UserPromptSubmit` 記錄開始時間，`Stop` 檢查設定的耗時閾值；計時依 session 與 turn 隔離。閾值為 `0` 時每輪完成皆可提醒，正數閾值需要有效的耗時記錄。
- Codex Hook 與 Watch 共用 session / turn 完成去重；依 transcript 中繼資料過濾明確的 subagent 工作階段，以及 goal 為 `active` 或 `paused` 時的中間完成事件。
- 已設定不代表實際執行：安裝或更新後，須在 Codex `/hooks` 中 review / trust 新定義並確認 hooks 已開啟。混合模式保留 Watch 備援；未支援或未啟用原生 hooks 的用戶端繼續使用 Watch。「僅 Watch」模式也會屏蔽 Codex hooks。
- Codex Hook / Watch 並發候選使用原子佔位，對同一 session / turn 去重；首次傳送的所有管道失敗時，後續候選可接手，避免失敗記錄擋住 Watch 補送。
- 非同步 `Stop` 在 transcript 提供明確的 `task_complete` 時間時，以實際完成時間計算耗時閾值，避免處理延遲把短任務視為長任務。
- 修復 macOS DMG 打包的 `LC_ALL` 環境相容問題，保留將應用程式拖入 Applications 的標準安裝配置。

### 2.17.0

- 修復繼承的舊環境變數覆蓋明確指定 `.env` 的問題。測試通知頁新增 Telegram 檢查，CLI 新增 `node ai-reminder.js telegram-check`，不傳送訊息即可檢查 Token、聊天及設定來源。見 [Telegram 排障說明](docs/telegram-troubleshooting.md)（Issue #37）。
- 更新應用程式與系統匣 logo：將 i 上方的圓點替換為帶聲波的傾斜鈴鐺；在左上角軟體名稱左側加入 logo，並調整標題、版本號與副標題的配置。
- 新增背景版本檢查：應用程式啟動時及執行期間每小時檢查 GitHub 最新公開正式版本。發現新版本後，左上角版本號顯示紅點，點擊可前往「關於專案」查看版本資訊與下載連結；保留手動重新檢查，不會自動下載或安裝。
- 更新檢查加入 10 秒逾時並避免重複請求；背景檢查失敗時保留先前已發現的更新提示。
- 修復切換頁面後沿用上一頁捲動位置的問題，切換時自動回到頂部。
- 新增預設關閉的 ZCode Hook 來源，安裝命令為 `node ai-reminder.js hooks install --target zcode`。`UserPromptSubmit` 記錄每輪開始時間，`Stop` 檢查耗時閾值；不同專案與工作階段分別計時，重複 Stop 保留首次完成時間並去重。升級 Hook 後需建立新的 ZCode 工作階段。
- ZCode Hook 不再強制略過耗時閾值；無效或非完成事件不會傳送完成提醒。支援獨立管道、`ZCODE_WEBHOOK_URLS` 與 AI 摘要；不新增 Watch 路徑，「僅 Watch」模式也不會封鎖 ZCode Hook。
- 來源設定新增統一 logo，Claude 與 Codex 說明補充桌面端；Codex 採用藍色圖標並調整留白比例。關於專案以可換行的來源圖標取代文字列表，滑鼠停留顯示名稱，與來源設定共用列表。
- 飛書卡片新增 ZCode logo。修復全域管道關閉時 ZCode 管道開關無法調整的問題；實際傳送仍受全域開關控制，其他來源行為保持不變。

### 2.16.0

- 精簡介面配置：版本號改為標題右側的圓角標籤，放大字級並加粗，加入底色與邊框，不再獨占一行；移除 Desktop Console、Workspace Panel 與 Source Profile 裝飾標題，為設定內容騰出更多空間。
- 新增全域淺色、深色與跟隨系統主題，透過語言選擇下方的太陽、月亮、顯示器圖示切換；保留選擇，跟隨系統模式會回應系統外觀變更。
- 新增可選的 Herdr 頁面，通知預設關閉，提供獨立管道與重複通知風險確認，不影響既有 AI 整合。
- 進入頁面自動檢查，檢查與安裝按鈕加入步驟編號；成功顯示綠色，需要設定顯示黃色。關閉通知後管道灰顯、停用並保留選擇。新增問號說明、社群標籤及外掛倉庫／貢獻者 GitHub 連結。
- 修正 macOS 圖形介面的 Herdr 路徑偵測、已安裝外掛重新連接時重複下載、已啟用外掛重複啟用，以及提示未隨語言切換的問題；保留自訂設定、路徑引用與內建執行環境。

### 2.15.0

- 補充獨立 Intel Mac 安裝包 `ai-cli-complete-notify_2.15.0_x86_64.dmg`，現有 Apple Silicon `_aarch64.dmg` 保持不變。新增 Intel 原生建置工作流程與執行環境架構檢查，避免產生混合架構的安裝包。
- 修復 Codex Desktop Fork 新對話重播歷史完成提醒的問題。Fork 複製的歷史在初始化完成且使用者發出新訊息前一直保持靜默，只有新分支輪次會傳送提醒。
- 修復 Codex Watch 將 Guardian 內部審批工作階段誤判為使用者任務完成的問題。物件形式的 `source.subagent` 中繼資料（包括 `other: "guardian"`）現在統一使用既有的子工作階段過濾邏輯，父工作階段的正常完成提醒仍然保留。感謝 [Bbbbqsh](https://github.com/Bbbbqsh) 貢獻 [PR #34](https://github.com/ZekerTop/ai-cli-complete-notify/pull/34)。
- 新增 macOS **隱藏 Dock 圖示**開關，預設關閉，啟動時套用已儲存的設定。隱藏 Dock 圖示後仍可透過選單列圖示操作。感謝 [8liang](https://github.com/8liang) 貢獻 [PR #31](https://github.com/ZekerTop/ai-cli-complete-notify/pull/31)。
- 改善 Telegram `401 / Unauthorized` 錯誤診斷：提示透過 `@BotFather` 重新產生無效或已撤銷的 Bot Token，並撤銷已洩漏的 Token。此變更改善錯誤提示，不會自動修復無效憑證（[Issue #33](https://github.com/ZekerTop/ai-cli-complete-notify/issues/33)）。
- 補齊 Vite 用戶端型別宣告，解決 TypeScript 無法辨識 JPG 資源匯入的問題，不改變介面。
- 增加 Fork 時間戳重寫、Watch 附著後分批複製、無明確邊界時的繼承輪次識別、attach/seed 競態、不同工作區 `cwd`、Guardian 過濾且父工作階段正常完成，以及 Telegram 認證錯誤診斷的回歸測試。

### 2.14.0

- 所有 Webhook 測試與實際訊息統一加入可見標識 `AI提醒`，測試預設內容同步包含此標識，釘釘自訂機器人可統一使用「AI提醒」作為安全關鍵字。
- 修復飛書測試卡片正文為空：未使用 AI 摘要時顯示 `AI提醒 原文` 與任務或輸出內容，摘要成功時顯示 `AI提醒 AI摘要`，並保留原有附加原文選項。
- Webhook 失敗時會在測試面板顯示平台與回傳原因，同時不暴露 Webhook URL 或 Token。

### 2.13.0

- Codex Watch 現在會追蹤 `/goal` 任務原生的 `thread_goal_updated` 狀態：目標為 `active` 或 `paused` 時不傳送中間完成提醒，進入 `complete`、`blocked`、`usage_limited` 或 `budget_limited` 後只傳送一次最終提醒。
- Goal 狀態依 Codex 工作階段與輪次隔離，一般任務、多工作階段提醒、明確的 `request_user_input` 確認提醒，以及不包含 Goal 事件的舊版 Codex 日誌皆維持原有行為。
- 修復 Claude Watch 在 `tool_use` / `tool_result` 流程中的錯誤完成提醒：工具結果不再被當作真人新輸入重設輪次，工具呼叫與無文字 Assistant 記錄也不會啟動或殘留完成計時，只有最終的非空 Assistant 文字才會觸發完成提醒。

### 2.12.0

- 修復 [Issue #18](https://github.com/ZekerTop/ai-cli-complete-notify/issues/18)：Codex 頂層工作階段現在會獨立傳送完成提醒，VSCode 中異常中斷或未正確結束的工作階段不再阻塞同一工作區的其他工作階段；明確帶有父子中繼資料的 subagent 仍會被過濾，避免子任務重複提醒。
- Codex 確認提醒現在只由明確的 `request_user_input` 事件觸發；一般 `task_complete` 回覆即使以「是否需要我繼續？」等問題結尾，也會正常播報為完成提醒。
- 解決 [Issue #30](https://github.com/ZekerTop/ai-cli-complete-notify/issues/30)：新增依來源分流 Webhook，Claude、Codex、Gemini、OpenCode 可分別使用 `CLAUDE_WEBHOOK_URLS`、`CODEX_WEBHOOK_URLS`、`GEMINI_WEBHOOK_URLS`、`OPENCODE_WEBHOOK_URLS`。
- 來源專屬環境變數或 `sources.<source>.webhookUrls` 會覆寫該來源的全域地址，且不會與全域地址重複傳送；未設定時仍沿用 `WEBHOOK_URLS` 與 `channels.webhook.urls`。
- 保留原有 Webhook 格式、飛書卡片、AI 摘要、原文處理、Hook/Watch 路由、去重與其他通知通道，並加入 Claude/Codex 獨立傳送及全域回退測試。

### 2.11.0

- 修復 [Issue #24](https://github.com/ZekerTop/ai-cli-complete-notify/issues/24)：Claude 來源新增預設開啟的「僅提醒互動式工作階段」選項，過濾 Agent Team、Workflow、worktree、背景 Agent 與 `claude -p` 等 SDK 衍生工作階段造成的錯誤完成提醒。
- Claude Stop Hook 與 Claude Watch 共用受限的 transcript 來源解析器，透過 `entrypoint: "sdk-cli"` / `promptSource: "sdk"` 識別 SDK 工作階段，並保留 `entrypoint: "cli"` / `promptSource: "typed"` 互動式工作階段的正常提醒。
- transcript 遺失、無法讀取或來源未知時仍沿用原本提醒流程，避免誤判；需要 `claude -p` 完成提醒時可關閉此選項。
- 保留原有 Claude 最終回覆擷取、失敗提醒、Hook 延遲、Watch 備援、摘要、通道與去重邏輯，並加入 Claude 雙路徑及既有 Gemini 修復的回歸測試。
- 「關於專案」新增 GitHub Release 更新檢查：進入頁面時自動檢查，也可手動重新檢查；顯示目前版本與最新公開版本，Windows 與 macOS 均前往 GitHub Releases 自行選擇安裝套件。

### 2.10.0

- 優化混合路由：Claude 和 Gemini Hook 可與 Watch 備援同時執行，Codex 繼續使用 Watch，OpenCode 繼續使用插件。
- 優化 Gemini Hook/Watch 跨工作目錄去重，並依工作階段區分內容相同的完成通知。
- Gemini Watch 在新一輪使用者輸入或活動工作階段檔案切換時會清理舊輸出，避免傳送過期內容。
- 修復 Gemini Hook stdout 輸出協議，確保始終回傳合法 JSON，並將通知診斷資訊轉到 stderr。
- 修復 Gemini CLI 0.49+ `AfterAgent` Hook 安裝格式，改用官方要求的巢狀結構；舊扁平設定會自動遷移，其他 Hook 維持不變，狀態檢測與解除安裝也能正確識別新結構，不再出現誤判。
- 修復手動測試提醒：測試請求會略過去重，並顯示各通道的真實成功或失敗結果，不再顯示 Gemini Hook 的 `{}` 回應。
- 一般 CLI 通知和其他來源繼續維持原有輸出行為。

### 2.9.0

- OpenCode 全域插件新增相容 `session.status` idle 事件，同時保留 `session.idle` / `session.error` 支援。
- OpenCode 完成提醒現在可使用最新助手回覆作為任務資訊，不再總是只顯示通用的 `OpenCode 完成`。
- 修復通道頁切換 Gotify 開關後可能出現藍色水平捲動條的問題。
- 在「系統」後新增「關於項目」頁面，展示專案介紹、作者微信 QR code，以及支付寶 / 微信贊賞碼。

### 2.8.0

- 新增 AI 摘要測試鏈路：桌面端測試時會真實發送一則測試通知，並同時顯示摘要生成與通知送達結果。
- 優化 AI 摘要 API URL 提示，說明基礎地址、完整接口地址和結尾 `/` / `#` 的處理規則。
- 修復摘要測試 JSON 解析問題，避免 webhook 日誌污染 stdout。
- AI 摘要預設逾時調整為 30 秒，並將舊的 15 秒預設值自動遷移至 30 秒，降低慢速 API 意外回退的機率。
- AI 摘要測試結果框新增成功 / 失敗顏色，成功顯示綠色，失敗顯示紅色。
- 新增 Webhook「附帶原始輸出」選項：AI 摘要成功時可選擇只顯示摘要或同時附帶原文；同時顯示時會用分隔線區分 AI 摘要和原文。摘要未啟用或失敗時仍保留原文，避免通知為空，並在 Webhook 中直接顯示失敗原因，例如 `AI 摘要：請求逾時，已顯示原文`。
- 非卡片 Webhook 可透過 `WEBHOOK_OUTPUT_MAX_LENGTH` 限制原始輸出長度。

### 2.7.0

- 新增 macOS 桌面端相容：打包後的 `.app` 改為透過 Tauri 原生通知發送桌面通知，避免反覆彈出 AppleScript 存取提示；CLI / 原始碼執行時仍保留 `osascript display notification` 作為兜底。聲音提醒支援 `say` / `beep`，自訂音訊支援 `afplay`。
- 新增 macOS Tauri sidecar 建置鏈路，依目前架構產生 `ai-reminder-aarch64-apple-darwin` 或 `ai-reminder-x86_64-apple-darwin`，解決 macOS 打包時 sidecar 命名不匹配的問題。
- 新增 macOS 打包腳本：`npm run dist:mac:app` 產生可雙擊開啟的 `.app`，`npm run dist:mac:dmg` 產生用於分發的 `.dmg`。
- `npm run dist` 改為依目前平台選擇建置產物：Windows 繼續輸出便攜版，macOS 輸出 `.app`。
- 明確 macOS 打包版 `.env` 位置為 `~/.ai-cli-complete-notify/.env`，並在 `paths` 命令中輸出建議路徑；Windows 便攜版繼續支援 exe 同目錄 `.env`。
- macOS 桌面版啟動時會檢查 `.env`：缺失時自動建立 `.env.example` 並提醒使用者設定，存在時顯示設定載入成功；提示中會說明 Finder 看不到隱藏檔案時可按 `Command + Shift + .` 顯示，再複製 `.env.example` 為 `.env`。
- 修復桌面介面「開啟設定檔」能力在非 Windows 平台不可用的問題，macOS 現在使用系統 `open` 命令開啟檔案。
- 修復前端側欄版本號仍顯示舊版本的問題，版本號改為從 `package.json` 注入建置，不再手寫。
- 修復 macOS 隱藏到托盤 / 選單列後無法可靠重新開啟的問題。
- README 補充 macOS 安裝、權限提示與分發注意事項。

</details>

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request。

## 貢獻者

感謝每一位透過程式碼、文件、回饋和建議參與專案建設的貢獻者。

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

## 🔗 連結

- [LINUX DO](https://linux.do/)

## 📈 專案統計

<a href="https://www.star-history.com/?repos=ZekerTop%2Fai-cli-complete-notify&type=date&legend=top-left">
 <img alt="Star History Chart" src="assets/star-history/star-history.png" />
</a>

## 授權條款

本專案採用 [ISC License](LICENSE) 開源授權條款。

---

**享受智慧提醒，讓 AI 替你工作。** 🎉
