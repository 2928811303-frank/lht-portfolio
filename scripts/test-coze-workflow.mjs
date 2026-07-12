const baseUrl = String(process.env.COZE_API_BASE_URL || 'https://api.coze.cn').replace(/\/$/, '');
const workflowId = String(process.env.COZE_WORKFLOW_ID || '7660029001813131302');
const token = String(process.env.COZE_API_TOKEN || '');
const botId = String(process.env.COZE_BOT_ID || '');
const diagnosticRunId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const contractText = `内容制作服务合同
甲方委托乙方提供宣传内容制作服务，乙方应根据甲方确认的需求完成文案、图片和视频素材制作，并按照双方确认的标准交付全部成果。
合同服务期限为三个月，服务费为人民币 10000 元，甲方应在合同签署后五个工作日内支付全部款项。
乙方逾期交付的，每逾期一天支付服务费百分之一的违约金；甲方逾期付款的，不承担任何违约责任。
双方对合作期间获悉的商业信息承担保密责任。本协议自双方签字盖章之日起生效，但未约定提前终止条件。
因本合同产生的争议由甲方所在地人民法院管辖。

本地诊断批次：${diagnosticRunId}（不属于合同条款）`;

function parseJson(value) {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function parseJsonDeep(value, maxDepth = 4) {
  let current = value;

  for (let depth = 0; depth < maxDepth && typeof current === 'string'; depth += 1) {
    const cleaned = current
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    const parsed = parseJson(cleaned);
    if (parsed === null || parsed === cleaned) break;
    current = parsed;
  }

  return current;
}

function describeValue(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return `array(${value.length})`;
  if (typeof value === 'string') return `string(${value.length} chars)`;
  if (typeof value === 'object') return `object(${Object.keys(value).length} keys)`;
  return typeof value;
}

async function run() {
  console.log('Coze 工作流本地诊断');
  console.log(`- API Host: ${baseUrl}`);
  console.log(`- Workflow ID: ${workflowId}`);
  console.log(`- Diagnostic run ID: ${diagnosticRunId}`);
  console.log(`- Bot ID included: ${Boolean(botId)}`);
  console.log(`- Token loaded: yes (${token.length} chars, value hidden)`);

  const startedAt = Date.now();
  let response;
  try {
    response = await fetch(`${baseUrl}/v1/workflow/run`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        workflow_id: workflowId,
        parameters: { contract_text: contractText },
        ...(botId ? { bot_id: botId } : {}),
      }),
    });
  } catch (error) {
    console.error(`网络请求失败：${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 3;
    return;
  }

  const elapsedMs = Date.now() - startedAt;
  const responseText = await response.text();
  const payload = parseJson(responseText);

  console.log(`- HTTP Status: ${response.status}`);
  console.log(`- Duration: ${(elapsedMs / 1000).toFixed(1)}s`);
  console.log(`- Coze Code: ${payload?.code ?? 'non-json'}`);
  console.log(`- Coze Message: ${payload?.msg ?? 'none'}`);

  if (!response.ok || !payload || payload.code !== 0) {
    console.error('诊断失败：Coze API 未成功执行工作流。');
    process.exitCode = 4;
    return;
  }

  const data = parseJsonDeep(payload.data) || payload.data;
  const output = data && typeof data === 'object' ? data.output : undefined;
  const reviewJson = data && typeof data === 'object' ? data.review_json : undefined;
  const review = parseJsonDeep(reviewJson);

  console.log(`- Response top-level keys: ${Object.keys(payload).join(', ')}`);
  console.log(`- Workflow output keys: ${data && typeof data === 'object' ? Object.keys(data).join(', ') : 'non-object'}`);
  console.log(`- output raw type: ${describeValue(output)}`);
  console.log(`- review_json raw type: ${describeValue(reviewJson)}`);
  console.log(`- review_json parsed type: ${describeValue(review)}`);

  if (typeof output === 'string' && output.trim()) {
    console.log(`- output preview: ${output.trim().slice(0, 120).replace(/\s+/g, ' ')}`);
  }

  if (
    !review ||
    typeof review !== 'object' ||
    (!review.overall_risk && !Array.isArray(review.risk_items) && !Array.isArray(review.compliance_items))
  ) {
    if (typeof output === 'string' && output.includes('请粘贴完整合同文本')) {
      console.error('诊断失败：测试文本被工作流的代码_1节点判定为非合同，执行了“否则”分支。');
      process.exitCode = 6;
      return;
    }
    if (typeof reviewJson === 'string' && reviewJson.trim()) {
      console.error(`- review_json preview: ${reviewJson.trim().slice(0, 160).replace(/\s+/g, ' ')}`);
    }
    console.error('诊断失败：API 返回的 review_json 不是约定的结构化结果。请确认结束节点类型/映射后重新发布工作流。');
    process.exitCode = 5;
    return;
  }

  console.log(`- Review score: ${review.overall_risk?.score ?? 'missing'}`);
  console.log(`- Review level: ${review.overall_risk?.level ?? 'missing'}`);
  console.log('诊断通过：Token、工作流执行和 review_json 输出均可用。');
}

if (!token) {
  console.error('缺少 COZE_API_TOKEN。请只在当前 PowerShell 会话中设置后重试。');
  process.exitCode = 2;
} else {
  await run();
}
