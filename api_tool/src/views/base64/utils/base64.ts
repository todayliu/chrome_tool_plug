/** Base64 编解码（支持中文等 Unicode） */

import { i18n } from '@/i18n'

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary)
}

function base64ToBytes(base64: string): Uint8Array {
  const normalized = base64.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/')
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
  const binary = atob(normalized + pad)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export function encodeBase64(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text))
}

export function decodeBase64(base64: string): string {
  const trimmed = base64.trim()
  if (!trimmed) {
    throw new Error(i18n.global.t('errors.base64InputRequired'))
  }
  try {
    return new TextDecoder().decode(base64ToBytes(trimmed))
  } catch {
    throw new Error(i18n.global.t('errors.base64DecodeFailed'))
  }
}
