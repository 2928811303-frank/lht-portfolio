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
  theme: 'blue' | 'green' | 'purple' | 'coral';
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
  video: {
    title: string;
    description: string;
    href?: string;
  };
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
    video: {
      title: '合同审查演示',
      description: '粘贴合同、风险定位与结构化审查报告的完整体验。',
      href: '/videos/legal-agent-demo.mp4',
    },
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
    slug: 'pharma-supply-chain',
    title: '医药供应链智能经营与合规决策平台',
    shortTitle: '医药经营决策平台',
    subtitle: '把分散经营数据、合规知识与高频流程收敛为可追溯的 B 端 AI 工作台',
    role: 'AI 产品经理 / 项目负责人',
    status: '已在 6 家药企完成初步客户验证',
    theme: 'purple',
    summary:
      '面向仓储、采购、运营与管理层，将库存、采购和销售口径统一到同一经营视图，再以合规问答与可订阅业务 Skill 降低固定分析流程对人工的依赖。',
    tags: ['B 端 AI SaaS', '指标口径', 'RAG 合规问答', '权限与审计'],
    metrics: [
      { label: '初步客户验证', value: '6 家', note: '已推广使用的药企' },
      { label: '固定流程处理时间', value: '-50%', note: '临期预警、库存分析等高频场景' },
      { label: '经营分析视角', value: '5 类', note: '资金、周转、供需、商品、临期残次' },
      { label: 'P2 边界', value: '2 项', note: '跨企业配置与订阅闭环持续验证' },
    ],
    externalLinks: [{ label: '企业内部项目，暂不开放体验地址' }],
    video: {
      title: '鼎升平台演示',
      description: '自然语言提问、受控数据查询、经营解读与审计证据回溯。',
      href: '/videos/pharma-platform-demo.mp4',
    },
    highlights: [
      {
        title: '先统一口径，再做 AI',
        description: '围绕资金占用、周转效率、供需平衡、商品分层、临期残次五类问题，统一库存结构、ABC 分层、动销周期与采销存联动定义。',
        Icon: Gauge,
      },
      {
        title: '把高频分析收敛成 Skill',
        description: '将临期预警、库存分析等重复流程产品化，用户无需每次从零组织报表或查询条件。',
        Icon: Workflow,
      },
      {
        title: '受控的企业 AI 边界',
        description: '设计 ERP 语义适配、SQL 审阅、权限控制与审计追溯，避免把自然语言直接变成无约束的数据操作。',
        Icon: LockKeyhole,
      },
      {
        title: '以客户场景验证价值',
        description: '优先验证经营分析、合规问答和流程辅助三类高频场景，而不是先堆叠泛化聊天能力。',
        Icon: BadgeCheck,
      },
    ],
    sections: [
      {
        title: '问题不是“缺一个聊天框”',
        body: [
          '仓储、采购、运营和管理层看到的是不同数据切面，固定分析又依赖人工整理。项目首先把问题定义为：让非技术人员在可控权限内，得到可解释的经营判断，而非直接替代业务决策。',
          '因此，经营诊断、合规问答与流程辅助被拆成独立场景；每个场景都要能说明使用的数据口径、可执行范围和责任边界。',
        ],
      },
      {
        title: '功能如何落到工作流',
        body: [
          '经营分析先从五类固定视角进入：资金占用、周转效率、供需平衡、商品分层、临期残次。用户可以在统一口径下查看问题，再继续追问业务解释，而不是在不同报表之间反复切换。',
          '合规问答采用知识库检索与受限回答；流程辅助则把临期预警、库存分析等高频动作沉淀为可订阅 Skill。自然语言负责提出意图，数据访问与查询执行仍经过语义适配、SQL 审阅和权限校验。',
        ],
        points: [
          '数据不足、无权限或无法确认口径时，返回原因与下一步，而不是生成看似合理的结论。',
          '审计链路保留查询与结果的可追溯信息，便于企业复核。',
        ],
      },
      {
        title: '验证与下一轮 P2',
        body: [
          '平台已推广至 6 家药企，完成经营分析、合规问答和流程辅助的初步客户验证；临期预警、库存分析等固定流程的处理时间缩短 50%。这些结果说明先收敛高频、标准化流程，比泛化问答更容易产生可验证价值。',
          'P2 不急于扩展更多“万能能力”：跨企业的配置与权限模板、Skill 的订阅与效果回收闭环仍需在现有客户场景中继续验证，再决定是否产品化为通用模块。',
        ],
      },
    ],
  },
  {
    slug: 'ai-game-companion',
    title: 'AI 游戏队友：多游戏受控协作系统',
    shortTitle: 'AI 游戏队友',
    subtitle: '让自然语言指令进入受限任务编排，再由游戏原生机制完成可验证的协作动作',
    role: '产品定义 / AI 交互与任务闭环设计',
    status: 'DST 与 Terraria Runtime 已接入验证',
    theme: 'coral',
    summary:
      '面向生存、建造和沙盒游戏的单人玩家，把“下达指令—执行任务—结果反馈”做成安全可控的 AI 队友闭环，而不是把模型直接接管游戏操作。',
    tags: ['多游戏架构', '任务状态机', '语音/文本指令', '游戏内验证'],
    metrics: [
      { label: '目标用户测试', value: '5 人', note: 'MVP 范围内测试' },
      { label: '指令完成率', value: '80%', note: 'MVP 支持范围内' },
      { label: '启动执行', value: '≤2s', note: '平均响应表现' },
      { label: '已接入游戏', value: '2 款', note: 'DST 与 Terraria Runtime' },
    ],
    externalLinks: [{ label: '桌面端原型，暂不开放下载' }],
    video: {
      title: '语音指挥收集木头',
      description: '从指令下达、任务状态到采集、交付与结果核验的游戏内流程。',
      href: '/videos/ai-game-teammate-demo.mp4',
    },
    highlights: [
      {
        title: '模型只做受限规划',
        description: '自然语言先被解析为受 schema 约束的高层目标；模型不能下发逐帧动作、任意代码或未注册技能。',
        Icon: Workflow,
      },
      {
        title: '跨游戏只共享稳定语义',
        description: 'Shared Core 统一任务、取消、超时、日志与结果；Game Provider 和 Runtime 分别处理每款游戏的实体、寻路与安全规则。',
        Icon: Boxes,
      },
      {
        title: '结果以游戏权威状态为准',
        description: '采集、交付、停止与失败都由 Runtime 返回可核验状态，模型不可自行宣称“已完成”。',
        Icon: ClipboardCheck,
      },
      {
        title: '把安全中断当作正常结果',
        description: '缺工具、不可达、背包满、危险或模型不可用时，队友进入安全待命并说明原因，不影响游戏稳定性。',
        Icon: Radar,
      },
    ],
    sections: [
      {
        title: '从“会聊天”转成“能协作”',
        body: [
          '固定脚本队友能力有限，真人联机又有协作门槛。产品将核心体验收敛为玩家用文字或语音指挥队友，并持续看见任务是否开始、被什么阻塞、最终实际完成了什么。',
          '最重要的设计取舍是：开放式 AI 理解与游戏内受控执行分层。模型负责意图、目标和必要澄清；确定性代码负责配方、移动、采集、制作、交付、安全与核验。',
        ],
      },
      {
        title: '第一个可验收闭环',
        body: [
          '在《饥荒联机版》中，资源准备、目标执行、物品交付、风险规避、取消/失败反馈和结果核验已跑通。以“收集木头并交付”为例，任务会检查工具、定位资源、执行采集、核验背包增量并完成交付，而不是只返回一句文本。',
          '同一任务协议被接入 DST 和 Terraria：共享核心不强行抽象寻路、物理和战斗规则；各游戏 Runtime 只暴露已经验证的能力，从而避免跨游戏“看似相同、实际失真”的承诺。',
        ],
        points: [
          '停止、超时和不可达是任务状态机的一部分，旧任务不会阻塞下一条安全任务。',
          '模型或外部服务失效时，停止等本地安全控制仍可用。',
        ],
      },
      {
        title: '测试证据与 P2 边界',
        body: [
          '5 名目标用户的 MVP 测试中，范围内指令完成率为 80%，平均 2 秒内启动执行。真实游戏环境已验证 DST 的资源采集、交付、取消/失败反馈与结果核验，并完成 DST、Terraria 两款游戏的 Runtime 接入验证。',
          'P2 明确不包含多 AI 编队、完整基地自动建设、Boss 战、跨世界恢复和无人审核的“自动学习”。先继续补足跟随、复杂障碍、背包满等边缘路径的真实回归，再扩大任务白名单。',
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
    video: {
      title: '杂物地窖功能演示',
      description: '浏览、发布、审核、联系方式延迟展示与下架管理的完整链路。',
      href: '/videos/zawudijiao-demo.mp4',
    },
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
