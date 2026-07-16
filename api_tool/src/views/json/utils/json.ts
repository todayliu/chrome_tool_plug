import JSON5 from 'json5'
import { i18n } from '@/i18n'

/**
 * 解析标准 JSON，或接近 JS 对象字面量的内容（允许 key 不带引号）。
 * 例如：{name:"张三",age:18}
 *
 * 注意：Chrome 扩展 CSP 禁止 eval / new Function，所以用 JSON5 安全解析。
 */
export function parseJsonish(input: string): unknown {
  const trimmed = input.trim()
  try {
    return JSON.parse(trimmed)
  } catch (jsonError) {
    try {
      const value: unknown = JSON5.parse(trimmed)
      // 确认可被序列化为标准 JSON（过滤 Infinity 等边界情况时 stringify 可处理）
      JSON.stringify(value)
      return value
    } catch {
      throw jsonError instanceof Error
        ? jsonError
        : new Error(i18n.global.t('errors.jsonParseFailed'))
    }
  }
}

export function formatJson(input: string, space = 2): string {
  return JSON.stringify(parseJsonish(input), null, space)
}

export function compressJson(input: string): string {
  return JSON.stringify(parseJsonish(input))
}

export function tryParseJson(
  input: string,
): { ok: true; value: unknown } | { ok: false; message: string } {
  const trimmed = input.trim()
  if (!trimmed) {
    return { ok: false, message: i18n.global.t('errors.jsonInputRequired') }
  }
  try {
    return { ok: true, value: parseJsonish(trimmed) }
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : i18n.global.t('errors.jsonParseFailed'),
    }
  }
}
