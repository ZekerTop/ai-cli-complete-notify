<div align="center">

<img width="128" src="https://github.com/ZekerTop/ai-cli-complete-notify/blob/main/desktop/assets/tray.png?raw=true">

# AI CLI Complete Notify (v2.21.0 · 开发中)

![Version](https://img.shields.io/badge/version-2.21.0-blue.svg)
![License](https://img.shields.io/badge/license-ISC-green.svg)
![Platform](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows%20%7C%20WSL-lightgrey.svg)
[![下载 macOS DMG](https://img.shields.io/github/v/release/ZekerTop/ai-cli-complete-notify?label=macOS%20DMG&logo=apple)](https://github.com/ZekerTop/ai-cli-complete-notify/releases/latest)

[English](README.md) | 简体中文 | [繁體中文](README_zh-TW.md) | [한국어](README_ko.md) | [日本語](README_ja.md)

![通知首页，展示全局通道和提示音设置](docs/images/channels-v2.19.0.png)

</div>

## Sponsors

> [👉 想赞助本项目？](mailto:top.zeker@gmail.com)

<table>
  <tr>
    <td align="center" width="180">
      <a href="https://yesainow.com/"><img src="https://yesainow.com/img/icon.svg" alt="yes!ai now" width="100" /></a><br />
      <a href="https://yesainow.com/"><strong>yes!ai now</strong></a>
    </td>
    <td><a href="https://yesainow.com/"><strong>yes!ai now</strong></a> 提供 ChatGPT Plus / Pro 自有账号充值服务，支持微信支付与支付宝、自助下单和订单进度查询。另有 Claude、Grok、Google Gemini、Muse 等 AI 服务。感谢其对本开源项目的支持。</td>
  </tr>
</table>

### 📖 简介

面向 Claude Code / Codex / OpenCode / Gemini / ZCode / DeepSeek Harness / Grok CLI / Antigravity 的智能任务完成提醒工具，支持多种通知渠道和灵活的配置选项。当 AI 助手完成长时间任务时，自动通过多种方式通知您，让您无需守在电脑前等待。

**支持的通知方式：**

📱 Webhook（飞书/钉钉/企业微信）• 💬 Telegram Bot • 📧 邮件（SMTP）

🖥️ 桌面通知 • 🔊 声音/TTS 提醒 • ⌚ 手环/手表提醒（通过现有通知链路间接接入）


## ✨ 核心特性（更多详细更新日志见文末）

- 🎯 **智能去抖**：根据任务类型自动调整提醒时机，有工具调用时等待 60 秒，无工具调用时仅需 15 秒
- 🔀 **分源控制**：Claude / Codex / OpenCode / Gemini / ZCode / DeepSeek Harness / Grok CLI / Antigravity 独立启用与阈值设置
- 📡 **多通道推送**：同时支持多种通知方式，确保消息送达
- ⏱️ **耗时阈值**：只在任务超过设定时长时提醒，避免频繁打扰
- 🪝 **Hooks + Watch 混合集成**：Claude Code / Codex / Gemini CLI / ZCode / Grok CLI / Antigravity 可走原生 Hook，OpenCode 可走全局插件事件，DeepSeek Harness 使用本地插件，支持 macOS Desktop 一键挂载或其他 profile 手动安装，支持 Watch 的来源保留兜底
- 🧠 **AI 摘要（可选）**：任务完成后快速生成简短摘要，超时自动回退
- 🖥️ **桌面应用**：图形界面配置，支持中英文切换、托盘隐藏、开机自启
- 🔐 **配置分离**：运行配置与敏感信息分离，安全可靠

## 💡 推荐配置

**重要提示**：为了获得最佳使用体验，建议在使用 Claude Code / Codex / OpenCode / Gemini 时授予 AI 助手**完整的文件读写权限**。ZCode 不受影响：它通过原生 `Stop` Hook 完成提醒、没有 Watch 路径，无需这些权限。

这样做的好处：
- ✅ 确保任务日志被正确记录到本地文件
- ✅ 监听功能能够准确捕获任务完成状态
- ✅ 提醒时机更加精准，避免误报或漏报
- ✅ AI 可以更好地管理项目文件和配置

## 注意事项

- Claude Code 往往会拆分为多个子任务，为避免每个子任务都提醒，本项目只在“整轮完成”后再通知。
- 监听模式依赖日志变化，需要一个去抖静默时间确认结束，因此提醒不是即时触发（默认有工具调用时 60 秒、无工具调用时 15 秒）。
- 如果想要更快、更干净的提醒：Claude Code / Codex / Gemini CLI / ZCode / Grok CLI / Antigravity 优先使用 Hook，OpenCode 优先使用全局插件。Codex 需要客户端版本支持原生 hooks 并完成信任；未支持或未启用原生 hooks 的客户端继续使用 Watch；混合模式保留 Watch 兜底。
- Watch 与 Hooks **在混合模式下可以同时开启**。推荐混合模式，优先使用 Hook 或插件，并为支持的来源保留日志监听兜底。Codex Hook 与 Watch 按同一 session / turn 去重，DeepSeek Harness 同样按 session / turn 去重，Grok CLI 按会话和提示去重。其他来源沿用内容去重。
- 「集成 → 高级设置」中的 **仅 Watch（排障）** 暂停 Claude Code、Codex、Gemini CLI 的 Hook 提醒，这三个来源依赖日志监听。OpenCode、Herdr、ZCode、DeepSeek Harness、Grok CLI、Antigravity 仍走各自的 Hook 或插件。

## Hooks 与 Watch 的区别

- **Hook / 插件事件** 直接利用 AI CLI 自己发出的显式生命周期事件。对 Claude Code、支持原生 hooks 的 Codex 客户端、Gemini CLI、OpenCode、ZCode、DeepSeek Harness、Grok CLI 和 Antigravity 来说，这意味着提醒可以更接近真实完成时刻，而不是依赖静默时间去猜测。
- **Hook** 不需要为这些工具长期常驻一个后台监听器，空闲期开销更小，也更不容易因为日志解析产生误判。
- **Watch** 为 Claude / Codex / Gemini 提供日志兜底。它适用于未支持或未启用原生 hooks 的 Codex 客户端，也适合没有配置 Hook 的场景，但它必须依赖本地日志和去抖静默时间来推断一轮是否真正结束。
- 实际上，之所以增加 Hook / 插件事件选项，主要是因为 Claude Code 的 `Stop`、Codex 的 `Stop`、ZCode 的 `Stop`、Gemini CLI 的 `AfterAgent`，以及 OpenCode 的 `session.status` idle / `session.idle` / `session.error`，相比日志轮询能提供更及时、更准确的完成信号；支持原生 hooks 的 Codex 客户端也可通过 Hook 提醒，同时保留 Watch 兜底。

## 🚀 快速开始

### Windows 用户

1. 从 [Releases](https://github.com/ZekerTop/ai-cli-complete-notify/releases) 下载最新的 `ai-cli-complete-notify-<版本号>-portable-win-x64.zip`
2. 压缩包解压后放到任意目录（如 `D:\Tools\`）
3. 复制 `.env.example` 为 `.env`，按照里面的要求填写通知配置
4. 双击运行桌面应用

### macOS / Linux 用户

#### macOS：直接安装 DMG（推荐）

1. 从 [GitHub Releases](https://github.com/ZekerTop/ai-cli-complete-notify/releases/latest) 下载与你的 Mac 芯片对应的安装包：
   - Apple Silicon（M 系列）：`ai-cli-complete-notify_<版本号>_aarch64.dmg`
   - Intel：`ai-cli-complete-notify_<版本号>_x86_64.dmg`
2. 打开 DMG，将 `ai-cli-complete-notify.app` 拖入“应用程序（Applications）”。
3. 首次启动时，如果 macOS 提示无法验证开发者，请右键应用并选择“打开”。
4. 打包版从 `~/.ai-cli-complete-notify/.env` 读取通知配置；首次启动发现配置缺失时，会在该目录创建 `.env.example`。

> 需要 macOS 13.5 或更新版本（内置 Node.js 运行时的最低要求）。可在“关于本机”查看芯片或处理器。这是两个独立架构的安装包，不是 Universal 通用包。两者均内置 Node.js，安装 DMG 无需额外安装 Node.js/npm 或 Rust/Cargo。

#### 从源码运行（macOS / Linux）

以下步骤仅适用于 Linux、开发调试或希望自行构建的用户。源码 / 开发模式需要 Node.js/npm 和 Rust/Cargo。Tauri 在执行 `npm run dev` 时会调用 `cargo`；如果 `cargo --version` 失败，请先从 [Rust 官方安装页面](https://www.rust-lang.org/tools/install) 安装 Rust。

```bash
# 克隆仓库
git clone https://github.com/ZekerTop/ai-cli-complete-notify.git
cd ai-cli-complete-notify

# 确认 Rust/Cargo 可用
cargo --version

# 安装依赖
npm install

# 配置环境变量（源码开发模式）
cp .env.example .env
# 编辑 .env 文件，填写您的通知配置

# 运行桌面应用
npm run dev
```

可选：从源码打包可双击打开的 macOS 应用：

```bash
# 生成 .app
npm run dist:mac:app

# 生成 .dmg（分发给他人时使用）
npm run dist:mac:dmg
```

## 🖥️ 桌面应用使用

### 应用内「快速开始」

首次打开桌面应用时，默认显示独立的「快速开始」页。点「开始设置」进入「集成」，也可以点下面的任一步骤直达对应页面。

1. 点「选工具」前往「集成」，按需为你的工具安装 Hook 或插件。
2. 点「开提醒」前往「来源」，启用工具并选择通道，再到「通知」开启对应的全局通道。
3. 点「试一条」前往「集成 → 测试提醒」，选择该来源并发送测试。确认通道可用后，在 AI 工具里实际完成一轮，验证自动提醒。

「跳过引导」会进入通知首页，之后启动不再自动显示引导。侧栏的「使用指南」随时可以重新打开，点「返回」回到原页面。取消勾选「系统 → 显示使用指南」会隐藏侧栏入口和启动引导。重新勾选可恢复入口，已跳过的记录会保留。

### 界面说明

- **顶部栏**：语言切换、Watch 监听开关、窗口控制
- **通道配置**：配置 Webhook、Telegram、邮件等通知渠道
- **来源设置**：九个工具集中显示。卡片开关可以快速启停提醒，点击卡片可在右侧抽屉调整耗时阈值、通知通道和专属设置。
- **Orca（macOS、Windows）**：开启监听和 Orca 来源后，可接收主任务完成、等待回复或授权、任务失败提醒。默认过滤子任务的完成通知。独立运行的工具沿用各自的 Hook、插件或 Watch 设置。
- **集成**：顶部显示当前通知模式。工具卡片展示各自的配置状态和常用按钮，事件说明、配置路径和底部命令预览可按需展开。
- **监听配置**：设置轮询间隔和去抖时间，支持智能调整
- **确认提醒（默认关闭）**：仅在 Watch 监听生效。开启后，仅当 Codex 出现交互式选项框（需要你选择/提交，Plan 模式）时提醒；不会因普通输出文本触发。同一轮只提醒一次：触发“确认提醒”后本轮不再发送“任务完成提醒”。
- **监听日志**：本地持久化，可一键打开，并支持保留天数设置。
- **测试功能**：测试各通知渠道是否正常工作
- **AI 摘要**：配置 API URL / Key / 模型 与超时回退
- **高级选项**：标题前缀、关闭行为、开机自启动、无感启动、在程序坞中隐藏图标（仅 macOS）、点击通知切回编辑器/终端（受系统焦点限制）

### 界面预览

[查看通知首页截图](docs/images/channels-v2.19.0.png)

![新版来源配置，展示九个工具的快捷开关和已开启的通知通道](docs/images/sources-v2.21.0.png)

![Watch 轮询设置和实时日志](docs/images/交互式监听.png)

![六个工具的 Hook 和插件集成状态](docs/images/desktop-v2.19.0.png)

![AI 摘要的服务商、模型和超时设置](docs/images/AI摘要.png)

![启动、关闭窗口和切回工作界面选项](docs/images/系统设置.png)

### 托盘功能

选择“隐藏到托盘”后，应用会隐藏窗口并继续运行。Windows 图标可能在任务栏的 ^ 折叠区域中；macOS 可通过菜单栏图标重新打开窗口。
开启“无感启动”后，启动即隐藏到托盘且不弹出提示。

macOS 可在 **高级 → 在程序坞中隐藏（仅在 macOS 菜单栏显示图标）** 开启 Dock 图标隐藏。此选项默认关闭，保存为 `ui.hideDockIcon`，与“无感启动”和“关闭行为”独立。隐藏后，点击菜单栏图标或在其菜单中选择 **Show** 即可重新打开窗口。如果使用 Ice 等菜单栏管理工具却找不到图标，请检查隐藏分区及菜单栏可用空间，并刷新管理工具的布局。

## 💻 命令行使用

> WSL 说明：命令行提醒可用（Webhook/Telegram/邮件），桌面通知和声音均可通过 Windows PowerShell 在 WSL 下工作；托盘仍属于 Windows 桌面应用。日志监听仅在 AI CLI 运行于 WSL（日志位于 `~/.claude`、`~/.codex`、`~/.gemini`）时生效。WSL/CLI 下，AI 摘要与飞书卡片都建议用 `.env` 控制，且 `.env` 优先于 `settings.json`（见下方示例）。

命令行（源码方式）使用前请先执行 `npm install`。

Windows 便携版里：
- `ai-cli-complete-notify.exe` 是桌面界面程序
- `ai-reminder.exe` 是打包后的命令行 / sidecar，可用于终端命令

### 查看帮助

```bash
# 源码方式（Node）
node ai-reminder.js help

# Windows 便携版（EXE）
ai-reminder.exe help
```

### WSL 快速命令操作（可直接复制）

```bash
# 0) Windows PowerShell：确认 WSL 已安装
wsl -l -v

# 1) 进入你的发行版（示例 Ubuntu）
wsl -d Ubuntu
```

```bash
# 2) 在 WSL 内安装 Node.js / npm（Ubuntu 示例）
sudo apt update
sudo apt install -y nodejs npm
node -v
npm -v
```

```bash
# 3) 进入项目并安装依赖（按你的实际路径调整）
cd "/mnt/d/PycharmProjects/AI项目/ai提醒"
npm install
cp .env.example .env
```

```bash
# 4) 启动日志监听（推荐常驻）
node ai-reminder.js watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000

# 5) 包裹运行 AI 命令并自动计时
node ai-reminder.js run --source codex -- codex <参数...>
```

```bash
# 6) 后台常驻（nohup 方案）
nohup node ai-reminder.js watch --sources all > ~/ai-cli-notify.watch.log 2>&1 &
tail -f ~/ai-cli-notify.watch.log
```

```bash
# 7) 可选：tmux 常驻（更稳定）
sudo apt install -y tmux
tmux new -s ai-notify
# 在 tmux 内运行 watch 命令，按 Ctrl+b 再按 d 退出会话
tmux attach -t ai-notify
```

```bash
# 8) WSL 与 Windows 路径互通常用命令
explorer.exe .
wslpath -w ~/.codex
```

提示：
- WSL 可通过 Windows PowerShell 使用桌面通知和声音，也可继续使用 Webhook / Telegram / 邮件；托盘仍属于 Windows 桌面应用。
- 若你在 WSL 里跑 CLI，但想让 webhook、摘要等配置生效，优先写 `.env`；桌面应用里已经保存过的全局通道开关仍以 `settings.json` 为准。

### 直接通知

```bash
# 立即发送通知（忽略阈值）
node ai-reminder.js notify --source claude --task "任务完成"
```

### 原生 Hook / 插件模式（推荐用于 Claude Code / Codex / Gemini CLI / OpenCode / Herdr / ZCode / DeepSeek Harness / Grok CLI / Antigravity）

```bash
# 查看当前 Hook 状态
node ai-reminder.js hooks status

# 安装 Claude Code Hook
node ai-reminder.js hooks install --target claude

# 安装 Codex Hook（用户级；安装后需在 Codex /hooks 中 review / trust）
node ai-reminder.js hooks install --target codex

# 查看、预览或卸载 Codex Hook
node ai-reminder.js hooks status --target codex
node ai-reminder.js hooks preview --target codex
node ai-reminder.js hooks uninstall --target codex

# 安装 Gemini CLI Hook
node ai-reminder.js hooks install --target gemini

# 安装 OpenCode 全局插件
node ai-reminder.js hooks install --target opencode

# 安装 Herdr 插件（herdr-ai-notify）并自动写入配置
node ai-reminder.js hooks install --target herdr

# 安装 ZCode Hook（用户级；自动启用 ZCode 的 hooks runner）
node ai-reminder.js hooks install --target zcode

# 预览将要写入的 Hook / 插件内容
node ai-reminder.js hooks preview --target opencode

# 卸载某个 Hook / 插件
node ai-reminder.js hooks uninstall --target claude
node ai-reminder.js hooks uninstall --target herdr
```

说明：
- Claude Code 当前使用原生 `Stop` Hook 事件。
- Gemini CLI 当前使用原生 `AfterAgent` Hook 事件。
- OpenCode 当前使用全局插件，监听 `session.status` idle / `session.idle` / `session.error` 事件。
- ZCode 仅使用 Hook，没有 Watch 路径，来源默认关闭（`sources.zcode.enabled`）。安装会在用户级 `~/.zcode/cli/config.json` 中注册 `UserPromptSubmit` 和 `Stop` 两个 process Hook，并启用 `hooks.enabled`；保留其他 Hook 和已有设置，卸载仅移除本工具的处理器。
- 启用 ZCode 来源后，在「Hooks / 插件集成」安装 ZCode Hook，再新建 ZCode 会话。`UserPromptSubmit` 开始计时，`Stop` 按「超过(分钟)才提醒」的阈值判断：设为 `0` 时每轮完成均可提醒，正数表示至少运行相应分钟数；没有开始时间记录时，正数阈值下不会发送提醒。旧版仅安装 `Stop` 的用户需重新安装 Hook。ZCode 的通道开关可独立调整，实际发送仍要求对应全局通道已启用并配置完成。
- 安装或更新 ZCode Hook 后，请**完全退出 ZCode，再重新打开并新建会话**，不要继续安装前的旧会话。旧会话可能仍使用启动时加载的 Hook 配置。若「测试通知」成功但实际任务没有提醒，先确认 ZCode 来源与目标通道已启用，将阈值临时设为 `0`，再按上述步骤用新会话测试。「测试通知」会直接发送并跳过耗时阈值，不能验证真实 Hook 是否执行。
- Herdr 通过 `herdr plugin install` 安装 [`herdr-ai-notify`](https://github.com/8liang/herdr-ai-notify) 插件，监听 `pane.agent_status_changed`（`done` / `blocked`），并自动把当前可执行文件路径写入插件配置目录下的 `config.env`（`AI_REMINDER_PATH`）。Herdr 通知使用独立的 `herdr` 源，标题前缀显示 `[Herdr]`，其通道可在 `sources.herdr` 中单独配置。社区插件强制发送事件，耗时阈值不会过滤这些提醒。
- Codex 安装会在 `CODEX_HOME/hooks.json`（默认 `~/.codex/hooks.json`）注册 `UserPromptSubmit` 和 `Stop` command hooks，保留既有设置与其他 Hook。`UserPromptSubmit` 开始计时，`Stop` 按配置的耗时阈值判断；阈值为 `0` 时每轮完成均可提醒。卸载只移除本工具的处理器。
- **已配置不代表已启用**：安装或更新后，需要进入支持原生 hooks 的 Codex，在 `/hooks` 中 review / trust 新定义，并确认 hooks 已开启。安装器不会修改 Codex 的信任决定，也不会开启已关闭的 hooks runner。并非所有 Codex 客户端都支持原生 hooks，未支持或未启用原生 hooks 的客户端继续使用 Watch；混合模式保留 Watch 兜底。

### DeepSeek Harness（Desktop 一键挂载／手动 profile 安装）

DeepSeek Harness 通过插件接收用户直接发起的主会话完成事件，支持回复正文和可选 AI 摘要。来源默认关闭（`sources.deepseek.enabled`），无 Watch 路径。阈值 `0` 时，每轮成功完成均可提醒。设为正数时，耗时须达到指定分钟数。`DEEPSEEK_WEBHOOK_URLS` 可单独指定该来源的 Webhook 地址。

**macOS Desktop 一键挂载**

1. 启动一次 Harness Desktop 完成初始化，再按 **⌘Q** 完全退出。
2. 在提醒工具的「集成 → DeepSeek Harness」点击「一键挂载」。工具会生成插件，并通过内置 `dsh` 注册到 `desktop` profile。
3. 看到绿色「已注册」后，重新打开 Harness。在提醒工具中启用 DeepSeek 来源和所需通道，然后在 Harness 完成一轮对话，确认收到提醒。

绿色「已注册」表示 Desktop profile 已注册且本地插件文件齐全，是否触发以实际通知为准。黄色「已生成」表示本地插件文件已就绪。黄色「待修复」表示已注册但文件不完整，可点击「更新挂载」修复，挂载不可用时可点击「更新插件」。灰色「未生成」表示还没有本地插件。

CLI 也可执行同样的挂载操作。

```bash
node ai-reminder.js hooks mount --target deepseek --json
```

**手动安装**

未检测到 Desktop 或使用其他 profile 时，可点击「生成插件」，再按预览中的路径手动注册。把 `YOUR_PROFILE` 和示例目录替换成实际值。

```bash
node ai-reminder.js hooks install --target deepseek
node ai-reminder.js hooks status --target deepseek
node ai-reminder.js hooks preview --target deepseek
dsh plugin --profile YOUR_PROFILE add "/ABSOLUTE/PATH/deepseek-plugin"
```

注册会链接本地 `deepseek-plugin` 目录，请保留它并重启 Harness。手动操作 `desktop` profile 时，同样要先退出 Harness Desktop，并使用 **Desktop 内置的 `dsh`**。

**卸载**

先从实际 profile 解除注册，再移除本地文件。检测到 macOS Desktop profile 仍有注册时，应用会保留插件目录。

```bash
dsh plugin --profile YOUR_PROFILE remove ai-cli-complete-notify-deepseek-plugin
node ai-reminder.js hooks uninstall --target deepseek
```

### Grok CLI（原生 Hook）

Grok CLI 是独立来源，默认开启（`sources.grok.enabled`）。如果已在「来源」中关闭，升级后会保留该设置。混合模式和「仅 Watch」模式下均通过原生 Hook 接收事件。`UserPromptSubmit` 开始计时，`Stop` 在主会话回合正常结束（`end_turn`）后按耗时阈值触发提醒。阈值设为 `0` 时，每轮正常完成均可提醒。提醒按会话和提示 ID 去重。`Stop` 提供最终回复时，可在通知中显示正文并按现有配置生成 AI 摘要。

在「集成 → Grok CLI」安装 Hook，或运行下方命令。集成会写入独立文件 `$GROK_HOME/hooks/ai-cli-complete-notify.json`，默认位置为 `~/.grok/hooks/ai-cli-complete-notify.json`。

```bash
node ai-reminder.js hooks install --target grok
node ai-reminder.js hooks status --target grok
node ai-reminder.js hooks preview --target grok
node ai-reminder.js hooks uninstall --target grok
```

在「来源」中确认 Grok CLI 已开启，并选择在「通知」中已启用的通道。在你信任的项目中检查 Hook，运行 `/hooks-trust`。打开 `/hooks` 按 `r` 重新加载，或重启 Grok CLI，并在 `/hooks` 中确认 `Stop` 已启用。验证真实 Hook 时，可将耗时阈值设为 `0`，在 Grok CLI 中完成一轮任务。`GROK_WEBHOOK_URLS` 可单独指定此来源的 Webhook 地址。

如果其他 Stop Hook 阻止回合结束，Grok 可能在提醒发出后继续工作。[Grok CLI 官方 Hook 文档](https://docs.x.ai/build/features/hooks)

### Antigravity（原生 Hook）

在「集成 → Antigravity」安装 Hook，再到「来源」确认 Antigravity 已开启，并选择在「通知」中已启用的通道。在支持原生 Hook 的 Antigravity App、CLI 或 IDE 中新建会话。安装只向 `~/.gemini/config/hooks.json` 加入本工具的配置项，保留已有 Hook。

Antigravity 默认开启（`sources.antigravity.enabled`）。如果已在「来源」中关闭，升级后会保留该设置。两种通知模式下均通过原生 Hook 提醒。`PreInvocation` 开始计时，`Stop` 在本轮正常结束、Agent 完全空闲且达到耗时阈值时发送提醒。Hook 提供最终回复时直接使用正文，否则从当前回合的本地会话记录提取最终回复。读到正文后可按现有配置生成 AI 摘要。读不到时，默认飞书卡片保留完成时间和耗时，并提示在 Antigravity 中查看。

从源码运行时，也可以用命令行管理 Hook。

```bash
node ai-reminder.js hooks install --target antigravity
node ai-reminder.js hooks status --target antigravity
node ai-reminder.js hooks preview --target antigravity
node ai-reminder.js hooks uninstall --target antigravity
```

可用 `ANTIGRAVITY_WEBHOOK_URLS` 单独指定此来源的 Webhook 地址。[Antigravity 官方 Hook 文档](https://antigravity.google/docs/hooks/)

### 可选第三方工具（Herdr）

打开 **第三方工具 → Herdr** 时会自动检测状态，也可按 **① 检查 → ② 安装并连接插件…** 操作，随后单独开启通知。Herdr 是一个独立的终端工具，用来在同一个窗口里运行、管理 Codex 等 AI 工具。仅提醒在 Herdr 中运行的任务；使用 Codex 桌面端无需开启。需要 Herdr ≥ 0.7.0、Bash 和 Python 3，macOS 应用使用内置 Node。就绪或成功显示绿色，需要配置显示黄色。关闭 Herdr 后，渠道灰显并禁用，保留原有选择。正常启动和 watch 不探测 Herdr，进入页面不会自动安装。保留插件自定义设置，不改变现有 AI 集成；仅使用选中且全局已启用的渠道。同一任务同时接入 Herdr 与原生集成可能重复提醒。点击 **?** 可展开或收起说明；**插件项目仓库** 跳转到 [herdr-ai-notify](https://github.com/8liang/herdr-ai-notify)，贡献者链接跳转到 [8liang](https://github.com/8liang) 的 GitHub 主页。

```bash
# Explicit plugin status (ordinary hooks status does not run Herdr)
node ai-reminder.js hooks status --target herdr
# Configuration does not enable this app's Herdr notifications
node ai-reminder.js hooks install --target herdr
# Enable only after reviewing duplicate-notification risks
node ai-reminder.js config --set '{"sources":{"herdr":{"enabled":true}}}'
```

### 日志监听模式（推荐）

```bash
# 自动监听所有 AI 工具的日志
# Windows（EXE）
ai-reminder.exe watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000

# macOS / Linux / WSL（Node）
node ai-reminder.js watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000
```

### 自动计时模式

```bash
# 自动包裹命令并计时
# Windows（EXE）
ai-reminder.exe run --source codex -- codex <参数...>

# macOS / Linux / WSL（Node）
node ai-reminder.js run --source codex -- codex <参数...>
```

说明：`--` 用来分隔本工具参数与“被执行的真实命令”。`codex <参数...>` 代表你要执行的 AI CLI（这里只是示例，也可以换成 `claude` 或 `gemini`）以及它自己的参数。

### 手动计时模式

```bash
# 开始计时
node ai-reminder.js start --source gemini --task "构建项目"

# ...执行您的任务...

# 停止计时并发送通知
node ai-reminder.js stop --source gemini --task "构建项目"
```

### 常用参数

- `--source` 指定单个来源，`watch --sources` 指定监听范围。`watch --sources all` 监听 Claude、Codex 和 Gemini，在 macOS 和 Windows 上还会监听本机 Orca 会话。仅监听 Orca 可用 `watch --sources orca`。独立运行的 OpenCode、ZCode、DeepSeek Harness、Grok CLI 和 Antigravity 通过各自的插件或 Hook 提醒。
- `--task`：任务描述
- `--interval-ms`：轮询间隔（毫秒）
- `--gemini-quiet-ms`：Gemini 去抖时间（毫秒）
- `--claude-quiet-ms`：Claude 去抖时间（毫秒）
- `--force`：强制发送通知，忽略阈值

### 诊断 / 查看

```bash
# 查看 settings.json、状态文件、watch 日志目录等路径
node ai-reminder.js paths

# 查看当前生效配置
node ai-reminder.js config

# 检查 .env 是否存在；缺失时生成 .env.example
node ai-reminder.js env-status --create-example
```

## ⚙️ 配置说明

### 环境变量配置（.env）

从 `.env.example` 复制并填写您的配置：

`.env` 放置位置：

- **Windows 便携版**：放在 `ai-cli-complete-notify.exe` 同目录，和旧版本保持一致。
- **macOS 打包版（.app / .dmg）**：放在 `~/.ai-cli-complete-notify/.env`。不要放进 `.app` 包内部，也不要依赖 `.dmg` 里的只读目录。
- **源码开发 / CLI 模式**：可以放在项目根目录，也可以放在数据目录。
- 可执行 `ai-reminder paths` 查看当前数据目录和推荐的 `.env` 路径；如需完全自定义，可设置 `AI_CLI_COMPLETE_NOTIFY_ENV_PATH=/path/to/.env`。

macOS 桌面版首次启动会自动检查 `.env`。如果没有找到，会在数据目录创建 `.env.example` 并在界面顶部提示去配置；如果已存在 `.env`，界面会显示配置加载成功。如果在 Finder 中看不见 `.env.example`，按 `Command + Shift + .` 显示隐藏文件，再把 `.env.example` 复制为 `.env` 后填写配置。

```env
# Webhook 配置（支持飞书/钉钉/企业微信）
WEBHOOK_URLS=https://open.feishu.cn/open-apis/bot/v2/hook/XXXXX
# 钉钉自定义机器人请把安全关键词设为“AI提醒”，所有 Webhook 测试与真实消息都会包含该标识
# 可选：按来源覆盖。配置后，该来源只发送到自己的 URL，不会同时发送到全局地址
# CLAUDE_WEBHOOK_URLS=https://example.com/claude-hook
# CODEX_WEBHOOK_URLS=https://example.com/codex-hook
# GEMINI_WEBHOOK_URLS=https://example.com/gemini-hook
# OPENCODE_WEBHOOK_URLS=https://example.com/opencode-hook
# ZCODE_WEBHOOK_URLS=https://example.com/zcode-hook
# DEEPSEEK_WEBHOOK_URLS=https://example.com/deepseek-hook
# GROK_WEBHOOK_URLS=https://example.com/grok-hook
# ANTIGRAVITY_WEBHOOK_URLS=https://example.com/antigravity-hook
# 飞书卡片格式（true/false），.env 优先于 settings.json
# WEBHOOK_USE_FEISHU_CARD=false
# Webhook 默认在 AI 摘要成功时只发送摘要；打开后同时附带原始输出
# WEBHOOK_INCLUDE_OUTPUT_WHEN_SUMMARY=false
# 非卡片 webhook 原始输出最大字符数
# WEBHOOK_OUTPUT_MAX_LENGTH=3000

# 桌面通知和声音
# 作为默认值使用：仅在 settings.json 尚未明确设置对应开关时生效
NOTIFICATION_ENABLED=true
# 作为默认值使用：仅在 settings.json 尚未明确设置声音开关时生效
SOUND_ENABLED=true

# Telegram Bot
# Token 必须保密；若返回 Unauthorized，先运行 telegram-check 核对实际配置来源
# 若 Token 曾出现在公开截图、Issue 或日志中，请立即撤销旧 Token
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id

# 邮件配置（可选）
# EMAIL_HOST=smtp.example.com
# EMAIL_PORT=465
# EMAIL_SECURE=true
# EMAIL_USER=bot@example.com
# EMAIL_PASS=your_smtp_password
# EMAIL_FROM=AI Notify <bot@example.com>
# EMAIL_TO=you@example.com

# AI 摘要（可选）
# SUMMARY_ENABLED=false
# SUMMARY_PROVIDER=openai    # 模型平台：openai | anthropic | google | qwen | deepseek
# SUMMARY_API_URL=https://api.openai.com
# SUMMARY_API_KEY=your_api_key
# SUMMARY_MODEL=gpt-4o-mini
# SUMMARY_TIMEOUT_MS=30000
# SUMMARY_PROMPT=你是一个技术助手，请输出一句简短中文摘要（100字以内）。

# 自定义路径（可选）
# AI_CLI_COMPLETE_NOTIFY_DATA_DIR=...
# AI_CLI_COMPLETE_NOTIFY_ENV_PATH=...
```

WSL/CLI 快速设置示例：

```env
# .env（WSL/CLI）
SUMMARY_ENABLED=true
WEBHOOK_USE_FEISHU_CARD=true
```

<a id="telegram获取-tokenchat-id-并测试通知"></a>

<details>
<summary><strong>📱 Telegram 配置教程：Token、Chat ID 与测试（点击展开）</strong></summary>

#### 1. 获取 Bot Token

在 Telegram 打开官方认证的 [@BotFather](https://t.me/BotFather)：

- **没有机器人**：发送 `/newbot`，按提示设置显示名称和以 `bot` 结尾的用户名，复制创建成功后返回的 Token。
- **已有机器人**：发送 `/mybots`，选择自己的机器人，再点击 **API Token** 查看 Token。

Token 是访问凭证，不是机器人用户名。只复制 Token 本身，不要加网址、`bot` 前缀或空格。不要公开 Token；如果泄露，请通过 BotFather 撤销并重新生成。[官方说明](https://core.telegram.org/bots/features#botfather)

#### 2. 获取接收通知的 Chat ID

以个人私聊为例：打开**你自己的机器人聊天，不是 BotFather**，点击 **Start / 开始**，再发送一条新消息，例如 `测试123`。机器人不回复也没关系。

在浏览器地址栏输入下面的网址，把 `<TOKEN>` 整段替换为你的 Token，保留前面的 `bot`：

```text
https://api.telegram.org/bot<TOKEN>/getUpdates
```

找到与你刚发送的消息对应的 `message.chat.id`，例如：

```json
{
  "ok": true,
  "result": [{
    "update_id": 987654321,
    "message": {
      "chat": { "id": 123456789, "type": "private" },
      "text": "测试123"
    }
  }]
}
```

这个示例的 **Chat ID 是 `123456789`**，不是 `update_id`，也不是 Token 冒号前的数字。不要分享包含 Token 的完整网址；使用后关闭页面，注意浏览器历史中也可能保留该网址。

- **返回 `{"ok":true,"result":[]}`**：请求成功，但没有待读取的消息。确认向这个 Token 对应的机器人发送了新消息，再刷新；其他已接入的程序也可能已读取消息。
- **提示 webhook 冲突**：该机器人已通过 webhook 接入其他服务，无法同时用 `getUpdates` 拉取。请从已有服务获取 Chat ID，或创建独立通知机器人，避免中断已有服务。
- **群组通知**：将机器人加入目标群，发送 `/start@你的机器人用户名`，读取该消息的 `message.chat.id`，完整保留可能存在的负号。
- **频道通知**：将机器人添加为有发帖权限的管理员，发一条频道消息，再读取对应的 `channel_post.chat.id`。

参见 [Telegram getUpdates 文档](https://core.telegram.org/bots/api#getupdates)。

#### 3. 填写 `.env`

在桌面应用点击 **「打开数据目录」**，用纯文本编辑器打开 `.env`。没有该文件时，将 `.env.example` 复制为 `.env`，不要保存成 `.env.txt`。macOS 默认位置是 `~/.ai-cli-complete-notify/.env`，Finder 中按 `Command + Shift + .` 显示隐藏文件；其他运行方式的位置见上方说明。

修改已有配置行，不要重复添加同名项：

```env
TELEGRAM_BOT_TOKEN=替换为你的Token
TELEGRAM_CHAT_ID=替换为刚查到的ChatID
```

当前「通道」页只有启用开关，**没有 Token / Chat ID 输入框**，凭证请填写在 `.env` 中。

#### 4. 如需代理，填写 HTTP 代理地址

如果浏览器能访问 Telegram，但应用显示 `请求超时(10000ms)` 且 `proxyEnabled: false`，检查代理软件的 **HTTP 或 Mixed（混合）端口**，在 `.env` 添加：

```env
# 10818 仅为示例，请换成你的实际 HTTP / Mixed 端口
HTTP_PROXY=http://127.0.0.1:10818
HTTPS_PROXY=http://127.0.0.1:10818
```

**不加 `export` 或分号**。当前 Telegram 通道支持 HTTP(S) CONNECT 代理，不能把 SOCKS5 端口当作 HTTP 端口使用。保持代理软件运行；终端中执行的 `export` 不一定会被桌面启动的应用继承。

#### 5. 检查配置并验证收件

保存 `.env` 后完全退出并重启应用。在 **「通道」**启用 Telegram，同时确认 **「来源配置」**中要测试的来源已启用 Telegram，然后保存。

进入 **「测试通知」→「检查 Telegram」**（2.17.0 起提供），或在源码目录运行 `node ai-reminder.js telegram-check`：

| 结果 | 含义与处理 |
| --- | --- |
| `ok: true`、`stage: getChat` | Token 和聊天访问检查通过；确认 `botUsername` 是你的机器人。 |
| `stage: getMe` 且 `401 Unauthorized` | 当前 Token 被拒绝，核对 `tokenSource` 配置来源；`/start` 不能修复认证失败。 |
| 请求超时 | 检查网络和代理，超时不代表 Token 无效；使用代理时 `proxyEnabled` 应为 `true`。 |
| `stage: getChat` 且 `ok: false` | 认证已通过，检查 Chat ID、是否开始私聊以及群组/频道访问权限。 |

检查本身不发消息。最后在「测试通知」选择对应来源并发送测试，确认 **应用显示 `OK telegram`，且目标聊天实际收到消息**，才算完成送达验证。更多说明见 [Telegram 排障文档](docs/telegram-troubleshooting.md)。

</details>

### 运行时配置（settings.json）

配置文件位置：
- **Windows**: `%APPDATA%\ai-cli-complete-notify\settings.json`
- **macOS / Linux**: `~/.ai-cli-complete-notify/settings.json`

此文件由桌面应用自动管理，包含来源启用状态、阈值等设置。

## 🔧 开发与构建

### 开发模式

```bash
# Tauri 开发模式（推荐）
npm run dev

# 仅前端开发
npm run dev:ui
```

### 构建发布版本

```bash
# 默认构建：按当前平台选择产物
# Windows:
#   dist/ai-cli-complete-notify-<版本号>-portable-win-x64/
#   dist/ai-cli-complete-notify-<版本号>-portable-win-x64.zip
# macOS:
#   src-tauri/target/release/bundle/macos/ai-cli-complete-notify.app
npm run dist

# Windows 便携版
npm run dist:portable

# Windows NSIS 安装包（可选）
npm run dist:installer

# macOS .app
npm run dist:mac:app

# macOS .dmg（可选，用于分发）
npm run dist:mac:dmg

# 仅构建 sidecar
npm run build:sidecar
```

Windows 说明：

- `npm run dist` 现在会自动从 `CARGO_HOME`、`D:\cargo` 或 `%USERPROFILE%\\.cargo` 查找 Rust。
- 如果你仍想走批处理入口，`build-tauri.bat` 默认输出便携版。
- 如果还需要安装包，可执行 `build-tauri.bat installer`。
- 便携版产物默认不再携带 `README*.md`，只保留运行所需文件。

macOS 说明：

- 构建时，Node.js 和 Rust 的目标架构必须一致。sidecar 打包器会拒绝架构不匹配的 Node.js；仅传入 `--arch x64` 不会把 ARM 运行时转换为 Intel。维护者可运行 **Actions → Build Intel macOS app**，在 Intel 构建机上完成原生构建、架构校验和回归测试。
- `npm run build:sidecar` 会按当前 Mac 架构生成 Tauri sidecar，例如 Apple Silicon 为 `src-tauri/binaries/ai-reminder-aarch64-apple-darwin`。
- `npm run dist:mac:app` 输出可直接双击运行的 `.app`。
- `npm run dist:mac:dmg` 输出 `.dmg`，适合发布给其他用户安装。
- 打包后的 `.app` 会通过 Tauri 原生通知插件发送桌面通知。macOS 可能只在第一次询问通知权限；允许 `ai-cli-complete-notify` 后，后续提醒不应再反复弹出 AppleScript 访问提示。
- 日常使用建议从 `.dmg` 拖到 `/Applications` 后运行。不要长期直接从 Desktop 或 Downloads 运行 `.app`，否则 macOS 可能因为 sidecar 运行时和资源文件位于受保护目录下，反复弹出“允许访问桌面/下载”这类隐私提示。
- 正式对外发布时，macOS 可能还需要 Apple Developer 证书签名和 notarization 公证。

## 📝 使用提示

- ⏱️ **阈值功能**需要有计时数据（通过 `run` / `start-stop` / `watch` 模式），`notify` 命令会忽略阈值直接发送
- 🔗 **Webhook** 飞书默认使用 post 格式；开启“Webhook 使用飞书卡片格式”仅对飞书生效。企业微信/钉钉会自动使用文本格式并根据返回 `errcode` 判断是否成功
- ⌚ **手环/手表提醒**当前没有独立通道，通常通过你现有的手机通知同步、Webhook 中转或 Telegram / 邮件等链路间接实现
- 🚀 **开机自启**功能在"高级"选项卡中配置（支持 Windows / macOS）
- 🎯 **智能去抖**会根据 AI 消息类型自动调整等待时间，提升提醒准确性
- 💡 **监听模式**适合长时间运行，建议设置开机自启或在后台终端中保持运行
- 💡 **EXE 启动默认开启 Watch 监听**：如不需要可在顶部开关关闭。
- 🪝 **Hooks / 插件模式**适用于 Claude Code / 支持原生 hooks 的 Codex 客户端 / Gemini CLI / OpenCode / ZCode / DeepSeek Harness / Grok CLI / Antigravity，直接使用显式完成事件；推荐混合模式，为支持的来源保留 Watch 兜底。Codex 需在 `/hooks` 中完成 review / trust 并开启 hooks。
- ✅ **确认提醒开关建议（默认关闭）**：当 AI 经常问你“是否继续/是否授权/请确认”时建议开启；如果你只想收到“任务完成提醒”，建议保持关闭，避免中间输出触发提醒。注意：若你在 `.env` 里设置了 `CODEX_COMPLETION_ONLY=1`，Codex 的确认提醒会被禁用（需改为 `0` 或删除该项）。
- 🧭 **点击切回**更可靠，但仍受系统焦点限制；若是 VSCode 插件场景，建议选择 VSCode 目标，并确保 VSCode 未最小化/未被专注助手拦截

## 版本历史

<details>
<summary>展开 / 收起版本历史</summary>

> `v2.x` 是当前的 Tauri 桌面版本线，`v1.x` 为旧的 Electron 版本线。


### 2.21.0

- macOS 和 Windows 新增独立的 Orca 来源。开启监听后，可在「来源 → Orca」设置完成提醒的范围，单独开关主任务失败和等待回复或授权的提醒。
- Orca 默认跳过已识别的子任务完成和失败提醒，包括 Antigravity 调用的 Grok CLI。需要你回复、选择或授权时，子任务仍可提醒。独立运行的工具沿用各自的设置。
- Orca 的内部进度和完工汇报不再触发完成提醒。自动生成建议、整理记忆等后台任务也会静默完成。
- Orca 会检查最近一分钟的本地记录，尝试补发会话提前关闭时漏掉的主任务提醒。
- 修复 Orca 监听和 Grok CLI、Antigravity 的原生 Hook 重复提醒的问题。与 Codex 一样，能匹配到同一会话、同一轮的提醒只发一次。即使连续两轮回复相同，也会分别提醒。
- 「来源」页用九宫格展示九个工具的图标、开关和已启用的通道。点击卡片即可打开右侧设置面板，其他页面的滑动开关也采用相同尺寸。
- 侧栏语言菜单新增繁体中文、日语和韩语，加上简体中文和英语，共支持五种界面语言。
- 监听日志的保留天数可以清空后重新输入。按回车或移开焦点时保存，留空则恢复默认的 3 天。升级会保留已设置的天数。
- Codex 没有最终回复时不再发送空白完成提醒。Codex 或 Orca 仅回复 `NO_REPLY` 时也会跳过完成提醒。关闭 AI 摘要后，通知卡片不再显示摘要已关闭的提示。
- 飞书默认卡片区分 Orca 主任务完成、等待回复和失败。飞书因表格数量超限拒收卡片时，仅向受影响的 Webhook 改发一次富文本消息。

### 2.20.0

- 新增默认开启的 Grok CLI 来源。原生 Hook 支持耗时阈值、回复正文、可选的 AI 摘要，以及按会话和提示 ID 去重。
- 新增默认开启的 Antigravity 来源。原生 Hook 在回合正常结束且 Agent 空闲时提醒，支持耗时阈值、回合去重，并从 Hook 或本轮会话记录获取最终回复。
- Grok CLI 和 Antigravity 在「来源」「集成」和飞书卡片中展示各自的图标，并支持独立的 Webhook 地址。
- 桌面应用首次打开默认显示「快速开始」。可跳过、从侧栏「使用指南」重新打开，或在「系统」关闭入口和启动引导。

### 2.19.0

- 新增独立 DeepSeek Harness 来源，仅通知用户直接发起且成功完成的主会话轮次，支持回复正文、可选 AI 摘要、耗时阈值和会话／回合去重。默认关闭、无 Watch 路径；UI／CLI 可生成本地插件，并挂载至检测到的官方 macOS Harness Desktop；其他 profile 保留手动流程。挂载前须完全退出 Harness，完成后重新打开；已注册不代表实际激活，删除本地文件前须先在 Harness 解注册。
- 更新「集成」页。六张卡片加入 Logo，配置详情和命令预览默认折叠，DeepSeek 的「已注册」用绿色标记。顶部保留当前通知模式，「仅 Watch（排障）」移入高级设置。
- 飞书通知卡片新增 DeepSeek 图标。
- 修复 Windows 下 Codex 通知占位目录重命名报 `EPERM` 的问题：缩短文件句柄占用时间，并对临时重命名冲突进行重试。
- Codex Watch 支持 `request_user_input_async`，兼容问题标题和字符串选项；异步工具返回接收确认（ACK）后，仍保持等待用户回复，不会误判为任务完成。
- Codex 会话日志即使因 Windows 持续写入而未更新修改时间，也会按文件增长继续跟踪，避免近期仍增长的旧会话被较新的聊天挤出监听范围。
- Codex 完成与确认提醒全部通道发送失败时，不再提前标记为已送达；采用内容去重的提醒发送失败后只撤销本次预占，避免旧请求晚失败时清掉较新的成功记录。
- 飞书卡片将输出正文中的本地路径和普通 URL 图片降级为文字说明；Webhook 对 HTTP `429`、`5xx` 最多追加两次重试，Watch 日志保留发送失败原因并隐藏 Webhook URL。
- 打开 Watch 日志改为单次 sidecar 调用，Windows 使用记事本；明确报告文件不存在或启动失败，文件与路径工具不再加载通知通道。

感谢 [w-java123](https://github.com/w-java123) 贡献 [PR #43](https://github.com/ZekerTop/ai-cli-complete-notify/pull/43) 和 [PR #44](https://github.com/ZekerTop/ai-cli-complete-notify/pull/44)。

### 2.18.0

- 新增 WSL CLI 与 Hook 调用 Windows 桌面通知：复用现有 Windows PowerShell toast/balloon 链路，无需外网、MCP 或额外常驻服务；纯 Linux 行为保持不变。
- 支持 [Issue #41](https://github.com/ZekerTop/ai-cli-complete-notify/issues/41) 提出的 Codex 原生 hooks：「Hooks / 插件集成」新增 Codex 卡片，CLI 支持安装、卸载、状态和预览。定义写入 `CODEX_HOME/hooks.json`（默认 `~/.codex/hooks.json`），保留其他 Hook。
- `UserPromptSubmit` 记录开始时间，`Stop` 检查配置的耗时阈值；计时按 session 与 turn 隔离。阈值为 `0` 时每轮完成均可提醒，正数阈值需要有效的耗时记录。
- Codex Hook 与 Watch 共用 session / turn 完成去重；根据 transcript 元数据过滤明确的 subagent 会话，以及 goal 为 `active` 或 `paused` 时的中间完成事件。
- 已配置不等于实际执行：安装或更新后，需在 Codex `/hooks` 中 review / trust 新定义并确认 hooks 已开启。混合模式保留 Watch 兜底；未支持或未启用原生 hooks 的客户端继续使用 Watch。「仅 Watch」模式也会屏蔽 Codex hooks。
- Codex Hook / Watch 并发候选使用原子占位，对同一 session / turn 去重；首次发送的全部通道失败时，后续候选可接棒，避免失败记录挡住 Watch 补发。
- 异步 `Stop` 在 transcript 提供明确的 `task_complete` 时间时，用实际完成时间计算耗时阈值，避免处理延迟把短任务当成长任务。
- 修复 macOS DMG 打包的 `LC_ALL` 环境兼容问题，保留应用拖入 Applications 的标准安装布局。

### 2.17.0

- 修复继承的旧环境变量覆盖明确指定 `.env` 的问题。测试通知页新增「检查 Telegram」，CLI 新增 `node ai-reminder.js telegram-check`，不发消息即可检查 Token、聊天及配置来源。见 [Telegram 排障说明](docs/telegram-troubleshooting.md)（Issue #37）。
- 更新应用和托盘 logo：将 i 上方的圆点替换为带声波的倾斜铃铛；在左上角软件名左侧加入 logo，并协调标题、版本号和副标题布局。
- 新增后台版本检查：应用启动时及运行期间每小时检查 GitHub 最新公开正式版本。发现新版本后，左上角版本号显示红点，点击进入「关于项目」查看版本信息和下载入口；保留手动重新检查，不自动下载安装。
- 更新检测增加 10 秒超时并避免重复请求；后台检查失败时保留此前已发现的更新提示。
- 修复栏目切换后沿用上一栏目滚动位置的问题，切换栏目时自动回到顶部。
- 新增 ZCode Hook 来源，默认关闭；安装命令为 `node ai-reminder.js hooks install --target zcode`。使用 `UserPromptSubmit` 记录每轮开始时间，`Stop` 检查耗时阈值；不同项目和会话分别计时，重复 Stop 保持首次完成时间并去重。升级旧版 Hook 后需新建 ZCode 会话。
- ZCode Hook 不再强制绕过耗时阈值；无效或非完成事件不会发送完成提醒。支持独立通道、`ZCODE_WEBHOOK_URLS` 和 AI 摘要；不增加 Watch 路径，「仅 Watch」模式也不会屏蔽 ZCode Hook。
- 来源配置新增统一 logo，Claude 与 Codex 的说明补充桌面端；Codex 使用蓝色图标并调整留白比例。关于项目以可换行的来源图标替代文字列表，鼠标悬停显示名称，与来源配置共用列表。
- 飞书卡片新增 ZCode logo。修复 ZCode 通道开关被全局关闭状态锁住的问题，保持其他来源逻辑不变；实际发送仍受全局通道开关控制。

### 2.16.0

- 精简界面布局：版本号改为标题右侧的圆角标签，增大字号并加粗，增加底色与边框，不再独占一行；移除 Desktop Console、Workspace Panel 和 Source Profile 装饰标题，为设置内容腾出更多空间。
- 新增全局浅色、深色和跟随系统主题，通过语言选择下方的太阳、月亮、显示器图标切换；记住选择，跟随系统模式会响应系统外观变化。
- 新增可选的 Herdr 第三方工具页面，通知默认关闭，支持独立渠道和重复通知风险确认，不影响现有 AI 集成。
- 进入页面自动检测，检查与安装按钮增加步骤序号；成功显示绿色，需要配置显示黄色。关闭通知后渠道灰显、禁用并保留选择。补充问号说明、社区标签和插件仓库／贡献者 GitHub 链接。
- 修复 macOS 图形界面的 Herdr 路径识别、已安装插件重连时重复下载、已启用插件重复激活，以及提示未随语言切换的问题；保留自定义配置、路径引用和内置运行时调用。

### 2.15.0

- 补充独立 Intel Mac 安装包 `ai-cli-complete-notify_2.15.0_x86_64.dmg`，现有 Apple Silicon `_aarch64.dmg` 保持不变。新增 Intel 原生构建工作流和运行时架构检查，避免生成混合架构的安装包。
- 修复 Codex Desktop Fork 新对话重放历史完成提醒的问题。Fork 复制的历史在初始化完成且用户发出新消息前一直保持静默，只有新分支轮次会发送提醒。
- 修复 Codex Watch 将 Guardian 内部审批会话误判为用户任务完成的问题。对象形式的 `source.subagent` 元数据（包括 `other: "guardian"`）现在统一走已有子会话过滤逻辑，父会话的正常完成提醒仍然保留。感谢 [Bbbbqsh](https://github.com/Bbbbqsh) 贡献 [PR #34](https://github.com/ZekerTop/ai-cli-complete-notify/pull/34)。
- 新增 macOS **在程序坞中隐藏**开关，默认关闭，启动时恢复已保存的设置。隐藏 Dock 图标后仍可通过菜单栏图标操作。感谢 [8liang](https://github.com/8liang) 贡献 [PR #31](https://github.com/ZekerTop/ai-cli-complete-notify/pull/31)。
- 改进 Telegram `401 / Unauthorized` 错误诊断：提示通过 `@BotFather` 重新生成无效或已撤销的 Bot Token，并撤销已泄露的 Token。此改动改善错误提示，不会自动修复无效凭证（[Issue #33](https://github.com/ZekerTop/ai-cli-complete-notify/issues/33)）。
- 补齐 Vite 客户端类型声明，解决 TypeScript 无法识别 JPG 资源导入的问题，不改变界面。
- 增加 Fork 时间戳重写、Watch 附着后分批复制、无明确边界时的继承轮次识别、attach/seed 竞态、不同工作区 `cwd`、Guardian 过滤且父会话正常完成，以及 Telegram 认证错误诊断的回归测试。

### 2.14.0

- 所有 Webhook 测试与真实消息统一加入可见标识 `AI提醒`，测试默认内容同步包含该标识，钉钉自定义机器人可统一使用“AI提醒”作为安全关键词。
- 修复飞书测试卡片正文为空：未使用 AI 摘要时显示 `AI提醒 原文` 及任务或输出内容，摘要成功时显示 `AI提醒 AI摘要`，并保持现有原文附加开关行为。
- Webhook 失败时在测试面板显示平台和返回原因，同时不暴露 Webhook URL 或 Token。

### 2.13.0

- Codex Watch 现在会跟踪 `/goal` 任务原生的 `thread_goal_updated` 状态：目标为 `active` 或 `paused` 时不发送中间完成提醒，进入 `complete`、`blocked`、`usage_limited` 或 `budget_limited` 后只发送一次最终提醒。
- Goal 状态按 Codex 会话和轮次隔离，普通任务、多会话提醒、明确的 `request_user_input` 确认提醒以及不包含 Goal 事件的旧版 Codex 日志继续保持原有行为。
- 修复 Claude Watch 在 `tool_use` / `tool_result` 流程中的虚假完成提醒：工具结果不再被当作真人新输入重置轮次，工具调用和无文本 Assistant 记录也不会启动或遗留完成计时，只有最终的非空 Assistant 文本才会触发完成提醒。

### 2.12.0

- 修复 [Issue #18](https://github.com/ZekerTop/ai-cli-complete-notify/issues/18)：Codex 顶层会话现在独立发送完成提醒，VSCode 中异常中断或未正确结束的会话不再阻塞同一工作区的其他会话；明确带有父子元数据的 subagent 仍会被过滤，避免子任务重复提醒。
- Codex 确认提醒现在只由明确的 `request_user_input` 事件触发；普通 `task_complete` 回复即使以“是否需要我继续？”等问题结尾，也会正常播报为完成提醒。
- 解决 [Issue #30](https://github.com/ZekerTop/ai-cli-complete-notify/issues/30)：新增按来源分流 Webhook，Claude、Codex、Gemini、OpenCode 可分别使用 `CLAUDE_WEBHOOK_URLS`、`CODEX_WEBHOOK_URLS`、`GEMINI_WEBHOOK_URLS`、`OPENCODE_WEBHOOK_URLS`。
- 来源专属环境变量或 `sources.<source>.webhookUrls` 会覆盖该来源的全局地址，且不会与全局地址重复发送；未配置来源专属地址时继续使用原有 `WEBHOOK_URLS` 和 `channels.webhook.urls`。
- 保持原有 Webhook 格式、飞书卡片、AI 摘要、原文处理、Hook/Watch 路由、去重和其他通知通道不变，并补充 Claude/Codex 独立发送及全局回退的回归测试。

### 2.11.0

- 修复 [Issue #24](https://github.com/ZekerTop/ai-cli-complete-notify/issues/24)：Claude 来源新增默认开启的「仅提醒交互式会话」选项，过滤 Agent Team、Workflow、worktree、后台 Agent 和 `claude -p` 等 SDK 派生会话产生的虚假完成提醒。
- Claude Stop Hook 与 Claude Watch 共用有界的 transcript 来源解析器：通过 `entrypoint: "sdk-cli"` / `promptSource: "sdk"` 识别 SDK 会话，并保留 `entrypoint: "cli"` / `promptSource: "typed"` 真人交互会话的正常提醒。
- transcript 缺失、无法读取或来源未知时继续走原有提醒流程，避免误过滤；需要 `claude -p` 完成提醒时可关闭该选项。
- 保留原有 Claude 最终回复提取、失败提醒、Hook 延迟、Watch 兜底、摘要、通道和去重逻辑，并补充 Claude 双路径与现有 Gemini 修复的回归测试。
- 「关于项目」新增 GitHub Release 更新检查：进入页面时自动检查，也可手动重新检查；显示当前版本和最新公开版本，Windows 与 macOS 均前往 GitHub Releases 自行选择安装包。

### 2.10.0

- 优化混合路由：Claude 和 Gemini Hook 可与 Watch 兜底同时运行，Codex 继续使用 Watch，OpenCode 继续使用插件。
- 优化 Gemini Hook/Watch 跨工作目录去重，并按会话区分内容相同的完成通知。
- Gemini Watch 在新一轮用户输入或活动会话文件切换时会清理旧输出，避免发送过期内容。
- 修复 Gemini Hook stdout 输出协议，确保始终返回合法 JSON，并将通知诊断信息转到 stderr。
- 修复 Gemini CLI 0.49+ `AfterAgent` Hook 安装格式，改用官方要求的嵌套结构；旧扁平配置会自动迁移，其他 Hook 保持不变，状态检测和卸载也能正确识别新结构，不再出现假阳性。
- 修复手动测试提醒：测试请求会绕过去重，并显示各通道的真实成功或失败结果，不再显示 Gemini Hook 的 `{}` 响应。
- 普通 CLI 通知和其他来源继续保持原有输出行为。

### 2.9.0

- OpenCode 全局插件新增兼容 `session.status` idle 事件，同时保留 `session.idle` / `session.error` 支持。
- OpenCode 完成提醒现在可使用最新助手回复作为任务信息，不再总是只显示通用的 `OpenCode 完成`。
- 修复通道页切换 Gotify 开关后可能出现蓝色横向滚动条的问题。
- 在“系统”后新增“关于项目”页面，展示项目介绍、作者微信二维码，以及支付宝 / 微信赞赏码。

### 2.8.0

- 新增 AI 摘要测试链路：桌面端点击测试时会真实发送一条测试通知，并同时显示摘要生成结果和通知发送结果。
- 优化 AI 摘要配置提示：API URL 输入框会说明基础地址、完整接口地址和末尾 `/` / `#` 的处理规则。
- 修复摘要测试 JSON 解析问题：Webhook 日志不再污染 stdout，桌面端不会再因为 `[webhook]` 日志导致解析失败。
- AI 摘要默认超时时间调整为 30 秒，并将旧的 15 秒默认值自动迁移到 30 秒，降低慢响应接口意外回退的概率。
- AI 摘要测试结果框新增成功/失败颜色，成功显示绿色，失败显示红色。
- 新增 Webhook「附带原始输出」开关：AI 摘要成功时可选择只显示摘要或同时显示原文；同时显示时会用分隔线区分 AI 摘要和原文。摘要未启用或失败时仍保留原文，避免通知为空，并在 Webhook 中直接显示失败原因，例如 `AI 摘要：请求超时，已显示原文`。
- 非卡片 Webhook 新增原始输出长度限制，可通过 `WEBHOOK_OUTPUT_MAX_LENGTH` 配置。

### 2.7.0

- 增加 macOS 桌面端兼容支持：打包后的 `.app` 改为通过 Tauri 原生通知发送桌面通知，避免反复弹出 AppleScript 访问提示；CLI/源码运行时仍保留 `osascript display notification` 作为兜底。声音提醒支持 `say` / `beep`，自定义音频支持 `afplay`。
- 增加 macOS Tauri sidecar 构建链路，按当前架构生成 `ai-reminder-aarch64-apple-darwin` 或 `ai-reminder-x86_64-apple-darwin`，解决 macOS 打包时 sidecar 命名不匹配的问题。
- 新增 macOS 打包脚本：`npm run dist:mac:app` 生成可双击打开的 `.app`，`npm run dist:mac:dmg` 生成用于分发的 `.dmg`。
- `npm run dist` 改为按当前平台选择构建产物：Windows 继续输出便携版，macOS 输出 `.app`。
- 明确 macOS 打包版 `.env` 位置为 `~/.ai-cli-complete-notify/.env`，并在 `paths` 命令中输出推荐路径；Windows 便携版继续支持 exe 同目录 `.env`。
- macOS 桌面版启动时会检查 `.env`：缺失时自动创建 `.env.example` 并提醒用户配置，存在时显示配置加载成功；提示中会说明 Finder 看不到隐藏文件时可按 `Command + Shift + .` 显示，再复制 `.env.example` 为 `.env`。
- 修复桌面界面“打开配置文件”能力在非 Windows 平台不可用的问题，macOS 现在使用系统 `open` 命令打开文件。
- 修复前端侧栏版本号仍显示旧版本的问题，版本号改为从 `package.json` 注入构建，不再手写。
- README / README_zh 补充 macOS 构建、`.app` / `.dmg` 产物说明，以及正式分发时可能需要签名和 notarization 公证的提示。

### 2.6.0

- 修复使用 Superpowers / 多 Agent 并行时的 Codex 误提醒：现在会从 `session_meta` 识别 Codex Desktop 子 Agent session，并跳过子 Agent 的完成/确认提醒，只有父对话整轮结束后才发送一次完成提醒。
- 修复已存在的大型 Codex session 文件中的子 Agent 识别问题：Watch 中途接入时会从文件头读取 `session_meta`，不再只依赖尾部 seed 窗口。
- 修复无关 Codex session 互相压制提醒的问题：完成提醒协调现在按工作区 `cwd` 分组，一个项目里的长任务不会再阻塞另一个项目的完成提醒。
- 修复 Codex fork / 分叉新对话后的历史提醒重放问题：新分支 session 中复制过来的旧历史现在只作为上下文种子，不再重新触发原分支的完成提醒。
- 修复 Codex TUI 后台 `WARN` 日志导致的失败误提醒，例如插件同步、应用列表、工具建议等 403 响应不会影响当前轮次时不再发送失败提醒。
- 增加多 session 父/子 Agent 完成流程、Codex Desktop 子 Agent 元数据识别及文件头加载、按 cwd 分组协调、fork session 历史重放和 Codex TUI 后台 WARN 过滤的回归测试。

### 2.5.0

- 修复 Codex session 监听稳定性问题，不再只依赖 `task_complete` 才能触发完成提醒。
- 将 Codex session 事件处理改为串行，避免 JSONL 事件竞态导致漏提醒。

### 2.4.0

- 修复 Windows 桌面弹窗通知会抢走当前输入焦点的问题。提醒出现时，如果你正在微信等应用的输入框里打字，光标应继续停留在原输入框内。
- 优化 Hooks 面板里的“通知模式”选择控件：不再使用展开后不易辨认的下拉选项，改为直接展示的模式卡片，同时保留原有 `watch / hooks` 切换逻辑不变。

### 2.3.0

- 全局通道开关现在会和来源里的同名通道保持同步：无论关闭还是重新开启，都会同步更新所有来源下对应的通道状态。
- `.env` 中的 `SOUND_ENABLED` / `NOTIFICATION_ENABLED` 现在只作为默认值使用，不再强行覆盖 `settings.json` 里已经保存的全局通道开关。
- 修复桌面通知自带系统提示音的问题，Toast 通知现在强制静音，不再触发 Windows 默认提示音。
- 桌面通知与声音通道并行触发，两者同时到达，不再有先后延迟。
- 修复 Watch 模式在任务未完成时就提前发送通知的问题，现在始终等待完整的静默期后再提醒。
- Watch 模式启动时，若检测到 hooks 未安装，会弹出提示，告知用户准确度可能受影响。
- Hook 安装/卸载操作增加加载状态指示，完成后立即刷新配置预览。
- Hooks 面板每个 hook 卡片及预览区新增「打开配置文件」按钮，点击直接用系统默认编辑器打开对应文件。
- 应用启动时自动检查 hooks 安装状态，若 Hooks 模式下有未安装项，顶部显示黄色提示条，告知用户可能会出现提醒时机不够及时、与实际完成状态存在偏差的问题；安装/卸载操作后实时更新提示条状态。

### 2.2.0

- 新增 `OpenCode` 第四个来源，可独立设置启用状态、阈值和通道开关。
- 新增 `hooks install --target opencode`，会在 `~/.config/opencode/plugins/` 下写入全局插件，并通过 `session.status` idle / `session.idle` / `session.error` 触发提醒。
- OpenCode 的完成提醒改为事件驱动，不再依赖 watch 去猜测完成时机。
- Hooks 面板、测试面板和 CLI 已全面接入 `OpenCode`，可直接安装、查看状态和测试提醒。
- 托盘体验补强：增加专用托盘图标，并修复部分场景下隐藏到托盘后图标不明显、窗口恢复不稳定的问题。

### 2.1.0

- 桌面通知弹窗从 HTA（mshta.exe）迁移到 PowerShell WPF，彻底消除弹窗前的白屏闪烁。
- 新增 WPF 程序集预热机制，应用启动时后台预加载 PresentationFramework 等程序集，缩短首次弹窗延迟。
- 桌面通知与 Webhook 等通道改为完全并行发送，移除原有的 headstart 延迟，弹窗响应更及时。
- 桌面通知倒计时缩短至 3 秒，减少视觉干扰。
- 弹窗 UI 优化：圆角卡片、阴影效果、细进度条动画，整体更简洁美观。

### 2.0.1

- 重大架构升级：桌面端从 `Electron` 迁移到 `Tauri 2`。基于当前实际产物，Windows 便携版整体产物大致缩小到 `40-50 MB` 区间，zip 压缩包约 `20 MB` 左右。
- 桌面界面全面重写为 `React 18 + TypeScript + Tailwind CSS`，形成当前这套中英双语、结构更清晰的设置界面。
- 保留原有 Node CLI 作为独立 sidecar，可通过 `pkg` 打包后由 Tauri 调用，已有 `node ai-reminder.js ...` 用法继续兼容。
- 构建链路切换为 `Vite + Tauri`，并拆分为前端构建、sidecar 构建、便携版打包和可选安装包输出。
- 桌面运行时逻辑完成迁移：托盘、关闭到托盘、打包后 sidecar 调用、启动诊断等能力都改由 Tauri 实现。
- 集成模型进一步明确：增加 Hook 选项，主要是为了解决 `Claude Code`、`Gemini CLI` 在监听模式下提醒时机不够及时、与实际完成状态存在偏差的问题；当前 `Codex` 仍主要通过日志监听完成提醒。

### 1.5.3

- Webhook 支持自动识别 `飞书`、`钉钉`、`企业微信`，并按平台发送对应格式。
- 增强 Webhook 测试结果判断，支持按各平台返回的 `code` / `errcode` 精确校验成功状态。

### 1.5.2

- 修复 Codex 提醒链路一致性：交互询问触发确认提醒，真正完成才触发完成提醒。
- 固化确认提醒文案来源：有选项优先显示选项，否则显示当前 AI 问题或输出。
- 修复交互边界上的文案串用问题，避免完成提醒误带上一条确认提醒内容。
- Codex 完成提醒优先使用显式 `task_complete` 事件，完成时机更快也更稳定。
- AI 摘要的 API URL 输入能力增强，支持基础地址自动补全、实时预览和精确地址覆盖规则。

### 1.5.0

- 强化 Codex 完成判定，加入挂起状态、`token_count` 缓冲和 final-answer 优先策略，降低提前提醒概率。
- 新增会话锁定、空闲 session 切换保护，以及下一轮用户消息前的兜底补发，减少漏提醒和串提醒。
- 新增 `CODEX_COMPLETION_ONLY=1`，并将确认提醒默认改为关闭，避免干扰完成提醒。
- 优化托盘恢复体验、启动白屏和托盘图标渲染质感。

### 1.4.3

- 新增 Watch 模式确认提醒，Codex 在出现提问或 Plan 选项时可直接触发提醒，不再依赖关键词。
- 新增监听日志持久化、一键打开日志和保留天数设置。
- EXE 启动时支持自动开启 Watch 监听。
- 修复 `gpt-5.3-codex` 未真正完成就提前提醒的问题。
- 升级桌面通知体验，包括通知窗 UI、点击切回、声音增强，以及 WSL 借助 Windows PowerShell 播放提示音。
- 飞书卡片格式支持用 `.env` 控制，且 `.env` 优先级高于 `settings.json`。

### 1.3.0

- 新增飞书卡片 Webhook，并支持 LOGO 随系统深浅色切换。
- 新增 AI 摘要多模型平台、摘要测试和流式解析。
- 启用摘要时支持优先发送摘要，失败时回退为原始输出内容。
- 优化多处 UI 细节，并补上 watch 日志持久化能力。

### 1.2.0

- 修复隐藏到托盘后的多开问题。
- 增加部分界面提示。
- 修复中英文切换问题。

### 1.1.0

- 修复 Claude Code 整轮对话未完成时被子任务提前触发提醒的问题。
- 为 Claude Code 增加基于消息类型的自适应去抖时间。

### 1.0.0

- 初始版本发布。

</details>


## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 贡献者

感谢每一位通过代码、文档、反馈和建议参与项目建设的贡献者。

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

## 🔗 链接

- [LINUX DO](https://linux.do/)

## 📈 项目统计

<a href="https://www.star-history.com/?repos=ZekerTop%2Fai-cli-complete-notify&type=date&legend=top-left">
 <img alt="Star History Chart" src="assets/star-history/star-history.png" />
</a>

## 许可证

本项目采用 [ISC License](LICENSE) 开源许可证。

---

**享受智能提醒，让 AI 为您工作！** 🎉
