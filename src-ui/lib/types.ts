import orcaLogo from '@/assets/sources/orca.png';
import zcodeLogo from '@/assets/sources/zcode.png';
import claudeLogo from '@/assets/sources/claude-color.svg';
import codexLogo from '@/assets/sources/codex.png';
import opencodeLogo from '@/assets/sources/opencode.svg';
import geminiLogo from '@/assets/sources/gemini-color.svg';
import deepseekLogo from '@/assets/sources/deepseek.svg';
import grokLogo from '@/assets/sources/grok.svg';
import antigravityLogo from '@/assets/sources/antigravity-color.svg';

export interface AppConfig {
  version: number;
  app: { host: string; port: number };
  format: { includeSourcePrefixInTitle: boolean };
  summary: {
    enabled: boolean;
    provider: string;
    apiUrl: string;
    apiKey: string;
    model: string;
    timeoutMs: number;
    maxTokens: number;
    prompt: string;
  };
  ui: {
    language: string;
    closeBehavior: 'ask' | 'tray' | 'exit';
    autostart: boolean;
    silentStart: boolean;
    showUserGuide: boolean;
    watchLogRetentionDays: number;
    autoFocusOnNotify: boolean;
    forceMaximizeOnFocus: boolean;
    focusTarget: 'auto' | 'vscode' | 'terminal';
    confirmAlert: { enabled: boolean };
    notificationMode: 'watch' | 'hooks';
    hideDockIcon: boolean;
  };
  channels: {
    webhook: {
      enabled: boolean;
      urls: string[];
      urlsEnv: string;
      useFeishuCard: boolean;
      useFeishuCardEnv: string;
      includeOutputWhenSummary: boolean;
      includeOutputWhenSummaryEnv: string;
      outputMaxLength: number;
      outputMaxLengthEnv: string;
      cardTemplatePath: string;
    };
    telegram: {
      enabled: boolean;
      botToken: string;
      chatId: string;
      botTokenEnv: string;
      chatIdEnv: string;
      proxyUrl: string;
      proxyEnvCandidates: string[];
    };
    sound: {
      enabled: boolean;
      tts: boolean;
      fallbackBeep: boolean;
      useCustom: boolean;
      customPath: string;
    };
    desktop: {
      enabled: boolean;
      balloonMs: number;
    };
    email: {
      enabled: boolean;
      host: string;
      port: number;
      secure: boolean;
      user: string;
      pass: string;
      from: string;
      to: string;
      hostEnv: string;
      portEnv: string;
      secureEnv: string;
      userEnv: string;
      passEnv: string;
      fromEnv: string;
      toEnv: string;
    };
    gotify: {
      enabled: boolean;
      url: string;
      urlEnv: string;
      appToken: string;
      appTokenEnv: string;
      priority: {
        complete: number;
        confirm: number;
        error: number;
      };
    };
  };
  sources: Record<
    string,
    {
      enabled: boolean;
      minDurationMinutes: number;
      onlyInteractive?: boolean;
      orcaMainOnly?: boolean;
      orcaInput?: boolean;
      orcaFailure?: boolean;
      webhookUrls: string[];
      channels: Record<string, boolean>;
    }
  >;
}

export interface HookStatus {
  claude: { installed: boolean; settingsPath: string };
  codex: { installed: boolean; settingsPath: string };
  gemini: { installed: boolean; settingsPath: string };
  opencode: { installed: boolean; settingsPath: string };
  zcode: { installed: boolean; hooksEnabled: boolean; settingsPath: string };
  grok: { installed: boolean; settingsPath: string };
  antigravity: { installed: boolean; settingsPath: string };
  deepseek: {
    installed: boolean;
    settingsPath: string;
    pluginDir: string;
    requiresManualInstall: true;
    installCommand: string;
    removeCommand: string;
    instructions: string;
    desktop?: {
      available: boolean;
      registered: boolean | null;
      activation: 'unknown';
    };
  };
}

export type HookTarget = keyof HookStatus;

export interface HookActionResult {
  ok: boolean;
  output: string;
  errorCode?: string;
}

export interface WatchPayload {
  sources: string;
  intervalMs: number;
  geminiQuietMs: number;
  claudeQuietMs: number;
}

export interface EnvSetupStatus {
  ok: boolean;
  status: 'loaded' | 'missing';
  dataDir: string;
  envPath: string;
  loadedEnvPath: string;
  envExists: boolean;
  examplePath: string;
  exampleExists: boolean;
  exampleCreated: boolean;
  error: string;
}

export type ChannelKey = 'webhook' | 'telegram' | 'desktop' | 'sound' | 'email' | 'gotify';
export type SourceKey = 'claude' | 'codex' | 'opencode' | 'gemini' | 'zcode' | 'deepseek' | 'grok' | 'antigravity' | 'orca';

export const CHANNELS: { key: ChannelKey; titleKey: string; descKey: string }[] = [
  { key: 'webhook', titleKey: 'channel.webhook', descKey: 'channel.webhook.desc' },
  { key: 'telegram', titleKey: 'channel.telegram', descKey: 'channel.telegram.desc' },
  { key: 'desktop', titleKey: 'channel.desktop', descKey: 'channel.desktop.desc' },
  { key: 'sound', titleKey: 'channel.sound', descKey: 'channel.sound.desc' },
  { key: 'email', titleKey: 'channel.email', descKey: 'channel.email.desc' },
  { key: 'gotify', titleKey: 'channel.gotify', descKey: 'channel.gotify.desc' },
];

export const SOURCES: { key: SourceKey; titleKey: string; descKey: string; logo?: string }[] = [
  { key: 'claude', titleKey: 'source.claude', descKey: 'source.claude.desc', logo: claudeLogo },
  { key: 'codex', titleKey: 'source.codex', descKey: 'source.codex.desc', logo: codexLogo },
  { key: 'opencode', titleKey: 'source.opencode', descKey: 'source.opencode.desc', logo: opencodeLogo },
  { key: 'gemini', titleKey: 'source.gemini', descKey: 'source.gemini.desc', logo: geminiLogo },
  { key: 'zcode', titleKey: 'source.zcode', descKey: 'source.zcode.desc', logo: zcodeLogo },
  { key: 'deepseek', titleKey: 'source.deepseek', descKey: 'source.deepseek.desc', logo: deepseekLogo },
  { key: 'grok', titleKey: 'source.grok', descKey: 'source.grok.desc', logo: grokLogo },
  { key: 'orca', titleKey: 'source.orca', descKey: 'source.orca.desc', logo: orcaLogo },
  { key: 'antigravity', titleKey: 'source.antigravity', descKey: 'source.antigravity.desc', logo: antigravityLogo },
];
