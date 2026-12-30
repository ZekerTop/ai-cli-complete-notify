<div align="center">

<img width="128" src="https://github.com/ZekerTop/ai-cli-complete-notify/blob/main/desktop/assets/tray.png?raw=true">

# AI CLI Complete Notify (v2.21.0 · 개발 중)

![Version](https://img.shields.io/badge/version-2.21.0-blue.svg)
![License](https://img.shields.io/badge/license-ISC-green.svg)
![Platform](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows%20%7C%20WSL-lightgrey.svg)
[![macOS DMG 다운로드](https://img.shields.io/github/v/release/ZekerTop/ai-cli-complete-notify?label=macOS%20DMG&logo=apple)](https://github.com/ZekerTop/ai-cli-complete-notify/releases/latest)

[English](README.md) | [简体中文](README_zh.md) | [繁體中文](README_zh-TW.md) | 한국어 | [日本語](README_ja.md)

![전역 알림 채널과 알림음을 설정하는 데스크톱 앱의 알림 홈 화면](docs/images/channels-v2.19.0.png)

</div>

## Sponsors

> [👉 이 프로젝트를 후원하고 싶으신가요?](mailto:top.zeker@gmail.com)

<table>
  <tr>
    <td align="center" width="180">
      <a href="https://yesainow.com/"><img src="https://yesainow.com/img/icon.svg" alt="yes!ai now" width="100" /></a><br />
      <a href="https://yesainow.com/"><strong>yes!ai now</strong></a>
    </td>
    <td><a href="https://yesainow.com/"><strong>yes!ai now</strong></a>는 본인 계정의 ChatGPT Plus / Pro 충전 서비스를 제공하며, WeChat Pay와 Alipay 결제, 셀프 주문 및 주문 진행 상황 조회를 지원합니다. Claude, Grok, Google Gemini, Muse 등의 AI 서비스도 제공합니다. 이 오픈소스 프로젝트를 후원해 주셔서 감사합니다.</td>
  </tr>
</table>

### 📖 소개

AI CLI Complete Notify는 Claude Code / Codex / OpenCode / Gemini / ZCode / DeepSeek Harness / Grok CLI / Antigravity 작업 완료 알림 도구입니다. AI 도구가 긴 작업을 마쳤을 때 데스크톱 알림, 소리, Webhook, Telegram, Email 등 여러 채널로 알려 주기 때문에 컴퓨터 앞에서 계속 기다릴 필요가 없습니다.

**지원 알림 채널:**

📱 Webhook(Feishu/DingTalk/WeCom) • 💬 Telegram Bot • 📧 Email(SMTP)

🖥️ 데스크톱 알림 • 🔊 사운드/TTS 알림 • ⌚ 스마트 밴드/워치 알림(기존 알림 경로를 통한 간접 연동)

## ✨ 주요 기능

- 🎯 **스마트 디바운스**: 작업 유형에 따라 알림 시점을 자동 조정합니다. 도구 호출이 있으면 기본 60초, 없으면 기본 15초를 기다립니다.
- 🔀 **소스별 제어**: Claude / Codex / OpenCode / Gemini / ZCode / DeepSeek Harness / Grok CLI / Antigravity를 각각 켜고 끌 수 있으며, 시간 임계값과 알림 채널도 따로 설정할 수 있습니다.
- 📡 **멀티 채널 알림**: Webhook, Telegram, Email, 데스크톱 알림, 사운드를 동시에 사용할 수 있습니다.
- ⏱️ **소요 시간 임계값**: 지정한 시간보다 오래 걸린 작업에만 알림을 보내 불필요한 방해를 줄입니다.
- 🪝 **Hooks + Watch 혼합 방식**: Claude Code / Codex / Gemini CLI / ZCode / Grok CLI / Antigravity는 네이티브 Hook을, OpenCode는 전역 플러그인 이벤트를 사용할 수 있으며 DeepSeek Harness는 macOS Desktop 등록 또는 다른 profile의 수동 등록을 지원하는 로컬 플러그인을 사용하며, 지원 소스에서는 Watch를 폴백으로 유지합니다.
- 🧠 **AI 요약(선택 사항)**: 작업 완료 후 짧은 요약을 생성하고, 실패하거나 시간 초과되면 원래 내용으로 되돌아갑니다.
- 🖥️ **데스크톱 앱**: GUI 설정, 언어 전환, 트레이/메뉴 막대 숨김, 로그인 시 자동 시작을 지원합니다.
- 🔐 **설정 분리**: 실행 설정과 민감한 토큰/키를 분리하여 `.env`로 관리할 수 있습니다.

## 💡 권장 설정

최상의 경험을 위해 Claude Code / Codex / OpenCode / Gemini를 사용할 때 AI 도구에 충분한 파일 읽기/쓰기 권한을 부여하는 것을 권장합니다. ZCode는 영향을 받지 않습니다. 네이티브 `Stop` Hook으로 완료를 알리며 Watch 경로가 없어 이 권한이 필요하지 않습니다.

이렇게 하면 로컬 로그가 안정적으로 기록되고, Watch 모드가 작업 완료 상태를 더 정확하게 판단하여 누락 알림이나 오탐을 줄일 수 있습니다.

## 주의 사항

- Claude Code는 하나의 요청을 여러 하위 작업으로 나눌 수 있습니다. 알림이 과도하게 발생하지 않도록 이 도구는 전체 턴이 끝났을 때만 알림을 보냅니다.
- Watch 모드는 로그 변화를 기반으로 완료를 추정하므로 조용한 시간이 지나야 알림이 발생합니다. 즉시 알림이 아닙니다.
- 더 빠르고 정확한 알림이 필요하면 Claude Code / Codex / Gemini CLI / ZCode는 Hook을, OpenCode는 전역 플러그인을 우선 사용하세요. Codex는 네이티브 hooks 지원 버전과 신뢰 승인이 필요합니다. 네이티브 hooks를 지원하지 않거나 hooks가 꺼진 클라이언트는 Watch를 계속 사용하며, 혼합 모드에서도 Watch 폴백을 유지합니다.
- 혼합 모드를 권장합니다. Hook과 Watch를 함께 사용하며 같은 완료 이벤트의 중복 알림을 제거합니다. 문제를 점검할 때는 **Integrations → Advanced settings → Watch only (troubleshooting)**를 선택하세요. 이 모드는 Claude Code, Codex, Gemini CLI의 Hook 알림을 끄고 Watch의 로그 감시로 알립니다. OpenCode, Herdr, ZCode, DeepSeek Harness, Grok CLI, Antigravity는 각 소스의 Hook 또는 플러그인을 사용합니다.

## Hooks와 Watch의 차이

- **Hook / 플러그인 이벤트**는 AI CLI가 직접 내보내는 생명주기 이벤트(예: Claude Code / Codex / ZCode의 `Stop`, Gemini CLI의 `AfterAgent`, OpenCode의 `session.status` idle)를 사용하므로 실제 완료 시점에 더 가깝습니다.
- **Hook**은 해당 도구에 대해 장시간 백그라운드 로그 감시기를 유지할 필요가 없습니다.
- **Watch**는 Claude / Codex / Gemini에 로그 기반 폴백을 제공합니다. 네이티브 hooks가 미지원, 비활성화 또는 미구성 상태인 Codex 클라이언트에서 유용합니다.

## 🚀 빠른 시작

### 데스크톱 앱 첫 설정

앱을 처음 열면 기본적으로 **Quick Start**가 표시됩니다.

1. **Start setup**을 클릭해 **Integrations**로 이동하고, 사용하는 도구에 필요한 Hook이나 플러그인을 설치합니다.
2. **Sources**에서 도구를 켜고 **Notifications**에서 활성화한 알림 채널을 선택합니다.
3. **Integrations → Test notification**으로 채널을 확인한 뒤, AI 도구에서 실제로 한 턴을 완료해 자동 알림을 확인합니다.

**Skip guide**를 선택하면 **Notifications**로 이동하며 다음 실행부터 안내가 자동으로 표시되지 않습니다. 사이드바의 **User Guide**에서 다시 열 수 있고, **Back**을 누르면 이전 화면으로 돌아갑니다. **System → Show user guide**를 끄면 시작 안내와 사이드바 항목을 숨깁니다. 다시 켜면 사이드바 항목이 복원되며 건너뛴 기록은 유지됩니다.

### Windows 사용자

1. [Releases](https://github.com/ZekerTop/ai-cli-complete-notify/releases)에서 최신 `ai-cli-complete-notify-<version>-portable-win-x64.zip`을 다운로드합니다.
2. 압축을 풀고 원하는 폴더에 넣습니다. 예: `D:\Tools\`
3. `.env.example`을 `.env`로 복사한 뒤 알림 설정을 입력합니다.
4. 데스크톱 앱을 더블 클릭해 실행합니다.

### macOS / Linux 사용자

#### macOS: DMG 직접 설치(권장)

1. [GitHub Releases](https://github.com/ZekerTop/ai-cli-complete-notify/releases/latest)에서 Mac에 맞는 DMG를 다운로드합니다.
   - Apple Silicon(M 시리즈): `ai-cli-complete-notify_<version>_aarch64.dmg`
   - Intel: `ai-cli-complete-notify_<version>_x86_64.dmg`
2. DMG를 열고 `ai-cli-complete-notify.app`을 `Applications`로 드래그합니다.
3. 처음 실행할 때 macOS에서 개발자를 확인할 수 없다고 표시하면 앱을 마우스 오른쪽 버튼으로 클릭하고 **열기**를 선택합니다.
4. 패키징된 앱은 `~/.ai-cli-complete-notify/.env`에서 알림 설정을 읽습니다. 첫 실행 시 설정이 없으면 같은 디렉터리에 `.env.example`을 생성합니다.

> macOS 13.5 이상이 필요합니다(포함된 Node.js 런타임의 최소 요구 사항). "이 Mac에 관하여"에서 칩 또는 프로세서를 확인할 수 있습니다. 아키텍처별로 분리된 패키지이며 Universal 바이너리가 아닙니다. 두 패키지 모두 Node.js를 포함하므로 DMG 설치 시 Node.js/npm이나 Rust/Cargo를 별도로 설치할 필요가 없습니다.

#### 소스에서 실행(macOS / Linux)

아래 단계는 Linux, 개발 또는 소스에서 직접 빌드하려는 경우에만 필요합니다. 소스/개발 모드에는 Node.js/npm과 Rust/Cargo가 필요합니다. Tauri는 `npm run dev` 실행 중 `cargo`를 호출합니다. `cargo --version`이 실패하면 먼저 [Rust 공식 설치 페이지](https://www.rust-lang.org/tools/install)에서 Rust를 설치하세요.

```bash
# 저장소 복제
git clone https://github.com/ZekerTop/ai-cli-complete-notify.git
cd ai-cli-complete-notify

# Rust/Cargo 사용 가능 여부 확인
cargo --version

# 의존성 설치
npm install

# 환경 변수 설정(소스/개발 모드)
cp .env.example .env
# .env 파일을 열어 알림 설정을 입력합니다

# 데스크톱 앱 실행
npm run dev
```

선택 사항: 소스에서 더블 클릭 가능한 macOS 앱을 빌드하려면:

```bash
# .app 빌드
npm run dist:mac:app

# 배포용 .dmg 빌드
npm run dist:mac:dmg
```

## 🖥️ 데스크톱 앱

### 화면 구성

- **상단 바**: 언어 전환, Watch 토글, 창 제어.
- **채널 설정**: Webhook, Telegram, Email, 데스크톱 알림, 사운드 설정.
- **소스 설정**: 도구 9개를 한 화면의 격자로 표시합니다. 스위치로 알림을 켜거나 끄고, 카드를 선택하면 오른쪽 패널에서 소요 시간 임계값, 알림 채널, 도구별 설정을 변경할 수 있습니다.
- **Orca(macOS 및 Windows)**: 감시와 Orca 소스를 켜면 주 작업 완료, 응답이나 승인 요청, 작업 실패 알림을 받을 수 있습니다. 하위 작업 완료 알림은 기본으로 꺼져 있습니다. 별도로 실행하는 도구에는 각 도구의 Hook, 플러그인 또는 Watch 설정이 적용됩니다.
- **Integrations** 페이지 상단에 현재 알림 모드가 표시됩니다. **Advanced settings**에서 모드를 바꿀 수 있습니다. 카드에서 각 도구의 설정 상태와 주요 작업을 확인하세요. 이벤트와 설정 파일 경로는 카드의 **Configuration details**에서 볼 수 있습니다. 설정 상세 정보와 하단의 **Command and configuration preview**는 기본적으로 접혀 있습니다.
- **감시 설정**: 폴링 간격과 디바운스 시간 설정.
- **확인 알림(기본 OFF)**: Codex가 선택/제출이 필요한 대화형 프롬프트를 표시할 때만 알림을 보냅니다.
- **AI 요약**: API URL, Key, 모델, 타임아웃 fallback 설정.
- **고급 옵션**: 제목 접두어, 닫기 동작, 자동 시작, 조용한 시작, Dock 아이콘 숨기기(macOS 전용), 알림 클릭 후 돌아가기.

### 화면 미리보기

[알림 홈 화면 보기](docs/images/channels-v2.19.0.png)

![도구 9개의 빠른 전환 스위치와 활성 알림 채널을 보여 주는 소스 설정](docs/images/sources-v2.21.0.png)

![폴링 간격과 로그 보관 기간, 감시 로그가 표시된 Watch 화면](docs/images/交互式监听.png)

![현재 알림 모드와 각 도구의 Hook 및 플러그인 설정 상태](docs/images/desktop-v2.19.0.png)

![모델 제공업체, API, 제한 시간, 테스트 버튼이 있는 AI 요약 설정](docs/images/AI摘要.png)

![자동 시작과 창을 닫을 때의 동작을 설정하는 시스템 화면](docs/images/系统设置.png)

### 트레이와 메뉴 막대

"트레이로 숨기기"를 선택하면 창을 숨기고 앱은 계속 실행됩니다. Windows에서는 아이콘이 작업 표시줄의 ^ 영역에 있을 수 있으며, macOS에서는 메뉴 막대 아이콘으로 창을 다시 열 수 있습니다. 조용한 시작을 켜면 실행 시 창을 숨기고 팝업도 표시하지 않습니다.

macOS에서는 **Advanced → Hide from Dock (show only in macOS menu bar)** 에서 Dock 아이콘을 숨길 수 있습니다. 기본값은 OFF이며, 설정은 `ui.hideDockIcon`에 저장됩니다. 조용한 시작 및 창 닫기 동작과는 별개입니다. 숨긴 뒤에는 메뉴 막대 아이콘을 클릭하거나 해당 메뉴에서 **Show**를 선택하여 창을 다시 열 수 있습니다. Ice 같은 메뉴 막대 관리 도구를 사용 중인데 아이콘이 보이지 않으면 숨김 영역과 메뉴 막대의 여유 공간을 확인하고 관리 도구의 레이아웃을 새로 고치세요.

## 💻 CLI 사용법

Windows portable 빌드에서는:

- `ai-cli-complete-notify.exe`는 데스크톱 GUI입니다.
- `ai-reminder.exe`는 터미널에서 사용하는 CLI/sidecar입니다.

### 도움말

```bash
# 소스 / Node
node ai-reminder.js help

# Windows portable EXE
ai-reminder.exe help
```

### 즉시 알림

```bash
node ai-reminder.js notify --source claude --task "작업 완료"
```

### 네이티브 Hook / 플러그인 모드

```bash
# Hook 상태 확인
node ai-reminder.js hooks status

# Claude Code Hook 설치
node ai-reminder.js hooks install --target claude

# Codex Hook 설치(사용자 수준, 이후 Codex /hooks에서 review / trust 필요)
node ai-reminder.js hooks install --target codex

# Codex Hook 상태 확인, 미리보기 또는 제거
node ai-reminder.js hooks status --target codex
node ai-reminder.js hooks preview --target codex
node ai-reminder.js hooks uninstall --target codex

# Gemini CLI Hook 설치
node ai-reminder.js hooks install --target gemini

# OpenCode 전역 플러그인 설치
node ai-reminder.js hooks install --target opencode

# Herdr 플러그인(herdr-ai-notify) 설치 및 자동 설정
node ai-reminder.js hooks install --target herdr

# ZCode Hook 설치(사용자 수준, ZCode의 hooks runner 자동 활성화)
node ai-reminder.js hooks install --target zcode
```

Codex는 `CODEX_HOME/hooks.json`(기본 `~/.codex/hooks.json`)에 `UserPromptSubmit`과 `Stop` command hooks를 등록하고 기존 설정과 다른 Hook을 유지합니다. 제거 시 이 도구의 핸들러만 삭제합니다. `UserPromptSubmit`이 타이머를 시작하고 `Stop`이 소요 시간 임계값을 확인하며, `0`이면 매 턴 완료 시 알림을 허용합니다. **구성됨은 활성화를 뜻하지 않습니다.** 설치나 업데이트 후 네이티브 hooks를 지원하는 Codex에서 `/hooks`를 열고 새 정의를 review / trust한 뒤 hooks가 켜져 있는지 확인하세요. 설치기는 신뢰 결정을 변경하거나 꺼진 hooks runner를 켜지 않습니다. 네이티브 hooks를 지원하지 않거나 hooks가 꺼진 클라이언트는 Watch를 계속 사용하며 혼합 모드에서도 Watch 폴백을 유지합니다.

ZCode는 Hook 전용이며 Watch 경로가 없고 기본적으로 비활성화됩니다(`sources.zcode.enabled`). 설치 시 사용자 수준 `~/.zcode/cli/config.json`에 `UserPromptSubmit`과 `Stop` process Hook을 등록하고 `hooks.enabled`를 켭니다. 다른 Hook과 기존 설정은 유지하며, 제거 시 이 도구의 핸들러만 삭제합니다.
ZCode 소스를 활성화하고 **Hooks / Plugin Integration**에서 Hook을 설치한 뒤 새 ZCode 세션을 시작하세요. `UserPromptSubmit`이 타이머를 시작하고 `Stop`이 소요 시간 임계값을 확인합니다. `0`이면 매 턴 완료 시 알림을 허용하고, 양수이면 해당 분 수 이상 실행되어야 합니다. 시작 시간이 없으면 양수 임계값에서는 알림을 보내지 않습니다. 기존 Stop 전용 설정은 Hook을 다시 설치해야 합니다. ZCode 채널 설정은 개별적으로 변경할 수 있지만, 실제 전송에는 해당 전역 채널의 활성화와 설정이 필요합니다.
ZCode Hook을 설치하거나 업데이트한 뒤에는 **ZCode를 완전히 종료하고 다시 실행한 다음 새 세션을 시작하세요**. 설치 전에 만든 세션은 시작 시 불러온 Hook 설정을 유지할 수 있습니다. 테스트 알림은 도착하지만 실제 작업 알림이 오지 않는다면 ZCode 소스와 대상 채널이 활성화되어 있는지 확인하고, 임계값을 잠시 `0`으로 설정한 뒤 재시작한 새 세션에서 테스트하세요. 테스트 알림은 직접 전송되며 소요 시간 임계값을 건너뛰므로 실제 Hook 실행 여부를 검증하지 않습니다.

### DeepSeek Harness (Desktop 등록 / profile 수동 등록)

DeepSeek Harness는 독립 소스이며 기본적으로 비활성화됩니다(`sources.deepseek.enabled`). Watch 경로는 없습니다. 사용자가 직접 시작한 메인 세션의 턴이 성공적으로 완료될 때만 알림을 보내며, 응답 본문과 기존 AI 요약 설정을 사용할 수 있습니다. 소스와 필요한 소스별/전역 채널을 활성화하세요. 임계값 `0`은 매 턴 완료 시 알림을 허용하고, 양수는 기록된 실제 소요 시간이 해당 분 수 이상이어야 합니다. `DEEPSEEK_WEBHOOK_URLS`로 이 소스의 Webhook 주소를 따로 지정할 수 있습니다.

macOS에서 공식 Harness Desktop에 포함된 `dsh`와 초기화된 `desktop` profile이 모두 확인되면 **Hooks / Plugin Integration → DeepSeek Harness**에 **Mount in Desktop / Update Desktop mount**가 표시됩니다. Harness를 한 번 실행하여 초기화한 뒤 **⌘Q로 완전히 종료**하고 등록하세요. 로컬 플러그인을 생성하여 `desktop` profile에만 등록하며, Harness를 자동 종료하거나 다른 profile을 선택하지 않습니다. 해당 CLI 명령은 다음과 같습니다.

```bash
node ai-reminder.js hooks mount --target deepseek --json
```

카드의 녹색 **Registered**는 Desktop profile 등록과 필수 로컬 파일을 확인한 상태, 노란색 **Generated**는 로컬 파일 생성 완료, 회색 **Not generated**는 미생성을 뜻합니다. 노란색 **Needs repair**는 등록은 완료되었지만 필수 파일이 부족한 상태입니다. **Update Desktop mount**로 복구하세요. Desktop 등록 기능을 사용할 수 없으면 **Update plugin**을 사용하세요. 등록 후 Harness를 다시 열고 DeepSeek Harness 소스와 필요한 채널을 켠 다음 실제로 한 턴을 실행하여 알림을 확인하세요. 카드 상태나 테스트 알림만으로는 Harness의 플러그인 실행을 확인할 수 없습니다.

지원하지 않는 플랫폼, Desktop이 감지되지 않은 경우 또는 다른 profile에서는 **Generate plugin / Update plugin**과 수동 등록을 계속 사용할 수 있습니다.

```bash
node ai-reminder.js hooks install --target deepseek
node ai-reminder.js hooks status --target deepseek
node ai-reminder.js hooks preview --target deepseek
```

`hooks install`은 앱 데이터 디렉터리의 `deepseek-plugin` 아래에 `package.json`, `index.js`, `cordis.patch.yml`을 생성할 뿐 Harness 설치나 플러그인 등록은 하지 않습니다. 미리보기의 절대 경로를 사용하고 `YOUR_PROFILE`을 실제 사용하는 profile로 바꾸세요.

```bash
dsh plugin --profile YOUR_PROFILE add "/ABSOLUTE/PATH/deepseek-plugin"
```

등록된 동안 이 디렉터리를 유지하세요. Desktop 수동 등록도 초기화 후 완전히 종료하고 **Desktop에 포함된 `dsh`**와 `--profile desktop`을 사용합니다. npm의 `dsh`로 Desktop profile을 변경하지 마세요. 완료 후 Harness를 다시 여세요.

macOS Desktop profile 등록이 감지되면 이 앱은 등록 해제 전까지 로컬 bundle 삭제를 차단합니다. 다른 profile도 파일 삭제 전에 수동으로 등록을 해제해야 합니다. 해당 Harness의 `dsh`와 실제 profile로 패키지를 제거하고 등록을 해제한 뒤 로컬 bundle을 삭제하세요.

```bash
dsh plugin --profile YOUR_PROFILE remove ai-cli-complete-notify-deepseek-plugin
node ai-reminder.js hooks uninstall --target deepseek
```

### Grok CLI (네이티브 Hook)

Grok CLI는 독립 소스이며 기본으로 켜져 있습니다(`sources.grok.enabled`). 이전 설정에서 이미 껐다면 그 설정을 유지합니다. 두 알림 모드 모두 네이티브 Hook을 사용합니다. `UserPromptSubmit`에서 타이머를 시작하고 메인 세션의 턴이 정상 종료되면 `Stop`에서 소요 시간 임계값을 확인합니다. 임계값이 `0`이면 정상 종료된 턴마다 알림을 받을 수 있습니다. 양수이면 기록된 소요 시간이 해당 분 수에 도달해야 합니다. 세션과 프롬프트 단위로 중복 알림을 제거합니다.

`Stop`이 최종 응답을 제공하면 알림에 본문을 포함할 수 있습니다. **AI Summary**를 설정하고 켜면 해당 본문의 요약도 사용할 수 있습니다.

**Integrations → Grok CLI**에서 Hook을 설치하거나 아래 명령을 사용하세요. 별도 파일 `$GROK_HOME/hooks/ai-cli-complete-notify.json`에 설정을 씁니다. 기본 위치는 `~/.grok/hooks/ai-cli-complete-notify.json`입니다.

```bash
node ai-reminder.js hooks install --target grok
node ai-reminder.js hooks status --target grok
node ai-reminder.js hooks preview --target grok
node ai-reminder.js hooks uninstall --target grok
```

**Sources**에서 Grok CLI와 필요한 알림 채널이 켜져 있는지 확인하세요. 신뢰하는 프로젝트에서 Hook을 검토한 뒤 `/hooks-trust`를 실행하세요. `/hooks`를 열고 `r`을 눌러 다시 불러오거나 Grok CLI를 재시작하세요. `/hooks`에서 `Stop`이 활성화되어 있는지 확인하세요. 실제 Hook을 검증하려면 임계값을 `0`으로 설정하고 Grok CLI에서 한 턴을 완료하세요. `GROK_WEBHOOK_URLS`로 전용 Webhook URL을 지정할 수 있습니다.

다른 Stop Hook이 종료를 막으면 알림이 전송된 뒤에도 Grok이 작업을 계속할 수 있습니다. [Grok CLI 공식 Hook 문서](https://docs.x.ai/build/features/hooks)

### Antigravity (네이티브 Hook)

**Integrations → Antigravity**에서 Hook을 설치한 뒤 **Sources**에서 Antigravity와 필요한 알림 채널이 켜져 있는지 확인하세요. 네이티브 Hook을 지원하는 Antigravity App, CLI 또는 IDE에서 새 대화를 시작하세요. 설치는 `~/.gemini/config/hooks.json`에 이 도구의 설정 항목을 추가하며 기존 Hook은 유지합니다.

소스에서 실행하는 경우 CLI로도 Hook을 관리할 수 있습니다.

```bash
node ai-reminder.js hooks install --target antigravity
node ai-reminder.js hooks status --target antigravity
node ai-reminder.js hooks preview --target antigravity
node ai-reminder.js hooks uninstall --target antigravity
```

Antigravity는 기본으로 켜져 있습니다(`sources.antigravity.enabled`). 이전 설정에서 이미 껐다면 그 설정을 유지합니다. 두 알림 모드 모두 네이티브 Hook을 사용합니다. `PreInvocation`에서 타이머를 시작하고 턴이 정상 종료되어 에이전트가 완전히 유휴 상태가 되면 `Stop`에서 소요 시간 임계값을 확인합니다.

`Stop`에 최종 응답이 있으면 해당 본문을 사용하고, 없으면 대화 로그에서 같은 턴의 최종 응답을 읽습니다. 본문을 가져오면 설정된 **AI Summary**도 사용할 수 있습니다. 본문을 가져오지 못해도 완료 시각과 소요 시간을 알리며, 기본 Feishu 카드에는 Antigravity에서 응답을 확인하라는 안내가 표시됩니다. `ANTIGRAVITY_WEBHOOK_URLS`로 전용 Webhook URL을 지정할 수 있습니다. [Antigravity 공식 Hook 문서](https://antigravity.google/docs/hooks/)

### 선택적 타사 도구 (Herdr)

**Third-party tools → Herdr**를 열면 상태를 자동으로 확인합니다. **① Check → ② Install and connect plugin…** 순서로 진행한 다음 알림을 별도로 켜세요. Herdr는 한 창에서 Codex 같은 AI 도구를 실행하고 관리하는 독립적인 터미널 도구입니다. Herdr 안에서 실행한 작업만 알림 대상이며, Codex 데스크톱 사용자에게는 필요하지 않습니다. Herdr ≥ 0.7.0, Bash, Python 3가 필요하며 macOS 앱은 내장 Node를 사용합니다. 준비 완료·성공은 녹색, 설정이 필요한 상태는 노란색으로 표시합니다. Herdr를 끄면 채널 조작이 회색으로 비활성화되지만 선택은 유지됩니다. 일반 시작 및 watch에서는 Herdr를 호출하지 않으며 페이지를 열어도 자동 설치하지 않습니다. 사용자 설정과 기존 AI 연동을 유지하고, 선택했으며 전역으로 활성화된 채널만 사용합니다. 같은 작업에 기본 연동과 Herdr를 함께 사용하면 중복 알림이 발생할 수 있습니다. **?**를 클릭하면 설명을 펼치거나 접을 수 있습니다. **Plugin repository**는 [herdr-ai-notify](https://github.com/8liang/herdr-ai-notify)로, 기여자 링크는 [8liang](https://github.com/8liang)의 GitHub 프로필로 이동합니다.

```bash
# Explicit plugin status (ordinary hooks status does not run Herdr)
node ai-reminder.js hooks status --target herdr
# Configuration does not enable this app's Herdr notifications
node ai-reminder.js hooks install --target herdr
# Enable only after reviewing duplicate-notification risks
node ai-reminder.js config --set '{"sources":{"herdr":{"enabled":true}}}'
```

### Watch 로그 감시 모드

```bash
# Windows
ai-reminder.exe watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000

# macOS / Linux / WSL
node ai-reminder.js watch --sources all --gemini-quiet-ms 3000 --claude-quiet-ms 60000
```

### 자동 타이머

```bash
# Windows
ai-reminder.exe run --source codex -- codex <args...>

# macOS / Linux / WSL
node ai-reminder.js run --source codex -- codex <args...>
```

### 진단

```bash
# settings.json, 상태 파일, watch 로그 경로 출력
node ai-reminder.js paths

# 현재 적용된 런타임 설정 출력
node ai-reminder.js config

# .env 존재 여부 확인, 없으면 .env.example 생성
node ai-reminder.js env-status --create-example
```

## ⚙️ 설정

### `.env` 위치

- **Windows portable 빌드**: `ai-cli-complete-notify.exe`와 같은 폴더에 둡니다.
- **패키징된 macOS 앱(.app / .dmg)**: `~/.ai-cli-complete-notify/.env`에 둡니다. `.app` 번들 안이나 읽기 전용 `.dmg` 볼륨에 의존하지 마세요.
- **소스/개발/CLI 모드**: 프로젝트 루트 또는 데이터 디렉터리에 둘 수 있습니다.

패키징된 macOS 앱은 첫 실행 시 `.env`를 자동으로 확인합니다. 없으면 데이터 디렉터리에 `.env.example`을 만들고 설정 안내를 표시합니다. Finder에서 `.env.example`이 보이지 않으면 `Command + Shift + .`를 눌러 숨김 파일을 표시하세요.

```env
WEBHOOK_URLS=https://open.feishu.cn/open-apis/bot/v2/hook/XXXXX
# DingTalk 사용자 지정 로봇의 보안 키워드를 "AI提醒"으로 설정하세요. 모든 Webhook 메시지에 이 문자열이 포함됩니다
# 선택 사항: 소스별 재정의. 설정된 소스는 전용 URL로만 전송합니다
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

<a id="telegram-token-및-chat-id"></a>

<details>
<summary><strong>📱 Telegram 설정: Token 및 Chat ID (클릭하여 펼치기)</strong></summary>

[영문 설정 안내](README.md#telegram-get-your-token-and-chat-id)에서 봇 생성, 토큰 및 Chat ID 확인, 빈 결과 해결, `.env`, HTTP 프록시 설정과 실제 알림 수신 확인 절차를 볼 수 있습니다.

</details>

### `settings.json`

- **Windows**: `%APPDATA%\ai-cli-complete-notify\settings.json`
- **macOS / Linux**: `~/.ai-cli-complete-notify/settings.json`

이 파일은 데스크톱 앱이 자동으로 관리하며 소스 활성화 상태, 임계값, UI 설정을 저장합니다.

## 🔧 개발 및 빌드

```bash
# Tauri 개발 모드
npm run dev

# 프런트엔드만 실행
npm run dev:ui

# 현재 플랫폼에 맞는 산출물 빌드
npm run dist

# Windows portable 빌드
npm run dist:portable

# macOS .app
npm run dist:mac:app

# macOS .dmg
npm run dist:mac:dmg
```

macOS 참고:

- Node.js와 Rust의 대상 아키텍처를 일치시켜 빌드하세요. sidecar 빌더는 아키텍처가 맞지 않는 Node.js를 거부합니다. `--arch x64`만 지정해도 ARM 런타임이 Intel용으로 변환되지는 않습니다. 유지 관리자는 **Actions → Build Intel macOS app**에서 Intel 머신의 네이티브 빌드, 아키텍처 검사 및 회귀 테스트를 실행할 수 있습니다.
- 일반 사용 시 `.dmg`에서 앱을 `/Applications`로 드래그한 뒤 실행하세요.
- Desktop 또는 Downloads에서 `.app`을 장기간 직접 실행하면 macOS가 해당 폴더 접근 권한을 반복적으로 요청할 수 있습니다.
- 공개 배포 시 Apple Developer 서명과 notarization이 필요할 수 있습니다.

## 📝 사용 팁

- `notify` 명령은 시간 임계값을 무시하고 즉시 알림을 보냅니다.
- Webhook은 기본적으로 Feishu post 형식을 사용합니다. WeCom/DingTalk는 텍스트 형식으로 전송됩니다.
- 스마트 밴드/워치 알림은 보통 휴대폰 알림 동기화, Webhook relay, Telegram, Email을 통해 간접적으로 구현합니다.
- Hooks / 플러그인 모드는 Claude Code / 지원되는 Codex 클라이언트 / Gemini CLI / OpenCode / ZCode / DeepSeek Harness / Grok CLI / Antigravity에 적합하며, 지원 소스에서는 Watch 폴백을 함께 쓰는 혼합 모드를 권장합니다. Codex는 `/hooks`에서 review / trust를 완료하고 hooks를 켜야 합니다.

## 변경 이력

<details>
<summary>버전 이력 보기</summary>

> `v2.x`는 현재 Tauri 기반 데스크톱 라인이고, `v1.x`는 이전 Electron 라인입니다. 전체 이전 버전 이력은 [English](README.md) 또는 [简体中文](README_zh.md)를 참고하세요.


### 2.21.0

- macOS와 Windows에 Orca를 별도 소스로 추가했습니다. 감시를 켜면 ‘소스 → Orca’에서 완료 알림의 범위를 정하고 주 작업 실패 알림과 응답 또는 승인 요청 알림을 각각 켜거나 끌 수 있습니다.
- Orca는 Antigravity가 호출한 Grok CLI처럼 하위 작업으로 식별된 작업의 완료와 실패를 기본적으로 알리지 않습니다. 답변, 선택 또는 승인이 필요할 때는 하위 작업에서도 알림을 받을 수 있습니다. 별도로 실행하는 도구는 각 도구의 설정을 따릅니다.
- Orca 내부의 진행 상황이나 완료 보고로 인해 완료 알림이 추가로 오는 문제를 수정했습니다. 제안 자동 생성과 메모리 정리 같은 백그라운드 작업의 완료 알림도 생략합니다.
- Orca 세션이 일찍 닫히면 최근 1분간의 로컬 기록에서 누락된 주 작업 알림을 찾아 보냅니다.
- Orca 감시 기능과 Grok CLI 또는 Antigravity의 기본 Hook이 같은 알림을 중복으로 보내는 문제를 수정했습니다. Codex와 마찬가지로 같은 세션의 같은 턴으로 확인되면 한 번만 알립니다. 연속된 두 턴의 답변이 같아도 각 턴의 알림은 따로 보냅니다.
- ‘소스’ 화면에 도구 9개를 격자로 배치했습니다. 각 카드에 아이콘, 스위치, 활성 알림 채널이 표시됩니다. 카드를 선택하면 오른쪽에 설정 패널이 열립니다. 다른 화면의 스위치 크기도 동일하게 맞췄습니다.
- 사이드바 언어 메뉴에 중국어 번체, 일본어, 한국어를 추가했습니다. 중국어 간체와 영어를 포함해 총 5개 언어를 지원합니다.
- 감시 로그 보관 일수를 지우고 새로 입력할 수 있습니다. Enter 키를 누르거나 입력란을 벗어나면 저장되며, 비워 두면 기본값인 3일로 돌아갑니다. 업그레이드할 때는 기존 설정을 유지합니다.
- Codex의 최종 응답이 없으면 빈 완료 알림을 보내지 않습니다. Codex 또는 Orca의 응답이 `NO_REPLY`뿐인 경우에도 완료 알림을 건너뜁니다. AI 요약을 끄면 알림 카드에서 요약이 꺼져 있다는 안내도 숨깁니다.
- Feishu 기본 카드에서 Orca의 완료, 응답 대기, 실패 상태를 구분합니다. 표 개수 제한을 초과해 카드가 거부되면 해당 Webhook에만 서식 있는 텍스트로 한 번 다시 보냅니다.

### 2.20.0

- 기본으로 켜지는 독립 소스로 Grok CLI를 추가했습니다. 네이티브 Hook은 소요 시간 임계값, `Stop`이 제공하는 최종 응답, 선택적 AI 요약, 세션과 프롬프트 단위의 중복 제거를 지원합니다.
- 기본으로 켜지는 독립 소스로 Antigravity를 추가했습니다. 턴이 정상 종료되고 유휴 상태에 들어가면 완료를 알리며, 해당 턴의 최종 응답을 가져올 수 있으면 본문도 사용할 수 있습니다. 가져오지 못한 경우 기본 Feishu 카드에 확인 방법을 안내합니다.
- 데스크톱 앱과 Feishu 알림 카드에 Grok CLI 및 Antigravity 로고를 추가했습니다.
- 데스크톱 앱에 첫 설정용 **Quick Start**를 추가했습니다. 건너뛴 뒤에도 사이드바에서 다시 열 수 있고 **System**에서 안내를 숨길 수 있습니다.

### 2.19.0

- DeepSeek Harness를 독립 소스로 추가했습니다. 사용자가 직접 시작한 메인 세션의 성공 완료 턴을 대상으로 응답 본문, 선택적 AI 요약, 소요 시간 임계값, 세션/턴별 중복 제거를 지원합니다. 기본 비활성화이며 Watch 경로는 없습니다. UI/CLI에서 로컬 플러그인을 생성하고 감지된 공식 macOS Harness Desktop에 등록할 수 있습니다. 다른 profile은 수동 등록을 유지합니다. 등록 전에 Harness를 완전히 종료하고 완료 후 다시 시작해야 합니다. 등록 완료 상태는 활성화를 확인하지 않으며 로컬 파일 삭제 전에는 Harness에서 등록을 해제해야 합니다.
- 통합 카드 6개에 로고를 추가하고, 설정 상세 정보와 명령 미리보기를 기본적으로 접었습니다. 현재 알림 모드는 페이지 상단에 표시하며, 모드 변경은 **Advanced settings**로 옮겼습니다. 저장해 둔 모드 선택은 유지됩니다. DeepSeek는 등록 완료를 녹색, 파일 생성 완료를 노란색, 미생성을 회색으로 표시하며 실행 안내를 한 줄로 줄였습니다.
- Feishu 알림 카드에 DeepSeek 로고를 추가했습니다.
- Windows에서 Codex 알림 선점 디렉터리의 이름 변경이 `EPERM`으로 실패하는 문제를 수정했습니다. 파일 핸들 유지 시간을 줄이고 일시적인 이름 변경 충돌을 재시도합니다.
- Codex Watch가 `request_user_input_async`를 지원하며 질문 제목과 문자열 선택지를 처리합니다. 비동기 도구의 접수 응답 후에도 사용자 답변 대기 상태를 유지하여 작업 완료로 잘못 판단하지 않습니다.
- Windows에서 계속 쓰는 세션 로그의 수정 시간이 갱신되지 않아도 파일 크기 증가를 추적합니다. 새 채팅이 일반 감시 한도를 채워도 크기가 증가하는 이전 세션을 계속 감시합니다.
- Codex 완료·확인 알림이 모든 채널에서 전송에 실패하면 전달 완료로 기록하지 않습니다. 내용 기반 중복 제거를 사용하는 전송이 실패하면 해당 시도의 선점 기록만 해제하여, 이전 요청의 늦은 실패가 새로운 성공 기록을 지우지 않도록 합니다.
- Feishu 카드의 출력 본문에 있는 로컬 경로나 일반 URL 이미지를 설명 문구로 대체합니다. Webhook은 HTTP `429`·`5xx` 응답을 최대 2회 재시도하고, Watch 로그는 Webhook URL을 가린 전송 오류를 표시합니다.
- Watch 로그를 한 번의 sidecar 호출로 열고 Windows에서는 메모장을 사용합니다. 파일 없음과 실행 실패를 표시하며 파일·경로 명령에서는 알림 제공자를 불러오지 않습니다.

[PR #43](https://github.com/ZekerTop/ai-cli-complete-notify/pull/43)과 [PR #44](https://github.com/ZekerTop/ai-cli-complete-notify/pull/44)를 기여해 주신 [w-java123](https://github.com/w-java123) 님께 감사드립니다.

### 2.18.0

- WSL CLI 및 Hook에서 Windows 데스크톱 알림을 보낼 수 있습니다. 기존 Windows PowerShell toast/balloon 경로를 재사용하므로 외부 네트워크, MCP 또는 별도 상주 서비스가 필요하지 않으며 순수 Linux 동작은 그대로 유지됩니다.
- [Issue #41](https://github.com/ZekerTop/ai-cli-complete-notify/issues/41)에 대응하여 Codex 네이티브 hooks를 추가했습니다. **Hooks / Plugin Integration**의 Codex 카드와 CLI에서 설치, 제거, 상태 확인 및 미리보기를 지원합니다. 다른 Hook을 유지하며 `CODEX_HOME/hooks.json`(기본 `~/.codex/hooks.json`)에 정의를 기록합니다.
- `UserPromptSubmit`이 시작 시간을 기록하고 `Stop`이 설정된 소요 시간 임계값을 확인합니다. 타이머는 session / turn별로 분리되며, `0`이면 매 턴 완료 시 알림을 허용합니다. 양수 임계값에는 유효한 소요 시간 기록이 필요합니다.
- Codex Hook과 Watch는 session / turn 기반 완료 알림 중복 제거를 공유합니다. transcript 메타데이터에 따라 명시적인 subagent 세션과 goal이 `active` 또는 `paused`일 때의 중간 완료 이벤트를 필터링합니다.
- 구성됨은 실제 실행을 뜻하지 않습니다. 설치나 업데이트 후 Codex `/hooks`에서 정의를 review / trust하고 hooks가 켜져 있는지 확인하세요. 혼합 모드에서는 Watch 폴백을 유지하며, 네이티브 hooks를 지원하지 않거나 비활성화한 클라이언트는 Watch를 계속 사용할 수 있습니다. Watch 전용 모드는 Codex hooks도 차단합니다.
- Codex Hook / Watch의 동시 처리 후보는 동일한 session / turn을 원자적으로 선점하여 중복 알림을 제거합니다. 첫 전송이 모든 채널에서 실패하면 후속 후보가 이어받을 수 있어, 실패 기록이 Watch의 재전송을 막지 않습니다.
- transcript에 명시적인 `task_complete` 시간이 있으면 비동기 `Stop`은 실제 완료 시간으로 소요 시간 임계값을 판단하여 처리 지연을 작업 시간에 포함하지 않습니다.
- macOS DMG 패키징의 `LC_ALL` 환경 호환성을 수정하고 앱을 Applications로 드래그하는 표준 설치 레이아웃을 유지했습니다.

### 2.17.0

- 명시적으로 선택한 `.env`를 오래된 상속 환경 변수가 덮어쓰는 문제를 수정했습니다. 알림 테스트의 Telegram 확인과 `node ai-reminder.js telegram-check`로 메시지 전송 없이 토큰, 채팅 및 설정 출처를 확인할 수 있습니다. [문제 해결 안내](docs/telegram-troubleshooting.md) (Issue #37).
- 앱과 트레이 로고를 업데이트했습니다. “i” 위의 점을 음파가 있는 기울어진 종으로 바꾸고, 왼쪽 상단 앱 이름 왼쪽에 로고를 추가하여 제목·버전 배지·부제목의 배치를 조정했습니다.
- 앱 시작 시와 실행 중 매시간 GitHub의 최신 공개 안정 버전을 백그라운드에서 확인합니다. 새 버전이 있으면 버전 배지에 빨간 점이 표시되며, 클릭하면 프로젝트 정보에서 버전 정보와 다운로드 링크를 확인할 수 있습니다. 수동 재확인도 지원하며, 자동 다운로드나 설치는 하지 않습니다.
- 업데이트 확인에 10초 제한 시간을 적용하고 중복 요청을 방지했습니다. 백그라운드 확인이 실패해도 이전에 발견한 업데이트 표시는 유지합니다.
- 메뉴를 전환할 때 이전 메뉴의 스크롤 위치가 유지되던 문제를 수정했습니다. 이제 메뉴 전환 시 맨 위로 돌아갑니다.
- 기본 비활성화 상태인 ZCode 소스를 추가했습니다. `node ai-reminder.js hooks install --target zcode`로 설치하며, `UserPromptSubmit`이 시작 시간을 기록하고 `Stop`이 소요 시간을 확인합니다. 프로젝트와 세션별로 시간을 관리하고, 반복 Stop은 최초 완료 시간을 유지하며 중복 알림을 제거합니다. 업데이트 후 새 ZCode 세션을 시작하세요.
- ZCode Hook이 소요 시간 임계값을 강제로 우회하지 않도록 수정했습니다. 잘못된 이벤트나 완료가 아닌 이벤트는 완료 알림을 보내지 않습니다. 개별 채널, `ZCODE_WEBHOOK_URLS`, AI 요약을 지원합니다. Watch 경로를 추가하지 않으며 Watch 전용 모드에서도 ZCode Hook은 차단되지 않습니다.
- 소스별 로고를 통일하고 Claude와 Codex 설명에 데스크톱을 추가했습니다. Codex는 파란색 로고를 사용하며 여백으로 작게 보이는 문제를 보정했습니다. 프로젝트 정보의 소스 목록은 자동 줄바꿈 아이콘으로 표시되고 마우스를 올리면 이름이 나타납니다. 소스 설정과 같은 목록을 사용합니다.
- Feishu 카드에 ZCode 로고를 추가했습니다. 전역 채널이 꺼져 있어도 ZCode 채널 설정을 변경할 수 있습니다. 실제 전송에는 전역 채널 활성화가 필요하며 다른 소스의 동작은 그대로 유지됩니다.

### 2.16.0

- 화면 구성을 간소화했습니다. 버전 번호를 앱 제목 오른쪽의 둥근 배지로 표시하고 글자를 더 크고 굵게 했습니다. 배경색과 테두리로 강조하되 별도 줄을 차지하지 않으며, Desktop Console·Workspace Panel·Source Profile 장식 제목을 제거해 설정 영역의 세로 공간을 확보했습니다.
- 전체 밝은·어두운·시스템 테마를 추가했습니다. 언어 선택 아래의 해·달·모니터 아이콘으로 전환하고 선택을 저장합니다. 시스템 모드는 OS 외관 변경을 반영합니다.
- 선택적으로 사용하는 Herdr 페이지를 추가했습니다. 알림은 기본적으로 꺼져 있으며 독립 채널 설정과 중복 알림 확인을 제공하고 기존 AI 연동에는 영향을 주지 않습니다.
- 페이지 진입 시 자동 확인, 확인·설치 버튼의 단계 번호, 녹색 성공 표시와 노란색 설정 안내를 추가했습니다. 알림을 끄면 채널 조작이 회색으로 비활성화되며 선택은 유지됩니다. 클릭하여 펼치는 설명, 커뮤니티 태그, 플러그인 및 기여자 GitHub 링크도 추가했습니다.
- macOS GUI의 Herdr 경로 탐색, 재연결 시 불필요한 다운로드, 이미 활성화된 플러그인의 중복 활성화, 언어 전환이 반영되지 않는 메시지를 수정했습니다. 사용자 설정, 경로 인용 및 내장 런타임을 유지합니다.

### 2.15.0

- Intel Mac용 독립 패키지 `ai-cli-complete-notify_2.15.0_x86_64.dmg`를 추가했습니다. 기존 Apple Silicon용 `_aarch64.dmg`는 변경하지 않았습니다. Intel 네이티브 빌드 워크플로와 런타임 아키텍처 검사를 추가하여 서로 다른 아키텍처가 섞인 패키지 생성을 방지합니다.
- Codex Desktop에서 Fork한 새 대화가 이전 완료 알림을 다시 재생하는 문제를 수정했습니다. Fork로 복사된 기록은 초기화가 끝나고 사용자가 새 메시지를 보낼 때까지 알림을 보내지 않으며, 새 브랜치의 turn만 알림을 보냅니다.
- Codex Watch가 Guardian 내부 승인 검토 세션을 사용자 작업 완료로 잘못 판단하는 문제를 수정했습니다. `other: "guardian"`을 포함한 객체 형식의 `source.subagent` 메타데이터에 기존 하위 세션 필터를 적용하며, 상위 세션의 정상 완료 알림은 유지합니다. [PR #34](https://github.com/ZekerTop/ai-cli-complete-notify/pull/34)를 기여해 주신 [Bbbbqsh](https://github.com/Bbbbqsh) 님께 감사드립니다.
- macOS에 **Dock 아이콘 숨기기** 옵션을 추가했습니다. 기본값은 OFF이며, 시작할 때 저장된 설정을 적용합니다. Dock 아이콘을 숨겨도 메뉴 막대 아이콘으로 앱을 사용할 수 있습니다. [PR #31](https://github.com/ZekerTop/ai-cli-complete-notify/pull/31)를 기여해 주신 [8liang](https://github.com/8liang) 님께 감사드립니다.
- Telegram `401 / Unauthorized` 오류 진단을 개선하여 유효하지 않거나 폐기된 Bot Token을 `@BotFather`에서 재발급하고, 노출된 Token은 폐기하도록 안내합니다. 오류 안내를 개선한 것으로, 유효하지 않은 인증 정보를 자동으로 복구하지는 않습니다([Issue #33](https://github.com/ZekerTop/ai-cli-complete-notify/issues/33)).
- Vite 클라이언트 타입 선언을 추가하여 TypeScript가 JPG 리소스 가져오기를 인식하지 못하는 문제를 해결했습니다. 화면은 변경하지 않았습니다.
- Fork 타임스탬프 재작성, Watch 연결 후 분할 복사, 명확한 경계가 없을 때의 상속 turn 식별, attach/seed 경쟁, 서로 다른 작업 공간 `cwd`, Guardian 필터링과 상위 세션의 정상 완료 알림, Telegram 인증 오류 진단에 대한 회귀 테스트를 추가했습니다.

### 2.14.0

- 모든 Webhook 테스트와 실제 알림에 표시되는 `AI提醒` 표식을 추가하고 기본 테스트 내용에도 같은 문자열을 포함했습니다. DingTalk 사용자 지정 로봇은 "AI提醒"을 공통 보안 키워드로 사용할 수 있습니다.
- Feishu 테스트 카드 본문이 비어 있던 문제를 수정했습니다. AI 요약을 사용하지 않을 때는 `AI提醒 原文`과 작업 또는 출력 내용을 표시하고, 요약 성공 시에는 `AI提醒 AI摘要`를 표시하면서 기존 원문 첨부 설정을 유지합니다.
- Webhook 실패 시 URL이나 Token을 노출하지 않고 공급자와 반환 사유를 테스트 화면에 표시합니다.

### 2.13.0

- Codex Watch가 `/goal` 작업의 기본 `thread_goal_updated` 상태를 추적합니다. Goal이 `active` 또는 `paused`인 동안에는 중간 완료 알림을 차단하고, `complete`, `blocked`, `usage_limited`, `budget_limited` 상태가 된 뒤 최종 알림을 한 번만 보냅니다.
- Goal 상태는 Codex 세션과 턴별로 분리되며, 일반 작업, 다중 세션 알림, 명시적인 `request_user_input` 확인 알림 및 Goal 이벤트가 없는 이전 Codex 로그의 기존 동작을 유지합니다.
- Claude Watch의 `tool_use` / `tool_result` 처리 중 발생하던 잘못된 완료 알림을 수정했습니다. 도구 결과는 실제 사용자 입력처럼 턴을 재설정하지 않으며, 도구 호출과 비어 있는 Assistant 레코드는 완료 타이머를 시작하거나 남겨 두지 않습니다. 최종 비어 있지 않은 Assistant 텍스트만 완료 알림을 발생시킵니다.

### 2.12.0

- [Issue #18](https://github.com/ZekerTop/ai-cli-complete-notify/issues/18)을 수정했습니다. 이제 최상위 Codex 세션은 독립적으로 완료 알림을 보내므로 VSCode에서 중단되거나 정상적으로 종료되지 않은 세션이 같은 작업 공간의 다른 세션 알림을 차단하지 않습니다. 명확한 부모/자식 메타데이터가 있는 subagent 세션은 계속 필터링됩니다.
- Codex 확인 알림은 이제 명시적인 `request_user_input` 이벤트에서만 발생합니다. 일반 `task_complete` 응답이 "계속할까요?" 같은 질문으로 끝나더라도 완료 알림으로 처리됩니다.
- [Issue #30](https://github.com/ZekerTop/ai-cli-complete-notify/issues/30)을 지원하기 위해 소스별 Webhook 라우팅을 추가했습니다. Claude, Codex, Gemini, OpenCode는 각각 `CLAUDE_WEBHOOK_URLS`, `CODEX_WEBHOOK_URLS`, `GEMINI_WEBHOOK_URLS`, `OPENCODE_WEBHOOK_URLS`를 사용할 수 있습니다.
- 소스별 환경 변수 또는 `sources.<source>.webhookUrls`는 해당 소스의 전역 URL을 대체하며 중복 전송하지 않습니다. 설정하지 않으면 기존 `WEBHOOK_URLS`와 `channels.webhook.urls`로 폴백합니다.
- 기존 Webhook 형식, Feishu 카드, AI 요약, 출력 처리, Hook/Watch 라우팅, 중복 제거와 다른 알림 채널을 유지하고 Claude/Codex 분리 전송 및 전역 폴백 회귀 테스트를 추가했습니다.

### 2.11.0

- [Issue #24](https://github.com/ZekerTop/ai-cli-complete-notify/issues/24)를 수정하고 Claude 소스에 기본 활성화된 `대화형 세션만 알림` 옵션을 추가해 Agent Team, Workflow, worktree, 백그라운드 Agent, `claude -p` 같은 SDK 파생 세션의 잘못된 완료 알림을 차단했습니다.
- Claude Stop Hook과 Claude Watch가 제한된 공통 transcript 출처 분석기를 사용하며, `entrypoint: "sdk-cli"` / `promptSource: "sdk"`는 SDK 세션으로, `entrypoint: "cli"` / `promptSource: "typed"`는 대화형 세션으로 판별합니다.
- transcript가 없거나 읽을 수 없거나 출처를 판별할 수 없으면 기존 알림 흐름을 유지합니다. `claude -p` 완료 알림이 필요한 경우 이 옵션을 끌 수 있습니다.
- 기존 Claude 최종 응답 추출, 실패 알림, Hook 지연, Watch 폴백, 요약, 채널, 중복 제거를 유지하고 Claude 양쪽 경로와 기존 Gemini 수정에 대한 회귀 테스트를 추가했습니다.
- 프로젝트 정보 페이지에 GitHub Release 업데이트 확인 기능을 추가했습니다. 페이지를 열 때 자동으로 확인하고 수동 재확인도 지원하며, 현재 버전과 최신 공개 버전을 표시합니다. Windows와 macOS 모두 GitHub Releases에서 설치 패키지를 직접 선택할 수 있습니다.

### 2.10.0

- 하이브리드 라우팅을 개선해 Claude와 Gemini Hook이 Watch 폴백과 함께 동작하도록 했습니다. Codex는 Watch를, OpenCode는 플러그인을 계속 사용합니다.
- 작업 디렉터리가 다른 경우에도 Gemini Hook/Watch 중복 제거가 동작하도록 개선하고, 동일한 출력을 세션별로 구분합니다.
- 새 사용자 턴이 시작되거나 활성 세션 파일이 바뀔 때 Gemini Watch의 이전 출력을 초기화해 오래된 내용이 전송되지 않도록 했습니다.
- Gemini Hook stdout이 항상 유효한 JSON을 반환하도록 수정하고 알림 진단 로그를 stderr로 보냅니다.
- Gemini CLI 0.49+의 `AfterAgent` Hook 설치를 필수 중첩 구조로 수정했습니다. 기존 평면 설정은 자동 마이그레이션되고 다른 Hook은 유지되며, 상태 확인과 제거도 유효한 구조를 오탐 없이 인식합니다.
- 수동 테스트 알림이 중복 제거를 우회하고 Gemini Hook의 `{}` 응답 대신 채널별 실제 성공 또는 실패 결과를 표시하도록 수정했습니다.
- 일반 CLI 알림과 다른 소스의 기존 출력 동작은 유지됩니다.

### 2.9.0

- OpenCode 전역 플러그인에서 `session.status` idle 이벤트를 지원하고 기존 `session.idle` / `session.error` 호환성도 유지했습니다.
- OpenCode 완료 알림이 최신 assistant 응답을 작업 문구로 사용할 수 있어 항상 일반적인 `OpenCode 完成`만 표시되던 상태를 개선했습니다.
- Gotify 토글을 전환한 뒤 채널 화면에 파란 가로 스크롤바가 나타날 수 있던 문제를 수정했습니다.
- System 뒤에 About Project 페이지를 추가해 프로젝트 소개, 작성자 WeChat QR 코드, 선택적 Alipay / WeChat 후원 코드를 보여 줍니다.

### 2.8.0

- 실제 테스트 알림을 보내고 AI 요약 생성 결과와 알림 전송 결과를 UI에 표시하는 AI Summary 테스트 경로를 추가했습니다.
- AI Summary API URL 입력 안내를 개선해 base URL, 전체 endpoint, 끝의 `/` / `#` 처리 규칙을 설명합니다.
- Webhook 로그가 stdout을 오염시켜 요약 테스트 JSON 파싱을 깨뜨리던 문제를 수정했습니다.
- AI Summary 기본 타임아웃을 30초로 늘리고, 기존 15초 기본값을 30초로 자동 마이그레이션해 느린 API에서 의도치 않게 fallback되는 가능성을 줄였습니다.
- AI Summary 테스트 결과 박스에 성공/실패 색상을 추가했습니다. 성공은 초록색, 실패는 빨간색으로 표시됩니다.
- Webhook에 원본 출력 포함/숨김 옵션을 추가했습니다. AI Summary가 성공하면 요약만 보내거나 원문을 함께 보낼 수 있고, 함께 보낼 때는 구분선과 라벨로 AI 요약과 원문을 명확히 나눕니다. AI Summary가 꺼져 있거나 실패하면 빈 알림을 피하기 위해 원문을 유지하고, 실패 이유를 예를 들어 `AI Summary: request timed out, original output is shown`처럼 inline으로 표시합니다.
- 비카드 Webhook 원본 출력 길이를 `WEBHOOK_OUTPUT_MAX_LENGTH`로 제한할 수 있게 했습니다.

### 2.7.0

- macOS 데스크톱 호환성을 추가했습니다. 패키징된 `.app`은 데스크톱 알림을 Tauri 네이티브 알림으로 보내 반복적인 AppleScript 접근 권한 프롬프트를 줄이고, CLI/소스 실행은 `osascript display notification`을 fallback으로 유지합니다. 사운드 알림은 `say` / `beep`를 지원하고, 사용자 지정 오디오 파일은 `afplay`를 사용합니다.
- macOS Tauri sidecar 빌드 경로를 추가했습니다. 현재 아키텍처에 맞춰 `ai-reminder-aarch64-apple-darwin` 또는 `ai-reminder-x86_64-apple-darwin`을 생성해 패키징된 macOS 빌드가 sidecar를 올바르게 찾을 수 있게 했습니다.
- macOS 패키징 스크립트를 추가했습니다. `npm run dist:mac:app`은 더블 클릭 가능한 `.app`을 만들고, `npm run dist:mac:dmg`는 배포용 `.dmg`를 만듭니다.
- `npm run dist`가 현재 플랫폼에 따라 산출물을 선택하도록 변경했습니다. Windows는 portable 패키지를 유지하고, macOS는 `.app`을 빌드합니다.
- macOS 패키징 버전의 `.env` 위치를 `~/.ai-cli-complete-notify/.env`로 명확히 하고 `paths` 출력에도 추가했습니다. Windows portable 빌드는 계속 exe 옆의 `.env`를 지원합니다.
- 패키징된 macOS 앱은 시작 시 `.env`를 확인합니다. 없으면 `.env.example`을 만들고 설정 안내를 표시하며, 있으면 설정 로드 성공 상태를 보여 줍니다. Finder에서 숨김 파일이 보이지 않을 때 `Command + Shift + .`를 누른 뒤 `.env.example`을 `.env`로 복사하라는 안내도 포함합니다.
- Windows가 아닌 플랫폼에서 "Open config file" 동작이 작동하지 않던 문제를 수정했습니다. macOS는 이제 시스템 `open` 명령을 사용합니다.
- 프런트엔드 사이드바 버전이 오래된 값으로 남아 있던 문제를 수정했습니다. 버전은 더 이상 하드코딩하지 않고 빌드 시 `package.json`에서 주입됩니다.
- macOS에서 트레이/메뉴 막대로 숨긴 뒤 창을 다시 열기 어려운 문제를 수정했습니다.
- README에 macOS 설치, 권한 프롬프트, 배포 주의 사항을 보강했습니다.

</details>

## 🤝 기여

Issue와 Pull Request를 환영합니다.

## 기여자

코드, 문서, 피드백, 아이디어로 프로젝트에 참여해 주신 모든 분께 감사드립니다.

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

## 🔗 링크

- [LINUX DO](https://linux.do/)

## 📈 프로젝트 통계

<a href="https://www.star-history.com/?repos=ZekerTop%2Fai-cli-complete-notify&type=date&legend=top-left">
 <img alt="Star History Chart" src="assets/star-history/star-history.png" />
</a>

## 라이선스

이 프로젝트는 [ISC License](LICENSE)에 따라 배포됩니다.

---

**스마트 알림으로 AI가 일하게 두세요.** 🎉
