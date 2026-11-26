# Changelog

## 0.1.0 — 2026-11-26

首个发布版。

- 两个工具：`promo_build`（标题+文案+标签+封面）、`promo_cover`（只出封面）
- 标题 ≤20 字，名字过长时自动改用 tagline；话题标签去重、上限 6 个
- 封面是自包含 HTML（1080×1440），深色渐变 + 插件名 + 3 条能力 + 仓库/版本/日期；HTML 全量转义
- 北京日期；`save` 可选落盘；不联网、不调模型、不生成位图
- 验证：`node --test` 7/7；smoke 用 dsh-market-census 生成真实物料；隔离 profile 干净启动
