export type AppLocale =
  | 'en'
  | 'zh-CN'
  | 'zh-TW'
  | 'ja'
  | 'ko'
  | 'es'
  | 'pt-BR'
  | 'de'
  | 'fr'

export const SUPPORTED_LOCALES: Array<{ code: AppLocale; label: string }> = [
  { code: 'zh-CN', label: '简体中文' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
  { code: 'es', label: 'Español' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
]

export const DEFAULT_LOCALE: AppLocale = 'en'
export const LOCALE_STORAGE_KEY = 'devkit-locale'

const APP_LOCALES: readonly AppLocale[] = [
  'en',
  'zh-CN',
  'zh-TW',
  'ja',
  'ko',
  'es',
  'pt-BR',
  'de',
  'fr',
]

/** 根据系统语言选择默认语言；不在支持列表内则用英语 */
export function detectSystemLocale(): AppLocale {
  const raw =
    (typeof chrome !== 'undefined' && chrome.i18n?.getUILanguage?.()) ||
    (typeof navigator !== 'undefined' ? navigator.language : '') ||
    'en'

  const lang = raw.toLowerCase().replace(/_/g, '-')

  if (lang.startsWith('zh')) {
    if (
      lang.includes('tw') ||
      lang.includes('hk') ||
      lang.includes('mo') ||
      lang.includes('hant')
    ) {
      return 'zh-TW'
    }
    return 'zh-CN'
  }
  if (lang.startsWith('ja')) return 'ja'
  if (lang.startsWith('ko')) return 'ko'
  if (lang.startsWith('es')) return 'es'
  if (lang.startsWith('pt')) return 'pt-BR'
  if (lang.startsWith('de')) return 'de'
  if (lang.startsWith('fr')) return 'fr'
  if (lang.startsWith('en')) return 'en'
  return DEFAULT_LOCALE
}

export async function loadSavedLocale(): Promise<AppLocale | null> {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const result = await chrome.storage.local.get(LOCALE_STORAGE_KEY)
      const value = result[LOCALE_STORAGE_KEY] as string | undefined
      if (isAppLocale(value)) return value
    }
  } catch {
    // ignore
  }
  try {
    const value = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isAppLocale(value)) return value
  } catch {
    // ignore
  }
  return null
}

export async function saveLocale(locale: AppLocale): Promise<void> {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.set({ [LOCALE_STORAGE_KEY]: locale })
      return
    }
  } catch {
    // ignore
  }
  localStorage.setItem(LOCALE_STORAGE_KEY, locale)
}

function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (APP_LOCALES as readonly string[]).includes(value)
}
