import { useRef, useState } from 'react';
import { AlertTriangle, FileSearch, LoaderCircle, MapPin, ShieldCheck } from 'lucide-react';

type RiskItem = {
  id?: string;
  clause_name?: string;
  level?: string;
  reason?: string;
  source_excerpt?: string;
};

type ComplianceItem = {
  id?: string;
  clause_name?: string;
  status?: string;
  overview?: string;
  suggestion?: string;
  source_excerpt?: string;
};

type ReviewResult = {
  overall_risk?: {
    score?: number;
    level?: string;
    summary?: string[];
  };
  risk_items?: RiskItem[];
  compliance_items?: ComplianceItem[];
  compliant_clauses?: string[];
  disclaimer?: string;
};

type ReportItem = {
  kind: 'risk' | 'compliance';
  id?: string;
  clauseName?: string;
  label?: string;
  detail?: string;
  suggestion?: string;
  excerpt?: string;
};

type TextLocation = {
  start: number;
  end: number;
  label: string;
};

const exampleContract = `《独家直播经纪合作协议》
甲方：XX文化传媒有限公司
乙方：[你的名字]

第一条 合作性质
1.1 本协议为独家商业合作协议，双方不建立任何形式的劳动或劳务关系。乙方不享受甲方提供的社保、公积金、带薪年假、加班费等任何劳动法规定的福利待遇。

第二条 合作内容与要求
2.1 乙方需在甲方指定的平台进行直播，每月有效开播天数不低于26天，每日有效直播时长不低于8小时。
2.2 乙方需遵守甲方制定的《主播行为规范》及考勤制度，未经甲方书面同意，不得私自参与任何第三方商业活动。
2.3 甲方为乙方提供价值20,000元的“新人启航培训包”（含话术、形体、设备使用等），该费用从乙方首月收益中扣除。

第三条 收益分配
3.1 乙方直播产生的总流水，在扣除平台服务费、税费、推广费、服装道具费、场地水电费及甲方运营成本后，剩余部分由甲乙双方按3:7比例分成（甲方30%，乙方70%）。
3.2 上述“运营成本”的具体金额及明细由甲方单方核算并提供，乙方有权在次月10日前提出异议，但不得以此为由拒绝或延迟履行直播义务。

第四条 违约责任
4.1 若乙方在合同期内（3年）单方面解除合同、无故停播超过3天或违反独家约定，需向甲方支付违约金50万元，并全额退还已发放的签约费及培训费。
4.2 若因平台封禁、政策调整等不可归责于甲方的原因导致乙方无法继续直播，不视为甲方违约，乙方仍需按4.1条承担违约责任。

第五条 争议解决
5.1 因本协议引起的任何争议，双方应友好协商；协商不成，必须提交甲方所在地仲裁委员会进行仲裁，仲裁费用由败诉方承担。

甲方（盖章）：XX文化传媒有限公司
授权代表（签字）：
日期：____年__月__日
乙方（签字）：
身份证号：
日期：____年__月__日`;

function isReviewResult(value: unknown): value is ReviewResult {
  return typeof value === 'object' && value !== null;
}

function getContractReviewEndpoint() {
  const previewParams = new URLSearchParams();
  const currentParams = new URLSearchParams(window.location.search);

  ['eo_time', 'eo_token'].forEach((key) => {
    const value = currentParams.get(key);
    if (value) previewParams.set(key, value);
  });
  const query = previewParams.toString();
  return query ? `/api/contract-review?${query}` : '/api/contract-review';
}

function parseJsonDeep(value: unknown, maxDepth = 4): unknown {
  let current = value;
  for (let depth = 0; depth < maxDepth && typeof current === 'string'; depth += 1) {
    const cleaned = current
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    try {
      current = JSON.parse(cleaned);
    } catch {
      break;
    }
  }
  return current;
}

function parseCozeEventStream(streamText: string): { review?: ReviewResult; report?: string } {
  let workflowOutput: unknown;

  streamText
    .replace(/\r\n/g, '\n')
    .split(/\n\n+/)
    .forEach((block) => {
      const lines = block.split('\n');
      const event = lines.find((line) => line.startsWith('event:'))?.slice(6).trim();
      const dataText = lines
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trimStart())
        .join('\n');
      if (!dataText) return;

      const eventData = parseJsonDeep(dataText);
      if (event === 'Error') {
        const code =
          typeof eventData === 'object' && eventData !== null && 'error_code' in eventData
            ? String(eventData.error_code)
            : '';
        throw new Error(`Coze 工作流执行失败${code ? `（错误码 ${code}）` : ''}。`);
      }

      if (event === 'Message' && typeof eventData === 'object' && eventData !== null) {
        const content = 'content' in eventData ? eventData.content : eventData;
        const parsedContent = parseJsonDeep(content);
        if (parsedContent && typeof parsedContent === 'object') workflowOutput = parsedContent;
      }
    });

  if (!workflowOutput || typeof workflowOutput !== 'object') {
    throw new Error('Coze 工作流未返回可解析的结束节点结果。');
  }

  const reviewCandidate =
    'review_json' in workflowOutput
      ? workflowOutput.review_json
      : 'result' in workflowOutput
        ? workflowOutput.result
        : workflowOutput;
  const review = parseJsonDeep(reviewCandidate);
  if (isReviewResult(review)) return { review };

  const report = 'output' in workflowOutput && typeof workflowOutput.output === 'string'
    ? workflowOutput.output.trim()
    : '';
  if (report) return { report };

  throw new Error('Coze 工作流没有返回结构化 review_json，请检查结束节点输出。');
}

function getResponseFallbackMessage(status: number) {
  if (status === 401 && window.location.hostname.endsWith('.edgeone.cool')) {
    return 'EdgeOne 预览授权已失效，请使用控制台生成的新预览链接；公开体验需绑定自定义域名。';
  }
  if (status === 404) {
    return '合同审查接口尚未部署，请检查 EdgeOne 构建产物中的 Cloud Functions。';
  }
  if (status === 502) {
    return 'EdgeOne 函数执行失败（502），请在控制台查看 Cloud Functions 日志。';
  }
  if (status === 504) {
    return '合同审查执行超时（504），请检查工作流耗时和函数 maxDuration 配置。';
  }
  return '暂时无法完成审查，请稍后重试。';
}

function normalizeForMatch(value: string) {
  return value.toLowerCase().replace(/[\s，。；：、,.!?！？()（）《》“”"'【】\[\]<>]/g, '');
}

function findTextRange(text: string, query?: string): TextLocation | null {
  const target = String(query || '').trim();
  if (!target) return null;

  const exactStart = text.indexOf(target);
  if (exactStart >= 0) {
    return { start: exactStart, end: exactStart + target.length, label: target };
  }

  // Coze 有时会折叠换行、空格或全角标点。保留原始索引映射后再匹配，避免因此失去定位能力。
  const normalizedText: string[] = [];
  const originalIndexes: number[] = [];
  for (let index = 0; index < text.length; index += 1) {
    const normalized = normalizeForMatch(text[index]);
    if (normalized) {
      normalizedText.push(normalized);
      originalIndexes.push(index);
    }
  }
  const normalizedTarget = normalizeForMatch(target);
  const normalizedStart = normalizedText.join('').indexOf(normalizedTarget);
  if (normalizedStart < 0) return null;

  const start = originalIndexes[normalizedStart];
  const endIndex = normalizedStart + normalizedTarget.length - 1;
  const end = (originalIndexes[endIndex] ?? start) + 1;
  return { start, end, label: text.slice(start, end) };
}

function getClauseSections(text: string) {
  const headingPattern = /^\s*第[一二三四五六七八九十百千万\d]+条[^\n]*/gm;
  const headings = [...text.matchAll(headingPattern)];
  return headings.map((heading, index) => {
    const start = heading.index ?? 0;
    const end = index + 1 < headings.length ? headings[index + 1].index ?? text.length : text.length;
    return { start, end, title: heading[0], content: text.slice(start, end) };
  });
}

function getClauseSearchTerms(clauseName?: string) {
  const compactName = normalizeForMatch(clauseName || '');
  const terms = [compactName];
  const aliases: Array<{ pattern: RegExp; terms: string[] }> = [
    { pattern: /合同标的|合作内容|履行内容|服务内容/, terms: ['合作内容', '合作要求', '合同标的'] },
    { pattern: /价格|支付|费用|结算|收益|报酬/, terms: ['收益分配', '费用', '结算', '支付'] },
    { pattern: /违约|赔偿|解除/, terms: ['违约责任', '违约金', '解除合同'] },
    { pattern: /争议|仲裁|管辖/, terms: ['争议解决', '仲裁', '管辖'] },
    { pattern: /期限|有效期/, terms: ['合作期限', '合同期限'] },
  ];
  aliases.forEach((group) => {
    if (group.pattern.test(compactName)) terms.push(...group.terms.map(normalizeForMatch));
  });
  return terms.filter((term) => term.length >= 2);
}

function resolveLocation(text: string, item: ReportItem): TextLocation | null {
  const excerptLocation = findTextRange(text, item.excerpt);
  if (excerptLocation) return excerptLocation;

  const clauseNameLocation = findTextRange(text, item.clauseName);
  if (clauseNameLocation) return clauseNameLocation;

  const terms = getClauseSearchTerms(item.clauseName);
  const sections = getClauseSections(text);
  const bestSection = sections
    .map((section) => ({
      section,
      score: terms.reduce((score, term) => score + (normalizeForMatch(section.title).includes(term) ? 10 : 0) + (normalizeForMatch(section.content).includes(term) ? 1 : 0), 0),
    }))
    .sort((first, second) => second.score - first.score)[0];

  if (!bestSection || bestSection.score === 0) return null;
  return {
    start: bestSection.section.start,
    end: bestSection.section.end,
    label: bestSection.section.title.trim(),
  };
}

export function LegalAgentWorkbench() {
  const [contractText, setContractText] = useState('');
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [fallbackReport, setFallbackReport] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedExcerpt, setSelectedExcerpt] = useState('');
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const locateReportItem = (item: ReportItem) => {
    const location = resolveLocation(contractText, item);
    if (!location) return;

    setSelectedExcerpt(location.label);
    const element = textAreaRef.current;
    if (!element) return;

    element.focus();
    element.setSelectionRange(location.start, location.end);
    const lineHeight = Number.parseFloat(getComputedStyle(element).lineHeight) || 24;
    const linesBefore = contractText.slice(0, location.start).split('\n').length - 1;
    element.scrollTop = Math.max(0, linesBefore * lineHeight - element.clientHeight / 3);
  };

  const submitReview = async () => {
    const text = contractText.trim();
    if (!text) {
      setStatus('error');
      setErrorMessage('请先粘贴需要审查的合同文本。');
      return;
    }

    setStatus('loading');
    setResult(null);
    setFallbackReport('');
    setErrorMessage('');
    setSelectedExcerpt('');

    try {
      const response = await fetch(getContractReviewEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractText: text }),
      });
      const contentType = response.headers?.get?.('Content-Type') || '';
      const payload: unknown =
        response.ok && contentType.includes('text/event-stream')
          ? parseCozeEventStream(await response.text())
          : await response.json().catch(() => null);

      const fallbackMessage = getResponseFallbackMessage(response.status);
      const message =
        typeof payload === 'object' && payload !== null && 'message' in payload && typeof payload.message === 'string'
          ? payload.message
          : fallbackMessage;
      const review =
        typeof payload === 'object' && payload !== null && 'review' in payload && isReviewResult(payload.review)
          ? payload.review
          : null;
      const report =
        typeof payload === 'object' && payload !== null && 'report' in payload && typeof payload.report === 'string'
          ? payload.report
          : '';

      if (!response.ok || (!review && !report)) {
        throw new Error(message);
      }

      setResult(review);
      setFallbackReport(report);
      setStatus('idle');
    } catch (error) {
      setResult(null);
      setFallbackReport('');
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : '暂时无法完成审查，请稍后重试。');
    }
  };

  const score = result?.overall_risk?.score ?? 0;
  const level = result?.overall_risk?.level ?? '待审查';
  const riskItems = result?.risk_items ?? [];
  const complianceItems = result?.compliance_items ?? [];
  const reportItems = [
    ...riskItems.map((item) => ({
      kind: 'risk' as const,
      id: item.id,
      clauseName: item.clause_name,
      label: item.level,
      detail: item.reason,
      excerpt: item.source_excerpt,
    })),
    ...complianceItems.map((item) => ({
      kind: 'compliance' as const,
      id: item.id,
      clauseName: item.clause_name,
      label: item.status,
      detail: item.overview,
      suggestion: item.suggestion,
      excerpt: item.source_excerpt,
    })),
  ];

  return (
    <section className="dashboard-section dashboard-agent-demo" aria-labelledby="contract-workbench-title">
      <div className="dashboard-section-heading">
        <div>
          <p className="dashboard-kicker">Live experience</p>
          <h2 id="contract-workbench-title">合同审查工作台</h2>
        </div>
        <p>粘贴合同文本，查看风险量化、合规审查与修改建议。点击右侧问题，可在左侧定位相应条款。</p>
      </div>

      <div className="dashboard-agent-notice" role="note">
        <ShieldCheck size={18} aria-hidden="true" />
        演示环境不保存合同内容；请勿输入身份证号、联系方式、商业机密等敏感信息。
      </div>

      <div className="dashboard-workbench">
        <section className="dashboard-workbench-pane dashboard-contract-pane" aria-label="原合同内容">
          <div className="dashboard-workbench-heading">
            <div>
              <span className="dashboard-workbench-eyebrow">Original contract</span>
              <h3>原合同</h3>
            </div>
            <button type="button" className="dashboard-text-button" onClick={() => setContractText(exampleContract)}>
              加载示例
            </button>
          </div>
          <textarea
            ref={textAreaRef}
            value={contractText}
            onChange={(event) => setContractText(event.target.value)}
            placeholder="在这里粘贴合同文本。当前 MVP 仅支持纯文本输入。"
            aria-label="合同文本输入"
          />
          <div className="dashboard-contract-footer">
            <span>{contractText.length.toLocaleString()} 字</span>
            {selectedExcerpt && <span className="dashboard-location-status">已定位：{selectedExcerpt.slice(0, 20)}…</span>}
          </div>
        </section>

        <section className="dashboard-workbench-pane dashboard-report-pane" aria-live="polite" aria-label="合同审查结果">
          <div className="dashboard-workbench-heading">
            <div>
              <span className="dashboard-workbench-eyebrow">Review report</span>
              <h3>审查结果</h3>
            </div>
            {result && <span className="dashboard-risk-badge">{level}</span>}
          </div>

          {status === 'loading' && (
            <div className="dashboard-report-empty dashboard-report-loading">
              <LoaderCircle size={28} aria-hidden="true" />
              <strong>正在进行条款提取与风险审查…</strong>
              <p>复杂合同可能需要几分钟，请勿关闭页面。</p>
            </div>
          )}

          {status !== 'loading' && !result && !fallbackReport && (
            <div className="dashboard-report-empty">
              <FileSearch size={30} aria-hidden="true" />
              <strong>等待开始审查</strong>
              <p>{status === 'error' ? errorMessage : '审查完成后，这里会展示风险等级、问题说明和修改建议。'}</p>
            </div>
          )}

          {result && (
            <div className="dashboard-report-content">
              <div className="dashboard-score-card">
                <span>总体风险</span>
                <strong>{score}<small>/100</small></strong>
                <p>{level}</p>
              </div>

              {result.overall_risk?.summary && result.overall_risk.summary.length > 0 && (
                <div className="dashboard-summary-list">
                  <strong>主要风险点</strong>
                  <ul>{result.overall_risk.summary.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              )}

              <div className="dashboard-report-list">
                <strong>风险与修改建议</strong>
                {reportItems.map((item, index) => {
                  const isRisk = item.kind === 'risk';
                  const title = item.clauseName || '未命名条款';
                  const detail = item.detail;
                  const location = resolveLocation(contractText, item);
                  return (
                    <button
                      type="button"
                      className="dashboard-report-item"
                      key={item.id || `${title}-${index}`}
                      onClick={() => locateReportItem(item)}
                      disabled={!location}
                    >
                      <span className={isRisk ? 'dashboard-report-level is-risk' : 'dashboard-report-level'}>
                        {item.label || (isRisk ? '风险' : '待修订')}
                      </span>
                      <b>{title}</b>
                      {detail && <p>{detail}</p>}
                      {!isRisk && item.suggestion && <p className="dashboard-report-suggestion">建议：{item.suggestion}</p>}
                      {location && <span className="dashboard-locate-link"><MapPin size={14} />定位原文</span>}
                      {!location && <span className="dashboard-locate-link">未能匹配原文</span>}
                    </button>
                  );
                })}
              </div>

              {result.compliant_clauses && result.compliant_clauses.length > 0 && (
                <p className="dashboard-compliant-text">已识别合规：{result.compliant_clauses.join('、')}</p>
              )}
              <p className="dashboard-disclaimer"><AlertTriangle size={15} />{result.disclaimer || '本报告由 AI 生成，不构成法律意见，仅供参考。重要合同请咨询专业律师。'}</p>
            </div>
          )}

          {fallbackReport && (
            <div className="dashboard-report-content dashboard-report-markdown-fallback">
              <p className="dashboard-report-fallback-notice">
                当前显示文本报告；结构化卡片将在工作流最新版本发布后恢复。
              </p>
              <pre>{fallbackReport}</pre>
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-review-action">
        <button type="button" onClick={submitReview} disabled={status === 'loading'}>
          {status === 'loading' ? '正在审查…' : '开始审查'}
        </button>
        <span>文本版 MVP · 不支持 DOCX 上传</span>
      </div>
    </section>
  );
}
