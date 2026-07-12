// @vitest-environment node

import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestPost } from './contract-review.js';

const env = {
  COZE_WORKFLOW_ID: '7660029001813131302',
  COZE_API_TOKEN: 'test-token',
};

function createContext(customEnv = env, contractText = '测试合同：双方未约定违约责任。') {
  return {
    env: customEnv,
    request: new Request('http://localhost/api/contract-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contractText }),
    }),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('contract review cloud function', () => {
  it('reports missing secrets without calling Coze', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const response = await onRequestPost(createContext({}));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.code).toBe('CONFIG_MISSING');
    expect(body.message).toContain('COZE_WORKFLOW_ID');
    expect(body.message).toContain('COZE_API_TOKEN');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('proxies the domestic Coze workflow event stream without async mode', async () => {
    const sse = [
      'event: Message',
      'data: {"content":"{\\"output\\":\\"报告\\",\\"review_json\\":\\"{}\\"}","node_title":"结束","node_is_finish":true}',
      '',
      'event: Done',
      'data: {}',
      '',
    ].join('\n');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const response = await onRequestPost(createContext());

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('text/event-stream');
    expect(await response.text()).toBe(sse);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.coze.cn/v1/workflow/stream_run',
      expect.objectContaining({ method: 'POST' }),
    );
    const requestBody = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(requestBody.workflow_id).toBe(env.COZE_WORKFLOW_ID);
    expect(requestBody.parameters.contract_text).toContain('测试合同');
    expect(requestBody).not.toHaveProperty('is_async');
  });

  it('rejects empty contract text before calling Coze', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const response = await onRequestPost(createContext(env, '   '));

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('turns an upstream authentication failure into a diagnostic error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ code: 4100, msg: 'authentication is invalid' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    const response = await onRequestPost(createContext());
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.code).toBe('COZE_REQUEST_FAILED');
    expect(body.message).toContain('鉴权失败');
  });
});
