/**
 * node:test suite for dsh-promo-card.
 * Run: node --test --test-isolation=none test/*.test.mjs
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { buildPromo, escapeHtml, renderCover, today } from '../lib/promo.mjs'
import { apply, makeTools } from '../lib/index.js'

test('buildPromo produces a short title, body and hashtags', () => {
  const kit = buildPromo({
    name: 'dsh-market-census',
    tagline: '离线插件市场普查：数竞品、查重、看新增',
    bullets: ['类别/关键词统计', '竞品检索', '近重复打分'],
    proof: ['8/8 测试', '真快照 13,136 条'],
    repo: 'https://github.com/Daphne999/dsh-market-census',
    version: '0.1.0',
    now: new Date('2026-11-26T12:00:00Z'),
  })
  assert.ok([...kit.title].length <= 20, `title too long: ${kit.title}`)
  assert.match(kit.body, /dsh-market-census/)
  assert.match(kit.body, /dsh plugin --profile desktop add https:\/\/github\.com\/Daphne999\/dsh-market-census/)
  for (const bullet of ['类别/关键词统计', '竞品检索', '近重复打分']) assert.ok(kit.body.includes(bullet))
  assert.ok(kit.body.includes('边界：'))
  assert.ok(kit.hashtags.includes('#DeepSeekHarness'))
  assert.equal(kit.date, '2026-11-26')
})

test('hashtags are deduped, prefixed and capped', () => {
  const kit = buildPromo({ name: 'x', tags: ['#A', 'B', 'A', 'C', 'D', 'E', 'F'] })
  const tags = kit.hashtags.split(' ')
  assert.ok(tags.length <= 6)
  assert.equal(tags.filter((t) => t === '#A').length, 1)
  assert.ok(tags.every((t) => t.startsWith('#')))
})

test('renderCover is a self-contained 1080x1440 page and escapes HTML', () => {
  const html = renderCover({
    name: '<script>alert(1)</script>',
    tagline: 'a & b',
    bullets: ['x < y'],
    tags: ['#安全'],
    date: '2026-11-26',
  })
  assert.match(html, /^<!doctype html>/i)
  assert.ok(html.includes('width:1080px'))
  assert.ok(html.includes('height:1440px'))
  assert.ok(!html.includes('<script>alert(1)</script>'))
  assert.ok(html.includes('&lt;script&gt;'))
  assert.ok(html.includes('a &amp; b'))
})

test('escapeHtml covers all five characters', () => {
  assert.equal(escapeHtml(`&<>"'`), '&amp;&lt;&gt;&quot;&#39;')
})

test('today() uses Beijing date', () => {
  assert.equal(today(new Date('2026-11-26T00:30:00+08:00')), '2026-11-26')
  assert.equal(today(new Date('2026-11-26T16:30:00Z')), '2026-11-27')
})

test('tools expose promo_build/promo_cover and save files', async () => {
  const tools = makeTools()
  assert.deepEqual(tools.map((t) => t.name), ['promo_build', 'promo_cover'])
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'promo-'))
  const coverPath = path.join(dir, 'cover.html')
  const out = await tools[1].execute({ name: 'dsh-x', tagline: 'hello', save: coverPath })
  assert.equal(out.path, coverPath)
  assert.ok(fs.existsSync(coverPath))
  assert.ok(fs.readFileSync(coverPath, 'utf8').includes('dsh-x'))
  fs.rmSync(dir, { recursive: true, force: true })
})

test('buildPromo tool returns no nulls and registers through apply', async () => {
  const [build] = makeTools()
  const out = await build.execute({ name: 'dsh-y', tagline: 't', bullets: ['b1'], repo: 'owner/repo' })
  for (const key of ['ok', 'report', 'title', 'body', 'hashtags', 'cover', 'path']) {
    assert.ok(key in out, `missing ${key}`)
    assert.notEqual(out[key], null, `${key} must not be null`)
  }
  assert.match(out.report, /标题：/)
  const registered = []
  await apply({ get: (k) => (k === 'tools' ? { register: (t) => registered.push(t.name) } : undefined) })
  assert.deepEqual(registered, ['promo_build', 'promo_cover'])
})
