/** 紧凑 MD5（Web Crypto 不支持 MD5） */
export function md5(message: string): string {
  const bytes = unescape(encodeURIComponent(message))
  const msg: number[] = []
  for (let i = 0; i < bytes.length; i += 1) msg[i >> 2] |= bytes.charCodeAt(i) << ((i % 4) * 8)
  const len = bytes.length * 8
  msg[len >> 5] |= 0x80 << (len % 32)
  msg[(((len + 64) >>> 9) << 4) + 14] = len

  let a = 1732584193
  let b = -271733879
  let c = -1732584194
  let d = 271733878

  const ff = (x: number, y: number, z: number) => (x & y) | (~x & z)
  const gg = (x: number, y: number, z: number) => (x & z) | (y & ~z)
  const hh = (x: number, y: number, z: number) => x ^ y ^ z
  const ii = (x: number, y: number, z: number) => y ^ (x | ~z)
  const rotl = (x: number, n: number) => (x << n) | (x >>> (32 - n))
  const safeAdd = (x: number, y: number) => {
    const lsw = (x & 0xffff) + (y & 0xffff)
    return (((x >> 16) + (y >> 16) + (lsw >> 16)) << 16) | (lsw & 0xffff)
  }
  const cmn = (q: number, a0: number, b0: number, x: number, s: number, t: number) =>
    safeAdd(rotl(safeAdd(safeAdd(a0, q), safeAdd(x, t)), s), b0)

  for (let i = 0; i < msg.length; i += 16) {
    const oa = a
    const ob = b
    const oc = c
    const od = d

    a = cmn(ff(b, c, d), a, b, msg[i], 7, -680876936)
    d = cmn(ff(a, b, c), d, a, msg[i + 1], 12, -389564586)
    c = cmn(ff(d, a, b), c, d, msg[i + 2], 17, 606105819)
    b = cmn(ff(c, d, a), b, c, msg[i + 3], 22, -1044525330)
    a = cmn(ff(b, c, d), a, b, msg[i + 4], 7, -176418897)
    d = cmn(ff(a, b, c), d, a, msg[i + 5], 12, 1200080426)
    c = cmn(ff(d, a, b), c, d, msg[i + 6], 17, -1473231341)
    b = cmn(ff(c, d, a), b, c, msg[i + 7], 22, -45705983)
    a = cmn(ff(b, c, d), a, b, msg[i + 8], 7, 1770035416)
    d = cmn(ff(a, b, c), d, a, msg[i + 9], 12, -1958414417)
    c = cmn(ff(d, a, b), c, d, msg[i + 10], 17, -42063)
    b = cmn(ff(c, d, a), b, c, msg[i + 11], 22, -1990404162)
    a = cmn(ff(b, c, d), a, b, msg[i + 12], 7, 1804603682)
    d = cmn(ff(a, b, c), d, a, msg[i + 13], 12, -40341101)
    c = cmn(ff(d, a, b), c, d, msg[i + 14], 17, -1502002290)
    b = cmn(ff(c, d, a), b, c, msg[i + 15], 22, 1236535329)

    a = cmn(gg(b, c, d), a, b, msg[i + 1], 5, -165796510)
    d = cmn(gg(a, b, c), d, a, msg[i + 6], 9, -1069501632)
    c = cmn(gg(d, a, b), c, d, msg[i + 11], 14, 643717713)
    b = cmn(gg(c, d, a), b, c, msg[i], 20, -373897302)
    a = cmn(gg(b, c, d), a, b, msg[i + 5], 5, -701558691)
    d = cmn(gg(a, b, c), d, a, msg[i + 10], 9, 38016083)
    c = cmn(gg(d, a, b), c, d, msg[i + 15], 14, -660478335)
    b = cmn(gg(c, d, a), b, c, msg[i + 4], 20, -405537848)
    a = cmn(gg(b, c, d), a, b, msg[i + 9], 5, 568446438)
    d = cmn(gg(a, b, c), d, a, msg[i + 14], 9, -1019803690)
    c = cmn(gg(d, a, b), c, d, msg[i + 3], 14, -187363961)
    b = cmn(gg(c, d, a), b, c, msg[i + 8], 20, 1163531501)
    a = cmn(gg(b, c, d), a, b, msg[i + 13], 5, -1444681467)
    d = cmn(gg(a, b, c), d, a, msg[i + 2], 9, -51403784)
    c = cmn(gg(d, a, b), c, d, msg[i + 7], 14, 1735328473)
    b = cmn(gg(c, d, a), b, c, msg[i + 12], 20, -1926607734)

    a = cmn(hh(b, c, d), a, b, msg[i + 5], 4, -378558)
    d = cmn(hh(a, b, c), d, a, msg[i + 8], 11, -2022574463)
    c = cmn(hh(d, a, b), c, d, msg[i + 11], 16, 1839030562)
    b = cmn(hh(c, d, a), b, c, msg[i + 14], 23, -35309556)
    a = cmn(hh(b, c, d), a, b, msg[i + 1], 4, -1530992060)
    d = cmn(hh(a, b, c), d, a, msg[i + 4], 11, 1272893353)
    c = cmn(hh(d, a, b), c, d, msg[i + 7], 16, -155497632)
    b = cmn(hh(c, d, a), b, c, msg[i + 10], 23, -1094730640)
    a = cmn(hh(b, c, d), a, b, msg[i + 13], 4, 681279174)
    d = cmn(hh(a, b, c), d, a, msg[i], 11, -358537222)
    c = cmn(hh(d, a, b), c, d, msg[i + 3], 16, -722521979)
    b = cmn(hh(c, d, a), b, c, msg[i + 6], 23, 76029189)
    a = cmn(hh(b, c, d), a, b, msg[i + 9], 4, -640364487)
    d = cmn(hh(a, b, c), d, a, msg[i + 12], 11, -421815835)
    c = cmn(hh(d, a, b), c, d, msg[i + 15], 16, 530742520)
    b = cmn(hh(c, d, a), b, c, msg[i + 2], 23, -995338651)

    a = cmn(ii(b, c, d), a, b, msg[i], 6, -198630844)
    d = cmn(ii(a, b, c), d, a, msg[i + 7], 10, 1126891415)
    c = cmn(ii(d, a, b), c, d, msg[i + 14], 15, -1416354905)
    b = cmn(ii(c, d, a), b, c, msg[i + 5], 21, -57434055)
    a = cmn(ii(b, c, d), a, b, msg[i + 12], 6, 1700485571)
    d = cmn(ii(a, b, c), d, a, msg[i + 3], 10, -1894986606)
    c = cmn(ii(d, a, b), c, d, msg[i + 10], 15, -1051523)
    b = cmn(ii(c, d, a), b, c, msg[i + 1], 21, -2054922799)
    a = cmn(ii(b, c, d), a, b, msg[i + 8], 6, 1873313359)
    d = cmn(ii(a, b, c), d, a, msg[i + 15], 10, -30611744)
    c = cmn(ii(d, a, b), c, d, msg[i + 6], 15, -1560198380)
    b = cmn(ii(c, d, a), b, c, msg[i + 13], 21, 1309151649)
    a = cmn(ii(b, c, d), a, b, msg[i + 4], 6, -145523070)
    d = cmn(ii(a, b, c), d, a, msg[i + 11], 10, -1120210379)
    c = cmn(ii(d, a, b), c, d, msg[i + 2], 15, 718787259)
    b = cmn(ii(c, d, a), b, c, msg[i + 9], 21, -343485551)

    a = safeAdd(a, oa)
    b = safeAdd(b, ob)
    c = safeAdd(c, oc)
    d = safeAdd(d, od)
  }

  const toHex = (n: number) => {
    let s = ''
    for (let i = 0; i < 4; i += 1) {
      s += ((n >> (i * 8)) & 0xff).toString(16).padStart(2, '0')
    }
    return s
  }
  return toHex(a) + toHex(b) + toHex(c) + toHex(d)
}

export type HashAlgo = 'MD5' | 'SHA-1' | 'SHA-256'

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function digest(algo: 'SHA-1' | 'SHA-256', text: string): Promise<string> {
  const data = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest(algo, data)
  return toHex(hash)
}

export async function hashText(algo: HashAlgo, text: string): Promise<string> {
  if (algo === 'MD5') return md5(text)
  return digest(algo, text)
}

export async function hmacText(
  algo: Exclude<HashAlgo, 'MD5'>,
  key: string,
  text: string,
): Promise<string> {
  const enc = new TextEncoder()
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(key),
    { name: 'HMAC', hash: algo },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(text))
  return toHex(signature)
}
