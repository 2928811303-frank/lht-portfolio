# Implementation

## Current status

- Project stage: Slice implementation
- Active slice: 文本合同审查在线体验
- Overall state: Blocked on external configuration

## Vertical slice board

| ID | Slice | User outcome | Status |
|---|---|---|---|
| LA-01 | 文本合同审查 | 同页输入、审查、定位原文 | In progress |

## Active slice

### Included

- React 双栏页面、示例合同、加载/错误/空状态。
- EdgeOne 同域 API 函数和 Coze 环境变量契约。
- 测评成果放在体验区域后。

### Blockers

- EdgeOne 默认 `edgeone.cool` 预览域名需要限时签名，公开体验仍需绑定自定义域名。
- 修复提交并部署后，需要通过新的有效预览链接进行 Coze API 联调。

### Verification

- `npm test`: passed, 12 tests.
- `npm run build`: passed.
- 本地浏览器：已确认双栏布局、示例合同加载、空结果状态与测评成果顺序。
- 未验证：真实 Coze API 调用、EdgeOne Functions 部署、生产环境速率限制。

### 2026-07-12 线上故障修复

- 证据：线上页面与 `/api/contract-review` 均返回 EdgeOne 401，响应头为 `X-EOP-MSG: eo_time missing`，请求尚未进入 Coze。
- 修复：前端将预览链接的 `eo_time`、`eo_token` 透传到函数请求；函数区分配置缺失、Coze 鉴权、工作流未发布、参数错误与输出映射错误。
- 权限决策：当前工作流不依赖 Bot 资源，默认移除 `COZE_BOT_ID`，只要求 Token 可访问已发布工作流所在空间。
- 验证：`node --check`、12 项 Vitest 与生产构建全部通过；线上复测等待新部署与有效预览链接。

## Recommended next step

1. 按 `法律agent/docs/project/WORKFLOW_API_OUTPUT.md` 更新并发布工作流。
2. 配置 EdgeOne 环境变量，执行生产环境人工联调。
