/* Auto-generated site configuration for yau-analysis-studio */
import type { MockPaper } from '../types';

export interface SiteConfig {
  appId: string;
  brandTitle: string;
  courseName: string;
  defaultExamDate: string;
  examSchedule: {
    examDate: string;
    examTime: string;
    status: 'projected' | 'official';
    statusNote: string;
    sourceLabel: string;
    sourceUrl: string;
    lastVerified: string;
  };
  examSprintTip: string;
  eyebrowBadge: string;
  heroLead: string;
  heroDetails: string;
  heroUsageTip: string;
  printHeaderTitle: string;
  printHeaderSub: string;
  kpiQuizVal: string;
  kpiQuizLabel: string;
  moduleBadges: { knowledge: string; problems: string; mockbank: string; reader: string };
  moduleDescs: { knowledge: string; problems: string; mockbank: string; reader: string };
  navTooltips: { framework: string; knowledge: string; problems: string; mockbank: string; reader: string };
  problemsPageSub: string;
  readerPageSub: string;
  readerUsageTip: string;
  problemSearchPlaceholder: string;
  readerSearchPlaceholder: string;
  paletteCorpusHint: string;
  readerTabLabels: { textbook: string; ppt: string; notesPdf: string };
  materialsSub: string;
  cheatSheetTitle: string;
  cheatSheetSub: string;
  mindMaps: Array<{ id: string; label: string; file: string; chapterId: string; caption: string }>;
  quickStartPapers: Array<{ paperId: number; badge: string; tone: string; title: string; meta: string }>;
  quickResources: Array<{ label: string; pdfUrl: string; title: string; subtitle: string; pages: number; fileName: string; docKey: string }>;
  compareTables: Array<{ title: string; headers: string[]; rows: string[][] }>;
  hotKeywords: string[];
  synonymMap: Record<string, string[]>;
  shortShorthandKeys?: string[];
  pinyinInitials: Record<string, string[]>;
  paperGroupOrder: string[];
  classifyPaperGroup: (p: MockPaper) => string;
  staticPaperShortcuts: Array<{ id: number; title: string }>;
  pptPdfMap: Record<string, { pdfUrl: string; totalSlides: number; displayName: string }>;
  chapterToDeck: Record<string, string>;
}

const RAW = {
  "appId": "yau-analysis-studio",
  "brandTitle": "丘赛分析微方工作台",
  "courseName": "丘成桐大学生数学竞赛 · 分析与微分方程方向",
  "defaultExamDate": "2027-05-15",
  "examSchedule": {
    "examDate": "2027-05-15",
    "examTime": "10:00–12:00 北京时间（2h 笔试）",
    "status": "projected",
    "statusNote": "2027 第十八届官方日期尚未公布（预计 2027 年 3 月发布通知），暂按 2026 第十七届（5 月中旬周末第 1 天 10:00–12:00 分析与微分方程笔试场）规律推算；清华总决赛英文口试为 40 分钟演草 + 30 分钟答辩。",
    "sourceLabel": "丘成桐大学生数学竞赛官网",
    "sourceUrl": "https://yau-contest.com/en/show-86-85.html",
    "lastVerified": "2026-12-20"
  },
  "examSprintTip": "冲刺建议：每套半决赛笔试严格限时 2 小时全英文独立书写证明，总决赛阶段按「40 分钟演草 + 30 分钟黑板英文口述」重点演练定理条件核验、反例构造与能量估计。",
  "eyebrowBadge": "丘成桐大学生数学竞赛 · 分析与微分方程方向（华罗庚奖）备考工作台",
  "heroLead": "严格对照官方《Syllabus on Analysis and Differential Equations》6 大模块，全本上线本地 91 份权威经典教材、MIT/Stanford/UC Davis/UC Irvine/中科大高阶讲义与 2010–2026 历年真题（Axler / Rudin / Stein–Shakarchi / Ahlfors / Teschl / Evans / Arnold / 陶哲轩 / 谢惠民 / MIT 18.102 / Hunter PDE），精排 2019–2026 全部 20 套笔试与清华总决赛原卷。",
  "heroDetails": "一站汇聚本地 91 份官方真题与核心专著讲义（229.88 MB）：含 16 部经典教材全本、12 份顶尖高校深度讲义及习题解答、30 份历年半决赛笔试卷（含 2020–2022 官方标准解答）与 31 份清华总决赛真题，全部支持站内 PDF.js 高清翻页、页码锚点精读与全文检索；题库精排 26 套卷共 144 题（84 道真题全英文重排解析 + 60 道自动判分速测）与 5 部专著 1,065 道课后习题。",
  "heroUsageTip": "集成 7 张纯矢量思维导图、6 模块考纲蓝图、6 个交互数学实验台、KaTeX 核心定理速查表与 91 份站内阅读资料；按 Ctrl/⌘ K 可即时检索全部 1,332 条教材、高校讲义与真题正文。",
  "printHeaderTitle": "丘成桐大学生数学竞赛 · 分析与微分方程 6 大模块核心定理与估计速查纸（A4 双栏打印版）",
  "printHeaderSub": "Measure & Lp · Functional & Spectral · Fourier · Complex · ODE & Dynamical Systems · PDE & Sobolev · 丘赛分析微方工作台",
  "kpiQuizVal": "144",
  "kpiQuizLabel": "题库总题（60 自动判分）",
  "moduleBadges": {
    "knowledge": "18 卡 · 6 模块",
    "problems": "12 道真题精讲",
    "mockbank": "26 卷 · 144 题",
    "reader": "1,332 单元"
  },
  "moduleDescs": {
    "knowledge": "官方 6 模块双语考纲提炼、Axler / Stein / Ahlfors / Teschl 页码锚点与批注",
    "problems": "2020–2026 半决赛与总决赛经典大题分步证明 + 30 分钟英文口试答辩模板",
    "mockbank": "2019–2026 全部 20 套真题（含 2020–2022 官方解答）+ 5 部名著习题共 1,065 题",
    "reader": "跨 1,332 条经典教材、MIT/Stanford/UC Davis/中科大讲义与历年真题全文检索"
  },
  "navTooltips": {
    "framework": "7 张矢量导图、6 模块蓝图、6 个交互数学实验与 91 份资料中心",
    "knowledge": "18 张 6 大模块中英考纲精读卡与批注打卡",
    "problems": "12 道 2020–2026 丘赛代表性真题与口试精讲",
    "mockbank": "26 套卷共 144 题 + 5 部经典教材课后习题共 1,065 题",
    "reader": "跨 1,332 条专业教材、高校讲义与官方真题全文检索"
  },
  "problemsPageSub": "精选 2020–2026 丘赛分析与微分方程半决赛与清华总决赛代表性题目共 12 道（每模块 2 道），含双语审题触发器、KaTeX 严谨证明、交互数学实验与 30 分钟英文口试答辩要点。",
  "readerPageSub": "跨核心经典教材正文（781 节）、MIT 18.102 / UC Davis Hunter PDE / UC Irvine / 中科大讲义与大纲（463 页）、历年笔试与总决赛原卷（88 页）智能检索。",
  "readerUsageTip": "支持中英双语分析术语与常见缩写互搜（dct 对应控制收敛、bmo 对应有界平均振动、hs 对应 Hilbert-Schmidt、sl 对应 Sturm-Liouville、bch 对应 Baker-Campbell-Hausdorff、pde 对应偏微分方程）；按 Ctrl/⌘ K 全局直达。",
  "problemSearchPlaceholder": "搜真题（无理数递推、Hardy、Rouché、Blaschke、BCH、Duffing、热核、Fredholm）…",
  "readerSearchPlaceholder": "输入中英文分析概念或教材名（如 Fatou、Fredholm、Fejér、Blaschke、Gronwall、Sobolev、2026）…",
  "paletteCorpusHint": "跨 1,332 条提取正文（Axler · Stein–Shakarchi · Ahlfors · Howell · Teschl · Rudin 详解 · MIT 18.102 · UC Davis Hunter PDE · 中科大实分析 · 2019–2026 真题）",
  "readerTabLabels": {
    "textbook": "权威经典教材正文",
    "ppt": "名校高阶讲义与大纲",
    "notesPdf": "历年笔试与总决赛真题"
  },
  "materialsSub": "本地全部 91 份核心教材、名校深度讲义与 2010–2026 笔试及清华总决赛原卷（Axler / Rudin / Stein–Shakarchi / Ahlfors / Teschl / Evans / Arnold / 陶哲轩 / 谢惠民 / MIT 18.102 / UC Davis Hunter PDE / 中科大实分析）均支持站内翻页与下载。",
  "cheatSheetTitle": "丘赛分析与微分方程 6 大模块核心定理、估计与教材对照表",
  "cheatSheetSub": "汇总官方考纲指定专著、本地开放教材与名校讲义、核心公式与高频考题（支持 A4 双栏打印）。",
  "mindMaps": [
    {
      "id": "overview",
      "label": "分析微方总纲",
      "file": "overview-mindmap.svg",
      "chapterId": "all",
      "caption": "丘成桐大学生数学竞赛（分析与微分方程方向 · 华罗庚奖）官方 6 大模块全景图"
    },
    {
      "id": "ch1",
      "label": "1. 测度与积分",
      "file": "ch1-mindmap.svg",
      "chapterId": "ch1",
      "caption": "Module 1：Lebesgue 测度与密度、MCT/Fatou/DCT、Tonelli–Fubini、Lp 空间与 BMO"
    },
    {
      "id": "ch2",
      "label": "2. 泛函与谱论",
      "file": "ch2-mindmap.svg",
      "chapterId": "ch2",
      "caption": "Module 2：Banach 四大定理、Hilbert 投影与弱收敛、Arzelà–Ascoli、紧算子与 Fredholm 谱"
    },
    {
      "id": "ch3",
      "label": "3. 傅里叶分析",
      "file": "ch3-mindmap.svg",
      "chapterId": "ch3",
      "caption": "Module 3：Dirichlet/Fejér 核、Parseval 与 Weyl 等分布、磨光核、Plancherel 与 Poisson 求和"
    },
    {
      "id": "ch4",
      "label": "4. 复分析",
      "file": "ch4-mindmap.svg",
      "chapterId": "ch4",
      "caption": "Module 4：Cauchy–Pompeiu、留数与 Rouché、次调和三圆定理、Schwarz 引理与 Blaschke 乘积"
    },
    {
      "id": "ch5",
      "label": "5. 常微分方程",
      "file": "ch5-mindmap.svg",
      "chapterId": "ch5",
      "caption": "Module 5：Picard–Gronwall、矩阵指数与 BCH、相平面与 Lyapunov、Hopf 分岔与 Sturm–Liouville"
    },
    {
      "id": "ch6",
      "label": "6. 偏微分方程",
      "file": "ch6-mindmap.svg",
      "chapterId": "ch6",
      "caption": "Module 6：调和/热/波动基本解、极值原理与能量唯一、广义函数、Sobolev 嵌入与 Hardy 不等式"
    }
  ],
  "quickStartPapers": [
    {
      "paperId": 1,
      "badge": "2026 最新",
      "tone": "accent",
      "title": "2026（第17届）半决赛笔试原卷",
      "meta": "5 题全英文 · 无理数递推 / BCH / 周期热核"
    },
    {
      "paperId": 5,
      "badge": "含官方解答",
      "tone": "success",
      "title": "2022（第13届）半决赛 + 官方 3 页解答",
      "meta": "含正测度集 AP / 多项式闭子空间 / Massera 周期解"
    },
    {
      "paperId": 10,
      "badge": "清华总决赛",
      "tone": "accent",
      "title": "2025 总决赛 · 个人单项（Individual）",
      "meta": "Weyl 等分布 / C(K) 等距 / 椭圆强极值原理"
    },
    {
      "paperId": 26,
      "badge": "自动判分",
      "tone": "success",
      "title": "模块6 偏微分方程与 Sobolev 速测",
      "meta": "10 题即时判分 · 热核 / 能量唯一 / Sobolev 嵌入"
    }
  ],
  "quickResources": [
    {
      "label": "Axler《MIRA 实分析》",
      "pdfUrl": "materials/textbooks/axler-measure-integration-real-analysis.pdf",
      "title": "S. Axler, Measure, Integration & Real Analysis",
      "subtitle": "426 页开放经典教材全本 · 测度、Lp 与泛函",
      "pages": 426,
      "fileName": "axler-measure-integration-real-analysis.pdf",
      "docKey": "textbooks_036"
    },
    {
      "label": "Stein《傅里叶分析》",
      "pdfUrl": "materials/textbooks/stein-shakarchi-fourier-analysis.pdf",
      "title": "E. M. Stein & R. Shakarchi, Fourier Analysis",
      "subtitle": "326 页普林斯顿分析讲义第 1 卷全本",
      "pages": 326,
      "fileName": "stein-shakarchi-fourier-analysis.pdf",
      "docKey": "textbooks_045"
    },
    {
      "label": "Ahlfors《复分析》3e",
      "pdfUrl": "materials/textbooks/ahlfors-complex-analysis-3e.pdf",
      "title": "L. V. Ahlfors, Complex Analysis (3rd Edition)",
      "subtitle": "347 页官方指定复分析经典教材全本",
      "pages": 347,
      "fileName": "ahlfors-complex-analysis-3e.pdf",
      "docKey": "textbooks_034"
    },
    {
      "label": "Teschl《ODE 与动力系统》",
      "pdfUrl": "materials/textbooks/teschl-ode-dynamical-systems.pdf",
      "title": "G. Teschl, Ordinary Differential Equations & Dynamical Systems",
      "subtitle": "364 页 ODE、Sturm–Liouville 与动力系统全本",
      "pages": 364,
      "fileName": "teschl-ode-dynamical-systems.pdf",
      "docKey": "textbooks_047"
    },
    {
      "label": "Evans《偏微分方程》2e",
      "pdfUrl": "materials/textbooks/evans-partial-differential-equations.pdf",
      "title": "L. C. Evans, Partial Differential Equations (2nd Edition)",
      "subtitle": "664 页官方指定 PDE 与 Sobolev 经典教材全本",
      "pages": 664,
      "fileName": "evans-partial-differential-equations.pdf",
      "docKey": "textbooks_037"
    },
    {
      "label": "2020 官方 5 页解答",
      "pdfUrl": "materials/written/2020_analysis_and_differential_soln_20.pdf",
      "title": "2020 分析与微分方程半决赛官方标准解答",
      "subtitle": "5 页全英文官方证明 · 磨光核 / Blaschke / Duffing",
      "pages": 5,
      "fileName": "2020_analysis_and_differential_soln_20.pdf",
      "docKey": "written_083"
    }
  ],
  "compareTables": [
    {
      "title": "官方大纲 6 大模块与站内 16 部经典教材 + 12 份名校讲义对照",
      "headers": [
        "官方模块",
        "站内全本上传的经典专著",
        "站内名校深度讲义与习题",
        "2019–2026 真题高频考点"
      ],
      "rows": [
        [
          "1. Measure Theory & $L^p$",
          "Axler MIRA (426p) · Rudin RCA (424p) · 陶哲轩实分析 (476p)",
          "中科大·于树澄《实分析讲义》(155p) · MIT 18.100B (124p)",
          "$I_n$ 递推与无理数、Lebesgue 密度点 AP、DCT/Fatou、极大函数与 $\\mathrm{BMO}$"
        ],
        [
          "2. Functional & Spectral",
          "Axler MIRA (Ch.6–12) · Rudin PMA 全套详解 · 哈佛分析资格题",
          "MIT 18.102 泛函全本+课堂讲义 (301p) · Hunter–Nachtergaele",
          "Baire 闭子空间有限维、Arzelà–Ascoli、Hilbert–Schmidt 紧性与 Fredholm 二择一"
        ],
        [
          "3. Fourier Analysis",
          "Stein & Shakarchi Vol.1 (326p) · Stanford EE261 (428p)",
          "Stanford EE261 PS9 详解 · 谢惠民习题课讲义上下册 (863p)",
          "Dirichlet/Fejér 核、系数衰减诊断、Weyl 等分布、磨光核逼近、Heisenberg 不确定性"
        ],
        [
          "4. Complex Analysis",
          "Ahlfors 3e (347p) · Howell 开放教材 (471p) · Rudin RCA",
          "UC Irvine Math 147 (96p) · UQ MATH3401 复分析详解 4 份",
          "Cauchy–Pompeiu $\\bar{\\partial}$、Rouché 零点计数、次调和三圆定理、Blaschke 乘积与共形映射"
        ],
        [
          "5. ODEs & Dynamical Systems",
          "Teschl ODE (364p) · Arnold 经典力学数学方法 (536p)",
          "Teschl 全书习题索引 · 哈佛分析资格考试 ODE 题选",
          "Gronwall 全局延拓、Massera 周期解、BCH 矩阵指数、Duffing 首次积分、Sturm–Liouville"
        ],
        [
          "6. PDEs & Sobolev Spaces",
          "Evans PDE 2e (664p) · Stein–Shakarchi（热核/Poisson）",
          "UC Davis John Hunter《PDE 讲义》(242p) · 2020–2022 官方解答",
          "周期热核短时高斯界、极值原理、波动能量守恒、Lax–Milgram 弱解、$H^1$ Hardy 最优常数"
        ]
      ]
    },
    {
      "title": "六大模块考场必背核心定理与关键估计速查（KaTeX 精排）",
      "headers": [
        "模块",
        "核心主公式 / 不等式",
        "关键常数 / 临界指标",
        "考场核验要点"
      ],
      "rows": [
        [
          "测度与 $L^p$",
          "$\\int \\liminf f_n \\le \\liminf \\int f_n,\\; \\|fg\\|_1 \\le \\|f\\|_p\\|g\\|_q$",
          "$\\frac{1}{p}+\\frac{1}{q}=1,\\; |\\{Mf>\\lambda\\}| \\le \\frac{C_n}{\\lambda}\\|f\\|_1$",
          "DCT 必显式给 $g\\in L^1$；换序先验 Tonelli $\\iint|f|<\\infty$"
        ],
        [
          "泛函与谱论",
          "$\\ker(I-K)=\\{0\\} \\iff (I-K)^{-1}\\in\\mathcal{B}(H)$",
          "$\\|(T-\\lambda I)^{-1}\\| = \\operatorname{dist}(\\lambda,\\sigma(T))^{-1}$",
          "Baire/闭图像核验完备性；紧算子谱仅在 $0$ 处聚集"
        ],
        [
          "傅里叶分析",
          "$\\sum_{n\\in\\mathbb{Z}} f(x+n) = \\sum_{k\\in\\mathbb{Z}} \\hat f(k)e^{2\\pi ikx}$",
          "Gibbs 过冲 $\\approx 8.95\\%$；$\\|x\\psi\\|_2\\|\\psi'\\|_2 \\ge \\frac{1}{2}\\|\\psi\\|_2^2$",
          "动笔声明 $2\\pi$ 归一化；$C^k$ 光滑性对应 $O(|n|^{-k})$ 衰减"
        ],
        [
          "复分析",
          "$\\frac{1}{2\\pi i}\\oint_{\\partial\\Omega}\\frac{f'}{f}\\,\\mathrm{d}z = N_0 - N_p$",
          "$\\varphi_a(z)=e^{i\\theta}\\frac{z-a}{1-\\bar a z},\\; \\mathrm{d}\\zeta\\wedge\\mathrm{d}\\bar\\zeta=-2i\\,\\mathrm{d}x\\,\\mathrm{d}y$",
          "Rouché 必查边界严格 $|g|<|f|$；无界域先乘阻尼 $e^{\\varepsilon z^2}$"
        ],
        [
          "常微分方程",
          "$y'\\le ay+b \\implies y(t)\\le e^{at}\\left(y_0+\\int_0^t b e^{-as}\\,\\mathrm{d}s\\right)$",
          "BCH：$e^X e^Y = e^{X+Y+\\frac{1}{2}[X,Y]}$（中心对易）",
          "非双曲点不可用 Hartman–Grobman，改用 Lyapunov 或首次积分"
        ],
        [
          "PDE 与 Sobolev",
          "$\\int_{\\mathbb{R}^n}\\frac{|u|^2}{|x|^2}\\,\\mathrm{d}x \\le \\frac{4}{(n-2)^2}\\int_{\\mathbb{R}^n}|\\nabla u|^2\\,\\mathrm{d}x$",
          "Sobolev 共轭 $p^*=\\frac{np}{n-p}\\;(p<n)$；热核 $(4\\pi t)^{-n/2}e^{-|x|^2/(4t)}$",
          "热方程无穷速传播；波动方程有限传播速度 $c$ 依赖域"
        ]
      ]
    }
  ],
  "hotKeywords": [
    "Fatou",
    "DCT",
    "Tonelli",
    "BMO",
    "Fredholm",
    "Hilbert-Schmidt",
    "Arzela-Ascoli",
    "Fejer",
    "Parseval",
    "Heisenberg",
    "Rouche",
    "Blaschke",
    "Subharmonic",
    "Gronwall",
    "BCH",
    "Sturm-Liouville",
    "Hardy",
    "Sobolev",
    "Heat Kernel",
    "2026"
  ],
  "synonymMap": {
    "dct": [
      "dominated convergence",
      "控制收敛",
      "lebesgue",
      "积分极限"
    ],
    "mct": [
      "monotone convergence",
      "单调收敛",
      "fatou"
    ],
    "bmo": [
      "bounded mean oscillation",
      "有界平均振动",
      "maximal function",
      "hardy-littlewood"
    ],
    "lp": [
      "holder",
      "minkowski",
      "lebesgue",
      "l^p",
      "积分空间"
    ],
    "hs": [
      "hilbert-schmidt",
      "compact operator",
      "紧算子",
      "fredholm"
    ],
    "ode": [
      "ordinary differential",
      "picard",
      "gronwall",
      "lyapunov",
      "常微分方程"
    ],
    "pde": [
      "partial differential",
      "heat",
      "wave",
      "laplace",
      "sobolev",
      "偏微分方程"
    ],
    "sl": [
      "sturm-liouville",
      "eigenvalue",
      "特征值",
      "施图姆"
    ],
    "bch": [
      "baker-campbell-hausdorff",
      "matrix exponential",
      "矩阵指数",
      "commutator"
    ],
    "实分析": [
      "measure",
      "lebesgue",
      "fatou",
      "fubini",
      "axler",
      "rudin"
    ],
    "泛函": [
      "functional",
      "banach",
      "hilbert",
      "compact",
      "fredholm",
      "spectral"
    ],
    "傅里叶": [
      "fourier",
      "fejer",
      "dirichlet",
      "plancherel",
      "poisson",
      "parseval",
      "stein"
    ],
    "复分析": [
      "complex",
      "holomorphic",
      "cauchy",
      "residue",
      "rouche",
      "blaschke",
      "ahlfors"
    ],
    "常微": [
      "ode",
      "dynamical",
      "gronwall",
      "hopf",
      "lyapunov",
      "teschl"
    ],
    "偏微": [
      "pde",
      "sobolev",
      "hardy",
      "heat",
      "wave",
      "harmonic",
      "evans",
      "hunter"
    ],
    "留数": [
      "residue",
      "contour",
      "rouche",
      "argument principle"
    ],
    "热方程": [
      "heat equation",
      "heat kernel",
      "maximum principle",
      "gaussian"
    ],
    "波动方程": [
      "wave equation",
      "dalembert",
      "energy",
      "finite speed"
    ],
    "索伯列夫": [
      "sobolev",
      "weak derivative",
      "lax-milgram",
      "rellich",
      "poincare"
    ],
    "调和": [
      "harmonic",
      "subharmonic",
      "mean value",
      "poisson kernel",
      "hadamard"
    ]
  },
  "shortShorthandKeys": [
    "dct",
    "mct",
    "bmo",
    "lp",
    "hs",
    "ode",
    "pde",
    "sl",
    "bch"
  ],
  "pinyinInitials": {
    "cdl": [
      "measure",
      "测度论"
    ],
    "fhfx": [
      "functional analysis",
      "泛函分析"
    ],
    "fly": [
      "fourier",
      "傅里叶"
    ],
    "ffx": [
      "complex analysis",
      "复分析"
    ],
    "cwffc": [
      "ode",
      "常微分方程"
    ],
    "pwffc": [
      "pde",
      "偏微分方程"
    ],
    "jsz": [
      "compact operator",
      "紧算子"
    ],
    "ls": [
      "residue",
      "留数"
    ],
    "rfc": [
      "heat equation",
      "热方程"
    ],
    "bdfc": [
      "wave equation",
      "波动方程"
    ]
  },
  "paperGroupOrder": [
    "半决赛笔试原卷（2019–2026）",
    "清华总决赛面试原卷（Individual / Overall / Team）",
    "6 大模块概念公式速测（自动判分）"
  ],
  "staticPaperShortcuts": [
    {
      "id": 1,
      "title": "2026 年第十七届丘赛 · 分析与微分方程半决赛笔试（全真原卷）"
    },
    {
      "id": 2,
      "title": "2025 年第十六届丘赛 · 分析与微分方程半决赛笔试（全真原卷）"
    },
    {
      "id": 3,
      "title": "2024 年第十五届丘赛 · 分析与微分方程半决赛笔试（全真原卷）"
    },
    {
      "id": 4,
      "title": "2023 年第十四届丘赛 · 分析与微分方程半决赛笔试（全真原卷）"
    },
    {
      "id": 5,
      "title": "2022 年第十三届丘赛 · 分析与微分方程半决赛笔试（含官方 3 页标准解答）"
    },
    {
      "id": 6,
      "title": "2021 年第十二届丘赛 · 分析与微分方程半决赛笔试（含官方 3 页标准解答）"
    },
    {
      "id": 7,
      "title": "2020 年第十一届丘赛 · 分析与微分方程半决赛笔试（含官方 5 页标准解答）"
    },
    {
      "id": 8,
      "title": "2019 年第十届丘赛 · 分析与微分方程半决赛个人卷（全真原卷）"
    },
    {
      "id": 9,
      "title": "2019 年第十届丘赛 · 分析与微分方程半决赛团体卷（全真原卷）"
    },
    {
      "id": 10,
      "title": "2025 总决赛 · 分析与微分方程个人单项赛（Individual）"
    },
    {
      "id": 11,
      "title": "2024 总决赛 · 分析与微分方程个人单项赛（Individual）"
    },
    {
      "id": 12,
      "title": "2023 总决赛 · 分析与微分方程个人单项赛（Individual）"
    }
  ],
  "pptPdfMap": {
    "individual_2015_Analysis_Individual_.pdf": {
      "pdfUrl": "materials/finals/individual_2015_Analysis_Individual_.pdf",
      "totalSlides": 1,
      "displayName": "2015 丘赛清华总决赛（个人赛）"
    },
    "individual_2016_Analysis_Individual_.pdf": {
      "pdfUrl": "materials/finals/individual_2016_Analysis_Individual_.pdf",
      "totalSlides": 1,
      "displayName": "2016 丘赛清华总决赛（个人赛）"
    },
    "individual_2017_Analysis_Individual_.pdf": {
      "pdfUrl": "materials/finals/individual_2017_Analysis_Individual_.pdf",
      "totalSlides": 2,
      "displayName": "2017 丘赛清华总决赛（个人赛）"
    },
    "individual_2018_Analysis_Individual_.pdf": {
      "pdfUrl": "materials/finals/individual_2018_Analysis_Individual_.pdf",
      "totalSlides": 2,
      "displayName": "2018 丘赛清华总决赛（个人赛）"
    },
    "individual_2019_Analysis_Individual_.pdf": {
      "pdfUrl": "materials/finals/individual_2019_Analysis_Individual_.pdf",
      "totalSlides": 1,
      "displayName": "2019 丘赛清华总决赛（个人赛）"
    },
    "individual_2020_Analysis_Individual_-II.pdf": {
      "pdfUrl": "materials/finals/individual_2020_Analysis_Individual_-II.pdf",
      "totalSlides": 1,
      "displayName": "2020 丘赛清华总决赛（个人赛）"
    },
    "individual_2020_Analysis_Individual_l-I.pdf": {
      "pdfUrl": "materials/finals/individual_2020_Analysis_Individual_l-I.pdf",
      "totalSlides": 1,
      "displayName": "2020 丘赛清华总决赛（个人赛）"
    },
    "individual_2021_Analysis_Individual_5_questions.pdf": {
      "pdfUrl": "materials/finals/individual_2021_Analysis_Individual_5_questions.pdf",
      "totalSlides": 2,
      "displayName": "2021 丘赛清华总决赛（个人赛）"
    },
    "individual_2022_Analysis_Individual_.pdf": {
      "pdfUrl": "materials/finals/individual_2022_Analysis_Individual_.pdf",
      "totalSlides": 1,
      "displayName": "2022 丘赛清华总决赛（个人赛）"
    },
    "individual_2023_Analysis_Individual_.pdf": {
      "pdfUrl": "materials/finals/individual_2023_Analysis_Individual_.pdf",
      "totalSlides": 1,
      "displayName": "2023 丘赛清华总决赛（个人赛）"
    },
    "individual_2024-_Analysis_Individual_-new_1_.pdf": {
      "pdfUrl": "materials/finals/individual_2024-_Analysis_Individual_-new_1_.pdf",
      "totalSlides": 2,
      "displayName": "2024 丘赛清华总决赛（个人赛）"
    },
    "individual_2025-Analysis_Individual_.pdf": {
      "pdfUrl": "materials/finals/individual_2025-Analysis_Individual_.pdf",
      "totalSlides": 1,
      "displayName": "2025 丘赛清华总决赛（个人赛）"
    },
    "overall_2015_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2015_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2015 丘赛清华总决赛（综合赛）"
    },
    "overall_2016_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2016_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2016 丘赛清华总决赛（综合赛）"
    },
    "overall_2017_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2017_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2017 丘赛清华总决赛（综合赛）"
    },
    "overall_2018_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2018_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2018 丘赛清华总决赛（综合赛）"
    },
    "overall_2019_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2019_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2019 丘赛清华总决赛（综合赛）"
    },
    "overall_2020_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2020_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2020 丘赛清华总决赛（综合赛）"
    },
    "overall_2021_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2021_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2021 丘赛清华总决赛（综合赛）"
    },
    "overall_2022_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2022_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2022 丘赛清华总决赛（综合赛）"
    },
    "overall_2023_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2023_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2023 丘赛清华总决赛（综合赛）"
    },
    "overall_2024_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2024_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2024 丘赛清华总决赛（综合赛）"
    },
    "overall_2025_Analysis_Overall_.pdf": {
      "pdfUrl": "materials/finals/overall_2025_Analysis_Overall_.pdf",
      "totalSlides": 1,
      "displayName": "2025 丘赛清华总决赛（综合赛）"
    },
    "team_2015_Analysis_Team_.pdf": {
      "pdfUrl": "materials/finals/team_2015_Analysis_Team_.pdf",
      "totalSlides": 1,
      "displayName": "2015 丘赛清华总决赛（团体赛）"
    },
    "team_2016_Analysis_Team_.pdf": {
      "pdfUrl": "materials/finals/team_2016_Analysis_Team_.pdf",
      "totalSlides": 1,
      "displayName": "2016 丘赛清华总决赛（团体赛）"
    },
    "team_2017_Analysis_Team_.pdf": {
      "pdfUrl": "materials/finals/team_2017_Analysis_Team_.pdf",
      "totalSlides": 2,
      "displayName": "2017 丘赛清华总决赛（团体赛）"
    },
    "team_2018_Analysis_Team_.pdf": {
      "pdfUrl": "materials/finals/team_2018_Analysis_Team_.pdf",
      "totalSlides": 2,
      "displayName": "2018 丘赛清华总决赛（团体赛）"
    },
    "team_2019_Analysis_Team_.pdf": {
      "pdfUrl": "materials/finals/team_2019_Analysis_Team_.pdf",
      "totalSlides": 1,
      "displayName": "2019 丘赛清华总决赛（团体赛）"
    },
    "team_2023_Analysis_Team_.pdf": {
      "pdfUrl": "materials/finals/team_2023_Analysis_Team_.pdf",
      "totalSlides": 1,
      "displayName": "2023 丘赛清华总决赛（团体赛）"
    },
    "team_2024_Analysis_Team_.pdf": {
      "pdfUrl": "materials/finals/team_2024_Analysis_Team_.pdf",
      "totalSlides": 1,
      "displayName": "2024 丘赛清华总决赛（团体赛）"
    },
    "team_2025_Analysis_Team_.pdf": {
      "pdfUrl": "materials/finals/team_2025_Analysis_Team_.pdf",
      "totalSlides": 2,
      "displayName": "2025 丘赛清华总决赛（团体赛）"
    },
    "yau-analysis-2027-prep-plan.pdf": {
      "pdfUrl": "materials/syllabus/yau-analysis-2027-prep-plan.pdf",
      "totalSlides": 68,
      "displayName": "2027 备赛逐日计划"
    },
    "yau-analysis-official-syllabus.pdf": {
      "pdfUrl": "materials/syllabus/yau-analysis-official-syllabus.pdf",
      "totalSlides": 3,
      "displayName": "官方考试大纲"
    },
    "ahlfors-complex-analysis-3e.pdf": {
      "pdfUrl": "materials/textbooks/ahlfors-complex-analysis-3e.pdf",
      "totalSlides": 347,
      "displayName": "Ahlfors《复分析》3e"
    },
    "arnold-mathematical-methods-classical-mechanics.pdf": {
      "pdfUrl": "materials/textbooks/arnold-mathematical-methods-classical-mechanics.pdf",
      "totalSlides": 536,
      "displayName": "Arnold《经典力学的数学方法》2e"
    },
    "axler-measure-integration-real-analysis.pdf": {
      "pdfUrl": "materials/textbooks/axler-measure-integration-real-analysis.pdf",
      "totalSlides": 426,
      "displayName": "Axler《测度、积分与实分析》"
    },
    "evans-partial-differential-equations.pdf": {
      "pdfUrl": "materials/textbooks/evans-partial-differential-equations.pdf",
      "totalSlides": 664,
      "displayName": "Evans《偏微分方程》2e"
    },
    "harvard-analysis-quals-1990-2002.pdf": {
      "pdfUrl": "materials/textbooks/harvard-analysis-quals-1990-2002.pdf",
      "totalSlides": 129,
      "displayName": "哈佛大学分析资格考试真题集 1990–2002"
    },
    "howell-complex-analysis.pdf": {
      "pdfUrl": "materials/textbooks/howell-complex-analysis.pdf",
      "totalSlides": 471,
      "displayName": "Howell《复分析开放教材》"
    },
    "rudin-pma-full-solutions.pdf": {
      "pdfUrl": "materials/textbooks/rudin-pma-full-solutions.pdf",
      "totalSlides": 107,
      "displayName": "Rudin《数学分析原理》全套习题详解"
    },
    "rudin-pma-vol1.pdf": {
      "pdfUrl": "materials/textbooks/rudin-pma-vol1.pdf",
      "totalSlides": 161,
      "displayName": "Rudin《数学分析原理》上册"
    },
    "rudin-pma-vol2.pdf": {
      "pdfUrl": "materials/textbooks/rudin-pma-vol2.pdf",
      "totalSlides": 220,
      "displayName": "Rudin《数学分析原理》下册"
    },
    "rudin-real-and-complex-analysis.pdf": {
      "pdfUrl": "materials/textbooks/rudin-real-and-complex-analysis.pdf",
      "totalSlides": 424,
      "displayName": "Rudin《实分析与复分析》3e"
    },
    "stanford-ee261-fourier-book.pdf": {
      "pdfUrl": "materials/textbooks/stanford-ee261-fourier-book.pdf",
      "totalSlides": 428,
      "displayName": "Stanford EE261《傅里叶变换及其应用》"
    },
    "stein-shakarchi-fourier-analysis.pdf": {
      "pdfUrl": "materials/textbooks/stein-shakarchi-fourier-analysis.pdf",
      "totalSlides": 326,
      "displayName": "Stein & Shakarchi《傅里叶分析导论》"
    },
    "terence-tao-analysis.pdf": {
      "pdfUrl": "materials/textbooks/terence-tao-analysis.pdf",
      "totalSlides": 476,
      "displayName": "陶哲轩《实分析》"
    },
    "teschl-ode-dynamical-systems.pdf": {
      "pdfUrl": "materials/textbooks/teschl-ode-dynamical-systems.pdf",
      "totalSlides": 364,
      "displayName": "Teschl《常微分方程与动力系统》"
    },
    "xie-huimin-analysis-problems-vol1.pdf": {
      "pdfUrl": "materials/textbooks/xie-huimin-analysis-problems-vol1.pdf",
      "totalSlides": 442,
      "displayName": "谢惠民《数学分析习题课讲义》上册"
    },
    "xie-huimin-analysis-problems-vol2.pdf": {
      "pdfUrl": "materials/textbooks/xie-huimin-analysis-problems-vol2.pdf",
      "totalSlides": 421,
      "displayName": "谢惠民《数学分析习题课讲义》下册"
    },
    "hunter-nachtergaele-applied-analysis.pdf": {
      "pdfUrl": "materials/uni-notes/hunter-nachtergaele-applied-analysis.pdf",
      "totalSlides": 39,
      "displayName": "UC Davis · Hunter & Nachtergaele《Applied Analysis》"
    },
    "mit-18100b-real-analysis-2025.pdf": {
      "pdfUrl": "materials/uni-notes/mit-18100b-real-analysis-2025.pdf",
      "totalSlides": 124,
      "displayName": "MIT 18.100B 实分析课堂讲义（2025）"
    },
    "mit-18102-functional-analysis-full.pdf": {
      "pdfUrl": "materials/uni-notes/mit-18102-functional-analysis-full.pdf",
      "totalSlides": 125,
      "displayName": "MIT 18.102 泛函分析完整讲义"
    },
    "mit-18102-functional-analysis-lec.pdf": {
      "pdfUrl": "materials/uni-notes/mit-18102-functional-analysis-lec.pdf",
      "totalSlides": 176,
      "displayName": "MIT 18.102 泛函分析课程讲义与谱理论"
    },
    "stanford-ee261-ps9-solutions.pdf": {
      "pdfUrl": "materials/uni-notes/stanford-ee261-ps9-solutions.pdf",
      "totalSlides": 12,
      "displayName": "Stanford EE261 傅里叶分析习题集 PS9 详解"
    },
    "uc-davis-hunter-pde-notes.pdf": {
      "pdfUrl": "materials/uni-notes/uc-davis-hunter-pde-notes.pdf",
      "totalSlides": 242,
      "displayName": "UC Davis · John Hunter《PDE 研究生讲义》"
    },
    "uc-irvine-math147-complex-analysis.pdf": {
      "pdfUrl": "materials/uni-notes/uc-irvine-math147-complex-analysis.pdf",
      "totalSlides": 96,
      "displayName": "UC Irvine Math 147 复分析课堂讲义"
    },
    "uq-math3401-complex-sol1.pdf": {
      "pdfUrl": "materials/uni-notes/uq-math3401-complex-sol1.pdf",
      "totalSlides": 5,
      "displayName": "UQ MATH3401 复分析习题详解 1"
    },
    "uq-math3401-complex-sol3.pdf": {
      "pdfUrl": "materials/uni-notes/uq-math3401-complex-sol3.pdf",
      "totalSlides": 5,
      "displayName": "UQ MATH3401 复分析习题详解 3"
    },
    "uq-math3401-complex-sol4.pdf": {
      "pdfUrl": "materials/uni-notes/uq-math3401-complex-sol4.pdf",
      "totalSlides": 6,
      "displayName": "UQ MATH3401 复分析习题详解 4"
    },
    "uq-math3401-complex-week12-sol.pdf": {
      "pdfUrl": "materials/uni-notes/uq-math3401-complex-week12-sol.pdf",
      "totalSlides": 10,
      "displayName": "UQ MATH3401 复分析第 12 周习题详解"
    },
    "ustc-yu-shucheng-real-analysis.pdf": {
      "pdfUrl": "materials/uni-notes/ustc-yu-shucheng-real-analysis.pdf",
      "totalSlides": 155,
      "displayName": "中科大 · 于树澄《实分析讲义》"
    },
    "2010_Analysis_and_differential_equations_individual.pdf": {
      "pdfUrl": "materials/written/2010_Analysis_and_differential_equations_individual.pdf",
      "totalSlides": 2,
      "displayName": "2010 丘赛半决赛个人笔试原卷"
    },
    "2010_Analysis_and_differential_equations_team.pdf": {
      "pdfUrl": "materials/written/2010_Analysis_and_differential_equations_team.pdf",
      "totalSlides": 2,
      "displayName": "2010 丘赛半决赛团体卷"
    },
    "2011_1.AnalysisDiffEquation-Individual-2011.pdf": {
      "pdfUrl": "materials/written/2011_1.AnalysisDiffEquation-Individual-2011.pdf",
      "totalSlides": 1,
      "displayName": "2011 丘赛半决赛个人笔试原卷"
    },
    "2011_5.AnalysisDiffEquation-Team-2011.pdf": {
      "pdfUrl": "materials/written/2011_5.AnalysisDiffEquation-Team-2011.pdf",
      "totalSlides": 1,
      "displayName": "2011 丘赛半决赛团体卷"
    },
    "2012_Analysis-individual.pdf": {
      "pdfUrl": "materials/written/2012_Analysis-individual.pdf",
      "totalSlides": 1,
      "displayName": "2012 丘赛半决赛个人笔试原卷"
    },
    "2012_Analysis-team.pdf": {
      "pdfUrl": "materials/written/2012_Analysis-team.pdf",
      "totalSlides": 1,
      "displayName": "2012 丘赛半决赛团体卷"
    },
    "2013_2013-Team-Analysis-and-Differential-Equations.pdf": {
      "pdfUrl": "materials/written/2013_2013-Team-Analysis-and-Differential-Equations.pdf",
      "totalSlides": 2,
      "displayName": "2013 丘赛半决赛团体卷"
    },
    "2013_analysis2013_individual_.pdf": {
      "pdfUrl": "materials/written/2013_analysis2013_individual_.pdf",
      "totalSlides": 2,
      "displayName": "2013 丘赛半决赛个人笔试原卷"
    },
    "2014_analysis2014_individual_.pdf": {
      "pdfUrl": "materials/written/2014_analysis2014_individual_.pdf",
      "totalSlides": 2,
      "displayName": "2014 丘赛半决赛个人笔试原卷"
    },
    "2014_analysis2014_team_.pdf": {
      "pdfUrl": "materials/written/2014_analysis2014_team_.pdf",
      "totalSlides": 1,
      "displayName": "2014 丘赛半决赛团体卷"
    },
    "2015_analysis2015-individual.pdf": {
      "pdfUrl": "materials/written/2015_analysis2015-individual.pdf",
      "totalSlides": 1,
      "displayName": "2015 丘赛半决赛个人笔试原卷"
    },
    "2015_team-analysis2015.pdf": {
      "pdfUrl": "materials/written/2015_team-analysis2015.pdf",
      "totalSlides": 1,
      "displayName": "2015 丘赛半决赛团体卷"
    },
    "2016_2016-Team-Analysis-and-Differential-Equations.pdf": {
      "pdfUrl": "materials/written/2016_2016-Team-Analysis-and-Differential-Equations.pdf",
      "totalSlides": 2,
      "displayName": "2016 丘赛半决赛团体卷"
    },
    "2016_analysis2016-individual.pdf": {
      "pdfUrl": "materials/written/2016_analysis2016-individual.pdf",
      "totalSlides": 1,
      "displayName": "2016 丘赛半决赛个人笔试原卷"
    },
    "2017_2017-Team-Analysis-and-Differential-Equations.pdf": {
      "pdfUrl": "materials/written/2017_2017-Team-Analysis-and-Differential-Equations.pdf",
      "totalSlides": 1,
      "displayName": "2017 丘赛半决赛团体卷"
    },
    "2017_analysis2017-individual.pdf": {
      "pdfUrl": "materials/written/2017_analysis2017-individual.pdf",
      "totalSlides": 1,
      "displayName": "2017 丘赛半决赛个人笔试原卷"
    },
    "2018_2018-Team-Analysis-and-Differential-Equations.pdf": {
      "pdfUrl": "materials/written/2018_2018-Team-Analysis-and-Differential-Equations.pdf",
      "totalSlides": 1,
      "displayName": "2018 丘赛半决赛团体卷"
    },
    "2018_analysis2018-individual.pdf": {
      "pdfUrl": "materials/written/2018_analysis2018-individual.pdf",
      "totalSlides": 2,
      "displayName": "2018 丘赛半决赛个人笔试原卷"
    },
    "2019_Analysis2019-individual.pdf": {
      "pdfUrl": "materials/written/2019_Analysis2019-individual.pdf",
      "totalSlides": 1,
      "displayName": "2019 丘赛半决赛个人笔试原卷"
    },
    "2019_Analysis2019-team.pdf": {
      "pdfUrl": "materials/written/2019_Analysis2019-team.pdf",
      "totalSlides": 1,
      "displayName": "2019 丘赛半决赛团体卷"
    },
    "2020_analysis_and_differential_20.pdf": {
      "pdfUrl": "materials/written/2020_analysis_and_differential_20.pdf",
      "totalSlides": 2,
      "displayName": "2020 丘赛半决赛个人笔试原卷"
    },
    "2020_analysis_and_differential_soln_20.pdf": {
      "pdfUrl": "materials/written/2020_analysis_and_differential_soln_20.pdf",
      "totalSlides": 5,
      "displayName": "2020 丘赛半决赛官方解答"
    },
    "2021_analysis_and_differential_21s.pdf": {
      "pdfUrl": "materials/written/2021_analysis_and_differential_21s.pdf",
      "totalSlides": 1,
      "displayName": "2021 丘赛半决赛个人笔试原卷"
    },
    "2021_analysis_and_differential_21s_soln.pdf": {
      "pdfUrl": "materials/written/2021_analysis_and_differential_21s_soln.pdf",
      "totalSlides": 3,
      "displayName": "2021 丘赛半决赛官方解答"
    },
    "2022_analysis_and_differential_22s.pdf": {
      "pdfUrl": "materials/written/2022_analysis_and_differential_22s.pdf",
      "totalSlides": 1,
      "displayName": "2022 丘赛半决赛个人笔试原卷"
    },
    "2022_analysis_and_differential_22s_soln.pdf": {
      "pdfUrl": "materials/written/2022_analysis_and_differential_22s_soln.pdf",
      "totalSlides": 3,
      "displayName": "2022 丘赛半决赛官方解答"
    },
    "2023_Analysis_and_differential_equation.pdf": {
      "pdfUrl": "materials/written/2023_Analysis_and_differential_equation.pdf",
      "totalSlides": 2,
      "displayName": "2023 丘赛半决赛个人笔试原卷"
    },
    "2024_2024_Analysis_and_diff_v2_.pdf": {
      "pdfUrl": "materials/written/2024_2024_Analysis_and_diff_v2_.pdf",
      "totalSlides": 2,
      "displayName": "2024 丘赛半决赛个人笔试原卷"
    },
    "2025_analysis.pdf": {
      "pdfUrl": "materials/written/2025_analysis.pdf",
      "totalSlides": 2,
      "displayName": "2025 丘赛半决赛个人笔试原卷"
    },
    "2026_2026_analysis.pdf": {
      "pdfUrl": "materials/written/2026_2026_analysis.pdf",
      "totalSlides": 2,
      "displayName": "2026 丘赛半决赛个人笔试原卷"
    }
  },
  "chapterToDeck": {
    "ch1": "ustc-yu-shucheng-real-analysis.pdf",
    "ch2": "mit-18102-functional-analysis-lec.pdf",
    "ch3": "stanford-ee261-fourier-book.pdf",
    "ch4": "uc-irvine-math147-complex-analysis.pdf",
    "ch5": "teschl-ode-dynamical-systems.pdf",
    "ch6": "uc-davis-hunter-pde-notes.pdf"
  }
};

export const SITE_CONFIG: SiteConfig = {
  ...RAW,
  examSchedule: {
    ...RAW.examSchedule,
    status: RAW.examSchedule.status as 'projected' | 'official',
  },
  classifyPaperGroup(p: MockPaper) {
    if (p.title.includes('专项速测') || p.title.includes('自动判分')) {
      return '6 大模块概念公式速测（自动判分）';
    }
    if (p.title.includes('总决赛')) {
      return '清华总决赛面试原卷（Individual / Overall / Team）';
    }
    return '半决赛笔试原卷（2019–2026）';
  },
};
