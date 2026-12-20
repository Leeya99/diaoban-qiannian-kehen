// 制版格栅掩码的紧凑编码（8.3 版 / step-7）
// 打空阶段的「已凿去」与「误伤字身」两套 4px 格栅掩码，编码进 carve 结果里随存档一起保存，
// 供印品合成还原：未凿净的空白会糊墨，误伤的字身会缺笔。
// 每格 2 bit：bit0 = 已凿去（cleared），bit1 = 误伤（damaged）；低位在前，按行优先顺序打包。
// 自带 base64 编解码（不依赖 btoa / Buffer），浏览器与 Node（check:data）通用。

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const B64_INV = (() => {
  const t = new Int16Array(128).fill(-1)
  for (let i = 0; i < B64.length; i += 1) t[B64.charCodeAt(i)] = i
  return t
})()

function encodeBase64(bytes) {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0
    out += B64[b0 >> 2]
    out += B64[((b0 & 3) << 4) | (b1 >> 4)]
    if (i + 1 < bytes.length) out += B64[((b1 & 15) << 2) | (b2 >> 6)]
    if (i + 2 < bytes.length) out += B64[b2 & 63]
  }
  return out
}

function decodeBase64(str) {
  const clean = String(str || '').replace(/[^A-Za-z0-9+/]/g, '')
  const len = Math.floor((clean.length * 3) / 4)
  const bytes = new Uint8Array(len)
  let p = 0
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = B64_INV[clean.charCodeAt(i)] ?? 0
    const c1 = B64_INV[clean.charCodeAt(i + 1)] ?? 0
    const c2 = i + 2 < clean.length ? B64_INV[clean.charCodeAt(i + 2)] ?? 0 : 0
    const c3 = i + 3 < clean.length ? B64_INV[clean.charCodeAt(i + 3)] ?? 0 : 0
    bytes[p++] = (c0 << 2) | (c1 >> 4)
    if (i + 2 < clean.length) bytes[p++] = ((c1 & 15) << 4) | (c2 >> 2)
    if (i + 3 < clean.length) bytes[p++] = ((c2 & 3) << 6) | c3
  }
  return bytes.subarray(0, p)
}

// cleared / damaged：Uint8Array(GRID_W * GRID_H)，0/1 标记 → base64 字符串
export function packMask(cleared, damaged, n = cleared.length) {
  const cells = Math.max(0, Math.min(n, cleared.length, damaged.length))
  const bytes = new Uint8Array(Math.ceil(cells / 4))
  for (let i = 0; i < cells; i += 1) {
    const flags = (cleared[i] ? 1 : 0) | (damaged[i] ? 2 : 0)
    if (!flags) continue
    bytes[i >> 2] |= flags << ((i & 3) * 2)
  }
  return encodeBase64(bytes)
}

// base64 → { cleared: Uint8Array(n), damaged: Uint8Array(n) }；损坏输入返回全 0（按未凿、未伤处理）
export function unpackMask(str, n) {
  const cleared = new Uint8Array(n)
  const damaged = new Uint8Array(n)
  let bytes
  try {
    bytes = decodeBase64(str)
  } catch {
    return { cleared, damaged }
  }
  for (let i = 0; i < n; i += 1) {
    const byte = bytes[i >> 2] ?? 0
    const flags = (byte >> ((i & 3) * 2)) & 3
    if (flags & 1) cleared[i] = 1
    if (flags & 2) damaged[i] = 1
  }
  return { cleared, damaged }
}
