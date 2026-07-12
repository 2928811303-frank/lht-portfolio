const MAX_CONTRACT_LENGTH = 50_000;
const DEFAULT_COZE_API_BASE_URL = 'https://api.coze.cn';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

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

function extractWorkflowData(payload) {
  return parseJsonDeep(payload?.data) || payload?.data || payload;
}

function extractReview(payload) {
  const data = extractWorkflowData(payload);
  const candidate = data?.review_json ?? data?.output ?? data?.result ?? data;
  return parseJsonDeep(candidate);
}

function extractReport(payload) {
  const data = extractWorkflowData(payload);
  return typeof data?.output === 'string' ? data.output.trim() : '';
}

function isStructuredReview(value) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      (value.overall_risk || Array.isArray(value.risk_items) || Array.isArray(value.compliance_items)),
  );
}

function cozeFailureMessage(status, payload) {
  const code = Number(payload?.code);

  if (status === 401 || status === 403) {
    return 'Coze 鉴权失败，请检查 Token 是否有效、是否过期，以及是否有工作流所在空间的访问权限。';
  }
  if (code === 4200) {
    return 'Coze 工作流尚未发布为 API 服务，请发布后重试。';
  }
  if (status === 400 || code === 4000) {
    return 'Coze 调用参数错误，请检查工作流 ID、开始节点变量 contract_text，以及是否误配了 Bot ID。';
  }
  return `Coze 工作流执行失败${Number.isFinite(code) && code !== 0 ? `（错误码 ${code}）` : ''}。`;
}

export async function onRequestPost(context) {
  const env = context.env || {};
  const baseUrl = String(env.COZE_API_BASE_URL || DEFAULT_COZE_API_BASE_URL).replace(/\/$/, '');
  const workflowId = String(env.COZE_WORKFLOW_ID || '');
  const token = String(env.COZE_API_TOKEN || '');
  const botId = String(env.COZE_BOT_ID || '');

  const missingFields = [
    !workflowId && 'COZE_WORKFLOW_ID',
    !token && 'COZE_API_TOKEN',
  ].filter(Boolean);
  if (missingFields.length > 0) {
    return json(
      {
        code: 'CONFIG_MISSING',
        message: `演示服务尚未完成配置：缺少 ${missingFields.join('、')}。`,
      },
      503,
    );
  }

  let body;
  try {
    body = await context.request.json();
  } catch {
    return json({ message: '请求格式错误。' }, 400);
  }

  const contractText = typeof body?.contractText === 'string' ? body.contractText.trim() : '';
  if (!contractText) return json({ message: '请先输入合同文本。' }, 400);
  if (contractText.length > MAX_CONTRACT_LENGTH) {
    return json({ message: `合同文本不能超过 ${MAX_CONTRACT_LENGTH.toLocaleString()} 个字符。` }, 413);
  }

  try {
    const upstreamResponse = await fetch(`${baseUrl}/v1/workflow/run`, {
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
    const upstreamText = await upstreamResponse.text();
    const upstreamPayload = parseJson(upstreamText);

    if (
      !upstreamResponse.ok ||
      !upstreamPayload ||
      (typeof upstreamPayload.code === 'number' && upstreamPayload.code !== 0)
    ) {
      console.error('coze workflow request failed', {
        status: upstreamResponse.status,
        code: upstreamPayload?.code,
        message: upstreamPayload?.msg,
      });
      return json(
        {
          code: 'COZE_REQUEST_FAILED',
          message: cozeFailureMessage(upstreamResponse.status, upstreamPayload),
        },
        502,
      );
    }

    const review = extractReview(upstreamPayload);

    if (!isStructuredReview(review)) {
      const report = extractReport(upstreamPayload);
      console.error('coze workflow output missing review_json', {
        code: upstreamPayload?.code,
        hasData: Boolean(upstreamPayload?.data),
        reviewJsonType: typeof extractWorkflowData(upstreamPayload)?.review_json,
        hasMarkdownFallback: Boolean(report),
      });

      if (report) {
        return json({ report, mode: 'markdown-fallback' });
      }

      return json(
        {
          code: 'COZE_OUTPUT_INVALID',
          message: 'Coze 工作流没有返回结构化 review_json，请检查代码节点输出和结束节点映射。',
        },
        502,
      );
    }

    return json({ review });
  } catch (error) {
    console.error('contract review upstream request failed', error);
    return json(
      {
        code: 'UPSTREAM_UNREACHABLE',
        message: '无法连接 Coze API，请检查 COZE_API_BASE_URL 和 EdgeOne 函数网络。',
      },
      502,
    );
  }
}
