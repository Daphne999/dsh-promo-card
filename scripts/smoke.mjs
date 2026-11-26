/**
 * Scenario smoke: build a real promo kit for the plugin shipped on 2026-11-23
 * and write the cover next to this round's evidence.
 * Run: node scripts/smoke.mjs [outDir]
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { buildPromo } from '../lib/promo.mjs'

const outDir = process.argv[2] || 'D:/ds工作区/_daily/out/round-2026-11-26'
const kit = buildPromo({
  name: 'dsh-market-census',
  tagline: '离线插件市场普查：数竞品、查重、看新增',
  bullets: ['类别/关键词统计', '竞品检索（名称+中英描述）', '近重复打分 taken/crowded/clear'],
  proof: ['node --test 8/8', '真快照 12,763 条', 'claim 10/10'],
  pain: '写插件前不知道这个方向有多少人做过，只能手写脚本一个个数。',
  repo: 'https://github.com/Daphne999/dsh-market-census',
  version: '0.1.0',
  tags: ['#DSH插件', '#插件开发'],
  boundary: '不联网、不调模型；快照要外部喂。',
  now: new Date('2026-11-26T12:00:00Z'),
})

assert.ok([...kit.title].length <= 20)
assert.ok(kit.body.includes('dsh plugin --profile desktop add'))
assert.ok(kit.coverHtml.includes('width:1080px'))
assert.ok(kit.coverHtml.includes('dsh-market-census'))

fs.mkdirSync(outDir, { recursive: true })
const coverPath = path.join(outDir, 'promo-cover-market-census.html')
fs.writeFileSync(coverPath, kit.coverHtml, 'utf8')
console.log(`title: ${kit.title}`)
console.log(`body chars: ${kit.body.length}, hashtags: ${kit.hashtags}`)
console.log(`cover: ${coverPath} (${kit.coverHtml.length} chars)`)
console.log('smoke: PASS')
