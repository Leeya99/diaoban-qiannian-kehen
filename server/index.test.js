// 服务端离线测试（node --test）：不连真实 DeepSeek，用注入的 fetchImpl 验证接口行为
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { createApp, sanitizePayload, buildMessages, RATE_LIMIT } from './index.js'

const VALID = {
  lang: 'zh',
  material: { wood: 'pear', dried: true },
  draft: { text: '雕版印刷', font: 'song' },
  carve: { cleanRate: 100, damageRate: 0, timeSpent: 186 },
  print: { evenness: 100, offset: 0.9, rubs: 15, tear: false },
  total: 83,
}

function listen(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      resolve({ server, base: `http://127.0.0.1:${port}` })
    })
  })
}

async function post(base, body, headers = {}) {
  const res = await fetch(`${base}/api/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  let json = null
  try {
    json = await res.json()
  } catch {
    json = null
  }
  return { status: res.status, json, headers: res.headers }
}

const okFetch = (reply = '师傅说：“木料干得透，刻净率满分，难得。”') => async () => ({
  ok: true,
  status: 200,
  async json() {
    return { choices: [{ message: { content: reply } }] }
  },
})

test('sanitizePayload：合法请求通过并夹紧数值', () => {
  const p = sanitizePayload(VALID)
  assert.deepEqual(p, VALID)
  const clamped = sanitizePayload({ ...VALID, total: 300, print: { ...VALID.print, rubs: -3, offset: 250 } })
  assert.equal(clamped.total, 100)
  assert.equal(clamped.print.rubs, 0)
  assert.equal(clamped.print.offset, 100)
})

test('sanitizePayload：非法结构 / 超长文字 / 控制字符被拒或清洗', () => {
  assert.equal(sanitizePayload(null), null)
  assert.equal(sanitizePayload({}), null)
  assert.equal(sanitizePayload({ ...VALID, material: null }), null)
  assert.equal(sanitizePayload({ ...VALID, draft: { text: '一'.repeat(25), font: 'song' } }), null)
  assert.equal(sanitizePayload({ ...VALID, material: { wood: '<script>', dried: true } }), null)
  assert.equal(sanitizePayload({ ...VALID, total: 'abc' }), null)
  const cleaned = sanitizePayload({ ...VALID, draft: { text: ' 雕\n版印\u0007刷 ', font: 'song' } })
  assert.equal(cleaned.draft.text, '雕版印刷')
})

test('buildMessages：中文老师傅人设 + 读数', () => {
  const msgs = buildMessages(sanitizePayload(VALID))
  assert.equal(msgs.length, 2)
  assert.match(msgs[0].content, /老刻工师傅/)
  assert.match(msgs[0].content, /80～150 字/)
  assert.match(msgs[1].content, /梨木/)
  assert.match(msgs[1].content, /刻净率 100%/)
  assert.match(msgs[1].content, /擦印 15 圈（合适）/)
  assert.match(msgs[1].content, /83 \/ 100/)
})

test('buildMessages：英文同样人设、保留中文行话', () => {
  const msgs = buildMessages(sanitizePayload({ ...VALID, lang: 'en', print: { ...VALID.print, tear: true } }))
  assert.match(msgs[0].content, /old master carver/)
  assert.match(msgs[0].content, /at most 90 words/)
  assert.match(msgs[0].content, /刷墨/)
  assert.match(msgs[1].content, /pear wood/)
  assert.match(msgs[1].content, /lifted too fast and torn/)
})

test('GET /api/health：不泄露 Key，只说明是否已配置', async () => {
  const a = await listen(createApp({ apiKey: '' }))
  const b = await listen(createApp({ apiKey: 'unit-test-key-1' }))
  try {
    const ra = await (await fetch(`${a.base}/api/health`)).json()
    const rb = await (await fetch(`${b.base}/api/health`)).json()
    assert.deepEqual(ra, { ok: true, configured: false })
    assert.deepEqual(rb, { ok: true, configured: true })
    assert.ok(!JSON.stringify(rb).includes('unit-test-key-1'))
  } finally {
    a.server.close()
    b.server.close()
  }
})

test('无 Key：返回 503 not_configured（前端据此降级）', async () => {
  const { server, base } = await listen(createApp({ apiKey: '' }))
  try {
    const r = await post(base, VALID)
    assert.equal(r.status, 503)
    assert.deepEqual(r.json, { error: 'not_configured' })
  } finally {
    server.close()
  }
})

test('有 Key（注入假上游）：返回点评并清理开场标签与引号', async () => {
  let called = null
  const fake = async (url, init) => {
    called = { url, init, body: JSON.parse(init.body) }
    return okFetch()()
  }
  const { server, base } = await listen(createApp({ apiKey: 'unit-test-key-2', fetchImpl: fake }))
  try {
    const r = await post(base, VALID)
    assert.equal(r.status, 200)
    assert.equal(r.json.cached, false)
    assert.equal(r.json.comment, '木料干得透，刻净率满分，难得。')
    assert.equal(called.url, 'https://api.deepseek.com/chat/completions')
    assert.equal(called.init.headers.Authorization, 'Bearer unit-test-key-2')
    assert.equal(called.body.model, 'deepseek-chat')
    assert.equal(called.body.stream, false)
    assert.equal(called.body.messages[0].role, 'system')
    // 响应里绝不出现 Key
    assert.ok(!JSON.stringify(r.json).includes('unit-test-key-2'))
  } finally {
    server.close()
  }
})

test('上游报错 / 空内容 / 超时 → 结构化失败且不泄露细节', async () => {
  const cases = [
    [async () => ({ ok: false, status: 500, async json() { return {} } }), 502, 'upstream_error'],
    [async () => ({ ok: true, status: 200, async json() { return { choices: [] } } }), 502, 'upstream_empty'],
    [
      async (url, init) =>
        new Promise((resolve, reject) => {
          init.signal.addEventListener('abort', () => {
            const e = new Error('aborted')
            e.name = 'AbortError'
            reject(e)
          })
        }),
      504,
      'timeout',
    ],
    [async () => { throw new Error('ECONNREFUSED unit-test-key-3') }, 502, 'upstream_error'],
  ]
  for (const [fetchImpl, status, error] of cases) {
    const { server, base } = await listen(createApp({ apiKey: 'unit-test-key-3', fetchImpl, timeoutMs: 60 }))
    try {
      const r = await post(base, VALID)
      assert.equal(r.status, status)
      assert.deepEqual(r.json, { error })
      assert.ok(!JSON.stringify(r.json).includes('unit-test-key-3'))
    } finally {
      server.close()
    }
  }
})

test('限流：同 IP 每分钟 5 次，第 6 次 429', async () => {
  let n = 0
  let clock = 1_000_000
  const { server, base } = await listen(
    createApp({
      apiKey: 'unit-test-key-4',
      fetchImpl: async () => {
        n += 1
        return okFetch(`第${n}次点评，木料尚可。`)()
      },
      now: () => clock,
    })
  )
  try {
    for (let i = 1; i <= RATE_LIMIT.max; i += 1) {
      const r = await post(base, VALID)
      assert.equal(r.status, 200, `第 ${i} 次应成功`)
    }
    const sixth = await post(base, VALID)
    assert.equal(sixth.status, 429)
    assert.equal(sixth.json.error, 'rate_limited')
    assert.ok(Number(sixth.headers.get('retry-after')) >= 1)
    // 过了窗口重新计数
    clock += RATE_LIMIT.windowMs + 1
    const after = await post(base, VALID)
    assert.equal(after.status, 200)
  } finally {
    server.close()
  }
})

test('非法 JSON / 非法结构 → 400；CORS 只放行白名单', async () => {
  const { server, base } = await listen(
    createApp({ apiKey: '', allowedOrigin: 'http://localhost:5173, http://127.0.0.1:4173' })
  )
  try {
    const bad = await post(base, '{bad json')
    assert.equal(bad.status, 400)
    assert.equal(bad.json.error, 'bad_json')
    const wrong = await post(base, { ...VALID, material: {} })
    assert.equal(wrong.status, 400)
    assert.equal(wrong.json.error, 'bad_request')
    const ok = await post(base, VALID, { Origin: 'http://localhost:5173' })
    assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:5173')
    const evil = await post(base, VALID, { Origin: 'https://evil.example' })
    assert.equal(evil.headers.get('access-control-allow-origin'), null)
  } finally {
    server.close()
  }
})

test('未知路径 → 404 JSON', async () => {
  const { server, base } = await listen(createApp({ apiKey: '' }))
  try {
    const r = await fetch(`${base}/api/nope`)
    assert.equal(r.status, 404)
    assert.deepEqual(await r.json(), { error: 'not_found' })
  } finally {
    server.close()
  }
})
