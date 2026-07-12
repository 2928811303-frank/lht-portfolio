# Testing

## Test status

- Product/version: 法律 Agent 文本合同审查 MVP
- Test state: In progress

## Functional and user-journey tests

| ID | Scenario | Expected | Status |
|---|---|---|---|
| T-01 | 打开法律 Agent 页面 | 显示双栏体验区和人工测评成果 | Passed: local browser check |
| T-02 | 提交空文本 | 显示输入提示，不发起 API 请求 | Passed: client validation |
| T-03 | 提交有效合同 | 显示 Coze 返回的风险与修改建议 | Passed: structured and Markdown-fallback mocked API |
| T-04 | 点击风险项 | 左侧定位到对应原文摘录 | Blocked: waiting for Coze API |
| T-05 | Token 泄露检查 | 构建产物不包含 API Token | Planned |
| T-06 | EdgeOne 限时预览链接 | API 请求继承 `eo_time` 与 `eo_token` | Passed: automated |
| T-07 | Cloud Function 响应适配 | 配置缺失、成功输出和 Coze 错误均返回可诊断结果 | Passed: automated |
| T-08 | 真实 Coze 工作流 | PAT、Workflow ID、发布状态和 `review_json` 全部通过 | Passed: live diagnostic |
| T-09 | 本地完整页面链路 | `dev:edgeone` 下页面调用本地 Cloud Function 并展示报告 | Blocked: local PAT not present |
| T-10 | 长耗时工作流 | 国内版 Coze SSE 经 EdgeOne 透传并在前端解析 | Passed: mocked Message/Done stream; production pending |

## Execution summary

- Automated: `npm test` passed (19 tests across 2 files); `npm run build` passed; Cloud Function and diagnostic-script syntax checks passed.
- Manual: local desktop layout and example-text loading passed.
- Blocked: Coze workflow publish and EdgeOne environment configuration.

## Defects

| ID | Problem | Severity | Impact | Status |
|---|---|---|---|---|
| D-01 | EdgeOne 预览签名未透传给 API，返回 `eo_time missing` 401 | P0 | 合同审查完全不可用 | Fixed locally, waiting for deployment |
| D-02 | Coze API 返回 `review_json` 字段但值无法按结构化契约解析 | P0 | 页面把非合同分支误判为输出异常 | Fixed: diagnostic sample now passes contract validation; live diagnostic passed |
| D-03 | 同步等待 Coze 超过 EdgeOne 单次函数时限，返回 504 | P0 | 长合同无法获得审查结果 | Fixed locally with domestic Coze SSE proxy; awaiting deployment |
| D-04 | 国内版 Coze 拒绝 `is_async: true`，返回错误码 4026 | P0 | 异步轮询版本无法启动审查 | Fixed locally by replacing async mode with `/v1/workflow/stream_run` |

## Remaining risks

- 公开演示入口会消耗 Coze 额度，需在 EdgeOne 配置速率限制。
- Coze 结果中的原文摘录必须保持原文，才能稳定定位。
