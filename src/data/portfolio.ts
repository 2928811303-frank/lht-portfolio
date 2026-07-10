import type { LucideIcon } from 'lucide-react';
import {
  BadgeCheck,
  Boxes,
  ClipboardCheck,
  FileText,
  Gauge,
  Layers3,
  LockKeyhole,
  MapPinned,
  Radar,
  Route,
  Scale,
  Sparkles,
  UsersRound,
  Workflow,
} from 'lucide-react';

export interface Profile {
  name: string;
  title: string;
  oneLiner: string;
  education: string;
  email: string;
  phone: string;
}

export interface Capability {
  title: string;
  summary: string;
  proof: string;
  Icon: LucideIcon;
}

export interface CaseSection {
  title: string;
  body: string[];
  points?: string[];
}

export interface PortfolioCase {
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  role: string;
  status: string;
  theme: 'blue' | 'green';
  summary: string;
  tags: string[];
  metrics: Array<{
    label: string;
    value: string;
    note: string;
  }>;
  externalLinks: Array<{
    label: string;
    href?: string;
  }>;
  highlights: Array<{
    title: string;
    description: string;
    Icon: LucideIcon;
  }>;
  sections: CaseSection[];
}

export const profile: Profile = {
  name: '李豪涛',
  title: 'AI 应用产品经理',
  oneLiner: '把模型能力转成可落地、可验证、可迭代的产品方案。',
  education: '湖南第一师范 · 人工智能本科',
  email: '17718964612@163.com',
  phone: '17718964612',
};

export const capabilities: Capability[] = [
  {
    title: '用户洞察',
    summary: '从真实使用者、场景阻力和任务链路出发定义产品问题。',
    proof: '法律咨询、校园闲置、内容审核等场景均先拆用户角色和风险边界。',
    Icon: UsersRound,
  },
  {
    title: '产品定义',
    summary: '把需求拆成 P0 / P1 范围、流程、页面与验收口径。',
    proof: '杂物地窖完成 PRD、流程设计、状态流转和发布规则设计。',
    Icon: FileText,
  },
  {
    title: 'AI/全栈方案设计',
    summary: '能把模型、工作流、云函数、数据库与前端体验串成可交付方案。',
    proof: '法律 Agent 用 RAG + 工作流；杂物地窖用微信小程序 + 云开发。',
    Icon: Layers3,
  },
  {
    title: '评估验证',
    summary: '用测试用例、评分表、性能指标和人工复核约束结果质量。',
    proof: '法律 Agent 有 50 分制验收；杂物地窖覆盖功能、性能和安全测试。',
    Icon: ClipboardCheck,
  },
  {
    title: '合规边界',
    summary: '为敏感场景设计免责声明、隐私保护、审核与失败兜底。',
    proof: '法律输出不构成法律意见；二手平台默认隐藏联系方式并先审后发。',
    Icon: LockKeyhole,
  },
  {
    title: '交付协作',
    summary: '能把产品判断落成文档、架构、接口、测试报告和上线清单。',
    proof: '沉淀 PRD、技术架构、云函数 API、性能优化与部署文档。',
    Icon: Route,
  },
];

export const cases: PortfolioCase[] = [
  {
    slug: 'legal-agent',
    title: '法律 Agent：民法典咨询与合同审查',
    shortTitle: '法律 Agent',
    subtitle: '面向法律咨询和合同风险识别的 AI 应用设计',
    role: '产品设计 / Bot 设计 / 验收设计',
    status: '已发布 Bot，已完成验收',
    theme: 'blue',
    summary:
      '基于 Coze 搭建两个已发布 Bot：法律顾问助手负责民法典 RAG 问答，合同审查助手通过工作流完成条款提取、风险量化、合规审查和修改建议。',
    tags: ['RAG 问答', '合同审查工作流', '质量验收', '法律风险边界'],
    metrics: [
      { label: '法律顾问人工测试', value: '48/50', note: '单条用例不低于 8/10' },
      { label: '法律顾问旗舰复核', value: '46/50', note: 'DeepSeek V4 Pro 复核' },
      { label: '合同审查人工测试', value: '47.5/50', note: '覆盖空白与非合同输入' },
      { label: '合同审查旗舰复核', value: '42.5/50', note: '识别出合同类型意识迭代点' },
    ],
    externalLinks: [
      {
        label: '打开法律顾问',
        href: 'https://www.coze.cn/store/agent/7660026512670130239?bot_id=true',
      },
      {
        label: '打开合同审查',
        href: 'https://www.coze.cn/store/agent/7660028198910459947?bot_id=true',
      },
    ],
    highlights: [
      {
        title: '民法典知识库问答',
        description: '要求回答引用法条原文，再给通俗解释和行动建议。',
        Icon: Scale,
      },
      {
        title: '合同审查工作流',
        description: '条款提取、风险量化、合规审查、格式化报告分步执行。',
        Icon: Workflow,
      },
      {
        title: '验收评分表',
        description: '用法条准确性、相关性、解释、建议和免责声明进行量化。',
        Icon: Gauge,
      },
      {
        title: '风险边界',
        description: '所有结果明确写入 AI 生成、不构成法律意见的免责声明。',
        Icon: BadgeCheck,
      },
    ],
    sections: [
      {
        title: '问题背景',
        body: [
          '法律类问题很容易同时面临两个矛盾：用户希望快速得到可理解的建议，但 AI 又不能越界编造法条或替代专业律师。',
          '因此项目不追求“万能法律助手”，而把范围收敛到民法典咨询与合同文本初筛两类高频、边界较清晰的任务。',
        ],
      },
      {
        title: '产品方案',
        body: [
          '法律顾问 Bot 采用民法典知识库检索问答，输出结构固定为法条原文、通俗解读和建议，降低用户理解成本。',
          '合同审查 Bot 用工作流拆解复杂任务：先抽取九类关键条款，再进行风险量化和合规审查，最后生成可读报告。',
        ],
        points: [
          'MVP 先支持文本粘贴，文件上传作为后续迭代。',
          '检索不到依据时要求诚实告知，不强行回答。',
          '合同审查失败时走友好错误分支，避免产出虚假报告。',
        ],
      },
      {
        title: '验证结果',
        body: [
          '项目设计了人工测试用例与 50 分制评分表，并用旗舰模型复核结果。法律顾问 Bot 人工测试 48/50，旗舰复核 46/50；合同审查 Bot 人工测试 47.5/50，旗舰复核 42.5/50。',
          '复核指出合同审查仍缺少合同类型意识，后续应增加买卖、租赁、承揽、运输等类型识别和专属审查规则。',
        ],
      },
    ],
  },
  {
    slug: 'zawudijiao',
    title: '杂物地窖：校园闲置信息平台的从 0 到 1 全栈产品设计',
    shortTitle: '杂物地窖',
    subtitle: '从用户定位、PRD、架构设计到合规和性能优化的完整产品实践',
    role: '产品定义 / 全栈设计 / 小程序交付',
    status: 'MVP 与 P1 功能已完成，公网体验地址待补入',
    theme: 'green',
    summary:
      '面向校园及周边社区的闲置物品信息展示平台，把群聊刷屏的二手信息变成结构化、可搜索、可审核、可持续治理的信息系统。',
    tags: ['用户定位', 'PRD', '微信小程序', '云开发', '合规设计', '性能优化'],
    metrics: [
      { label: '首页加载目标', value: '<2s', note: '首屏体验约束' },
      { label: '展示周期', value: '30天', note: '到期自动下架' },
      { label: '图片数量', value: '1-3张', note: '上传前压缩' },
      { label: '测试结论', value: '通过', note: '功能、性能、安全覆盖' },
    ],
    externalLinks: [
      {
        label: '公网体验地址待补入',
      },
    ],
    highlights: [
      {
        title: '用户定位',
        description: '浏览者、发布者、管理员三类角色，对应浏览、发布、审核治理。',
        Icon: UsersRound,
      },
      {
        title: '前期设计与 PRD',
        description: '完成 P0/P1 范围拆分、页面结构、发布和审核流程设计。',
        Icon: FileText,
      },
      {
        title: '全栈架构',
        description: '微信原生小程序、云函数、云数据库、云存储和内容安全接口。',
        Icon: Boxes,
      },
      {
        title: '体验优化',
        description: '学校列表缓存、并行加载、批量图片 URL、骨架屏和乐观更新。',
        Icon: Sparkles,
      },
    ],
    sections: [
      {
        title: '用户定位',
        body: [
          '项目面向校园及周边社区，核心用户不是“电商买卖双方”，而是需要发布、查找和联系闲置物品信息的轻交易人群。',
          '角色被拆为浏览者、发布者和管理员。浏览者关注搜索、筛选和联系方式获取；发布者关注低成本发布和管理；管理员关注内容审核、下架和学校管理。',
        ],
      },
      {
        title: '产品价值',
        body: [
          '校园二手信息常散落在群聊中，刷新快、难检索、难治理。杂物地窖把这类信息转为结构化卡片、分类筛选、关键词搜索和审核状态流转。',
          '产品刻意定位为信息展示平台，不介入交易和支付，避免把小程序做成复杂电商，也降低合规和运营风险。',
        ],
      },
      {
        title: '前期设计',
        body: [
          'PRD 将第一版拆成首页列表、详情页、发布页、我的发布、审核后台、微信登录和隐私弹窗。P1 再加入收藏、发布者主页、GPS 学校定位和图片安全审核。',
          '核心流程包括发布流程、浏览联系流程和下架流程。物品从 pending 到 published、unpublished、rejected 的状态流转清晰，便于后续治理。',
        ],
        points: [
          '价格用“馒头数”表达，弱化交易属性。',
          '详情页底部展示平台仅提供信息展示的免责声明。',
          '联系方式默认隐藏，用户点击后才展示并可复制。',
        ],
      },
      {
        title: '架构设计',
        body: [
          '技术架构采用微信原生小程序、微信云开发云函数、云数据库和云存储。所有数据读写走云函数，客户端不直连数据库。',
          '云函数覆盖登录、发布、列表、详情、联系方式、搜索、我的发布、审核、自动过期、收藏、发布者主页、学校管理和图片审核。',
        ],
      },
      {
        title: '风险与合规',
        body: [
          '项目重点处理联系方式保护、内容审核、隐私政策和平台免责声明。发布先进入审核中状态，图片安全由微信内容安全 API 初筛，失败时由人工审核兜底。',
          '展示期限为 30 天，到期自动下架，避免长期沉积无效信息。',
        ],
      },
      {
        title: '体验与性能',
        body: [
          '性能优化从首页首屏链路入手：学校筛选栏和物品列表并行加载，GPS 失败不阻塞物品展示；学校列表使用本地缓存。',
          '图片 URL 由父级批量转换，减少 N+1 请求；收藏操作使用乐观更新；首页加入骨架屏，降低白屏感。',
        ],
      },
    ],
  },
];

export const notesPreview = {
  title: 'Notes / 后续分享',
  description: '后续会放 AI 产品拆解、工具实践、读书笔记和项目复盘。首版只保留轻入口，不抢求职主线。',
};
