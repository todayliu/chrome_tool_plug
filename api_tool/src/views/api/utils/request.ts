import { i18n } from '@/i18n'

export const HTTP_METHODS = [
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'HEAD',
  'OPTIONS',
] as const

export type HttpMethod = (typeof HTTP_METHODS)[number]

export type BodyMode = 'none' | 'json' | 'text' | 'form'

export interface KeyValueItem {
  id: string
  enabled: boolean
  key: string
  value: string
}

export interface ApiRequestInput {
  method: HttpMethod
  url: string
  query: KeyValueItem[]
  headers: KeyValueItem[]
  bodyMode: BodyMode
  bodyText: string
  formFields: KeyValueItem[]
}

export interface ApiResponseResult {
  ok: boolean
  status: number
  statusText: string
  url: string
  durationMs: number
  sizeBytes: number
  headers: Record<string, string>
  bodyText: string
  bodyPretty: string
  error?: string
}

export function createKeyValue(key = '', value = ''): KeyValueItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    enabled: true,
    key,
    value,
  }
}

export function enabledPairs(items: KeyValueItem[]): Array<{ key: string; value: string }> {
  return items
    .filter((item) => item.enabled && item.key.trim())
    .map((item) => ({ key: item.key.trim(), value: item.value }))
}

export function buildUrl(rawUrl: string, query: KeyValueItem[]): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) throw new Error(i18n.global.t('errors.requestUrlRequired'))

  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    throw new Error(i18n.global.t('errors.invalidUrlFormat'))
  }

  for (const { key, value } of enabledPairs(query)) {
    url.searchParams.append(key, value)
  }
  return url.toString()
}

function buildHeaders(headers: KeyValueItem[], bodyMode: BodyMode, hasBody: boolean): Headers {
  const result = new Headers()
  for (const { key, value } of enabledPairs(headers)) {
    result.set(key, value)
  }

  if (hasBody && bodyMode === 'json' && !result.has('Content-Type')) {
    result.set('Content-Type', 'application/json;charset=UTF-8')
  }
  if (hasBody && bodyMode === 'form' && !result.has('Content-Type')) {
    result.set('Content-Type', 'application/x-www-form-urlencoded;charset=UTF-8')
  }
  if (hasBody && bodyMode === 'text' && !result.has('Content-Type')) {
    result.set('Content-Type', 'text/plain;charset=UTF-8')
  }
  return result
}

function buildBody(
  method: HttpMethod,
  bodyMode: BodyMode,
  bodyText: string,
  formFields: KeyValueItem[],
): string | undefined {
  if (method === 'GET' || method === 'HEAD') return undefined
  if (bodyMode === 'none') return undefined

  if (bodyMode === 'json') {
    const trimmed = bodyText.trim()
    if (!trimmed) return undefined
    // 校验 JSON，但仍发送用户原文（格式化留给用户）
    JSON.parse(trimmed)
    return trimmed
  }

  if (bodyMode === 'text') {
    return bodyText
  }

  const params = new URLSearchParams()
  for (const { key, value } of enabledPairs(formFields)) {
    params.append(key, value)
  }
  return params.toString()
}

function prettyBody(text: string, contentType: string | null): string {
  if (!text) return ''
  const isJson =
    (contentType && contentType.includes('json')) ||
    /^[\s]*[\[{]/.test(text)
  if (!isJson) return text
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return text
  }
}

function headersToObject(headers: Headers): Record<string, string> {
  const obj: Record<string, string> = {}
  headers.forEach((value, key) => {
    obj[key] = value
  })
  return obj
}

export async function sendApiRequest(
  input: ApiRequestInput,
  signal?: AbortSignal,
): Promise<ApiResponseResult> {
  const url = buildUrl(input.url, input.query)
  let body: string | undefined
  try {
    body = buildBody(input.method, input.bodyMode, input.bodyText, input.formFields)
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? i18n.global.t('errors.invalidRequestBodyJson', { message: error.message })
        : i18n.global.t('errors.invalidRequestBody'),
    )
  }

  const headers = buildHeaders(input.headers, input.bodyMode, Boolean(body))
  const started = performance.now()

  try {
    const response = await fetch(url, {
      method: input.method,
      headers,
      body,
      signal,
    })

    const durationMs = Math.round(performance.now() - started)
    const buffer = await response.arrayBuffer()
    const sizeBytes = buffer.byteLength
    const bodyText = new TextDecoder().decode(buffer)
    const contentType = response.headers.get('content-type')

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      url: response.url,
      durationMs,
      sizeBytes,
      headers: headersToObject(response.headers),
      bodyText,
      bodyPretty: prettyBody(bodyText, contentType),
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(i18n.global.t('errors.requestCancelled'))
    }
    throw new Error(error instanceof Error ? error.message : i18n.global.t('errors.requestFailed'))
  }
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
