import { i18n } from '@/i18n'
import type { AuthConfig } from './storage'
import { createAuth } from './storage'
import type { BodyMode, HttpMethod, KeyValueItem } from './request'
import { HTTP_METHODS, createKeyValue } from './request'

function shellSplit(input: string): string[] {
  const tokens: string[] = []
  let current = ''
  let quote: "'" | '"' | null = null
  let escaped = false

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!
    if (escaped) {
      current += ch
      escaped = false
      continue
    }
    if (ch === '\\' && quote !== "'") {
      escaped = true
      continue
    }
    if (quote) {
      if (ch === quote) quote = null
      else current += ch
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      continue
    }
    if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current)
        current = ''
      }
      continue
    }
    current += ch
  }
  if (current) tokens.push(current)
  return tokens
}

function normalizeCurl(raw: string): string {
  return raw
    .trim()
    .replace(/\\\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
}

function isMethod(value: string): value is HttpMethod {
  return (HTTP_METHODS as readonly string[]).includes(value.toUpperCase())
}

export interface ParsedCurl {
  method: HttpMethod
  url: string
  headers: KeyValueItem[]
  bodyMode: BodyMode
  bodyText: string
  formFields: KeyValueItem[]
  auth: AuthConfig
}

export function parseCurl(raw: string): ParsedCurl {
  const text = normalizeCurl(raw)
  if (!text) throw new Error(i18n.global.t('errors.pasteCurlCommand'))
  if (!/^curl\b/i.test(text)) throw new Error(i18n.global.t('errors.curlMustStartWithCurl'))

  const tokens = shellSplit(text).slice(1)
  let method: HttpMethod | '' = ''
  let url = ''
  const headers: KeyValueItem[] = []
  let bodyText = ''
  let hasData = false
  let contentType = ''
  const auth = createAuth()

  const takeValue = (index: number, flag: string): [string, number] => {
    const next = tokens[index + 1]
    if (!next) throw new Error(i18n.global.t('errors.missingCurlFlag', { flag }))
    return [next, index + 1]
  }

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]!

    if (token === '-X' || token === '--request') {
      const [value, next] = takeValue(i, token)
      if (!isMethod(value)) throw new Error(i18n.global.t('errors.unsupportedMethod', { value }))
      method = value.toUpperCase() as HttpMethod
      i = next
      continue
    }

    if (token === '-H' || token === '--header') {
      const [value, next] = takeValue(i, token)
      const sep = value.indexOf(':')
      if (sep === -1) {
        headers.push(createKeyValue(value.trim(), ''))
      } else {
        const key = value.slice(0, sep).trim()
        const val = value.slice(sep + 1).trim()
        headers.push(createKeyValue(key, val))
        if (key.toLowerCase() === 'content-type') contentType = val.toLowerCase()
        if (key.toLowerCase() === 'authorization') {
          if (/^bearer\s+/i.test(val)) {
            auth.type = 'bearer'
            auth.token = val.replace(/^bearer\s+/i, '')
          } else if (/^basic\s+/i.test(val)) {
            auth.type = 'basic'
            try {
              const decoded = decodeURIComponent(
                escape(atob(val.replace(/^basic\s+/i, ''))),
              )
              const idx = decoded.indexOf(':')
              auth.username = idx >= 0 ? decoded.slice(0, idx) : decoded
              auth.password = idx >= 0 ? decoded.slice(idx + 1) : ''
            } catch {
              // ignore decode failure
            }
          }
        }
      }
      i = next
      continue
    }

    if (
      token === '-d' ||
      token === '--data' ||
      token === '--data-raw' ||
      token === '--data-binary' ||
      token === '--data-urlencode'
    ) {
      const [value, next] = takeValue(i, token)
      bodyText = bodyText ? `${bodyText}&${value}` : value
      hasData = true
      i = next
      continue
    }

    if (token === '-u' || token === '--user') {
      const [value, next] = takeValue(i, token)
      auth.type = 'basic'
      const idx = value.indexOf(':')
      auth.username = idx >= 0 ? value.slice(0, idx) : value
      auth.password = idx >= 0 ? value.slice(idx + 1) : ''
      i = next
      continue
    }

    if (token === '-G' || token === '--get') {
      method = 'GET'
      continue
    }

    if (token.startsWith('-')) continue

    if (!url) url = token.replace(/^'|'$/g, '').replace(/^"|"$/g, '')
  }

  if (!url) throw new Error(i18n.global.t('errors.curlUrlNotParsed'))

  let bodyMode: BodyMode = 'none'
  let formFields = [createKeyValue()]
  if (hasData) {
    if (contentType.includes('application/json') || /^[\s]*[\[{]/.test(bodyText)) {
      bodyMode = 'json'
    } else if (
      contentType.includes('application/x-www-form-urlencoded') ||
      (/^[^=&]+=/.test(bodyText) && bodyText.includes('='))
    ) {
      bodyMode = 'form'
      formFields = bodyText.split('&').filter(Boolean).map((part) => {
        const eq = part.indexOf('=')
        if (eq === -1) return createKeyValue(decodeURIComponent(part), '')
        return createKeyValue(
          decodeURIComponent(part.slice(0, eq)),
          decodeURIComponent(part.slice(eq + 1)),
        )
      })
      if (!formFields.length) formFields = [createKeyValue()]
      bodyText = '{\n  \n}'
    } else {
      bodyMode = 'text'
    }
    if (!method) method = 'POST'
  }

  if (!method) method = 'GET'
  if (!headers.length) headers.push(createKeyValue())

  return {
    method,
    url,
    headers,
    bodyMode,
    bodyText: bodyMode === 'json' || bodyMode === 'text' ? bodyText : '{\n  \n}',
    formFields,
    auth,
  }
}

export interface CurlExportInput {
  method: HttpMethod
  url: string
  headers: KeyValueItem[]
  bodyMode: BodyMode
  bodyText: string
  formFields: KeyValueItem[]
  auth: AuthConfig
}

export function exportCurl(snapshot: CurlExportInput, finalUrl?: string): string {
  const parts = ['curl']
  parts.push('-X', snapshot.method)
  parts.push(`'${(finalUrl || snapshot.url).replace(/'/g, `'\\''`)}'`)

  let headers = [...snapshot.headers]
  // 导出时把 auth 体现到 header，便于复制使用
  if (snapshot.auth.type === 'bearer' && snapshot.auth.token.trim()) {
    const token = snapshot.auth.token.trim()
    const value = token.toLowerCase().startsWith('bearer ') ? token : `Bearer ${token}`
    headers = headers.filter((h) => h.key.trim().toLowerCase() !== 'authorization')
    headers.push(createKeyValue('Authorization', value))
  }
  if (snapshot.auth.type === 'basic' && (snapshot.auth.username || snapshot.auth.password)) {
    headers = headers.filter((h) => h.key.trim().toLowerCase() !== 'authorization')
    const encoded = btoa(
      unescape(encodeURIComponent(`${snapshot.auth.username}:${snapshot.auth.password}`)),
    )
    headers.push(createKeyValue('Authorization', `Basic ${encoded}`))
  }

  for (const h of headers) {
    if (!h.enabled || !h.key.trim()) continue
    parts.push('-H', `'${h.key.trim()}: ${h.value.replace(/'/g, `'\\''`)}'`)
  }

  if (snapshot.method !== 'GET' && snapshot.method !== 'HEAD') {
    if (snapshot.bodyMode === 'json' && snapshot.bodyText.trim()) {
      parts.push('--data-raw', `'${snapshot.bodyText.replace(/'/g, `'\\''`)}'`)
    } else if (snapshot.bodyMode === 'text' && snapshot.bodyText) {
      parts.push('--data-raw', `'${snapshot.bodyText.replace(/'/g, `'\\''`)}'`)
    } else if (snapshot.bodyMode === 'form') {
      const body = snapshot.formFields
        .filter((f) => f.enabled && f.key.trim())
        .map((f) => `${encodeURIComponent(f.key.trim())}=${encodeURIComponent(f.value)}`)
        .join('&')
      if (body) parts.push('--data', `'${body}'`)
    }
  }

  return parts.join(' ')
}
