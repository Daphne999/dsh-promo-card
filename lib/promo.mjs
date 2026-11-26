/**
 * dsh-promo-card — plugin release → promo kit.
 *
 * Deterministic templates only: no model, no network, no binary deps. The cover
 * is a self-contained 1080x1440 HTML page (open in a browser and export a PNG);
 * we deliberately do not pretend to rasterize images.
 */

const XML_ESCAPE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => XML_ESCAPE[ch])

const cut = (value, max) => {
  const chars = [...String(value ?? '')]
  return chars.length <= max ? chars.join('') : chars.slice(0, max - 1).join('') + '…'
}

const slugify = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'plugin'

const asList = (value, max) =>
  (Array.isArray(value) ? value : typeof value === 'string' ? value.split(/\n|；|;/) : [])
    .map((item) => String(item ?? '').trim())
    .filter(Boolean)
    .slice(0, max)

/** Beijing date as YYYY-MM-DD. */
export function today(now = new Date()) {
  return new Date(now.getTime() + 8 * 3600e3).toISOString().slice(0, 10)
}

/**
 * Build the full promo kit.
 * @param {object} input
 * @param {string} input.name plugin name
 * @param {string} input.tagline one-line description
 * @param {string[]|string} [input.bullets] 1-5 things it does
 * @param {string[]|string} [input.proof] 0-3 measured facts
 * @param {string} [input.pain] the problem, defaults to a generic line
 * @param {string} [input.repo] GitHub repo, used for the install command
 * @param {string} [input.version] version label
 * @param {string[]|string} [input.tags] extra hashtags
 * @param {string} [input.boundary] one-line "does not do" for honesty
 * @param {Date} [input.now]
 */
export function buildPromo(input = {}) {
  const name = String(input.name ?? '').trim()
  if (name.length === 0) throw new Error('name must be a non-empty string')
  const tagline = cut(String(input.tagline ?? '').trim() || '一个给 DeepSeek Harness 用的小工具', 60)
  const bullets = asList(input.bullets, 5)
  const proof = asList(input.proof, 3)
  const repo = String(input.repo ?? '').trim()
  const version = String(input.version ?? '').trim()
  const date = today(input.now)
  const install = repo
    ? `dsh plugin --profile desktop add ${repo}`
    : 'dsh plugin --profile desktop add <仓库地址>'
  const pain = cut(
    String(input.pain ?? '').trim() || '每次都要重新折腾一遍，说明白、装得上，才算真的能用。',
    80,
  )
  const boundary = cut(
    String(input.boundary ?? '').trim() || '不联网、不调模型、不改你的配置；做不到的会明说。',
    90,
  )

  const tags = [
    ...new Set(
      [...asList(input.tags, 6), '#DeepSeekHarness', '#插件推荐'].map((t) => (t.startsWith('#') ? t : `#${t}`)),
    ),
  ]
    .filter((t) => t.length > 1)
    .slice(0, 6)

  const full = `${name}：${tagline}`
  const title = cut([...full].length <= 20 ? full : tagline, 20)

  const bodyLines = [
    `【${name}】${tagline}`,
    '',
    `说个实在的：${pain}`,
    '',
    bullets.length > 0 ? '它能做：' : '它做的事：',
    ...bullets.map((b) => `· ${b}`),
    '',
    `怎么装：${install}`,
  ]
  if (version) bodyLines.push(`版本：${version}`)
  if (proof.length > 0) bodyLines.push(`实测：${proof.join('；')}`)
  bodyLines.push('', `边界：${boundary}`, '', tags.join(' '))
  const body = bodyLines.join('\n')

  const coverHtml = renderCover({ name, tagline, bullets, proof, version, repo, date, tags })

  return { title, body, hashtags: tags.join(' '), coverHtml, slug: slugify(name || 'plugin'), date }
}

/** Render the 1080x1440 HTML cover as a self-contained page. */
export function renderCover({ name, tagline, bullets = [], proof = [], version = '', repo = '', date, tags = [] }) {
  const b = bullets.slice(0, 3)
  const p = proof.slice(0, 2)
  const meta = [repo ? repo.replace(/^https?:\/\/github\.com\//, 'github.com/') : '', version ? `v${version.replace(/^v/, '')}` : '']
    .filter(Boolean)
    .join(' · ')
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${escapeHtml(name)}</title>
<style>
  html,body{margin:0;padding:0;background:#0b1020}
  .card{width:1080px;height:1440px;box-sizing:border-box;padding:96px 88px;display:flex;flex-direction:column;
    background:radial-gradient(1200px 700px at 80% -10%,#1d3b6e 0%,#0b1020 55%),#0b1020;color:#eef2ff;
    font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif}
  .badge{display:inline-block;align-self:flex-start;padding:10px 22px;border-radius:999px;background:#2f6df6;
    font-size:26px;letter-spacing:2px}
  h1{font-size:96px;line-height:1.12;margin:44px 0 18px;word-break:break-word}
  .tagline{font-size:40px;line-height:1.45;color:#b9c6e6;margin:0 0 46px}
  .rule{height:4px;width:160px;background:linear-gradient(90deg,#2f6df6,#16b1a6);border-radius:2px;margin:0 0 46px}
  ul{list-style:none;padding:0;margin:0;font-size:36px;line-height:1.6}
  li{margin:0 0 22px;padding-left:44px;position:relative}
  li:before{content:"◆";position:absolute;left:0;color:#16b1a6;font-size:26px;top:10px}
  .proof{font-size:30px;color:#9fe3d8;margin-top:18px}
  .footer{margin-top:auto;font-size:28px;color:#8fa3c8;display:flex;justify-content:space-between;align-items:flex-end}
  .tags{font-size:26px;color:#7dd3fc}
</style>
</head>
<body>
  <div class="card">
    <span class="badge">DEEPSEEK HARNESS PLUGIN</span>
    <h1>${escapeHtml(name)}</h1>
    <p class="tagline">${escapeHtml(tagline)}</p>
    <div class="rule"></div>
    <ul>
${b.map((item) => `      <li>${escapeHtml(item)}</li>`).join('\n')}
    </ul>
${p.length > 0 ? `    <div class="proof">实测：${escapeHtml(p.join('；'))}</div>\n` : ''}    <div class="footer">
      <span>${escapeHtml(meta || 'github.com/Daphne999')}</span>
      <span>${escapeHtml(tags.join(' '))}<br>${escapeHtml(date)}</span>
    </div>
  </div>
</body>
</html>`
}
