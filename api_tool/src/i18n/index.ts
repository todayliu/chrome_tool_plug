import { createI18n } from 'vue-i18n'
import {
  DEFAULT_LOCALE,
  detectSystemLocale,
  loadSavedLocale,
  saveLocale,
  type AppLocale,
} from './locales'
import en from './messages/en'
import zhCN from './messages/zh-CN'
import zhTW from './messages/zh-TW'
import ja from './messages/ja'
import ko from './messages/ko'
import es from './messages/es'
import ptBR from './messages/pt-BR'
import de from './messages/de'
import fr from './messages/fr'

export const i18n = createI18n({
  legacy: false,
  locale: DEFAULT_LOCALE,
  fallbackLocale: DEFAULT_LOCALE,
  messages: {
    en,
    'zh-CN': zhCN,
    'zh-TW': zhTW,
    ja,
    ko,
    es,
    'pt-BR': ptBR,
    de,
    fr,
  },
})

export async function initLocale(): Promise<AppLocale> {
  const saved = await loadSavedLocale()
  const locale = saved ?? detectSystemLocale()
  i18n.global.locale.value = locale
  return locale
}

export async function setAppLocale(locale: AppLocale): Promise<void> {
  i18n.global.locale.value = locale
  await saveLocale(locale)
  document.documentElement.lang = locale
}

export { SUPPORTED_LOCALES, type AppLocale } from './locales'
