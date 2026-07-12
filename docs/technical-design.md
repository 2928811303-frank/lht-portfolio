# 法律 Agent 在线合同审查 Technical Design

## Document status

- Status: Implementation in progress
- Last updated: 2026-07-12

## Architecture overview

```mermaid
flowchart LR
  U[访客浏览器] --> P[React 双栏工作台]
  P --> F[EdgeOne Cloud Function]
  F --> C[Coze 已发布工作流]
  C --> F --> P
```

## Modules and responsibilities

| Module | Responsibility |
|---|---|
| `src/dashboard/LegalAgentWorkbench.tsx` | 合同输入、请求状态、报告呈现与原文定位 |
| `cloud-functions/api/contract-review.js` | 输入校验、Coze 调用、输出解析、Token 隔离 |
| Coze 格式化输出节点 | 同时返回 Markdown `output` 与 JSON 字符串 `review_json` |

## API/interface design

| Method | Path | Input | Output |
|---|---|---|---|
| POST | `/api/contract-review` | `{ contractText: string }` | `{ review: ReviewResult }` |

最大输入长度为 50,000 个字符。返回不缓存，函数不主动持久化合同正文。

## Configuration and security

在 EdgeOne 项目环境变量配置以下值，不提交到 Git：

- `COZE_API_BASE_URL`（可选，国内版默认 `https://api.coze.cn`）
- `COZE_WORKFLOW_ID`
- `COZE_API_TOKEN`
- `COZE_BOT_ID`（当前纯工作流不要设置；仅在工作流依赖 Bot 数据库或变量时设置）

上线前在 EdgeOne 为 `/api/contract-review` 添加速率限制规则；当前函数不记录合同内容，只记录技术错误。

EdgeOne 自动生成的 `edgeone.cool` 项目/部署域名属于预览访问通道。在中国大陆可用区或全球含中国大陆可用区，预览链接的 `eo_time`、`eo_token` 只有三小时有效。前端会把有效签名继续传给 API，便于联调；要供作品集访客长期公开访问，必须绑定自定义域名。

## Open questions

| Question | Status |
|---|---|
| Coze 工作流 API 发布、变量映射和环境变量配置 | Waiting for owner |
| EdgeOne 生产环境实测 | Waiting for deployment |
| DOCX 上传与文本抽取 | P2 |
