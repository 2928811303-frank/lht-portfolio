// @vitest-environment node

import { afterEach, describe, expect, it, vi } from 'vitest';
import contractReview, { config } from '../../netlify/functions/contract-review';

type NetlifyEnv = Record<string, string | undefined>;

function setNetlifyEnv(values: NetlifyEnv) {
  (globalThis as typeof globalThis & { Netlify: typeof Netlify }).Netlify = {
    env: { get: (name: string) => values[name] },
  } as unknown as typeof Netlify;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Netlify contract review function', () => {
  it('uses the portfolio API path', () => {
    expect(config.path).toBe('/api/contract-review');
  });

  it('reports missing secrets without calling Coze', async () => {
    setNetlifyEnv({});
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const response = await contractReview(new Request('https://example.test/api/contract-review', { method: 'POST' }));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ code: 'CONFIG_MISSING' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('proxies the Coze event stream without exposing the token', async () => {
    setNetlifyEnv({ COZE_WORKFLOW_ID: 'workflow-1', COZE_API_TOKEN: 'test-token' });
    const sse = 'event: Done\ndata: {}\n\n';
    const fetchMock = vi.fn().mockResolvedValue(new Response(sse, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const response = await contractReview(
      new Request('https://example.test/api/contract-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractText: '测试合同文本' }),
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('text/event-stream');
    expect(await response.text()).toBe(sse);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.coze.cn/v1/workflow/stream_run',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      workflow_id: 'workflow-1',
      parameters: { contract_text: '测试合同文本' },
    });
  });
});
