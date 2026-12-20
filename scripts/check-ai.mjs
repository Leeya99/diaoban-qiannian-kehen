// 前端 AI 点评客户端离线检查（npm run check:ai）：不联网，注入假 fetch 验证超时 / 失败 / 成功
import assert from 'node:assert/strict'
import { AI_TIMEOUT_MS, aiConfig, buildCommentPayload, requestComment } from '../src/utils/aiComment.js'

let passed = 0
const ok = (name, fn) => {
  fn()
  passed += 1
}

// —— aiConfig：部署形态判定 ——
ok('同源默认', () => {
  assert.deepEqual(aiConfig({ base: '', protocol: 'http:' }), { enabled: true, base: '', reason: null })
})
ok('纯静态 off', () => {
  assert.equal(aiConfig({ base: 'off', protocol: 'https:' }).enabled, false)
  assert.equal(aiConfig({ base: 'off', protocol: 'https:' }).reason, 'static')
})
ok('https 页面 + http 接口 → 混合内容置灰', () => {
  const c = aiConfig({ base: 'http://1.2.3.4:3001', protocol: 'https:' })
  assert.equal(c.enabled, false)
  assert.equal(c.reason, 'mixed')
})
ok('http 页面 + http 接口 → 可用且去掉尾斜杠', () => {
  const c = aiConfig({ base: 'http://127.0.0.1:3001/', protocol: 'http:' })
  assert.deepEqual(c, { enabled: true, base: 'http://127.0.0.1:3001', reason: null })
})

// —— buildCommentPayload：四项读数换算成百分数（对齐 design.md 8.1） ——
const state = {
  material: { wood: 'pear', dried: true },
  draft: { text: '雕版印刷', font: 'song' },
  carve: { cleanRate: 1, damageRate: 0, timeSpent: 186.4 },
  print: { evenness: 1, offset: 0.0093, rubs: 15, tear: false },
  total: 83,
}
ok('payload 中文字段', () => {
  const p = buildCommentPayload(state, 'zh')
  assert.deepEqual(p, {
    lang: 'zh',
    material: { wood: 'pear', dried: true },
    draft: { text: '雕版印刷', font: 'song' },
    carve: { cleanRate: 100, damageRate: 0, timeSpent: 186 },
    print: { evenness: 100, offset: 0.9, rubs: 15, tear: false },
    total: 83,
  })
})
ok('payload 英文 + 越界夹紧', () => {
  const p = buildCommentPayload(
    {
      ...state,
      print: { evenness: 1.4, offset: -1, rubs: 15.6, tear: true },
      carve: { cleanRate: 0.936, damageRate: 0.074, timeSpent: -5 },
    },
    'en'
  )
  assert.equal(p.lang, 'en')
  assert.equal(p.print.evenness, 100)
  assert.equal(p.print.offset, 0)
  assert.equal(p.print.rubs, 16)
  assert.equal(p.print.tear, true)
  assert.equal(p.carve.cleanRate, 93.6)
  assert.equal(p.carve.damageRate, 7.4)
  assert.equal(p.carve.timeSpent, 0)
})
ok('缺步数据 → null', () => {
  assert.equal(buildCommentPayload({ ...state, print: null }, 'zh'), null)
  assert.equal(buildCommentPayload(null, 'zh'), null)
})

// —— requestComment：成功 / 服务端错误 / 网络错误 / 超时 / 静态禁用 ——
const tick = () => new Promise((r) => setTimeout(r, 0))

async function run() {
  // 成功
  {
    let seen = null
    const res = await requestComment(buildCommentPayload(state, 'zh'), {
      config: { enabled: true, base: '', reason: null },
      fetchImpl: async (url, init) => {
        seen = { url, init }
        return { ok: true, status: 200, async json() { return { comment: '  刻得稳，墨再匀些。  ', cached: false } } }
      },
    })
    assert.equal(seen.url, '/api/comment')
    assert.equal(seen.init.method, 'POST')
    assert.equal(JSON.parse(seen.init.body).total, 83)
    assert.deepEqual(res, { comment: '刻得稳，墨再匀些。', cached: false })
    passed += 1
  }
  // 服务端结构化失败（503 not_configured / 429）
  for (const [status, code] of [[503, 'not_configured'], [429, 'rate_limited'], [504, 'timeout']]) {
    let caught = null
    try {
      await requestComment(buildCommentPayload(state, 'zh'), {
        config: { enabled: true, base: '', reason: null },
        fetchImpl: async () => ({ ok: false, status, async json() { return { error: code } } }),
      })
    } catch (e) {
      caught = e
    }
    assert.ok(caught, `HTTP ${status} 应抛错`)
    assert.equal(caught.code, code)
    assert.equal(caught.status, status)
    passed += 1
  }
  // 非 JSON 响应 / 空点评 → 抛错
  {
    let caught = null
    try {
      await requestComment(buildCommentPayload(state, 'zh'), {
        config: { enabled: true, base: '', reason: null },
        fetchImpl: async () => ({ ok: true, status: 200, async json() { return {} } }),
      })
    } catch (e) {
      caught = e
    }
    assert.equal(caught.code, 'empty')
    passed += 1
  }
  // 网络错误
  {
    let caught = null
    try {
      await requestComment(buildCommentPayload(state, 'zh'), {
        config: { enabled: true, base: '', reason: null },
        fetchImpl: async () => {
          throw new TypeError('Failed to fetch')
        },
      })
    } catch (e) {
      caught = e
    }
    assert.ok(caught)
    passed += 1
  }
  // 超时（AbortController 中止 → code = timeout）
  {
    assert.equal(AI_TIMEOUT_MS, 8000)
    const started = Date.now()
    let caught = null
    try {
      await requestComment(buildCommentPayload(state, 'zh'), {
        config: { enabled: true, base: '', reason: null },
        timeoutMs: 40,
        fetchImpl: (url, init) =>
          new Promise((resolve, reject) => {
            init.signal.addEventListener('abort', () => {
              const e = new Error('aborted')
              e.name = 'AbortError'
              reject(e)
            })
          }),
      })
    } catch (e) {
      caught = e
    }
    assert.equal(caught.code, 'timeout')
    assert.ok(Date.now() - started < 1000)
    passed += 1
  }
  // 静态部署禁用：不发请求
  {
    let called = false
    let caught = null
    try {
      await requestComment(buildCommentPayload(state, 'zh'), {
        config: aiConfig({ base: 'off', protocol: 'https:' }),
        fetchImpl: async () => {
          called = true
          return { ok: true, json: async () => ({ comment: 'x' }) }
        },
      })
    } catch (e) {
      caught = e
    }
    assert.equal(caught.code, 'static')
    assert.equal(called, false)
    passed += 1
  }

  // 假 verify：数字计数
  await tick()
  assert.ok(passed >= 15)
  console.log(`AI 点评客户端检查通过：${passed} 项（配置判定、请求体换算、成功 / 服务端错误 / 网络错误 / 超时 / 静态禁用）`)
}

run().catch((e) => {
  console.error('check-ai 失败：', e)
  process.exit(1)
})
