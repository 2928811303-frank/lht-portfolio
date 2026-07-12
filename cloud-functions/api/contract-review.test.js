// @vitest-environment node

import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestGet, onRequestPost } from './contract-review.js';

const env = {
  COZE_WORKFLOW_ID: '7660029001813131302',
  COZE_API_TOKEN: 'test-token',
};

const sampleReview = {
  overall_risk: { score: 72, level: '高风险', summary: ['违约责任单方免责'] },
  risk_items: [],
  compliance_items: [],
};

function createPostContext(customEnv = {}) {
  return {
    env: customEnv,
    request: new Request('http://localhost/api/contract-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contractText: '测试合同：双方未约定违约责任。' }),
    }),
  };
}

function createGetContext(customEnv = env, executeId = 'execute-123') {
  return {
    env: customEnv,
    request: new Request(`http://localhost/api/contract-review?execute_id=${executeId}`),
  };
}

function cozeResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function historyResponse(output, executeStatus = 'Success') {
  return cozeResponse({
    code: 0,
    data: [
      {
        execute_id: 'execute-123',
        execute_status: executeStatus,
        output,
        error_code: executeStatus === 'Fail' ? '5000' : '',
        error_message: executeStatus === 'Fail' ? 'Workflow failed' : '',
      },
    ],
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('contract review cloud function', () => {
  it('reports missing secrets without calling Coze', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const response = await onRequestPost(createPostContext());
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.code).toBe('CONFIG_MISSING');
    expect(body.message).toContain('COZE_WORKFLOW_ID');
    expect(body.message).toContain('COZE_API_TOKEN');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('starts an asynchronous Coze workflow and returns its execute ID', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      cozeResponse({ code: 0, msg: 'Success', execute_id: 'execute-123', data: '' }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const response = await onRequestPost(createPostContext(env));
    const body = await response.json();

    expect(response.status).toBe(202);
    expect(body).toEqual({ executeId: 'execute-123', status: 'running' });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.coze.cn/v1/workflow/run',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"is_async":true'),
      }),
    );
  });

  it('returns running while the asynchronous workflow is in progress', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(historyResponse('', 'Running')));

    const response = await onRequestGet(createGetContext());

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ status: 'running' });
  });

  it.each([
    ['object', sampleReview],
    ['JSON string', JSON.stringify(sampleReview)],
    ['fenced JSON', `\`\`\`json\n${JSON.stringify(sampleReview)}\n\`\`\``],
    ['double encoded JSON', JSON.stringify(JSON.stringify(sampleReview))],
  ])('parses completed review_json returned as %s', async (_label, reviewJson) => {
    const output = JSON.stringify({ output: '报告正文', review_json: reviewJson });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(historyResponse(output)));

    const response = await onRequestGet(createGetContext());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ review: sampleReview });
  });

  it('returns the Markdown report when completed review_json is invalid', async () => {
    const output = JSON.stringify({
      output: '## 合同审查报告\n\n风险等级：高风险',
      review_json: '',
    });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(historyResponse(output)));

    const response = await onRequestGet(createGetContext());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      report: '## 合同审查报告\n\n风险等级：高风险',
      mode: 'markdown-fallback',
    });
  });

  it('reports an asynchronous workflow failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(historyResponse('', 'Fail')));

    const response = await onRequestGet(createGetContext());

    expect(response.status).toBe(502);
    expect((await response.json()).code).toBe('COZE_EXECUTION_FAILED');
  });

  it('rejects an invalid execute ID before calling Coze', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const response = await onRequestGet(createGetContext(env, '../unsafe'));

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('turns an unpublished workflow response into a diagnostic error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(cozeResponse({ code: 4200, msg: 'Workflow not published' })),
    );

    const response = await onRequestPost(createPostContext(env));
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.code).toBe('COZE_REQUEST_FAILED');
    expect(body.message).toContain('尚未发布');
  });
});
