import { i18n } from '@/i18n'

export type TimestampUnit = 's' | 'ms'

/** 常用时区置顶，其余走 Intl 完整列表 */
const PINNED_TIMEZONES = [
  'Asia/Shanghai',
  'UTC',
  'Asia/Hong_Kong',
  'Asia/Taipei',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Asia/Singapore',
  'Asia/Bangkok',
  'Asia/Jakarta',
  'Asia/Kolkata',
  'Asia/Dubai',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Moscow',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Sao_Paulo',
  'Australia/Sydney',
  'Pacific/Auckland',
]

/** 当前设备 IANA 时区，无法识别时回退 UTC */
export function getLocalTimeZone(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (zone) return zone
  } catch {
    // ignore
  }
  return 'UTC'
}

export interface TimeZoneOption {
  id: string
  label: string
}

function getOffsetLabel(timeZone: string, at = Date.now()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(new Date(at))
    const raw = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'UTC'
    // GMT+8 / UTC+8 / GMT+08:00 → 统一成 UTC±HH:MM
    const match = raw.match(/([+-])(\d{1,2})(?::?(\d{2}))?/)
    if (!match) return 'UTC+00:00'
    const sign = match[1]
    const hh = String(match[2]).padStart(2, '0')
    const mm = match[3] ?? '00'
    return `UTC${sign}${hh}:${mm}`
  } catch {
    return 'UTC'
  }
}

/** 获取浏览器支持的全部 IANA 时区（约 400+）；本机时区置顶 */
export function listTimeZones(): TimeZoneOption[] {
  const localZone = getLocalTimeZone()
  const supported =
    typeof Intl !== 'undefined' && 'supportedValuesOf' in Intl
      ? (Intl.supportedValuesOf('timeZone') as string[])
      : []

  // UTC 等个别时区可用但不一定出现在 supportedValuesOf 中，强制并入
  const set = new Set<string>([localZone, ...PINNED_TIMEZONES, ...supported, 'UTC', 'Etc/UTC'])
  const allIds = [...set]

  const pinned = [localZone, ...PINNED_TIMEZONES.filter((z) => z !== localZone && allIds.includes(z))]
  const rest = allIds
    .filter((z) => !pinned.includes(z))
    .sort((a, b) => a.localeCompare(b))

  return [...pinned, ...rest].map((id) => ({
    id,
    label: `${id} (${getOffsetLabel(id)})`,
  }))
}

export type TimeZoneId = string

function pad(n: number, len = 2): string {
  return String(n).padStart(len, '0')
}

export function tsToMs(value: number, unit: TimestampUnit): number {
  return unit === 's' ? Math.round(value * 1000) : Math.round(value)
}

export function msToTs(ms: number, unit: TimestampUnit): string {
  return unit === 's' ? String(Math.floor(ms / 1000)) : String(ms)
}

export function parseTimestampNumber(input: string): number {
  const trimmed = input.trim()
  if (!trimmed) throw new Error(i18n.global.t('errors.timestampRequired'))
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) throw new Error(i18n.global.t('errors.timestampMustBeNumber'))
  const num = Number(trimmed)
  if (!Number.isFinite(num)) throw new Error(i18n.global.t('errors.timestampInvalid'))
  return num
}

/** 将毫秒时间戳格式化为指定时区的日期时间字符串 */
export function formatInTimeZone(ms: number, timeZone: string): string {
  const date = new Date(ms)
  if (Number.isNaN(date.getTime())) throw new Error(i18n.global.t('errors.cannotConvertToDate'))

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00'

  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`
}

function parseDateTimeParts(input: string): {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
} {
  const trimmed = input.trim().replace('T', ' ')
  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})[ ](\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?$/,
  )
  if (!match) {
    throw new Error(i18n.global.t('errors.invalidDateFormat'))
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    second: Number(match[6] ?? '0'),
  }
}

/**
 * 将「某时区墙上时间」转为 UTC 毫秒时间戳。
 * 通过比对 Intl 格式化结果做偏移修正。
 */
export function parseInTimeZone(input: string, timeZone: string): number {
  const { year, month, day, hour, minute, second } = parseDateTimeParts(input)

  // 先按 UTC 猜一个时间点，再根据目标时区实际显示值修正
  let utc = Date.UTC(year, month - 1, day, hour, minute, second)

  for (let i = 0; i < 3; i += 1) {
    const shown = formatInTimeZone(utc, timeZone)
    const shownParts = parseDateTimeParts(shown)
    const shownAsUtc = Date.UTC(
      shownParts.year,
      shownParts.month - 1,
      shownParts.day,
      shownParts.hour,
      shownParts.minute,
      shownParts.second,
    )
    const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second)
    const diff = targetAsUtc - shownAsUtc
    if (diff === 0) break
    utc += diff
  }

  // 校验修正结果
  if (formatInTimeZone(utc, timeZone) !== `${year}-${pad(month)}-${pad(day)} ${pad(hour)}:${pad(minute)}:${pad(second)}`) {
    // 允许小时显示为 24 边界的极端情况失败时，仍返回最接近值
  }

  return utc
}

export function nowDateTimeInZone(timeZone: string): string {
  return formatInTimeZone(Date.now(), timeZone)
}

export function nowTimestamp(unit: TimestampUnit): string {
  return msToTs(Date.now(), unit)
}
