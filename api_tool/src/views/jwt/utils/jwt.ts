import { i18n } from '@/i18n'

export interface JwtPart {
  raw: string
  json: string
  data: Record<string, unknown> | null
}

export interface JwtParseResult {
  header: JwtPart
  payload: JwtPart
  signature: string
  claims: {
    issuedAt?: string
    expiresAt?: string
    notBefore?: string
    expired?: boolean
  }
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
  const binary = atob(normalized + pad)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function decodePart(raw: string): JwtPart {
  try {
    const text = new TextDecoder().decode(base64UrlToBytes(raw))
    const data = JSON.parse(text) as unknown
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return {
        raw,
        data: data as Record<string, unknown>,
        json: JSON.stringify(data, null, 2),
      }
    }
    return { raw, data: null, json: text }
  } catch {
    throw new Error(i18n.global.t('errors.jwtPartDecodeFailed'))
  }
}

function formatClaimTime(value: unknown): string | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  const ms = value < 1e12 ? value * 1000 : value
  const date = new Date(ms)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toLocaleString()
}

export function parseJwt(token: string): JwtParseResult {
  const trimmed = token.trim().replace(/^Bearer\s+/i, '')
  if (!trimmed) {
    throw new Error(i18n.global.t('errors.jwtTokenRequired'))
  }

  const parts = trimmed.split('.')
  if (parts.length < 2) {
    throw new Error(i18n.global.t('errors.jwtMinTwoParts'))
  }

  const [headerRaw, payloadRaw, signature = ''] = parts
  if (!headerRaw || !payloadRaw) {
    throw new Error(i18n.global.t('errors.jwtInvalidFormat'))
  }

  const header = decodePart(headerRaw)
  const payload = decodePart(payloadRaw)
  const exp = payload.data?.exp
  const iat = payload.data?.iat
  const nbf = payload.data?.nbf

  let expired: boolean | undefined
  if (typeof exp === 'number') {
    const expMs = exp < 1e12 ? exp * 1000 : exp
    expired = Date.now() >= expMs
  }

  return {
    header,
    payload,
    signature,
    claims: {
      issuedAt: formatClaimTime(iat),
      expiresAt: formatClaimTime(exp),
      notBefore: formatClaimTime(nbf),
      expired,
    },
  }
}
