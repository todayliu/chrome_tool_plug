import { i18n } from '@/i18n'

export interface RegexFlags {
  g: boolean
  i: boolean
  m: boolean
  s: boolean
  u: boolean
}

export interface RegexMatch {
  index: number
  match: string
  groups: string[]
  named?: Record<string, string>
}

export interface RegexTestResult {
  ok: true
  matches: RegexMatch[]
  replaced: string
}

export interface RegexTestError {
  ok: false
  message: string
}

export function buildFlags(flags: RegexFlags): string {
  return (
    (flags.g ? 'g' : '') +
    (flags.i ? 'i' : '') +
    (flags.m ? 'm' : '') +
    (flags.s ? 's' : '') +
    (flags.u ? 'u' : '')
  )
}

export function testRegex(
  pattern: string,
  text: string,
  flags: RegexFlags,
  replacement: string,
): RegexTestResult | RegexTestError {
  if (!pattern) {
    return { ok: false, message: i18n.global.t('errors.regexInputRequired') }
  }

  let regex: RegExp
  try {
    // 测试时强制带 g，便于列出全部匹配；替换使用用户 flags
    const userFlags = buildFlags(flags)
    regex = new RegExp(pattern, userFlags.includes('g') ? userFlags : `${userFlags}g`)
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : i18n.global.t('errors.regexInvalid'),
    }
  }

  const matches: RegexMatch[] = []
  let m: RegExpExecArray | null
  const finder = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : `${regex.flags}g`)
  while ((m = finder.exec(text)) !== null) {
    matches.push({
      index: m.index,
      match: m[0],
      groups: m.slice(1),
      named: m.groups ? { ...m.groups } : undefined,
    })
    if (m[0] === '') {
      finder.lastIndex += 1
    }
    if (!finder.global) break
  }

  let replaced = text
  try {
    const replaceFlags = buildFlags(flags)
    replaced = text.replace(new RegExp(pattern, replaceFlags || undefined), replacement)
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : i18n.global.t('errors.regexReplaceFailed'),
    }
  }

  return { ok: true, matches, replaced }
}
