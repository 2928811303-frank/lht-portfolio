# 法律 Agent 在线合同审查 PRD

## Document status

- Status: Accepted for MVP
- Last updated: 2026-07-12

## Background and problem

当前作品集页面只能跳转到 Coze 商店，体验者需要登录 Coze 才能试用合同审查 Bot，且无法直观看到原合同与审查结果的对应关系。

## Goal and success

- Product goal: 在现有作品集法律 Agent 页面完成无需 Coze 账号的文本合同审查体验。
- User outcome: 粘贴合同后，在同页获得风险、修改建议和可定位的原文摘录。
- Observable success: 访客无需跳转 Coze，即可完成一次审查；Token 不出现在浏览器代码中。

## Non-goals

- DOCX/PDF 上传、历史记录、账号系统、自动生成修订版合同。
- 替代律师意见或提供法律结论。

## MVP scope

### Included

- 双栏文本输入与审查报告。
- Coze 工作流 API 的同域服务端代理。
- 风险项点击后定位左侧原文摘录。
- 既有四项人工/模型复核指标放在体验区下方。

### P2 backlog

- DOCX 文本提取。
- 法律咨询 Chat SDK。
- 真实高亮、逐句修订与下载文档。

## Acceptance criteria

- AC-01: 输入非空合同文本并提交后，页面必须显示处理状态与审查结果或可理解的错误提示。
- AC-02: 点击带有原文摘录的风险项时，页面必须将左侧输入框定位至对应文本。
- AC-03: 页面必须提示不输入敏感信息和 AI 法律免责声明。
- AC-04: Coze Token 必须只存在于 EdgeOne 环境变量，不能提交到仓库或下发给浏览器。
