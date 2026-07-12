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

const exampleContract = `实习协议（节选）

甲方：某科技有限公司
乙方：张某某

第二条 乙方在甲方生产实习和毕业设计期间，甲方应提供安全的工作环境与设施保障。

第三条 如发生安全事故，由乙方自行负责。甲方不承担任何赔偿责任。

第四条 本协议自双方签字之日起生效。`;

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

export function LegalAgentWorkbench() {
  const [contractText, setContractText] = useState('');
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedExcerpt, setSelectedExcerpt] = useState('');
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const locateExcerpt = (excerpt?: string) => {
    const cleanExcerpt = String(excerpt || '').trim();
    if (!cleanExcerpt) return;

    setSelectedExcerpt(cleanExcerpt);
    const start = contractText.indexOf(cleanExcerpt);
    const element = textAreaRef.current;
    if (start < 0 || !element) return;

    element.focus();
    element.setSelectionRange(start, start + cleanExcerpt.length);
    const lineHeight = Number.parseFloat(getComputedStyle(element).lineHeight) || 24;
    const linesBefore = contractText.slice(0, start).split('\n').length - 1;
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
    setErrorMessage('');
    setSelectedExcerpt('');

    try {
      const response = await fetch(getContractReviewEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractText: text }),
      });
      const payload: unknown = await response.json().catch(() => null);
      const fallbackMessage =
        response.status === 401 && window.location.hostname.endsWith('.edgeone.cool')
          ? 'EdgeOne 预览授权已失效，请使用控制台生成的新预览链接；公开体验需绑定自定义域名。'
          : '暂时无法完成审查，请稍后重试。';
      const message =
        typeof payload === 'object' && payload !== null && 'message' in payload && typeof payload.message === 'string'
          ? payload.message
          : fallbackMessage;
      const review =
        typeof payload === 'object' && payload !== null && 'review' in payload && isReviewResult(payload.review)
          ? payload.review
          : null;

      if (!response.ok || !review) {
        throw new Error(message);
      }

      setResult(review);
      setStatus('idle');
    } catch (error) {
      setResult(null);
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
              <p>这可能需要几十秒，请勿关闭页面。</p>
            </div>
          )}

          {status !== 'loading' && !result && (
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
                  const excerpt = item.excerpt;
                  return (
                    <button
                      type="button"
                      className="dashboard-report-item"
                      key={item.id || `${title}-${index}`}
                      onClick={() => locateExcerpt(excerpt)}
                    >
                      <span className={isRisk ? 'dashboard-report-level is-risk' : 'dashboard-report-level'}>
                        {item.label || (isRisk ? '风险' : '待修订')}
                      </span>
                      <b>{title}</b>
                      {detail && <p>{detail}</p>}
                      {!isRisk && item.suggestion && <p className="dashboard-report-suggestion">建议：{item.suggestion}</p>}
                      {excerpt && <span className="dashboard-locate-link"><MapPin size={14} />定位原文</span>}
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
