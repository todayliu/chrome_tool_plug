import type { KeyValueItem } from './request'
import { enabledPairs } from './request'

export function envToMap(items: KeyValueItem[]): Record<string, string> {
  const map: Record<string, string> = {}
  for (const { key, value } of enabledPairs(items)) {
    map[key] = value
  }
  return map
}

/** 替换 {{var}}，未定义的变量保留原样并收集 missing */
export function applyVars(
  input: string,
  vars: Record<string, string>,
  missing?: Set<string>,
): string {
  return input.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (full, key: string) => {
    if (Object.prototype.hasOwnProperty.call(vars, key)) {
      return vars[key] ?? ''
    }
    missing?.add(key)
    return full
  })
}

export function applyVarsToItems(
  items: KeyValueItem[],
  vars: Record<string, string>,
  missing?: Set<string>,
): KeyValueItem[] {
  return items.map((item) => ({
    ...item,
    key: applyVars(item.key, vars, missing),
    value: applyVars(item.value, vars, missing),
  }))
}
