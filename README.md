# dsh-promo-card · 插件发布推广卡

> 发布完插件，顺手把「今天推荐什么」写成一条能发的帖子。

`dsh-promo-card` 是 DeepSeek Harness（DSH）的 Host-only 插件：把插件元信息变成一套推广物料——**小红书风格标题**、**通俗文案**、**话题标签**，加一张 1080×1440 的自包含 HTML **封面**。确定性模板、离线、零运行时依赖、不调模型。

---

## 为什么做这个

用户 2026-11-04 的原话：

> 「每天做好插件，当天在我的小红书进行分享推广，封面是今天推荐的插件名称，然后文案就是介绍，通俗易懂的语言。」

这件事一直是手工的：写完 README 再想标题、再拼文案、再找封面模板。插件发布本身已经自动化（publish-plugin.mjs），推广这一步也应该一键出。

## 它怎么工作

```
插件元信息（name/tagline/bullets/proof/repo/version）
   │
   ├─ 标题：≤20 字；名字太长时用 tagline 当标题（名字在封面/正文里）
   ├─ 文案：说个实在的（痛点）→ 它能做（bullets）→ 怎么装（命令）→ 实测 → 边界 → 话题
   └─ 封面：自包含 HTML，1080×1440，深色渐变 + 插件名 + 3 条能力 + 仓库/版本/日期
```

全部是字符串模板，没有模型调用；同一输入永远同一输出。

## 两个工具

| 工具 | 干什么 |
|---|---|
| `promo_build({ name, tagline, bullets?, proof?, pain?, repo?, version?, tags?, boundary?, save? })` | 一次出标题+文案+标签+封面；`save` 给路径就把封面 HTML 落盘 |
| `promo_cover({ name, tagline?, bullets?, proof?, repo?, version?, tags?, save? })` | 只出封面 HTML，可选落盘 |

## 封面怎么变成图片

封面是 **1080×1440 的 HTML**，不是位图。用法：浏览器打开 → 截图/导出为 PNG（小红书要求图片上传）。插件不内置位图渲染，也不假装能转 PNG——需要自动 PNG 的话得另配无头浏览器/渲染器。

## 边界与不做什么

- **不调模型**：文案是模板，不是 LLM 写的；想要更灵动的文案，让 agent 自己改。
- **不联网**：不上传图片、不抓小红书、不发帖；只生成物料。
- **不生成位图**：只出 HTML；PNG 需你自己截图或另配渲染器。
- **不替你发帖**：最终发布动作由你完成。

## 验证记录

**2026-11-26**（runtime node v24.21.0）：

- `node --test --test-isolation=none test/*.test.mjs` — **7/7 pass**（标题长度、标签去重与上限、HTML 自包含与转义、北京日期、文件落盘、工具注册与无 null 输出）
- `node scripts/smoke.mjs` — 用 dsh-market-census 真实元信息生成：标题「离线插件市场普查：数竞品、查重、看新增」，正文 332 字符，封面 HTML 1868 字符，写入 `promo-cover-market-census.html`
- 隔离 profile（dsh-base + dsh-web-app + 本插件）真实启动：日志 1 行 URL，无激活错误

## 安装

```bash
dsh plugin --profile desktop add https://github.com/Daphne999/dsh-promo-card
```

装完重启 DSH，然后：

```
promo_build({
  name: "dsh-market-census",
  tagline: "离线插件市场普查：数竞品、查重、看新增",
  bullets: ["类别/关键词统计", "竞品检索", "近重复打分"],
  proof: ["node --test 8/8", "真快照 12,763 条"],
  repo: "https://github.com/Daphne999/dsh-market-census",
  version: "0.1.0",
  save: "D:/ds工作区/推广/market-census.html"
})
```

## 许可

MIT
