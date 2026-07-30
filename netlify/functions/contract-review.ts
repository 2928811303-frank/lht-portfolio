import type { Config } from '@netlify/functions';

const MAX_CONTRACT_LENGTH = 50_000;
const DEFAULT_COZE_API_BASE_URL = 'https://api.coze.cn';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function parseJson(value: string) {
  try {
    return JSON.parse(value) as { code?: unknown; msg?: unknown };
  } catch {
    return null;
  }
}

function cozeFailureMessage(status: number, payload: { code?: unknown } | null) {
  const code = Number(payload?.code);

  if (status === 401 || status === 403) {
    return 'Coze 鉴权失败，请检查 Token 是否有效、是否过期，以及是否有工作流所在空间的访问权限。';
  }
  if (code === 4200) return 'Coze 工作流尚未发布为 API 服务，请发布后重试。';
  if (status === 400 || code === 4000) {
    return 'Coze 调用参数错误，请检查工作流 ID、开始节点变量 contract_text，以及是否误配了 Bot ID。';
  }
  return `Coze 工作流执行失败${Number.isFinite(code) && code !== 0 ? `（错误码 ${code}）` : ''}。`;
}

export default async (request: Request) => {
  if (request.method !== 'POST') {
    return json({ message: '仅支持 POST 请求。' }, 405);
  }

  const baseUrl = String(Netlify.env.get('COZE_API_BASE_URL') || DEFAULT_COZE_API_BASE_URL).replace(/\/$/, '');
  const workflowId = String(Netlify.env.get('COZE_WORKFLOW_ID') || '');
  const token = String(Netlify.env.get('COZE_API_TOKEN') || '');
  const botId = String(Netlify.env.get('COZE_BOT_ID') || '');
  const missingFields = [!workflowId && 'COZE_WORKFLOW_ID', !token && 'COZE_API_TOKEN'].filter(Boolean);

  if (missingFields.length > 0) {
    return json({ code: 'CONFIG_MISSING', message: `演示服务尚未完成配置：缺少 ${missingFields.join('、')}。` }, 503);
  }

  let body: { contractText?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ message: '请求格式错误。' }, 400);
  }

  const contractText = typeof body.contractText === 'string' ? body.contractText.trim() : '';
  if (!contractText) return json({ message: '请先输入合同文本。' }, 400);
  if (contractText.length > MAX_CONTRACT_LENGTH) {
    return json({ message: `合同文本不能超过 ${MAX_CONTRACT_LENGTH.toLocaleString()} 个字符。` }, 413);
  }

  try {
    const upstreamResponse = await fetch(`${baseUrl}/v1/workflow/stream_run`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workflow_id: workflowId,
        parameters: { contract_text: contractText },
        ...(botId ? { bot_id: botId } : {}),
      }),
    });

    if (!upstreamResponse.ok || !upstreamResponse.body) {
      const payload = parseJson(await upstreamResponse.text());
      console.error('coze workflow request failed', { status: upstreamResponse.status, code: payload?.code });
      return json({ code: 'COZE_REQUEST_FAILED', message: cozeFailureMessage(upstreamResponse.status, payload) }, 502);
    }

    return new Response(upstreamResponse.body, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-store',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    console.error('contract review upstream request failed', error);
    return json({ code: 'UPSTREAM_UNREACHABLE', message: '无法连接 Coze API，请检查 COZE_API_BASE_URL 和 Netlify Function 网络。' }, 502);
  }
};

export const config: Config = {
  path: '/api/contract-review',
};
