import { type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Mail, Phone, Play, Sparkles } from 'lucide-react';
import { cases, profile, type PortfolioCase } from '../data/portfolio';
import { LegalAgentWorkbench } from './LegalAgentWorkbench';
import './dashboard.css';

function DashboardLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

function DashboardHeader() {
  return (
    <header className="dashboard-header">
      <DashboardLink href="/dashboard" className="dashboard-brand">
        <span className="dashboard-brand-symbol" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span>
          LI HAOYANG
          <small>AI PM</small>
        </span>
      </DashboardLink>

      <nav aria-label="Dashboard 主导航">
        <DashboardLink href="/dashboard" className="is-active">
          首页
        </DashboardLink>
        <a href="#dashboard-cases">案例</a>
        <a href="#dashboard-contact">联系</a>
      </nav>
    </header>
  );
}

function ProjectCard({ item, tone }: { item: PortfolioCase; tone: 'mint' | 'sage' | 'purple' | 'coral' }) {
  return (
    <article className={`dashboard-project-card dashboard-project-${tone}`}>
      <div className="dashboard-project-topline">
        <span>{item.status}</span>
        <ArrowUpRight size={20} aria-hidden="true" />
      </div>
      <div>
        <p className="dashboard-kicker">Selected case</p>
        <h2>{item.shortTitle}</h2>
        <p className="dashboard-project-summary">{item.summary}</p>
      </div>
      <div className="dashboard-project-footer">
        <div>
          <strong>{item.metrics[0].value}</strong>
          <span>{item.metrics[0].label}</span>
        </div>
        <DashboardLink href={`/dashboard/cases/${item.slug}`}>
          查看完整案例
          <ArrowRight size={18} />
        </DashboardLink>
      </div>
    </article>
  );
}

function DashboardHome() {
  const caseTones: Record<string, 'mint' | 'sage' | 'purple' | 'coral'> = {
    'legal-agent': 'mint',
    'pharma-supply-chain': 'purple',
    'ai-game-companion': 'coral',
    zawudijiao: 'sage',
  };
  const featuredCases = [...cases].sort((left, right) => {
    if (left.slug === 'pharma-supply-chain') return -1;
    if (right.slug === 'pharma-supply-chain') return 1;
    return 0;
  });

  return (
    <>
      <DashboardHeader />
      <div className="dashboard-page">
        <section className="dashboard-bento-hero">
          <article className="dashboard-card dashboard-hero-card">
            <div className="dashboard-hero-orb dashboard-hero-orb-one" />
            <div className="dashboard-hero-orb dashboard-hero-orb-two" />
            <p className="dashboard-kicker">Portfolio 2026 · AI Product Manager</p>
            <h1>{profile.title}</h1>
            <p className="dashboard-hero-copy">{profile.oneLiner}</p>
            <div className="dashboard-actions">
              <a href="#dashboard-cases">
                查看项目
                <ArrowRight size={18} />
              </a>
              <a href={`mailto:${profile.email}`}>联系我</a>
            </div>
          </article>

          <aside className="dashboard-card dashboard-profile-card">
            <div className="dashboard-profile-badge">
              <Sparkles size={22} />
            </div>
            <div>
              <p className="dashboard-kicker">Profile</p>
              <strong>{profile.name}</strong>
            </div>
            <span className="dashboard-available">
              <i />
              Open to work
            </span>
          </aside>
        </section>

        <section id="dashboard-cases" className="dashboard-project-grid" aria-label="精选案例">
          {featuredCases.map((item, index) => (
            <ProjectCard key={item.slug} item={item} tone={caseTones[item.slug] || (['mint', 'purple', 'coral', 'sage'] as const)[index % 4]} />
          ))}
        </section>

        <section className="dashboard-metric-grid" aria-label="关键成果">
          <article>
            <span>Completed cases</span>
            <strong>{cases.length}</strong>
            <p>完整产品案例</p>
          </article>
          <article className="dashboard-metric-purple">
            <span>Best validation</span>
            <strong>{cases[0].metrics[0].value}</strong>
            <p>最高人工验收</p>
          </article>
          <article>
            <span>Delivery</span>
            <strong>0→1</strong>
            <p>产品与全栈交付</p>
          </article>
        </section>

        <section id="dashboard-contact" className="dashboard-card dashboard-contact-card">
          <div>
            <p className="dashboard-kicker">Contact</p>
            <h2>一起聊点能落地的 AI 产品</h2>
          </div>
          <div className="dashboard-contact-links">
            <a href={`mailto:${profile.email}`}>
              <Mail size={18} />
              {profile.email}
            </a>
            <a href={`tel:${profile.phone}`}>
              <Phone size={18} />
              {profile.phone}
            </a>
          </div>
        </section>
      </div>
    </>
  );
}

function DashboardCasePage({ item }: { item: PortfolioCase }) {
  const boundaryHighlight = item.highlights.find(({ title }) => /风险|边界|合规/.test(title));

  return (
    <>
      <DashboardHeader />
      <article className="dashboard-page dashboard-case-page">
        <section
          className={`dashboard-card dashboard-case-hero ${
            item.slug === 'legal-agent' ? 'dashboard-case-mint' : 'dashboard-case-sage'
          }`}
        >
          <DashboardLink href="/dashboard" className="dashboard-back-link">
            ← 返回工作台
          </DashboardLink>
          <p className="dashboard-kicker">Case study · {item.status}</p>
          <h1>{item.title}</h1>
          <p className="dashboard-case-subtitle">{item.subtitle}</p>
          <div className="dashboard-case-meta">
            <span>{item.role}</span>
            {item.tags.slice(0, 3).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </section>

        {item.slug === 'legal-agent' && <LegalAgentWorkbench />}

        <section className="dashboard-card dashboard-video-panel" aria-label="项目演示视频">
          <div className="dashboard-video-icon">
            <Play size={20} fill="currentColor" />
          </div>
          <div>
            <p className="dashboard-kicker">Demo video</p>
            <h2>{item.video.title}</h2>
            <p>{item.video.description}</p>
          </div>
          {item.video.href ? (
            <a href={item.video.href} target="_blank" rel="noreferrer">
              观看演示
              <ArrowUpRight size={18} />
            </a>
          ) : (
            <span>录制中</span>
          )}
        </section>

        <section className="dashboard-metric-grid dashboard-case-metrics" aria-label="人工测评成果">
          {item.metrics.map((metric) => (
            <article key={metric.label}>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <p>{metric.note}</p>
            </article>
          ))}
        </section>

        <section className="dashboard-section dashboard-case-highlights">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-kicker">Product highlights</p>
              <h2>关键产品判断</h2>
            </div>
            <p>从范围选择、方案结构到验证方式，快速看到项目里最重要的产品决策。</p>
          </div>
          <div className="dashboard-highlight-grid">
            {item.highlights.map(({ title, description, Icon }, index) => (
              <article className={`dashboard-card tone-${index % 3}`} key={title}>
                <span className="dashboard-icon-box">
                  <Icon size={21} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-case-sections" aria-label="案例复盘">
          {item.sections.map((section, index) => (
            <section className="dashboard-card dashboard-story-card" key={section.title}>
              <div className="dashboard-story-number">{String(index + 1).padStart(2, '0')}</div>
              <div>
                <h2>{section.title}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.points && (
                  <ul>
                    {section.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </section>

        {boundaryHighlight && (
          <aside className="dashboard-card dashboard-risk-card">
            <div className="dashboard-risk-icon">!</div>
            <div>
              <p className="dashboard-kicker">Boundary &amp; risk</p>
              <h2>{boundaryHighlight.title}</h2>
              <p>{boundaryHighlight.description}</p>
            </div>
          </aside>
        )}

        {item.externalLinks.length > 0 && (
          <section className="dashboard-card dashboard-project-links">
            <div>
              <p className="dashboard-kicker">Project links</p>
              <h2>体验入口</h2>
            </div>
            <div>
              {item.externalLinks.map((link) =>
                link.href ? (
                  <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                    <ArrowUpRight size={18} />
                  </a>
                ) : (
                  <span className="dashboard-disabled-link" key={link.label}>
                    体验地址待补充
                  </span>
                ),
              )}
            </div>
          </section>
        )}
      </article>
    </>
  );
}

function DashboardNotFound() {
  return (
    <>
      <DashboardHeader />
      <section className="dashboard-page">
        <article className="dashboard-card dashboard-not-found">
          <span>404</span>
          <h1>这个案例暂时不存在</h1>
          <p>可以先返回工作台，看看已经完成的项目。</p>
          <DashboardLink href="/dashboard">返回工作台</DashboardLink>
        </article>
      </section>
    </>
  );
}

export function DashboardApp({ pathname }: { pathname: string }) {
  const caseSlug = pathname.startsWith('/dashboard/cases/')
    ? pathname.replace('/dashboard/cases/', '')
    : '';
  const currentCase = cases.find((item) => item.slug === caseSlug);

  return (
    <main className="dashboard-shell" data-pathname={pathname}>
      {pathname === '/dashboard' && <DashboardHome />}
      {currentCase && <DashboardCasePage item={currentCase} />}
      {pathname !== '/dashboard' && !currentCase && <DashboardNotFound />}
    </main>
  );
}
