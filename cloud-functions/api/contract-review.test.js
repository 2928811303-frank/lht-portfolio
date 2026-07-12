// @vitest-environment node

import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestPost } from './contract-review.js';

const sampleReview = {
  overall_risk: { score: 72, level: '高风险', summary: ['违约责任单方免责'] },
  risk_items: [],
  compliance_items: [],
};

function createContext(env = {}) {
  return {
    env,
    request: new Request('http://localhost/api/contract-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contractText: '测试合同：双方未约定违约责任。' }),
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

    const response = await onRequestPost(createContext());
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.code).toBe('CONFIG_MISSING');
    expect(body.message).toContain('COZE_WORKFLOW_ID');
    expect(body.message).toContain('COZE_API_TOKEN');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('parses a successful Coze review_json response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 0,
          msg: 'Success',
          data: JSON.stringify({ review_json: JSON.stringify(sampleReview) }),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const response = await onRequestPost(
      createContext({
        COZE_WORKFLOW_ID: '7660029001813131302',
        COZE_API_TOKEN: 'test-token',
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.review).toEqual(sampleReview);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.coze.cn/v1/workflow/run',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it.each([
    ['object', sampleReview],
    ['fenced JSON', `\`\`\`json\n${JSON.stringify(sampleReview)}\n\`\`\``],
    ['double encoded JSON', JSON.stringify(JSON.stringify(sampleReview))],
  ])('parses review_json returned as %s', async (_label, reviewJson) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ code: 0, data: JSON.stringify({ output: '报告正文', review_json: reviewJson }) }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const response = await onRequestPost(
      createContext({ COZE_WORKFLOW_ID: 'workflow-id', COZE_API_TOKEN: 'test-token' }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ review: sampleReview });
  });

  it('returns the Markdown report when a published workflow has an invalid review_json', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            code: 0,
            data: JSON.stringify({ output: '## 合同审查报告\n\n风险等级：高风险', review_json: '' }),
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const response = await onRequestPost(
      createContext({ COZE_WORKFLOW_ID: 'workflow-id', COZE_API_TOKEN: 'test-token' }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      report: '## 合同审查报告\n\n风险等级：高风险',
      mode: 'markdown-fallback',
    });
  });

  it('turns an unpublished workflow response into a diagnostic error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ code: 4200, msg: 'Workflow not published' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    const response = await onRequestPost(
      createContext({
        COZE_WORKFLOW_ID: '7660029001813131302',
        COZE_API_TOKEN: 'test-token',
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.code).toBe('COZE_REQUEST_FAILED');
    expect(body.message).toContain('尚未发布');
  });
});
