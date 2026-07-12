import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';
import { capabilities, cases, profile } from './data/portfolio';

describe('AI PM portfolio', () => {
  it('renders the dashboard homepage at the root and keeps the dashboard route working', () => {
    window.history.pushState({}, '', '/');
    const root = render(<App />);

    expect(root.container.querySelector('.dashboard-shell')).toBeInTheDocument();
    expect(root.container.querySelector('.app-shell')).not.toBeInTheDocument();
    root.unmount();

    window.history.pushState({}, '', '/dashboard');
    const dashboard = render(<App />);

    expect(dashboard.container.querySelector('.dashboard-shell')).toBeInTheDocument();
    expect(dashboard.container.querySelector('.app-shell')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: profile.title })).toBeInTheDocument();
  });

  it('renders the dashboard Bento overview from shared portfolio data', () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    expect(screen.getByText(profile.oneLiner)).toBeInTheDocument();
    expect(screen.getAllByText(cases[0].shortTitle).length).toBeGreaterThan(0);
    expect(screen.getAllByText(cases[1].shortTitle).length).toBeGreaterThan(0);
    capabilities.forEach(({ title }) => {
      expect(screen.getByText(title)).toBeInTheDocument();
    });
    expect(screen.getByText(profile.email)).toBeInTheDocument();
  });

  it('expands and collapses the dashboard game easter egg', () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    const toggle = screen.getByRole('button', { name: '展开游戏彩蛋' });
    expect(screen.queryByText('小游戏入口预留中。')).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(screen.getByText('小游戏入口预留中。')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '收起游戏彩蛋' })).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: '收起游戏彩蛋' }));
    expect(screen.queryByText('小游戏入口预留中。')).not.toBeInTheDocument();
  });

  it.each(cases)('renders dashboard case $slug from shared data', (item) => {
    window.history.pushState({}, '', `/dashboard/cases/${item.slug}`);
    render(<App />);

    expect(screen.getByRole('heading', { name: item.title })).toBeInTheDocument();
    item.metrics.forEach(({ value }) => {
      expect(screen.getAllByText(value).length).toBeGreaterThan(0);
    });
    item.highlights.forEach(({ title }) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
  });

  it('renders the dashboard not-found card for an unknown dashboard path', () => {
    window.history.pushState({}, '', '/dashboard/cases/missing');
    render(<App />);

    expect(screen.getByRole('heading', { name: '这个案例暂时不存在' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '返回工作台' })).toHaveAttribute('href', '/dashboard');
  });

  it('renders the homepage positioning, capabilities, completed cases, and contact without Power AI', () => {
    window.history.pushState({}, '', '/');

    render(<App />);

    expect(screen.getByRole('heading', { name: 'AI 应用产品经理' })).toBeInTheDocument();
    expect(screen.getByText(/用户洞察/)).toBeInTheDocument();
    expect(screen.getByText(/产品定义/)).toBeInTheDocument();
    expect(screen.getByText(/AI\/全栈方案设计/)).toBeInTheDocument();
    expect(screen.getAllByText(/法律 Agent/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/杂物地窖/).length).toBeGreaterThan(0);
    expect(screen.getByText('17718964612@163.com')).toBeInTheDocument();
    expect(screen.getByText('17718964612')).toBeInTheDocument();
    expect(screen.queryByText(/Power AI/i)).not.toBeInTheDocument();
  });

  it('renders the legal agent case with validation evidence and risk boundary', () => {
    window.history.pushState({}, '', '/cases/legal-agent');

    render(<App />);

    expect(screen.getByRole('heading', { name: /法律 Agent/ })).toBeInTheDocument();
    expect(screen.getAllByText(/民法典知识库/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/合同审查工作流/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/46\/50/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/不构成法律意见/).length).toBeGreaterThan(0);
  });

  it('renders the contract review workbench on the dashboard legal agent case', () => {
    window.history.pushState({}, '', '/dashboard/cases/legal-agent');
    render(<App />);

    expect(screen.getByRole('heading', { name: '合同审查工作台' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '合同文本输入' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '加载示例' })).toBeInTheDocument();
    expect(screen.getByText('合同审查人工测试')).toBeInTheDocument();
  });

  it('loads the production live-streaming agency contract example', () => {
    window.history.pushState({}, '', '/dashboard/cases/legal-agent');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '加载示例' }));

    const contractInput = screen.getByRole('textbox', { name: '合同文本输入' }) as HTMLTextAreaElement;
    expect(contractInput.value).toContain('《独家直播经纪合作协议》');
    expect(contractInput.value).toContain('违约金50万元');
  });

  it('renders the structured contract review response in the workbench', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        review: {
          overall_risk: { score: 72, level: '高风险', summary: ['违约责任单方免责'] },
          risk_items: [
            {
              id: 'risk-1',
              clause_name: '违约责任',
              level: '高',
              reason: '甲方责任缺失。',
              source_excerpt: '甲方不承担任何赔偿责任。',
            },
          ],
          compliance_items: [],
          disclaimer: '本报告由 AI 生成，不构成法律意见，仅供参考。',
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/dashboard/cases/legal-agent');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '加载示例' }));
    fireEvent.click(screen.getByRole('button', { name: '开始审查' }));

    await waitFor(() => expect(screen.getByText('72')).toBeInTheDocument());
    expect(screen.getByText('甲方责任缺失。')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/contract-review',
      expect.objectContaining({ method: 'POST' }),
    );
    vi.unstubAllGlobals();
  });

  it('polls an asynchronous Coze workflow until the structured review is ready', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => ({ executeId: 'execute-123', status: 'running' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => ({ status: 'running' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          review: {
            overall_risk: { score: 85, level: '高风险', summary: [] },
            risk_items: [],
            compliance_items: [],
          },
        }),
      });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/dashboard/cases/legal-agent');
    render(<App />);

    fireEvent.change(screen.getByRole('textbox', { name: '合同文本输入' }), {
      target: { value: '这是一份超过一百字的合同测试文本，用于验证异步轮询链路。'.repeat(3) },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始审查' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_000);
    });

    expect(screen.getByText('85')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/contract-review?execute_id=execute-123',
    );
    expect(fetchMock).toHaveBeenCalledTimes(3);
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('renders the Markdown fallback when review_json is unavailable', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        report: '## 合同审查报告\n\n风险等级：高风险',
        mode: 'markdown-fallback',
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/dashboard/cases/legal-agent');
    render(<App />);

    fireEvent.change(screen.getByRole('textbox', { name: '合同文本输入' }), {
      target: { value: '测试合同文本' },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始审查' }));

    await waitFor(() => expect(screen.getByText(/当前显示文本报告/)).toBeInTheDocument());
    expect(screen.getByText(/风险等级：高风险/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('forwards EdgeOne preview authorization parameters to the API route', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        review: {
          overall_risk: { score: 10, level: '低风险', summary: [] },
          risk_items: [],
          compliance_items: [],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState(
      {},
      '',
      '/dashboard/cases/legal-agent?eo_time=123456&eo_token=preview-token&ignored=value',
    );
    render(<App />);

    fireEvent.change(screen.getByRole('textbox', { name: '合同文本输入' }), {
      target: { value: '测试合同文本' },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始审查' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/contract-review?eo_time=123456&eo_token=preview-token',
      expect.objectContaining({ method: 'POST' }),
    );
    vi.unstubAllGlobals();
  });

  it('renders the Zawudijiao case as a product management full-stack design story', () => {
    window.history.pushState({}, '', '/cases/zawudijiao');

    render(<App />);

    expect(screen.getByRole('heading', { name: /杂物地窖/ })).toBeInTheDocument();
    expect(screen.getByText(/全栈产品设计/)).toBeInTheDocument();
    expect(screen.getAllByText(/用户定位/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/PRD/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/云函数/).length).toBeGreaterThan(0);
    expect(screen.getByText(/联系方式保护/)).toBeInTheDocument();
    expect(screen.getByText(/学校列表缓存/)).toBeInTheDocument();
    expect(screen.queryByText(/AI 自动分类/)).not.toBeInTheDocument();
  });
});
