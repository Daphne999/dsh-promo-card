/**
 * dsh-promo-card —— 插件发布 → 推广套件（离线、确定性、零依赖）。
 *
 * 两个工具：
 *   promo_build  标题 + 文案 + 话题标签 + 1080x1440 HTML 封面（可落盘）
 *   promo_cover  只出封面 HTML（可落盘）
 *
 * 不调模型、不联网、不生成位图；封面是自包含 HTML，浏览器打开后导出 PNG。
 */
import fs from 'node:fs'
import path from 'node:path'
import { buildPromo, renderCover, today } from './promo.mjs'

export const name = 'dsh-promo-card'
export const inject = ['tools']

const saveFile = (filePath, html) => {
  const target = path.resolve(String(filePath))
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, html, 'utf8')
  return target
}

export function makeTools() {
  const params = {
    name: { type: 'string', description: 'Plugin name, e.g. dsh-market-census.' },
    tagline: { type: 'string', description: 'One-line description in plain language.' },
    bullets: { type: 'array', items: { type: 'string' }, description: '1-5 concrete things it does.' },
    proof: { type: 'array', items: { type: 'string' }, description: '0-3 measured facts, e.g. "8/8 tests".' },
    pain: { type: 'string', description: 'Optional one-line problem statement.' },
    repo: { type: 'string', description: 'GitHub repo (owner/name or URL) for the install command.' },
    version: { type: 'string', description: 'Optional version label, e.g. 0.1.0.' },
    tags: { type: 'array', items: { type: 'string' }, description: 'Optional extra hashtags.' },
    boundary: { type: 'string', description: 'Optional one-line "does not do" for honesty.' },
    save: { type: 'string', description: 'Optional path to write the cover HTML to.' },
  }

  return [
    {
      name: 'promo_build',
      description:
        'Build a ready-to-post promo kit for a plugin release: a short title, plain-language body, hashtags and a self-contained 1080x1440 HTML cover. Deterministic, offline, no model. | 把插件发布变成推广套件：标题、通俗文案、话题标签、1080x1440 HTML 封面；离线确定性，不调模型。',
      parameters: {
        type: 'object',
        properties: params,
        required: ['name'],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: {
            ok: { type: 'boolean' },
            report: { type: 'string' },
            title: { type: 'string' },
            body: { type: 'string' },
            hashtags: { type: 'string' },
            cover: { type: 'string' },
            path: { type: 'string' },
          },
          required: ['ok', 'report', 'title', 'body', 'hashtags', 'cover', 'path'],
          additionalProperties: false,
        },
        render: (_a, v) => [{ type: 'text', text: v?.report ?? '' }],
      },
      async execute(args) {
        const kit = buildPromo({ ...args, now: new Date() })
        let saved = ''
        if (typeof args?.save === 'string' && args.save.trim().length > 0) {
          saved = saveFile(args.save.trim(), kit.coverHtml)
        }
        const report = [
          `标题：${kit.title}`,
          '',
          kit.body,
          '',
          saved ? `封面已写入：${saved}` : '封面 HTML 已在返回值 cover 中（浏览器打开后导出 PNG）',
        ].join('\n')
        return {
          ok: true,
          report,
          title: kit.title,
          body: kit.body,
          hashtags: kit.hashtags,
          cover: kit.coverHtml,
          path: saved,
        }
      },
    },
    {
      name: 'promo_cover',
      description:
        'Render only the 1080x1440 HTML cover for a plugin, optionally writing it to a file. | 只生成 1080x1440 的 HTML 封面，可选落盘。',
      parameters: {
        type: 'object',
        properties: {
          name: params.name,
          tagline: params.tagline,
          bullets: params.bullets,
          proof: params.proof,
          repo: params.repo,
          version: params.version,
          tags: params.tags,
          save: params.save,
        },
        required: ['name'],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: {
            ok: { type: 'boolean' },
            report: { type: 'string' },
            cover: { type: 'string' },
            path: { type: 'string' },
          },
          required: ['ok', 'report', 'cover', 'path'],
          additionalProperties: false,
        },
        render: (_a, v) => [{ type: 'text', text: v?.report ?? '' }],
      },
      async execute(args) {
        const tagline = String(args?.tagline ?? '').trim() || '一个给 DeepSeek Harness 用的小工具'
        const html = renderCover({
          name: String(args?.name ?? '').trim(),
          tagline,
          bullets: Array.isArray(args?.bullets) ? args.bullets : [],
          proof: Array.isArray(args?.proof) ? args.proof : [],
          version: String(args?.version ?? ''),
          repo: String(args?.repo ?? ''),
          tags: Array.isArray(args?.tags) ? args.tags : ['#DeepSeekHarness', '#插件推荐'],
          date: today(),
        })
        let saved = ''
        if (typeof args?.save === 'string' && args.save.trim().length > 0) {
          saved = saveFile(args.save.trim(), html)
        }
        return {
          ok: true,
          report: saved ? `封面已写入：${saved}` : `封面 HTML ${html.length} 字符（浏览器打开后导出 PNG）`,
          cover: html,
          path: saved,
        }
      },
    },
  ]
}

export async function apply(ctx) {
  const tools = ctx.get('tools')
  if (!tools?.register) {
    throw new Error('[dsh-promo-card] tools 服务不可用：请在 inject 里声明 tools')
  }
  for (const tool of makeTools()) tools.register(tool)
}
