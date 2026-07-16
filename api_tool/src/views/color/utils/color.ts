import { i18n } from '@/i18n'

export interface RgbColor {
  r: number
  g: number
  b: number
}

export interface HslColor {
  h: number
  s: number
  l: number
}

export interface ColorModel {
  hex: string
  rgb: RgbColor
  hsl: HslColor
  rgbCss: string
  hslCss: string
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function normalizeHex(input: string): string {
  let hex = input.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('')
  }
  if (!/^[0-9a-f]{6}$/i.test(hex)) {
    throw new Error(i18n.global.t('errors.invalidHex'))
  }
  return `#${hex.toUpperCase()}`
}

export function hexToRgb(hexInput: string): RgbColor {
  const hex = normalizeHex(hexInput).slice(1)
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  }
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const to = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase()
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rr = r / 255
  const gg = g / 255
  const bb = b / 255
  const max = Math.max(rr, gg, bb)
  const min = Math.min(rr, gg, bb)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l: +(l * 100).toFixed(1) }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  switch (max) {
    case rr:
      h = ((gg - bb) / d + (gg < bb ? 6 : 0)) / 6
      break
    case gg:
      h = ((bb - rr) / d + 2) / 6
      break
    default:
      h = ((rr - gg) / d + 4) / 6
  }
  return {
    h: +((h * 360).toFixed(1)),
    s: +((s * 100).toFixed(1)),
    l: +((l * 100).toFixed(1)),
  }
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hh = ((h % 360) + 360) % 360
  const ss = clamp(s, 0, 100) / 100
  const ll = clamp(l, 0, 100) / 100
  if (ss === 0) {
    const v = Math.round(ll * 255)
    return { r: v, g: v, b: v }
  }
  const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss
  const p = 2 * ll - q
  const hue2rgb = (t: number) => {
    let x = t
    if (x < 0) x += 1
    if (x > 1) x -= 1
    if (x < 1 / 6) return p + (q - p) * 6 * x
    if (x < 1 / 2) return q
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
    return p
  }
  const hk = hh / 360
  return {
    r: Math.round(hue2rgb(hk + 1 / 3) * 255),
    g: Math.round(hue2rgb(hk) * 255),
    b: Math.round(hue2rgb(hk - 1 / 3) * 255),
  }
}

export function parseRgbInput(input: string): RgbColor {
  const m = input.trim().match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i)
  if (m) {
    return {
      r: clamp(Number(m[1]), 0, 255),
      g: clamp(Number(m[2]), 0, 255),
      b: clamp(Number(m[3]), 0, 255),
    }
  }
  const parts = input.split(/[,\s]+/).filter(Boolean).map(Number)
  if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
    return {
      r: clamp(parts[0]!, 0, 255),
      g: clamp(parts[1]!, 0, 255),
      b: clamp(parts[2]!, 0, 255),
    }
  }
  throw new Error(i18n.global.t('errors.invalidRgb'))
}

export function parseHslInput(input: string): HslColor {
  const m = input.trim().match(/^hsla?\(\s*([-\d.]+)\s*,\s*([-\d.]+)%?\s*,\s*([-\d.]+)%?/i)
  if (m) {
    return {
      h: Number(m[1]),
      s: clamp(Number(m[2]), 0, 100),
      l: clamp(Number(m[3]), 0, 100),
    }
  }
  const parts = input.split(/[,\s]+/).filter(Boolean).map((x) => Number(x.replace('%', '')))
  if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
    return {
      h: parts[0]!,
      s: clamp(parts[1]!, 0, 100),
      l: clamp(parts[2]!, 0, 100),
    }
  }
  throw new Error(i18n.global.t('errors.invalidHsl'))
}

export function fromHex(hex: string): ColorModel {
  const normalized = normalizeHex(hex)
  const rgb = hexToRgb(normalized)
  const hsl = rgbToHsl(rgb)
  return {
    hex: normalized,
    rgb,
    hsl,
    rgbCss: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    hslCss: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
  }
}

export function fromRgb(input: string): ColorModel {
  const rgb = parseRgbInput(input)
  return fromHex(rgbToHex(rgb))
}

export function fromHsl(input: string): ColorModel {
  const hsl = parseHslInput(input)
  return fromHex(rgbToHex(hslToRgb(hsl)))
}
