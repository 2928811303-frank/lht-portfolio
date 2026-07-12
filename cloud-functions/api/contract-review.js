const MAX_CONTRACT_LENGTH = 50_000;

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

function extractReview(payload) {
  const data = parseJson(payload?.data) || payload?.data || payload;
  const candidate = data?.review_json ?? data?.output ?? data?.result ?? data;
  return parseJson(candidate) || candidate;
}

export async function onRequestPost(context) {
  const env = context.env || {};
  const baseUrl = String(env.COZE_API_BASE_URL || '').replace(/\/$/, '');
  const workflowId = String(env.COZE_WORKFLOW_ID || '');
  const token = String(env.COZE_API_TOKEN || '');
  const botId = String(env.COZE_BOT_ID || '');

  if (!baseUrl || !workflowId || !token) {
    return json({ message: '演示服务尚未完成配置。' }, 503);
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
    const upstreamPayload = await upstreamResponse.json();
    const review = extractReview(upstreamPayload);

    if (!upstreamResponse.ok || !review || typeof review !== 'object') {
      return json({ message: '审查服务暂时不可用，请稍后重试。' }, 502);
    }

    return json({ review });
  } catch (error) {
    console.error('contract review upstream request failed', error);
    return json({ message: '审查服务暂时不可用，请稍后重试。' }, 502);
  }
}
