import { useEffect, useState } from 'react';
import { ExternalLink, Mail, Menu, Phone, X } from 'lucide-react';
import clsx from 'clsx';
import { capabilities, cases, notesPreview, profile, type PortfolioCase } from './data/portfolio';
import { DashboardApp } from './dashboard/DashboardApp';

function usePathname() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const update = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);

  return pathname;
}

function navigate(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
  if (!href.startsWith('/')) {
    return;
  }

  event.preventDefault();
  window.history.pushState({}, '', href);
  window.dispatchEvent(new PopStateEvent('popstate'));
  const hash = href.includes('#') ? href.split('#')[1] : '';
  if (hash) {
    window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 0);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function SiteLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a href={href} onClick={(event) => navigate(event, href)} className={className}>
      {children}
    </a>
  );
}

function PatternPanel({ variant = 'lime' }: { variant?: 'lime' | 'red' | 'blue' }) {
  return (
    <div className={clsx('pattern-panel', `pattern-panel-${variant}`)} aria-hidden="true">
      <div className="pattern-grid" />
      <div className="pattern-mini pattern-mini-a" />
      <div className="pattern-mini pattern-mini-b" />
    </div>
  );
}

function Header() {
  return (
    <header className="site-header">
      <SiteLink href="/" className="brand-mark" aria-label="返回首页">
        <span>李豪涛</span>
        <small>AI PM</small>
      </SiteLink>

      <nav aria-label="主导航" className="main-nav">
        <SiteLink href="/#cases">Cases</SiteLink>
        <SiteLink href="/#notes">Notes</SiteLink>
        <SiteLink href="/#contact">Contact</SiteLink>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-copy">
        <p className="eyebrow">Portfolio 2026</p>
        <h1>{profile.title}</h1>
        <p className="hero-lede">{profile.oneLiner}</p>
        <p className="hero-meta">
          {profile.name} · {profile.education}
        </p>
        <div className="hero-actions">
          <a href="#cases" className="button button-primary">
            查看案例
          </a>
          <a href={`mailto:${profile.email}`} className="button button-secondary">
            <Mail size={18} />
            联系我
          </a>
        </div>
      </div>

      <PatternPanel variant="lime" />
    </section>
  );
}

function CapabilitiesSection() {
  return (
    <section className="section-block" aria-labelledby="capabilities-title">
      <div className="section-heading">
        <p className="eyebrow">Capability map</p>
        <h2 id="capabilities-title">能力画像</h2>
      </div>
      <div className="capability-grid">
        {capabilities.map(({ title, summary, proof, Icon }, index) => (
          <article key={title} className={clsx('capability-card', `tone-${index % 4}`)}>
            <div className="icon-box">
              <Icon size={24} />
            </div>
            <h3>{title}</h3>
            <p>{summary}</p>
            <span>{proof}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function CaseCard({ item, index }: { item: PortfolioCase; index: number }) {
  return (
    <article className={clsx('case-card', item.theme === 'green' ? 'case-card-green' : 'case-card-blue')}>
      <div className="case-card-top">
        <span>Case 0{index + 1}</span>
        <span>{item.status}</span>
      </div>
      <h3>{item.shortTitle}</h3>
      <p>{item.summary}</p>
      <div className="tag-row">
        {item.tags.slice(0, 4).map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <SiteLink href={`/cases/${item.slug}`} className="case-link">
        查看复盘
        <ExternalLink size={17} />
      </SiteLink>
    </article>
  );
}

function CasesSection() {
  return (
    <section className="section-block" id="cases" aria-labelledby="cases-title">
      <div className="section-heading section-heading-inline">
        <div>
          <p className="eyebrow">Selected cases</p>
          <h2 id="cases-title">已完成项目</h2>
        </div>
        <p>
          首版只放已经完成并有文档或验证材料的项目。后续更有深度的项目上线后，继续按同一套复盘结构追加。
        </p>
      </div>
      <div className="case-grid">
        {cases.map((item, index) => (
          <CaseCard key={item.slug} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}

function NotesAndLab() {
  const [open, setOpen] = useState(false);

  return (
    <section className="notes-lab" id="notes" aria-labelledby="notes-title">
      <article className="notes-panel">
        <p className="eyebrow">Notes</p>
        <h2 id="notes-title">{notesPreview.title}</h2>
        <p>{notesPreview.description}</p>
      </article>

      <article className="lab-panel">
        <div>
          <p className="eyebrow">Creative Lab</p>
          <h2>折叠彩蛋</h2>
          <p>旧站小游戏后续会作为轻量实验入口懒加载，不进入主导航，也不影响求职案例阅读。</p>
        </div>
        <button type="button" className="button button-secondary" onClick={() => setOpen((value) => !value)}>
          {open ? <X size={18} /> : <Menu size={18} />}
          {open ? '收起彩蛋' : '展开彩蛋'}
        </button>
        {open && (
          <div className="lab-placeholder">
            <div className="pixel-row">
              <span />
              <span />
              <span />
            </div>
            <p>小游戏入口预留中。实现阶段会从旧站迁移并默认折叠加载。</p>
          </div>
        )}
      </article>
    </section>
  );
}

function ContactSection() {
  return (
    <section className="contact-section" id="contact" aria-labelledby="contact-title">
      <PatternPanel variant="red" />
      <div className="contact-copy">
        <p className="eyebrow">Contact</p>
        <h2 id="contact-title">欢迎聊 AI 产品、实习和项目合作</h2>
        <div className="contact-links">
          <a href={`mailto:${profile.email}`}>
            <Mail size={18} />
            <span>{profile.email}</span>
          </a>
          <a href={`tel:${profile.phone}`}>
            <Phone size={18} />
            <span>{profile.phone}</span>
          </a>
          <span className="wechat-note">微信同号：{profile.phone}</span>
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  return (
    <>
      <Hero />
      <CapabilitiesSection />
      <CasesSection />
      <NotesAndLab />
      <ContactSection />
    </>
  );
}

function MetricStrip({ item }: { item: PortfolioCase }) {
  return (
    <div className="metric-strip" aria-label="关键结果">
      {item.metrics.map((metric) => (
        <div key={metric.label}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
          <p>{metric.note}</p>
        </div>
      ))}
    </div>
  );
}

function CasePage({ item }: { item: PortfolioCase }) {
  return (
    <article className="case-detail">
      <section className={clsx('case-hero', item.theme === 'green' ? 'case-hero-green' : 'case-hero-blue')}>
        <div>
          <SiteLink href="/" className="back-link">
            返回首页
          </SiteLink>
          <p className="eyebrow">Case study</p>
          <h1>{item.title}</h1>
          <p>{item.subtitle}</p>
          <div className="case-meta">
            <span>{item.role}</span>
            <span>{item.status}</span>
          </div>
        </div>
        <PatternPanel variant={item.theme === 'green' ? 'lime' : 'blue'} />
      </section>

      <MetricStrip item={item} />

      <section className="detail-section">
        <div className="highlight-grid">
          {item.highlights.map(({ title, description, Icon }) => (
            <article key={title} className="highlight-card">
              <Icon size={24} />
              <h2>{title}</h2>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="detail-section prose-sections">
        {item.sections.map((section) => (
          <section key={section.title} className="prose-panel">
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
          </section>
        ))}
      </section>

      <section className="detail-section link-panel" aria-label="项目入口">
        <div>
          <p className="eyebrow">Project links</p>
          <h2>体验入口</h2>
        </div>
        <div className="external-links">
          {item.externalLinks.map((link) =>
            link.href ? (
              <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="button button-primary">
                {link.label}
                <ExternalLink size={18} />
              </a>
            ) : (
              <span key={link.label} className="button button-muted">
                {link.label}
              </span>
            ),
          )}
        </div>
      </section>
    </article>
  );
}

function NotFoundPage() {
  return (
    <section className="not-found">
      <h1>页面暂时不存在</h1>
      <p>这个入口还没有开放，可以先回到首页查看作品集。</p>
      <SiteLink href="/" className="button button-primary">
        返回首页
      </SiteLink>
    </section>
  );
}

export default function App() {
  const pathname = usePathname();

  if (pathname === '/' || pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    return <DashboardApp pathname={pathname === '/' ? '/dashboard' : pathname} />;
  }

  const caseSlug = pathname.startsWith('/cases/') ? pathname.replace('/cases/', '') : '';
  const currentCase = cases.find((item) => item.slug === caseSlug);

  return (
    <main className="app-shell font-sans">
      <Header />
      {pathname === '/' && <HomePage />}
      {pathname.startsWith('/cases/') && currentCase && <CasePage item={currentCase} />}
      {pathname !== '/' && (!pathname.startsWith('/cases/') || !currentCase) && <NotFoundPage />}
    </main>
  );
}
