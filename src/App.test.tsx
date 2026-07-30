import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';
import { cases, profile } from './data/portfolio';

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
    cases.forEach(({ shortTitle }) => {
      expect(screen.getAllByText(shortTitle).length).toBeGreaterThan(0);
    });
    expect(screen.getByText('用项目细节说明判断')).toBeInTheDocument();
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

  it('renders the homepage positioning, project method, completed cases, and contact without Power AI', () => {
    window.history.pushState({}, '', '/');

    render(<App />);

    expect(screen.getByRole('heading', { name: 'AI 应用产品经理' })).toBeInTheDocument();
    expect(screen.getByText(/先缩范围/)).toBeInTheDocument();
    expect(screen.getByText(/让结果可核验/)).toBeInTheDocument();
    expect(screen.getByText(/留出 P2 边界/)).toBeInTheDocument();
    expect(screen.getAllByText(/法律 Agent/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/医药经营决策平台/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/AI 游戏队友/).length).toBeGreaterThan(0);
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

  it('locates every review item when Coze only returns a clause name', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        review: {
          overall_risk: { score: 75, level: '高风险', summary: [] },
          risk_items: [
            { id: 'risk-subject', clause_name: '合同标的', level: '中', reason: '履约要求较多。' },
            { id: 'risk-payment', clause_name: '价格与支付条款', level: '中', reason: '成本扣除不透明。' },
            { id: 'risk-breach', clause_name: '违约责任', level: '高', reason: '违约金过高。' },
          ],
          compliance_items: [
            { id: 'compliance-dispute', clause_name: '争议解决方式', status: '不合规', overview: '仲裁地对乙方不利。' },
          ],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/dashboard/cases/legal-agent');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '加载示例' }));
    fireEvent.click(screen.getByRole('button', { name: '开始审查' }));

    await waitFor(() => expect(screen.getAllByText('定位原文')).toHaveLength(4));
    const contractInput = screen.getByRole('textbox', { name: '合同文本输入' }) as HTMLTextAreaElement;

    fireEvent.click(screen.getByRole('button', { name: /合同标的/ }));
    expect(contractInput.value.slice(contractInput.selectionStart, contractInput.selectionEnd)).toContain('第二条 合作内容与要求');

    fireEvent.click(screen.getByRole('button', { name: /价格与支付条款/ }));
    expect(contractInput.value.slice(contractInput.selectionStart, contractInput.selectionEnd)).toContain('第三条 收益分配');

    fireEvent.click(screen.getByRole('button', { name: /违约责任/ }));
    expect(contractInput.value.slice(contractInput.selectionStart, contractInput.selectionEnd)).toBe('违约责任');

    fireEvent.click(screen.getByRole('button', { name: /争议解决方式/ }));
    expect(contractInput.value.slice(contractInput.selectionStart, contractInput.selectionEnd)).toContain('第五条 争议解决');
    vi.unstubAllGlobals();
  });

  it('parses the domestic Coze workflow event stream', async () => {
    const workflowOutput = {
      output: '报告正文',
      review_json: JSON.stringify({
        overall_risk: { score: 85, level: '高风险', summary: [] },
        risk_items: [],
        compliance_items: [],
      }),
    };
    const sse = [
      'event: Message',
      `data: ${JSON.stringify({
        content: JSON.stringify(workflowOutput),
        node_title: '结束',
        node_is_finish: true,
      })}`,
      '',
      'event: Done',
      'data: {}',
      '',
    ].join('\n');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'Content-Type': 'text/event-stream; charset=utf-8' }),
      text: async () => sse,
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/dashboard/cases/legal-agent');
    render(<App />);

    fireEvent.change(screen.getByRole('textbox', { name: '合同文本输入' }), {
      target: { value: '这是一份超过一百字的合同测试文本，用于验证国内版流式链路。'.repeat(3) },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始审查' }));

    await waitFor(() => expect(screen.getByText('85')).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledTimes(1);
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
