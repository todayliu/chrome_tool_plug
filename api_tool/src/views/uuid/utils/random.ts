const ALPHA = {
  hex: '0123456789abcdef',
  num: '0123456789',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  symbol: '!@#$%^&*()-_=+[]{};:,.?/',
} as const

export type CharsetKey = keyof typeof ALPHA

export function createUuid(version: 'v4' | 'nil' = 'v4'): string {
  if (version === 'nil') return '00000000-0000-0000-0000-000000000000'
  return crypto.randomUUID()
}

export function createUuids(count: number, version: 'v4' | 'nil' = 'v4'): string[] {
  const n = Math.min(Math.max(Math.floor(count), 1), 200)
  return Array.from({ length: n }, () => createUuid(version))
}

export function randomString(
  length: number,
  sets: CharsetKey[],
): string {
  const len = Math.min(Math.max(Math.floor(length), 1), 1024)
  const alphabet = sets.map((k) => ALPHA[k]).join('') || ALPHA.lower + ALPHA.num
  const bytes = new Uint8Array(len)
  crypto.getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < len; i += 1) {
    out += alphabet[bytes[i]! % alphabet.length]
  }
  return out
}

export function randomStrings(
  count: number,
  length: number,
  sets: CharsetKey[],
): string[] {
  const n = Math.min(Math.max(Math.floor(count), 1), 200)
  return Array.from({ length: n }, () => randomString(length, sets))
}
