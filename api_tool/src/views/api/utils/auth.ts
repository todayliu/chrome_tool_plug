import { i18n } from '@/i18n'
import type { AuthConfig } from './storage'
import type { KeyValueItem } from './request'
import { createKeyValue } from './request'

function upsertHeader(headers: KeyValueItem[], key: string, value: string): KeyValueItem[] {
  const next = headers.map((item) => ({ ...item }))
  const idx = next.findIndex((item) => item.key.trim().toLowerCase() === key.toLowerCase())
  if (idx >= 0) {
    next[idx] = { ...next[idx]!, enabled: true, key, value }
    return next
  }
  // 插到末尾空行前
  const emptyIdx = next.findIndex((item) => !item.key.trim() && !item.value.trim())
  const row = createKeyValue(key, value)
  if (emptyIdx >= 0) {
    next.splice(emptyIdx, 0, row)
    return next
  }
  return [...next, row]
}

export function applyAuthHeaders(headers: KeyValueItem[], auth: AuthConfig): KeyValueItem[] {
  if (auth.type === 'none') return headers

  if (auth.type === 'bearer') {
    const token = auth.token.trim()
    if (!token) throw new Error(i18n.global.t('errors.bearerTokenRequired'))
    const value = token.toLowerCase().startsWith('bearer ') ? token : `Bearer ${token}`
    return upsertHeader(headers, 'Authorization', value)
  }

  const username = auth.username
  const password = auth.password
  if (!username && !password) throw new Error(i18n.global.t('errors.basicAuthRequired'))
  const encoded = btoa(unescape(encodeURIComponent(`${username}:${password}`)))
  return upsertHeader(headers, 'Authorization', `Basic ${encoded}`)
}
