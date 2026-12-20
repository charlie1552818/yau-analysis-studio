export interface LabMeta {
  id: string;
  part: 1 | 2;
  moduleId: string;
  moduleLabel: string;
  title: string;
  summary: string;
  misconception: string;
  examProblemId: string;
  cardIds: string[];
}

export const LAB_CATALOG: LabMeta[] = [
  {
    id: 'ana-lebesgue',
    part: 1,
    moduleId: 'ch1',
    moduleLabel: '模块 1 · 测度论与积分',
    title: 'Fatou 严格不等式、DCT 逃逸质量与 $L^p$ 单位球几何',
    summary: '切换缩宽尖峰、平移逃逸与受控收敛三类函数列，实时核验 Fatou 严格不等号与 $L^p$ 单位球在 $p<1$ 失去凸性的几何突变。',
    misconception: '把逐点极限为零误当成积分极限为零，或在 $0<p<1$ 时误套 Minkowski 三角不等式',
    examProblemId: 'ana-p-1',
    cardIds: ['kc-ch1-1', 'kc-ch1-2', 'kc-ch1-3'],
  },
  {
    id: 'ana-compact-spec',
    part: 1,
    moduleId: 'ch2',
    moduleLabel: '模块 2 · 泛函与谱理论',
    title: '紧自伴算子谱聚集、Fredholm 二择一与预解式范数',
    summary: '拖动复平面探测点 $\\lambda$ 与紧扰动参数，实时计算 $\\|(T-\\lambda I)^{-1}\\| = \\operatorname{dist}(\\lambda,\\sigma(T))^{-1}$ 与 Fredholm 共振失逆点。',
    misconception: '误以为无限维紧算子可以有界可逆，或忽略 $0\\in\\sigma(T)$ 即使 $0$ 不是特征值',
    examProblemId: 'ana-p-4',
    cardIds: ['kc-ch2-1', 'kc-ch2-2', 'kc-ch2-3'],
  },
  {
    id: 'ana-gibbs-fejer',
    part: 1,
    moduleId: 'ch3',
    moduleLabel: '模块 3 · 傅里叶与卷积',
    title: '傅里叶级数 Gibbs 过冲与 Fejér 核 Cesàro 一致逼近',
    summary: '调节截断阶数 $N$，并排对比方波/锯齿波的 Dirichlet 部分和过冲（约 $8.95\\%$ 总跃度）与非负 Fejér 核无过冲一致逼近。',
    misconception: '误以为提高傅里叶截断阶数 $N$ 可以把跳跃点旁的 Gibbs 过冲峰值压到零',
    examProblemId: 'ana-p-5',
    cardIds: ['kc-ch3-1', 'kc-ch3-2', 'kc-ch3-3'],
  },
  {
    id: 'ana-rouche-conformal',
    part: 2,
    moduleId: 'ch4',
    moduleLabel: '模块 4 · 复分析与共形映射',
    title: '复分析 Rouché 零点计数、辐角原理与 Möbius 共形映射',
    summary: '在 Rouché 同伦中实时追踪全部复根与像曲线绕数，并切换至圆盘自同构 $\\varphi_a(z)$ 观察保角正交网与边界 Poisson 测度变形。',
    misconception: '使用 Rouché 定理忘记检验边界严格不等式，或误以为任意圆盘自同构都保持均匀弧长测度',
    examProblemId: 'ana-p-7',
    cardIds: ['kc-ch4-1', 'kc-ch4-2', 'kc-ch4-3'],
  },
  {
    id: 'ana-phase-lyapunov',
    part: 2,
    moduleId: 'ch5',
    moduleLabel: '模块 5 · 常微分方程与相空间',
    title: '常微分方程相平面 Hopf 分岔、极限环与 Lyapunov 函数',
    summary: '通过 RK4 实时积分超临界 Hopf 分岔、2020 P5 Duffing 保守振子与 2023 Ind P3 中心流形非双曲奇点，同步监测 Lyapunov 函数 $V(t)$。',
    misconception: '在非双曲平衡点（特征值实部为零）套用线性化判断稳定性，忽略高阶项与慢流形耦合',
    examProblemId: 'ana-p-9',
    cardIds: ['kc-ch5-1', 'kc-ch5-2', 'kc-ch5-3'],
  },
  {
    id: 'ana-pde-heat-wave',
    part: 2,
    moduleId: 'ch6',
    moduleLabel: '模块 6 · 偏微分方程与 Sobolev',
    title: '热核无穷速光滑化 vs. 波动方程 d\'Alembert 有限传播速度',
    summary: '从同一间断脉冲初值出发，实时演化精确热核解与 d\'Alembert 行波解，直观对比瞬时全域严格正性与严格因果光锥截断。',
    misconception: '把热方程与波动方程的传播速度混为一谈，或误以为热方程可在时间方向反演还原间断初值',
    examProblemId: 'ana-p-11',
    cardIds: ['kc-ch6-1', 'kc-ch6-2', 'kc-ch6-3'],
  },
];

export const LAB_META_BY_ID: Record<string, LabMeta> = Object.fromEntries(
  LAB_CATALOG.map((item) => [item.id, item]),
);
