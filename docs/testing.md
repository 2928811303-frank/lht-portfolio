# Testing

## Test status

- Product/version: 法律 Agent 文本合同审查 MVP
- Test state: In progress

## Functional and user-journey tests

| ID | Scenario | Expected | Status |
|---|---|---|---|
| T-01 | 打开法律 Agent 页面 | 显示双栏体验区和人工测评成果 | Passed: local browser check |
| T-02 | 提交空文本 | 显示输入提示，不发起 API 请求 | Passed: client validation |
| T-03 | 提交有效合同 | 显示 Coze 返回的风险与修改建议 | Passed: mocked API; blocked for live API |
| T-04 | 点击风险项 | 左侧定位到对应原文摘录 | Blocked: waiting for Coze API |
| T-05 | Token 泄露检查 | 构建产物不包含 API Token | Planned |

## Execution summary

- Automated: `npm test` passed (11 tests); `npm run build` passed.
- Manual: local desktop layout and example-text loading passed.
- Blocked: Coze workflow publish and EdgeOne environment configuration.

## Remaining risks

- 公开演示入口会消耗 Coze 额度，需在 EdgeOne 配置速率限制。
- Coze 结果中的原文摘录必须保持原文，才能稳定定位。
