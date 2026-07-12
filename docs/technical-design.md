# 法律 Agent 在线合同审查 Technical Design

## Document status

- Status: Implementation in progress
- Last updated: 2026-07-12

## Architecture overview

```mermaid
sequenceDiagram
  participant P as React 双栏工作台
  participant F as EdgeOne Cloud Function
  participant C as Coze 工作流
  P->>F: POST 合同文本
  F->>C: is_async=true 启动执行
  C-->>F: execute_id
  F-->>P: 202 executeId
  loop 每 2.5 秒，最多 5 分钟
    P->>F: GET execute_id
    F->>C: 查询 run history
    C-->>F: Running / Success / Fail
    F-->>P: 202 或最终报告
  end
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
| POST | `/api/contract-review` | `{ contractText: string }` | `202 { executeId, status: "running" }` |
| GET | `/api/contract-review?execute_id=...` | Coze 异步执行 ID | `202 { status: "running" }` 或 `{ review: ReviewResult }` |

最大输入长度为 50,000 个字符。返回不缓存，函数不主动持久化合同正文。

## Configuration and security

在 EdgeOne 项目环境变量配置以下值，不提交到 Git：

- `COZE_API_BASE_URL`（可选，国内版默认 `https://api.coze.cn`）
- `COZE_WORKFLOW_ID`
- `COZE_API_TOKEN`
- `COZE_BOT_ID`（当前纯工作流不要设置；仅在工作流依赖 Bot 数据库或变量时设置）

上线前在 EdgeOne 为 `/api/contract-review` 添加速率限制规则；当前函数不记录合同内容，只记录技术错误。

EdgeOne 自动生成的 `edgeone.cool` 项目/部署域名属于预览访问通道。在中国大陆可用区或全球含中国大陆可用区，预览链接的 `eo_time`、`eo_token` 只有三小时有效。前端会把有效签名继续传给 API，便于联调；要供作品集访客长期公开访问，必须绑定自定义域名。

`edgeone.json` 将 Node Cloud Functions 的 `maxDuration` 设为 120 秒，但 EdgeOne 的单次函数执行硬上限仍为 120 秒。合同审查改为 Coze 异步启动与前端轮询，不再要求任意一次函数请求等待完整工作流完成；修改运行时配置后需要重新部署。

## Local diagnostics

真实联调前，在当前 PowerShell 会话临时设置 Token，不写入 `.env` 或仓库：

```powershell
$secureToken = Read-Host "粘贴 Coze PAT" -AsSecureString
$env:COZE_API_TOKEN = [System.Net.NetworkCredential]::new("", $secureToken).Password
$env:COZE_WORKFLOW_ID = "7660029001813131302"
Remove-Item Env:COZE_BOT_ID -ErrorAction SilentlyContinue
npm run test:coze
Remove-Item Env:COZE_API_TOKEN
Remove-Variable secureToken
```

脚本只打印 Token 长度，不打印 Token 内容。只有 HTTP、Coze 状态码、工作流输出键和 `review_json` 均通过，才进入 EdgeOne 部署。

直接 API 诊断通过后，可在同一 PowerShell 会话运行完整本地页面和 Cloud Function：

```powershell
npm run dev:edgeone
```

打开命令输出的本地地址，进入 `/dashboard/cases/legal-agent`，加载示例并点击“开始审查”。`dev:edgeone` 固定使用已核对的 EdgeOne CLI 1.6.13，不需要先全局安装 CLI。

## Open questions

| Question | Status |
|---|---|
| Coze 工作流 API 发布、变量映射和环境变量配置 | Verified |
| EdgeOne 异步轮询生产环境实测 | Waiting for deployment |
| DOCX 上传与文本抽取 | P2 |
