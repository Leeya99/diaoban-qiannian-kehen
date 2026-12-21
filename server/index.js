// 雕版 · 千年刻痕 —— AI 师傅点评接口（design.md 第八节 / step-8）
// 单文件 Express 服务：
//   POST /api/comment  接收成果页四项读数 → 转发 DeepSeek chat/completions → 返回老师傅口吻点评
//   GET  /api/health   健康检查（只说明是否已配置 Key，不泄露任何密钥）
// 约定：无 Key / 上游报错 / 超时 / 触发限流，一律返回结构化失败（{ error }），前端静默降级为内置文案。
// 安全：DEEPSEEK_API_KEY 只从环境变量（或本目录 server/.env，已被 .gitignore 忽略）读取，绝不写进响应或日志。

import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))

// 极简 .env 读取（不引入 dotenv）：仅补齐未设置的变量，不覆盖服务器已注入的环境变量
function loadDotEnv(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8')
    raw.split(/\r?\n/).forEach((line) => {
      const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line)
      if (!m || line.trim().startsWith('#')) return
      const key = m[1]
      let val = m[2]
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1)
      }
      if (!(key in process.env)) process.env[key] = val
    })
  } catch {
    // 没有 .env 是常态（无 Key 时前端自动降级）
  }
}

export const RATE_LIMIT = { windowMs: 60_000, max: 5 }
export const UPSTREAM_TIMEOUT_MS = 8000
const MAX_TEXT = 24
const MAX_COMMENT = 600

const WOODS = {
  pear: { zh: '梨木', en: 'pear wood' },
  jujube: { zh: '枣木', en: 'jujube wood' },
  boxwood: { zh: '黄杨木', en: 'boxwood' },
  catalpa: { zh: '梓木', en: 'catalpa wood' },
  ginkgo: { zh: '银杏木', en: 'ginkgo wood' },
}
const FONTS = {
  song: { zh: '宋体', en: 'Song style' },
  kai: { zh: '楷体', en: 'Kai style' },
  fang: { zh: '仿宋', en: 'Fangsong style' },
  lishu: { zh: '隶书', en: 'clerical script' },
  xing: { zh: '行书', en: 'running script' },
  cao: { zh: '草书', en: 'cursive script' },
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const clampNum = (v, min, max) => {
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n)) return null
  return Math.min(max, Math.max(min, n))
}
const round1 = (v) => Math.round(v * 10) / 10

// 请求体校验与白名单化：只保留需要的字段并夹紧取值范围；结构不合法返回 null（→ 400）
export function sanitizePayload(body) {
  if (!isObj(body)) return null
  const m = body.material
  const d = body.draft
  const c = body.carve
  const p = body.print
  if (!isObj(m) || !isObj(d) || !isObj(c) || !isObj(p)) return null

  const wood = typeof m.wood === 'string' ? m.wood.slice(0, 16) : ''
  const dried = m.dried === true
  if (!wood || !/^[a-z0-9_-]+$/i.test(wood)) return null

  if (typeof d.text !== 'string') return null
  const text = d.text.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  if (!text || Array.from(text).length > MAX_TEXT) return null
  const font = typeof d.font === 'string' ? d.font.slice(0, 16) : 'song'

  const cleanRate = clampNum(c.cleanRate, 0, 100)
  const damageRate = clampNum(c.damageRate, 0, 100)
  if (cleanRate == null || damageRate == null) return null
  const timeSpent = clampNum(c.timeSpent ?? 0, 0, 86400) ?? 0

  const evenness = clampNum(p.evenness, 0, 100)
  const offset = clampNum(p.offset, 0, 100)
  const rubs = clampNum(p.rubs, 0, 999)
  if (evenness == null || offset == null || rubs == null) return null

  const total = clampNum(body.total, 0, 100)
  if (total == null) return null

  return {
    lang: body.lang === 'en' ? 'en' : 'zh',
    material: { wood, dried },
    draft: { text, font },
    carve: { cleanRate: round1(cleanRate), damageRate: round1(damageRate), timeSpent: Math.round(timeSpent) },
    print: { evenness: round1(evenness), offset: round1(offset), rubs: Math.round(rubs), tear: p.tear === true },
    total: Math.round(total),
  }
}

// 系统提示词：扬州雕版刻印社老师傅（中 / 英两版，同一人设）
export function systemPrompt(lang) {
  if (lang === 'en') {
    return [
      'You are an old master carver and printer at a Yangzhou woodblock printing workshop, with more than forty years at the trade: choosing wood, drafting the text, carving the block, inking, laying the paper, rubbing and lifting prints.',
      'A younger apprentice shows you the readings from their four steps. Give your comment in English as if speaking face to face.',
      'Rules:',
      '1. Plain, spoken English; at most 90 words; one paragraph.',
      '2. First name specifically what they did well (cite one or two numbers or details), then point out the single thing most worth improving and how to fix it next time. If all four steps are strong, warn about the step most likely to slip once confidence grows.',
      '3. Keep one Chinese workshop term in Chinese characters with a brief English gloss, e.g. 刷墨 (inking the block).',
      '4. Down-to-earth tone; no hype, no words like "perfect" or "masterpiece"; do not invent facts beyond the readings.',
      '5. Output only the comment itself — no heading, no list, no emoji, no "Master says:" prefix.',
    ].join('\n')
  }
  return [
    '你是扬州一家雕版刻印社的老刻工师傅，做雕版印刷四十多年：选木、写样、刻版、刷墨、覆纸、擦印、揭纸，样样亲手做过。',
    '现在一位来学手艺的后生把自己的工序读数交给你看，请你当面点评他的功夫。',
    '要求：',
    '1. 用中文写，一段话，80～150 字，口语，像老师傅当面说话。',
    '2. 先具体肯定他做得好的地方（引用读数里的一两个数字或细节），再指出一处最值得改进的问题，并告诉他下回怎么改；如果他四道都做得扎实，就提醒他哪一处最容易在熟了以后走样。',
    '3. 语气实在，不夸张，不说“完美”“大师”“天才”这类捧场话；不编造读数以外的事实。',
    '4. 只输出点评正文，不要标题、列表、表情，也不要“师傅说：”之类的开场标签。',
  ].join('\n')
}

// 把读数写成给模型的用户消息（只给数字与事实，不喂任何用户自由文本以外的内容）
export function userPrompt(p) {
  const zh = p.lang !== 'en'
  const wood = (WOODS[p.material.wood] || { zh: p.material.wood, en: p.material.wood })[zh ? 'zh' : 'en']
  const font = (FONTS[p.draft.font] || { zh: p.draft.font, en: p.draft.font })[zh ? 'zh' : 'en']
  const rubs = p.print.rubs
  const rubNote = zh
    ? rubs < 8
      ? '偏少，墨吃不透'
      : rubs <= 20
        ? '合适'
        : rubs <= 35
          ? '偏多'
          : '过多，易损纸'
    : rubs < 8
      ? 'too few, ink will not strike through'
      : rubs <= 20
        ? 'just right'
        : rubs <= 35
          ? 'too many'
          : 'far too many, risks tearing the paper'
  if (zh) {
    return [
      '学徒的工序读数：',
      `- 选材：${wood}，${p.material.dried ? '木料已干燥' : '木料未充分干燥'}`,
      `- 写样：字样「${p.draft.text}」，字体 ${font}`,
      `- 制版：刻净率 ${p.carve.cleanRate}%，误伤率 ${p.carve.damageRate}%，用时 ${p.carve.timeSpent} 秒`,
      `- 印刷：刷墨均匀度 ${p.print.evenness}%，覆纸对齐偏移 ${p.print.offset}%，擦印 ${rubs} 圈（${rubNote}），揭纸${p.print.tear ? '过快，纸面有撕裂' : '平缓'}`,
      `- 综合评分：${p.total} / 100`,
    ].join('\n')
  }
  return [
    'The apprentice’s readings:',
    `- Material: ${wood}, ${p.material.dried ? 'well seasoned' : 'not fully seasoned'}`,
    `- Draft: the text “${p.draft.text}” in ${font}`,
    `- Carving: clean carving ${p.carve.cleanRate}%, accidental damage ${p.carve.damageRate}%, time ${p.carve.timeSpent} s`,
    `- Printing: inking evenness ${p.print.evenness}%, sheet alignment offset ${p.print.offset}%, rubbing ${rubs} circles (${rubNote}), paper ${p.print.tear ? 'lifted too fast and torn' : 'lifted gently'}`,
    `- Overall score: ${p.total} / 100`,
  ].join('\n')
}

export function buildMessages(p) {
  return [
    { role: 'system', content: systemPrompt(p.lang) },
    { role: 'user', content: userPrompt(p) },
  ]
}

function tidyComment(text) {
  let s = String(text).replace(/\r\n/g, '\n').trim()
  // 去掉模型偶尔自加的开场标签与包裹引号
  s = s.replace(/^(师傅说|老师傅说|点评|Master says|Master's comment)[:：]\s*/i, '')
  if ((s.startsWith('“') && s.endsWith('”')) || (s.startsWith('"') && s.endsWith('"'))) s = s.slice(1, -1).trim()
  s = s.replace(/\n{3,}/g, '\n\n')
  if (Array.from(s).length > MAX_COMMENT) s = Array.from(s).slice(0, MAX_COMMENT).join('')
  return s
}

// 用注入的 fetch / 时钟构造应用（便于离线测试；线上用默认参数）
export function createApp(options = {}) {
  const apiKey = options.apiKey !== undefined ? options.apiKey : process.env.DEEPSEEK_API_KEY || ''
  const apiUrl = options.apiUrl || process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions'
  const model = options.model || process.env.DEEPSEEK_MODEL || 'deepseek-chat'
  const allowed = new Set(
    String(options.allowedOrigin !== undefined ? options.allowedOrigin : process.env.ALLOWED_ORIGIN || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  )
  const fetchImpl = options.fetchImpl || globalThis.fetch
  const now = options.now || (() => Date.now())
  const timeoutMs = options.timeoutMs || UPSTREAM_TIMEOUT_MS
  const rateMax = options.rateMax || RATE_LIMIT.max
  const rateWindow = options.rateWindowMs || RATE_LIMIT.windowMs
  const hits = new Map() // ip → { count, resetAt }

  const app = express()
  app.disable('x-powered-by')
  if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)

  // CORS：只给白名单里的来源发允许头（同源请求无需 CORS）
  app.use((req, res, next) => {
    const origin = req.headers.origin
    if (origin && allowed.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Vary', 'Origin')
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      res.setHeader('Access-Control-Max-Age', '600')
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end()
      return
    }
    next()
  })

  app.use(express.json({ limit: '8kb' }))

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, configured: Boolean(apiKey) })
  })

  // 同 IP 每分钟最多 5 次（滑动窗口简化为固定窗口）
  function rateCheck(ip) {
    const t = now()
    const rec = hits.get(ip)
    if (!rec || t >= rec.resetAt) {
      hits.set(ip, { count: 1, resetAt: t + rateWindow })
      if (hits.size > 5000) {
        for (const [k, v] of hits) if (t >= v.resetAt) hits.delete(k)
      }
      return { ok: true }
    }
    rec.count += 1
    if (rec.count > rateMax) return { ok: false, retryAfter: Math.max(1, Math.ceil((rec.resetAt - t) / 1000)) }
    return { ok: true }
  }

  app.post('/api/comment', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    const ip = req.ip || req.socket?.remoteAddress || 'unknown'
    const gate = rateCheck(ip)
    if (!gate.ok) {
      res.setHeader('Retry-After', String(gate.retryAfter))
      res.status(429).json({ error: 'rate_limited', retryAfter: gate.retryAfter })
      return
    }
    // 请求体解析失败（非法 JSON）由 express.json 抛出；这里兜底交给错误中间件
    const payload = sanitizePayload(req.body)
    if (!payload) {
      res.status(400).json({ error: 'bad_request' })
      return
    }
    if (!apiKey) {
      res.status(503).json({ error: 'not_configured' })
      return
    }
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), timeoutMs)
    try {
      const upstream = await fetchImpl(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          messages: buildMessages(payload),
          temperature: 0.8,
          max_tokens: 400,
          stream: false,
        }),
        signal: ctrl.signal,
      })
      if (!upstream.ok) {
        console.error(`[comment] upstream status ${upstream.status}`)
        res.status(502).json({ error: 'upstream_error' })
        return
      }
      const data = await upstream.json()
      const raw = data?.choices?.[0]?.message?.content
      const comment = typeof raw === 'string' ? tidyComment(raw) : ''
      if (!comment) {
        res.status(502).json({ error: 'upstream_empty' })
        return
      }
      res.json({ comment, cached: false })
    } catch (err) {
      if (err?.name === 'AbortError') {
        res.status(504).json({ error: 'timeout' })
      } else {
        console.error(`[comment] upstream failure: ${err?.name || 'error'}`)
        res.status(502).json({ error: 'upstream_error' })
      }
    } finally {
      clearTimeout(timer)
    }
  })

  // 兜底：JSON 解析失败 → 400；其它未捕获错误 → 500（不回传堆栈 / 密钥）
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
      res.status(400).json({ error: 'bad_json' })
      return
    }
    if (err?.type === 'entity.too.large') {
      res.status(413).json({ error: 'too_large' })
      return
    }
    console.error(`[comment] server error: ${err?.name || 'error'}`)
    res.status(500).json({ error: 'server_error' })
  })

  app.use((req, res) => {
    res.status(404).json({ error: 'not_found' })
  })

  return app
}

// 直接运行 `node server/index.js` 时启动监听；pm2 fork 守护时 argv[1] 会被换成 pm2 的 ProcessContainerFork.js，故以 pm_id 识别
const isDirectRun = !!process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
const isMain = isDirectRun || process.env.pm_id !== undefined
if (isMain) {
  loadDotEnv(path.join(HERE, '.env'))
  const app = createApp()
  const port = Number(process.env.PORT) || 3001
  app.listen(port, '127.0.0.1', () => {
    console.log(`[diaoban-api] listening on http://127.0.0.1:${port} (key ${process.env.DEEPSEEK_API_KEY ? 'configured' : 'not configured'})`)
  })
}
