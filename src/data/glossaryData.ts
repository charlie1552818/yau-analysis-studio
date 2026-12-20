export interface GlossaryEntry {
  termZh: string;
  termEn: string;
  symbol: string;
  signConvention: string;
  module: string;
}

export const BILINGUAL_GLOSSARY: GlossaryEntry[] = [
  {
    termZh: '傅里叶变换 $2\\pi$ 归一化惯例（Stein vs. Folland vs. Rudin）',
    termEn: 'Fourier Transform $2\\pi$ Normalization Convention',
    symbol: '$\\hat{f}(\\xi) = \\int f(x)e^{-2\\pi i x\\cdot\\xi}\\,\\mathrm{d}x$ vs. $\\int f(x)e^{-i x\\cdot\\xi}\\,\\mathrm{d}x$',
    signConvention:
      'Stein & Shakarchi 与 EE261 在指数内放 $2\\pi$，使 Plancherel 等距 $\\|\\hat{f}\\|_2 = \\|f\\|_2$ 与卷积 $\\widehat{f*g}=\\hat{f}\\hat{g}$ 均无系数；Evans / Hunter PDE / 2024 丘赛卷常把 $2\\pi$ 放到逆变换 $(2\\pi)^{-n}$ 或两侧各放 $(2\\pi)^{-n/2}$；Rudin 亦用 $(2\\pi)^{-n/2}$ 对称归一化。动笔求解前须在首行写明所用傅里叶变换定义。',
    module: '全局惯例 · Fourier',
  },
  {
    termZh: '拉普拉斯算子符号惯例（分析 $\\Delta$ vs. 椭圆正定 $-\\Delta$）',
    termEn: 'Laplacian Sign Convention ($\\Delta$ vs. $-\\Delta$)',
    symbol: '$\\Delta u = \\sum_{i=1}^n \\partial_{x_i}^2 u$ vs. $-\\Delta u \\ge 0$',
    signConvention:
      '实分析与 PDE 教材（Evans / Hunter / 丘赛 2020–2026 卷）统一定义 $\\Delta = \\sum_{i=1}^n \\partial_i^2$，此时 $-\\Delta$ 在 $H_0^1(\\Omega)$ 上为正定对称算子，对应特征值方程 $-\\Delta u = \\lambda u$（$\\lambda > 0$）与热方程 $\\partial_t u - \\Delta u = 0$。微分几何文献常定义 $\\Delta_g = -\\operatorname{div}\\nabla \\ge 0$，切勿混用符号。',
    module: '全局惯例 · PDE',
  },
  {
    termZh: 'Sobolev 空间范数等价惯例',
    termEn: 'Sobolev Space Norm Conventions ($W^{k,p}$ & $H^s$)',
    symbol: '$\\|u\\|_{W^{k,p}(\\Omega)} = \\left(\\sum_{|\\alpha|\\le k}\\|D^\\alpha u\\|_{L^p}^p\\right)^{1/p}$ vs. $\\sum_{|\\alpha|\\le k}\\|D^\\alpha u\\|_{L^p}$',
    signConvention:
      '在 $H_0^1(\\Omega)$（有界域）中，由 Poincaré 不等式，$\\|\\nabla u\\|_{L^2(\\Omega)}$ 与完整 $H^1$ 范数等价，常直接作为内积 $\\langle u,v\\rangle_{H_0^1} = \\int_\\Omega \\nabla u\\cdot\\nabla v\\,\\mathrm{d}x$；在全空间 $\\mathbb{R}^n$ 上，分数阶 $H^s(\\mathbb{R}^n)$ 通过傅里叶乘子 $\\|u\\|_{H^s}^2 = \\int (1+|\\xi|^2)^s |\\hat{u}(\\xi)|^2\\,\\mathrm{d}\\xi$ 定义。',
    module: '全局惯例 · Sobolev',
  },
  {
    termZh: '几乎处处与本质上确界',
    termEn: 'Almost Everywhere & Essential Supremum',
    symbol: '$\\|f\\|_{L^\\infty(\\mu)} = \\inf\\{M \\ge 0 : \\mu(\\{|f|>M\\})=0\\}$',
    signConvention:
      '$L^p(\\mu)$ 中的元素是在零测集上相等的等价类，修改单点或零测集上的取值不改变积分与 $L^p$ 范数；但连续函数空间 $C(K)$ 按逐点上确界 $\\sup_K |f|$ 赋范。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: '单调收敛定理（MCT）',
    termEn: 'Monotone Convergence Theorem (Levi)',
    symbol: '$0 \\le f_1 \\le f_2 \\le \\cdots \\uparrow f \\implies \\int f_n\\,\\mathrm{d}\\mu \\to \\int f\\,\\mathrm{d}\\mu$',
    signConvention:
      '要求函数列非负且逐点单调递增，极限积分允许等于 $+\\infty$；若改为单调递减 $f_n \\downarrow f$，须额外假定某一项可积 $\\int f_1\\,\\mathrm{d}\\mu < \\infty$，否则如 $f_n = \\mathbf{1}_{[n,\\infty)}$ 会产生反例。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: 'Fatou 引理',
    termEn: "Fatou's Lemma",
    symbol: '$f_n \\ge 0 \\implies \\int \\liminf_{n\\to\\infty} f_n\\,\\mathrm{d}\\mu \\le \\liminf_{n\\to\\infty} \\int f_n\\,\\mathrm{d}\\mu$',
    signConvention:
      '不等号方向永远是「积分在左较小、极限在右较大」，反映质量可逃逸到无穷远或缩成零宽脉冲；若用于 $\\limsup$（反向 Fatou），须有统一可积上控制函数 $f_n \\le g \\in L^1$。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: '控制收敛定理（DCT）',
    termEn: 'Lebesgue Dominated Convergence Theorem',
    symbol: '$|f_n| \\le g \\in L^1(\\mu),\\; f_n \\to f \\text{ a.e.} \\implies \\int |f_n - f|\\,\\mathrm{d}\\mu \\to 0$',
    signConvention:
      '关键前提是存在与 $n$ 无关的单个可积控制函数 $g \\in L^1$。对 $f_n = n\\mathbf{1}_{(0,1/n)}$，逐点上确界 $g(x) \\ge 1/x$ 不可积，因此不可套用 DCT。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: 'Tonelli 与 Fubini 定理',
    termEn: 'Tonelli & Fubini Theorems',
    symbol: '$\\iint_{X\\times Y} f\\,\\mathrm{d}(\\mu\\times\\nu) = \\int_X\\left(\\int_Y f\\,\\mathrm{d}\\nu\\right)\\mathrm{d}\\mu$',
    signConvention:
      '要求测度空间均为 $\\sigma$-有限。Tonelli 适用于非负可测函数 $f \\ge 0$，常用于检验绝对可积性 $\\iint |f| < \\infty$；通过后再由 Fubini 交换一般变号函数的积分次序。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: 'Hölder 与 Minkowski 不等式',
    termEn: "Hölder's & Minkowski's Inequalities",
    symbol: '$\\|fg\\|_1 \\le \\|f\\|_p\\|g\\|_q\\;\\left(\\frac{1}{p}+\\frac{1}{q}=1\\right),\\quad \\|f+g\\|_p \\le \\|f\\|_p+\\|g\\|_p$',
    signConvention:
      '当 $1 \\le p \\le \\infty$ 时 Minkowski 给出三角不等式，使 $L^p$ 成为 Banach 空间；当 $0 < p < 1$ 时三角不等式反向，$L^p$ 不再是赋范空间。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: 'Radon–Nikodym 导数与 Lebesgue 分解',
    termEn: 'Radon–Nikodym Derivative & Lebesgue Decomposition',
    symbol: '$\\nu = \\nu_a + \\nu_s,\\quad \\nu_a \\ll \\mu,\\; \\nu_s \\perp \\mu,\\quad \\mathrm{d}\\nu_a = f\\,\\mathrm{d}\\mu$',
    signConvention:
      '同样要求 $\\mu$ 为 $\\sigma$-有限正测度（若 $\\mu$ 为不可数集上的计数测度则不成立）。导数 $f = \\frac{\\mathrm{d}\\nu_a}{\\mathrm{d}\\mu}$ 在 $\\mu$-a.e. 意义下唯一。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: 'Hardy–Littlewood 极大函数与 Lebesgue 微分定理',
    termEn: 'Hardy–Littlewood Maximal Function & Lebesgue Differentiation',
    symbol: '$Mf(x) = \\sup_{r>0}\\frac{1}{|B(x,r)|}\\int_{B(x,r)}|f(y)|\\,\\mathrm{d}y,\\quad |\\{Mf>\\lambda\\}| \\le \\frac{C_n}{\\lambda}\\|f\\|_{L^1}$',
    signConvention:
      '极大算子 $M$ 为弱 $(1,1)$ 型与强 $(p,p)$ 型（$1 < p \\le \\infty$），但一般不把 $L^1$ 映入 $L^1$（需额外 $L\\log L$ 可积条件，如 2025 总决赛 Overall P1）。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: 'BMO 有界平均振动空间',
    termEn: 'Bounded Mean Oscillation Space',
    symbol: '$\\|f\\|_{\\mathrm{BMO}} = \\sup_Q \\frac{1}{|Q|}\\int_Q |f(x) - f_Q|\\,\\mathrm{d}x < \\infty$',
    signConvention:
      '$\\|\\cdot\\|_{\\mathrm{BMO}}$ 对常函数取值为零，因此它是半范数，商去常数后才是 Banach 空间；典型无界函数 $\\log|x| \\in \\mathrm{BMO}(\\mathbb{R}^n) \\setminus L^\\infty(\\mathbb{R}^n)$。',
    module: '模块 1 · 测度与积分',
  },
  {
    termZh: 'Hahn–Banach 延拓与几何分离定理',
    termEn: 'Hahn–Banach Extension & Separation Theorems',
    symbol: '$|f(x)| \\le p(x) \\implies \\exists F \\in X^*:\\; F|_M = f,\\; \\|F\\|_{X^*} = \\|f\\|_{M^*}$',
    signConvention:
      '保证对偶空间 $X^*$ 足够丰富以分离点与闭凸集，但不保证保范延拓的唯一性；在复线性空间上通过实部 $F(x) = u(x) - i u(ix)$ 构造复线性泛函。',
    module: '模块 2 · 泛函与谱理论',
  },
  {
    termZh: '一致有界原理（Banach–Steinhaus）',
    termEn: 'Uniform Boundedness Principle',
    symbol: '$\\sup_{\\alpha}\\|T_\\alpha x\\|_Y < \\infty\\;(\\forall x \\in X) \\implies \\sup_\\alpha \\|T_\\alpha\\|_{\\mathcal{B}(X,Y)} < \\infty$',
    signConvention:
      '定义域 $X$ 必须是完备的 Banach 空间（由 Baire 纲定理支撑），到达空间 $Y$ 只需为赋范空间；常用于证明逐点收敛算子列极限有界或闭多项式子空间有限维。',
    module: '模块 2 · 泛函与谱理论',
  },
  {
    termZh: '开映射、有界逆与闭图像定理',
    termEn: 'Open Mapping, Bounded Inverse & Closed Graph Theorems',
    symbol: '$T:X\\to Y\\text{ 闭图像} \\iff (x_n\\to x,\\; Tx_n\\to y \\implies Tx=y)$',
    signConvention:
      '三条定理均要求 $X$ 与 $Y$ 同时完备（Banach 空间）。闭图像条件比直接验证有界性更弱、更好核查，常与连续嵌入联用导出范数等价。',
    module: '模块 2 · 泛函与谱理论',
  },
  {
    termZh: '弱收敛与 Banach–Alaoglu 紧性',
    termEn: 'Weak Convergence & Banach–Alaoglu Theorem',
    symbol: '$x_n \\rightharpoonup x \\iff f(x_n)\\to f(x)\\;(\\forall f\\in X^*);\\quad \\|x\\| \\le \\liminf_{n\\to\\infty}\\|x_n\\|$',
    signConvention:
      '自反空间（如 $L^p$，$1<p<\\infty$ 及所有 Hilbert 空间）的有界列必含弱收敛子列；弱收敛不保持范数（如 $e_n \\rightharpoonup 0$ 且 $\\|e_n\\|=1$），仅有范数下半连续性。',
    module: '模块 2 · 泛函与谱理论',
  },
  {
    termZh: 'Arzelà–Ascoli 紧性判别法',
    termEn: 'Arzelà–Ascoli Compactness Theorem',
    symbol: '$\\mathcal{F} \\subset C(K) \\text{ 相对紧} \\iff \\text{一致有界} + \\text{等度连续}$',
    signConvention:
      '定义域 $K$ 须为紧度量空间；等度连续性（如一致 Lipschitz 界 $|f(x)-f(y)|\\le C|x-y|$）是区别于有限维 Heine–Borel 定理的核心附加条件。',
    module: '模块 2 · 泛函与谱理论',
  },
  {
    termZh: 'Hilbert 空间内积共轭线性约定',
    termEn: 'Hilbert Space Inner Product Sesquilinearity',
    symbol: '$\\langle \\alpha x, y\\rangle = \\alpha\\langle x,y\\rangle,\\; \\langle x, \\alpha y\\rangle = \\bar{\\alpha}\\langle x,y\\rangle$',
    signConvention:
      '数学分析教材（Axler / Rudin / Stein / MIT 18.102）普遍约定第一变元线性、第二变元共轭线性；物理教材多相反。在 Riesz 表示 $\\ell(x)=\\langle x, y\\rangle$ 中映射 $y\\mapsto \\ell_y$ 为共轭线性等距。',
    module: '模块 2 · 泛函与谱理论',
  },
  {
    termZh: '紧算子与 Fredholm 二择一',
    termEn: 'Compact Operator & Fredholm Alternative',
    symbol: '$\\ker(I - K) = \\{0\\} \\iff \\operatorname{ran}(I - K) = H \\iff (I - K)^{-1} \\in \\mathcal{B}(H)$',
    signConvention:
      '对无限维空间上的紧算子 $K$，$0$ 必在谱 $\\sigma(K)$ 中；所有非零谱点 $\\lambda\\ne 0$ 都是有限重孤立特征值，且至多在 $0$ 处聚集。这是证明 $I + (-\\Delta+1)^{-1}V$ 可逆的标准工具。',
    module: '模块 2 · 泛函与谱理论',
  },
  {
    termZh: '自伴算子谱与预解式估计',
    termEn: 'Self-Adjoint Spectrum & Resolvent Norm Bound',
    symbol: '$\\sigma(T) \\subset \\mathbb{R},\\quad \\|(T - \\lambda I)^{-1}\\| = \\frac{1}{\\operatorname{dist}(\\lambda, \\sigma(T))}\\;(\\lambda \\notin \\sigma(T))$',
    signConvention:
      '对正规（特别地自伴）算子，预解式范数精确等于谱点距离的倒数；对非正规矩阵/算子，预解式在伪谱区域可能远大于 $1/\\operatorname{dist}(\\lambda,\\sigma(T))$。',
    module: '模块 2 · 泛函与谱理论',
  },
  {
    termZh: 'Dirichlet 核与 Gibbs 现象',
    termEn: 'Dirichlet Kernel & Gibbs Phenomenon',
    symbol: '$D_N(x) = \\sum_{k=-N}^N e^{ikx} = \\frac{\\sin\\left((N+\\frac{1}{2})x\\right)}{\\sin(x/2)},\\quad \\|D_N\\|_{L^1} \\sim \\frac{4}{\\pi^2}\\ln N$',
    signConvention:
      '$D_N$ 变号且 $L^1$ 范数按 $\\ln N$ 发散，故连续函数傅里叶部分和未必逐点收敛；在跳跃间断点附近产生约 $8.95\\%$（总跃度比例，对应 $\\frac{1}{\\pi}\\int_0^\\pi \\frac{\\sin t}{t}\\,\\mathrm{d}t - \\frac{1}{2}$）的固定过冲，不随 $N\\to\\infty$ 消失。',
    module: '模块 3 · 傅里叶与卷积',
  },
  {
    termZh: 'Fejér 核与 Cesàro 一致逼近',
    termEn: 'Fejér Kernel & Cesàro Summability',
    symbol: '$F_N(x) = \\frac{1}{N}\\sum_{n=0}^{N-1} D_n(x) = \\frac{1}{N}\\left(\\frac{\\sin(Nx/2)}{\\sin(x/2)}\\right)^2 \\ge 0$',
    signConvention:
      'Fejér 核满足「好核 / 逼近恒等」三条件：积分归一化、非负（$L^1$ 范数恒为 $1$）及尾部集中于零点，因此任意周期连续函数的 Cesàro 平均 $\\sigma_N f = f*F_N$ 一致收敛且无 Gibbs 过冲。',
    module: '模块 3 · 傅里叶与卷积',
  },
  {
    termZh: 'Riemann–Lebesgue 引理与正则性衰减',
    termEn: 'Riemann–Lebesgue Lemma & Smoothness–Decay Duality',
    symbol: '$f \\in L^1(\\mathbb{R}^n) \\implies \\lim_{|\\xi|\\to\\infty}\\hat{f}(\\xi) = 0;\\quad \\widehat{f^{(k)}}(\\xi) = (i\\xi)^k \\hat{f}(\\xi)$',
    signConvention:
      '函数越光滑，频谱衰减越快：$C^k$ 周期函数满足 $\\hat{f}(n) = o(|n|^{-k})$；反之若 $\\sum |\\hat{f}(n)| < \\infty$，则 $f$ 必等于某个连续函数（2020 丘赛 P2 排除 Haddock 的直接依据）。',
    module: '模块 3 · 傅里叶与卷积',
  },
  {
    termZh: 'Parseval 恒等式与 Plancherel 定理',
    termEn: "Parseval's Identity & Plancherel Theorem",
    symbol: '$\\frac{1}{2\\pi}\\int_0^{2\\pi}|f(x)|^2\\,\\mathrm{d}x = \\sum_{n\\in\\mathbb{Z}}|\\hat{f}(n)|^2;\\quad \\|\\hat{f}\\|_{L^2(\\mathbb{R}^n)} = \\|f\\|_{L^2(\\mathbb{R}^n)}$',
    signConvention:
      '傅里叶变换在 $L^1\\cap L^2$ 上保内积并唯一延拓为 $L^2(\\mathbb{R}^n)$ 上的酉算子（采用 $e^{-2\\pi i x\\cdot\\xi}$ 约定时等距常数为 $1$；采用 $e^{-i x\\cdot\\xi}$ 时 $\\|\\hat{f}\\|_2^2 = (2\\pi)^n \\|f\\|_2^2$）。',
    module: '模块 3 · 傅里叶与卷积',
  },
  {
    termZh: 'Young 卷积不等式与磨光逼近',
    termEn: "Young's Convolution Inequality & Mollification",
    symbol: '$\\|f * g\\|_{L^r} \\le \\|f\\|_{L^p}\\|g\\|_{L^q}\\;\\left(\\frac{1}{p}+\\frac{1}{q}=1+\\frac{1}{r}\\right)$',
    signConvention:
      '特例 $p=1, q=\\infty, r=\\infty$ 给出 $L^1 * L^\\infty \\subset C_b$（2021 丘赛 P3 证明 Steinhaus 定理的关键）；用标准磨光核 $\\eta_\\varepsilon$ 卷积可将 $L^p$ 函数逼近为 $C_c^\\infty$ 函数。',
    module: '模块 3 · 傅里叶与卷积',
  },
  {
    termZh: 'Poisson 求和公式',
    termEn: 'Poisson Summation Formula',
    symbol: '$\\sum_{n\\in\\mathbb{Z}} f(x + n) = \\sum_{k\\in\\mathbb{Z}} \\hat{f}(k) e^{2\\pi i k x}\\quad \\left(\\hat{f}(\\xi) = \\int_{\\mathbb{R}} f(y)e^{-2\\pi i y\\xi}\\,\\mathrm{d}y\\right)$',
    signConvention:
      '要求 $f$ 与 $\\hat{f}$ 均具适度衰减（例如属于 Schwartz 空间 $\\mathcal{S}(\\mathbb{R})$）；它是联系周期热核特征展开与全空间高斯热核镜像求和的核心桥梁（2026 丘赛 P5）。',
    module: '模块 3 · 傅里叶与卷积',
  },
  {
    termZh: 'Wirtinger 导数与 Cauchy–Riemann 方程',
    termEn: 'Wirtinger Derivatives & Cauchy–Riemann Equations',
    symbol: '$\\frac{\\partial}{\\partial z} = \\frac{1}{2}\\left(\\frac{\\partial}{\\partial x} - i\\frac{\\partial}{\\partial y}\\right),\\quad \\frac{\\partial}{\\partial \\bar{z}} = \\frac{1}{2}\\left(\\frac{\\partial}{\\partial x} + i\\frac{\\partial}{\\partial y}\\right)$',
    signConvention:
      '全纯条件等价于 $\\partial_{\\bar{z}} f = 0$，且雅可比行列式 $\\det(Df) = |f_z|^2 - |f_{\\bar{z}}|^2$；注意面积元换算 $\\mathrm{d}\\zeta\\wedge\\mathrm{d}\\bar{\\zeta} = -2i\\,\\mathrm{d}x\\wedge\\mathrm{d}y$（2026 丘赛 P3 的符号关键）。',
    module: '模块 4 · 复分析',
  },
  {
    termZh: 'Cauchy 积分公式与 Pompeiu 公式',
    termEn: 'Cauchy Integral Formula & Cauchy–Pompeiu Formula',
    symbol: '$f(z) = \\frac{1}{2\\pi i}\\oint_{\\partial D}\\frac{f(\\zeta)}{\\zeta - z}\\,\\mathrm{d}\\zeta + \\frac{1}{2\\pi i}\\iint_D \\frac{\\partial_{\\bar{\\zeta}} f(\\zeta)}{\\zeta - z}\\,\\mathrm{d}\\zeta\\wedge\\mathrm{d}\\bar{\\zeta}$',
    signConvention:
      '正定向边界 $\\partial D$ 保持区域在左侧；全纯函数 $\\partial_{\\bar{\\zeta}}f=0$ 时退化为经典 Cauchy 公式，非全纯光滑函数则直接给出非齐次 $\\bar{\\partial}g=f$ 的显式积分核。',
    module: '模块 4 · 复分析',
  },
  {
    termZh: '辐角原理与 Rouché 定理',
    termEn: "Argument Principle & Rouché's Theorem",
    symbol: '$\\frac{1}{2\\pi i}\\oint_{\\partial\\Omega}\\frac{f\'(z)}{f(z)}\\,\\mathrm{d}z = N_0 - N_p;\\quad |g|<|f|\\text{ on }\\partial\\Omega \\implies Z_{f+g}=Z_f$',
    signConvention:
      '零点与极点均按重数计；应用 Rouché 定理前须严格验证边界 $\\partial\\Omega$ 上取严格不等式 $|g(z)| < |f(z)|$（或对称形式 $|f+g| < |f|+|g|$），防止零点落到边界上。',
    module: '模块 4 · 复分析',
  },
  {
    termZh: 'Schwarz 引理与圆盘自同构群',
    termEn: "Schwarz's Lemma & Disk Automorphisms",
    symbol: '$f:\\mathbb{D}\\to\\mathbb{D},\\; f(0)=0 \\implies |f(z)|\\le |z|,\\; |f\'(0)|\\le 1;\\quad \\varphi_a(z)=e^{i\\theta}\\frac{z-a}{1-\\bar{a}z}$',
    signConvention:
      '单位圆盘 $\\mathbb{D}$ 的双全纯自同构全部是 Möbius 变换 $\\varphi_a$；有限 Blaschke 乘积是若干 $\\varphi_{a_k}$ 的乘积，保单位圆周 $S^1$，且满足 $f(0)=0$ 时保 $S^1$ 弧长测度（2020 丘赛 P6）。',
    module: '模块 4 · 复分析',
  },
  {
    termZh: '调和函数、次调和函数与 Poisson 核',
    termEn: 'Harmonic, Subharmonic Functions & Poisson Kernel',
    symbol: '$u(re^{i\\theta}) = \\frac{1}{2\\pi}\\int_0^{2\\pi} \\frac{1-r^2}{1-2r\\cos(\\theta-\\phi)+r^2} u(e^{i\\phi})\\,\\mathrm{d}\\phi$',
    signConvention:
      '次调和函数满足局部次均值不等式（对 $C^2$ 函数即 $\\Delta u \\ge 0$），满足最大模/极大值原理；将它与对数调和函数 $A\\log|z|+B$ 比较即得 Hadamard 三圆定理（2025 丘赛 P3）。',
    module: '模块 4 · 复分析',
  },
  {
    termZh: 'Riemann 映射定理与 Montel 正规族',
    termEn: 'Riemann Mapping Theorem & Montel Normality',
    symbol: '$\\Omega \\subsetneq \\mathbb{C}\\text{ 单连通非空开域} \\implies \\exists!\\; f:\\Omega\\xrightarrow{\\sim}\\mathbb{D},\\; f(z_0)=0,\\; f\'(z_0)>0$',
    signConvention:
      '必须排除整个复平面 $\\mathbb{C}$（由 Liouville 定理无法双全纯映入有界圆盘）。存在性证明分三步：非空性、Montel 紧性取极大 $|g\'(z_0)|$、Koebe 平方根变换证满射（2022 总决赛 Ind P2）。',
    module: '模块 4 · 复分析',
  },
  {
    termZh: 'Picard–Lindelöf 存在唯一性与 Gronwall 不等式',
    termEn: 'Picard–Lindelöf Theorem & Gronwall Inequality',
    symbol: '$y\'(t) \\le a(t)y(t) + b(t) \\implies y(t) \\le e^{\\int_{t_0}^t a}\\left(y(t_0) + \\int_{t_0}^t b(s)e^{-\\int_{t_0}^s a}\\,\\mathrm{d}s\\right)$',
    signConvention:
      '局部 Lipschitz 条件保证局部唯一解，而全局存在性还需防止有限时间爆破（例如通过线性增长 $|f(t,y)|\\le C|y|+M$ 配合 Gronwall 界排除逃逸，如 2022 丘赛 P6）。',
    module: '模块 5 · 常微分方程',
  },
  {
    termZh: 'Liouville 朗斯基行列式公式与矩阵指数',
    termEn: "Liouville's Wronskian Formula & Matrix Exponential",
    symbol: '$W(t) = W(t_0)\\exp\\left(\\int_{t_0}^t \\operatorname{tr} A(s)\\,\\mathrm{d}s\\right);\\quad e^X e^Y = e^{X+Y+\\frac{1}{2}[X,Y]}$',
    signConvention:
      '后一 Baker–Campbell–Hausdorff 截断式仅在中心对易条件 $[X,[X,Y]]=[Y,[X,Y]]=0$ 下精确成立（2026 丘赛 P2）；一般非对易矩阵须用 Lie–Trotter 乘积公式 $\\lim_{n\\to\\infty}(e^{tA/n}e^{tB/n})^n = e^{t(A+B)}$。',
    module: '模块 5 · 常微分方程',
  },
  {
    termZh: 'Lyapunov 直接法与 LaSalle 不变性原理',
    termEn: "Lyapunov's Direct Method & LaSalle Invariance",
    symbol: '$V(0)=0,\\; V(x)>0\\;(x\\ne 0);\\quad \\dot{V} = \\nabla V\\cdot f \\le 0 \\text{（稳定）},\\; < 0 \\text{（渐近稳定）}$',
    signConvention:
      '当线性化特征值实部为零（非双曲平衡点，如中心或 2023 总决赛 Ind P3）时，Hartman–Grobman 定理失效，必须用 Lyapunov 函数或中心流形约化判断非线性稳定性。',
    module: '模块 5 · 常微分方程',
  },
  {
    termZh: 'Poincaré–Bendixson 定理与 Bendixson–Dulac 判据',
    termEn: 'Poincaré–Bendixson Theorem & Bendixson–Dulac Criterion',
    symbol: '$\\operatorname{div}(\\rho f) = \\partial_x(\\rho f_1) + \\partial_y(\\rho f_2) \\text{ 严格定号} \\implies \\text{单连通域内无闭轨}$',
    signConvention:
      'Poincaré–Bendixson 仅对二维自治平面系统成立（依赖 Jordan 曲线定理），三维及以上可能出现奇异吸引子；Hopf 分岔对应共轭特征值 $\\mu\\pm i\\omega$ 穿越虚轴生成极限环。',
    module: '模块 5 · 常微分方程',
  },
  {
    termZh: '正则 Sturm–Liouville 自伴边值问题',
    termEn: 'Regular Sturm–Liouville Problem',
    symbol: '$-(p(x)y\')\' + q(x)y = \\lambda w(x)y,\\quad p,w > 0 \\text{ on } [a,b]$',
    signConvention:
      '分离型齐次边界条件保证算子在加权空间 $L^2_w([a,b])$ 上自伴，特征值实单且 $\\lambda_0 < \\lambda_1 < \\cdots \\to +\\infty$，第 $n$ 个特征函数在 $(a,b)$ 内恰有 $n$ 个单零点，构成完备正交基。',
    module: '模块 5 · 常微分方程',
  },
  {
    termZh: '特征线法、Burgers 激波与 Rankine–Hugoniot 条件',
    termEn: 'Method of Characteristics & Rankine–Hugoniot Condition',
    symbol: '$u_t + (F(u))_x = 0 \\implies \\text{激波速度 } s = \\frac{F(u_R) - F(u_L)}{u_R - u_L}$',
    signConvention:
      '弱解唯一性还需满足 Lax 熵条件 $F\'(u_L) > s > F\'(u_R)$（对无粘 Burgers $F(u)=\\frac{1}{2}u^2$ 即 $u_L > u_R$）；若 $u_L < u_R$ 则形成连续稀疏波（rarefaction wave）。',
    module: '模块 6 · 偏微分方程与 Sobolev',
  },
  {
    termZh: '热核无穷速光滑化 vs. 波动方程有限传播速度',
    termEn: 'Heat Kernel Smoothing vs. Wave Finite Speed of Propagation',
    symbol: '$\\Phi_H(x,t) = (4\\pi t)^{-n/2}e^{-|x|^2/(4t)}\\;(t>0);\\quad u_{tt} - c^2\\Delta u = 0 \\implies \\text{依赖锥 } |y-x|\\le ct$',
    signConvention:
      '非负非零初值经热方程演化后对任意 $t>0$ 处处严格为正且 $C^\\infty$ 光滑（故热方程反向不适定）；波动方程凭局部能量锥恒等式保持紧支撑与有限传播速度 $c$（2024 总决赛 Ind P2、2019 团体 P5）。',
    module: '模块 6 · 偏微分方程与 Sobolev',
  },
  {
    termZh: 'Lax–Milgram 定理、Poincaré 与 Rellich–Kondrachov 紧嵌入',
    termEn: 'Lax–Milgram, Poincaré & Rellich–Kondrachov Compactness',
    symbol: '$B[u,u] \\ge \\alpha\\|u\\|_H^2,\\; |B[u,v]|\\le \\beta\\|u\\|\\|v\\|;\\quad H_0^1(\\Omega) \\Subset L^q(\\Omega)\\;\\left(q < \\frac{2n}{n-2}\\right)$',
    signConvention:
      'Sobolev 共轭临界指数 $p^* = \\frac{np}{n-p}$（$p < n$）在嵌入中仅连续而不紧；严格次临界 $q < p^*$ 时 Rellich 紧嵌入成立，是变分法直接取极小元（如 2019 个人 P5、2021 笔试 P6）的核心支柱。',
    module: '模块 6 · 偏微分方程与 Sobolev',
  },
];
