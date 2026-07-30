# Implementation

## Current status

- Project stage: Slice implementation
- Active slice: 文本合同审查在线体验
- Overall state: Ready for local end-to-end verification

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

### 2026-07-12 本地真实联调能力

- 新增 `npm run test:coze`，可在不保存、不显示 PAT 的前提下直接验证 Coze 工作流。
- 新增 Cloud Function 单元测试，覆盖配置缺失、成功解析和未发布工作流三种路径。
- 新增 `edgeone.json`，将 Node Cloud Function 最大执行时间配置为 120 秒。
- 当前自动验证：2 个测试文件、15 项测试、构建和脚本语法均通过。
- 真实诊断已通过：Token、Workflow ID、工作流执行与 `review_json` 结构化输出均可用。

### 2026-07-12 Coze 输出兼容修复

- 用户真实诊断：HTTP 200、Coze code 0，结束节点输出键包含 `output` 和 `review_json`；API 返回的 `review_json` 暂时无法按约定结构解析。
- 判断：鉴权、Workflow ID、API 路径和执行权限均已通过；问题收敛到已发布工作流的输出值/版本与前端解析契约。
- 修复：结构化结果兼容对象、JSON 字符串、Markdown 代码围栏和多层 JSON 编码；诊断脚本增加原始/解析后类型信息。
- 降级：若 `review_json` 仍不可用但 `output` 有值，页面显示文本报告，不再把整个审查服务判为不可用。
- 自动验证：Cloud Function 与页面降级路径已纳入测试，19 项测试和生产构建通过。

### 2026-07-12 正式体验示例

- “加载示例”替换为《独家直播经纪合作协议》，覆盖劳动关系规避、高强度履约、成本单方核算、高额违约金、不可抗力责任转嫁和争议管辖等风险点。
- 示例保留姓名、身份证号和签署日期占位符，不包含真实个人敏感信息。
- 真实 Coze 工作流诊断通过；下一步只需完成本地页面链路验证。

### 2026-07-12 EdgeOne 504 修复

- 线上证据：同步 Cloud Function 等待 Coze 完整结果时返回 `504 CLOUD_FUNCTION_INVOCATION_TIMEOUT`。
- 平台约束：EdgeOne Node Cloud Functions 单次执行上限为 120 秒，继续提高 `maxDuration` 无效。
- 首次方案失败：国内版 `api.coze.cn` 对当前工作流的 `is_async: true` 返回错误码 4026，已撤销该方案。
- 国内版修复：改用 `/v1/workflow/stream_run`；Cloud Function 立即透传 SSE，前端解析 Message/Error/Done 和结束节点结果。
- 安全与容错：Token 仍只存在于服务端，保留结构化输出解析、Markdown 降级和流内错误提示。
- 自动验证：19 项测试与生产构建通过；等待部署后的真实长合同验证。

## Recommended next step

1. 提交并部署国内版 SSE 修复。
2. 在线加载《独家直播经纪合作协议》，确认不再返回 4026/504，并最终显示结构化报告。

### 2026-07-30 作品集案例与演示入口改版

- 新增“医药供应链智能经营与合规决策平台”与“AI 游戏队友”两个案例，保留法律 Agent 和杂物地窖。
- 首页不再展示简历式能力卡片；改为“缩范围—可核验结果—P2 边界”的案例阅读方法。
- 每个案例增加视频模块：未填链接时显示录制中，后续仅需在 `src/data/portfolio.ts` 增加 `video.href` 即可启用观看入口。
- 验证：`npm test` 通过（21 项）；`npm run build` 通过。
- 部署决策：正式作品集改用 Netlify，现有 `netlify.toml` 已包含 Vite 构建、SPA 重定向和 Functions 目录。`/api/contract-review` 已迁移为 `netlify/functions/contract-review.ts`，保持原有 SSE 转发和客户端 API 路径不变。
- 部署验证：生产站点 `https://lht-portfolio.netlify.app` 已部署，`/api/contract-review` 已加载 Netlify 环境变量。空合同请求返回 400 “请先输入合同文本”，而非 503 配置缺失，证明函数和密钥配置已生效。真实 Coze SSE 审查仍应由使用者在界面中提交示例合同完成体验验收。
