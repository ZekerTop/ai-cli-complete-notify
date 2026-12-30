import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import zhCN from './zh-CN.json';
import zhTW from './zh-TW.json';
import en from './en.json';
import ja from './ja.json';
import ko from './ko.json';

export const LANGUAGES = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
] as const;

export function normalizeLanguage(language: string) {
  const tag = language.replace(/_/g, '-').toLowerCase();
  if (/^zh-(hant|tw|hk|mo)(-|$)/.test(tag)) return 'zh-TW';
  const primary = tag.split('-')[0];
  if (primary === 'en' || primary === 'ja' || primary === 'ko') return primary;
  return 'zh-CN';
}

i18n.use(initReactI18next).init({
  resources: {
    'zh-CN': { translation: zhCN },
    'zh-TW': { translation: zhTW },
    en: { translation: en },
    ja: { translation: ja },
    ko: { translation: ko },
  },
  lng: 'zh-CN',
  fallbackLng: 'zh-CN',
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', language => {
  if (typeof document !== 'undefined') document.documentElement.lang = language;
});

export default i18n;
