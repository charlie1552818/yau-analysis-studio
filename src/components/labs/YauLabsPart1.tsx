import { useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import { LabShell } from './LabShell';

export interface LabWidgetProps {
  onJumpToExam?: (problemId: string) => void;
}

const PALETTE = {
  bg: '#F8F6F1',
  panel: '#F2EEE5',
  grid: '#E2DACB',
  border: '#C8BFAF',
  ink: '#1C1B18',
  muted: '#6B655B',
  blue: '#265C8F',
  red: '#B84A27',
  green: '#2E6F40',
  amber: '#9A6B16',
} as const;

const MONO_FONT = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

function fmt(val: number, digits = 2): string {
  if (!Number.isFinite(val)) return '∞';
  const rounded = Math.abs(val) < Math.pow(10, -(digits + 1)) ? 0 : val;
  return rounded.toFixed(digits);
}

function pointsToPath(pts: ReadonlyArray<readonly [number, number]>): string {
  if (pts.length === 0) return '';
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)}`;
  }
  return d;
}

// ============================================================================
// LAB 1: ana-lebesgue — Fatou Strict Inequality, DCT Escaping Mass & Lp Unit Ball
// ============================================================================

type SeqMode = 'spike' | 'slide' | 'dct';

function AnaLebesgueLab({ onJumpToExam }: LabWidgetProps) {
  const [mode, setMode] = useState<SeqMode>('spike');
  const [nVal, setNVal] = useState<number>(4);
  const [pExp, setPExp] = useState<number>(2.0);
  const [isLinf, setIsLinf] = useState<boolean>(false);

  // Left plot: x in [0, 8], y in [0, 5.5]
  const lx0 = 42;
  const lx1 = 385;
  const ly0 = 26;
  const ly1 = 248;
  const mapX = (x: number) => lx0 + (x / 8) * (lx1 - lx0);
  const mapY = (y: number) => ly1 - (Math.min(y, 5.5) / 5.5) * (ly1 - ly0);

  const seqData = useMemo(() => {
    const fnPts: Array<[number, number]> = [];
    const envPts: Array<[number, number]> = [];
    const samples = 240;

    let integralFn = 1.0;
    const integralLim = 0.0;
    let dominated = false;
    let formula = '';

    if (mode === 'spike') {
      const w = 1 / nVal;
      const h = Math.min(nVal, 5.4);
      fnPts.push([mapX(0), mapY(0)], [mapX(0), mapY(h)], [mapX(w * 2.5), mapY(h)], [mapX(w * 2.5), mapY(0)], [mapX(8), mapY(0)]);
      for (let i = 1; i <= samples; i++) {
        const x = (i / samples) * 8;
        const envY = x > 0.18 ? Math.min(2.5 / x, 5.4) : 5.4;
        envPts.push([mapX(x), mapY(envY)]);
      }
      integralFn = 1.0;
      dominated = false;
      formula = `f_n(x) = n\\mathbf{1}_{(0,1/n)}(x),\\quad n=${nVal}`;
    } else if (mode === 'slide') {
      const xStart = (nVal - 1) * 0.35;
      const xEnd = xStart + 1.0;
      fnPts.push(
        [mapX(0), mapY(0)],
        [mapX(Math.min(xStart, 8)), mapY(0)],
        [mapX(Math.min(xStart, 8)), mapY(1.6)],
        [mapX(Math.min(xEnd, 8)), mapY(1.6)],
        [mapX(Math.min(xEnd, 8)), mapY(0)],
        [mapX(8), mapY(0)],
      );
      envPts.push([mapX(0), mapY(1.6)], [mapX(8), mapY(1.6)]);
      integralFn = 1.0;
      dominated = false;
      formula = `f_n(x) = \\mathbf{1}_{[n, n+1]}(x),\\quad n=${nVal}`;
    } else {
      for (let i = 0; i <= samples; i++) {
        const x = (i / samples) * 8;
        const y = 3.6 / (1 + nVal * x * x);
        const g = 3.6 / (1 + x * x);
        fnPts.push([mapX(x), mapY(y)]);
        envPts.push([mapX(x), mapY(g)]);
      }
      // Integral on [0, inf) of 1/(1 + n x^2) dx = pi / (2 sqrt(n))
      integralFn = Math.PI / (2 * Math.sqrt(nVal));
      dominated = true;
      formula = `f_n(x) = \\frac{1}{1 + n x^2} \\le \\frac{1}{1+x^2}\\in L^1(\\mathbb{R}_+),\\quad n=${nVal}`;
    }

    return {
      fnPath: pointsToPath(fnPts),
      envPath: pointsToPath(envPts),
      integralFn,
      integralLim,
      dominated,
      formula,
    };
  }, [mode, nVal]);

  // Right plot: Lp unit ball in R^2
  const rCx = 538;
  const rCy = 138;
  const rScale = 86;

  const ballData = useMemo(() => {
    const pts: Array<[number, number]> = [];
    const N = 240;
    const p = isLinf ? 1e6 : pExp;
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2;
      const c = Math.cos(th);
      const s = Math.sin(th);
      const denom = isLinf
        ? Math.max(Math.abs(c), Math.abs(s))
        : Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), 1 / p);
      const x = c / denom;
      const y = s / denom;
      pts.push([rCx + x * rScale, rCy - y * rScale]);
    }
    // Check midpoint of (1,0) and (0,1) => (0.5, 0.5), Lp norm = 2^(1/p - 1)
    const midNorm = isLinf ? 0.5 : Math.pow(2, 1 / pExp - 1);
    const isConvex = isLinf || pExp >= 1.0 - 1e-9;
    return {
      path: pointsToPath(pts) + ' Z',
      midNorm,
      isConvex,
    };
  }, [pExp, isLinf]);

  const handleReset = () => {
    setMode('spike');
    setNVal(4);
    setPExp(2.0);
    setIsLinf(false);
  };

  const stateSummary =
    mode === 'dct'
      ? `控制收敛 DCT：∫ f_n = ${fmt(seqData.integralFn, 3)} → 0 = ∫ lim f_n | 右图 L^${isLinf ? '∞' : fmt(pExp, 1)} 单位球${ballData.isConvex ? '凸（满足 Minkowski）' : '非凸（三角不等式失效！）'}`
      : `Fatou 严格不等式：∫ liminf f_n = 0 < 1 = liminf ∫ f_n（质量逃逸/集中，无 L¹ 控制函数）| 右图 L^${isLinf ? '∞' : fmt(pExp, 1)} 单位球${ballData.isConvex ? '凸' : '凹陷非凸'}`;

  return (
    <LabShell
      labId="ana-lebesgue"
      title="Fatou 严格不等式、DCT 逃逸质量与 $L^p$ 单位球几何"
      subtitle="左侧实时对比三类函数列的积分极限与控制包络，右侧探索指数 $p$ 穿过临界值 $p=1$ 时 $L^p$ 单位球凸性的几何相变"
      moduleTag="模块 1 · 测度论与 Lebesgue 积分"
      prediction={{
        question:
          '对非负函数列 $f_n(x) = n\\mathbf{1}_{(0,1/n)}(x)$ 与实数指数 $p = 0.5$，以下组合哪一项同时正确？',
        options: [
          'Fatou 给出 $\\int\\liminf f_n = 0 < 1 = \\liminf\\int f_n$；$L^{0.5}$ 单位球仍是凸集',
          'Fatou 给出 $\\int\\liminf f_n = 0 < 1 = \\liminf\\int f_n$；$L^{0.5}$ 单位球向内凹陷失去凸性，Minkowski 三角不等式失效',
          '因为 $f_n\\to 0$ 处处成立，由 DCT 推出 $\\int f_n \\to 0$；$L^{0.5}$ 单位球为凸集',
          '$\\int f_n \\to \\infty$；$L^{0.5}$ 单位球为正方形',
        ],
        correctIndex: 1,
        explanation:
          '窄峰 $n\\mathbf{1}_{(0,1/n)}$ 面积恒为 $1$ 但逐点归零，其逐点上包络 $\\sim 1/x$ 不可积，故 DCT 失效而 Fatou 取严格不等号；在 $0<p<1$ 时中点 $(\\frac{1}{2},\\frac{1}{2})$ 的 $L^p$ 准范数为 $2^{1/p-1} > 1$ 落在单位球外部，单位球非凸，Minkowski 不等式反向。',
      }}
      experimentPrompt="在左侧依次切换「缩宽尖峰」「平移逃逸」「受控收敛」并增大 $n$，观察虚线包络 $\\sup f_n$ 是否可积；再将右侧 $p$ 拖过 $1.0$ 向下至 $0.5$，观察线段中点 $(\\frac{1}{2},\\frac{1}{2})$ 如何跌出单位球。"
      equations={[
        `$${seqData.formula},\\quad \\int f_n = ${fmt(seqData.integralFn, 3)},\\; \\int\\liminf f_n = 0\\;\\text{（${seqData.dominated ? 'DCT 成立' : 'Fatou 严格不等式'}）}$`,
        `$\\left\\|\\left(\\tfrac{1}{2},\\tfrac{1}{2}\\right)\\right\\|_{\\ell^{${isLinf ? '\\infty' : fmt(pExp, 1)}}} = ${fmt(ballData.midNorm, 3)} ${ballData.isConvex ? '\\le 1\\;\\text{（凸 · Banach 范数）}' : '> 1\\;\\text{（非凸 · 仅准范数）}'}$`,
      ]}
      stateSummary={stateSummary}
      examProblemId="ana-p-1"
      examLinkLabel="直达 2026 P1 积分精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="函数列模式">
            {(
              [
                ['spike', '缩宽尖峰 n·1_(0,1/n)'],
                ['slide', '平移逃逸 1_[n,n+1]'],
                ['dct', '受控收敛 1/(1+nx²)'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={mode === k ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
                onClick={() => setMode(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>序列下标 n</span>
              <span className="lab-slider__val">{nVal}</span>
            </div>
            <input type="range" min={1} max={18} step={1} value={nVal} onChange={(e) => setNVal(Number(e.target.value))} />
          </label>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>L^p 指数 p</span>
              <span className="lab-slider__val">{isLinf ? '∞' : fmt(pExp, 1)}</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={6.0}
              step={0.1}
              disabled={isLinf}
              value={pExp}
              onChange={(e) => setPExp(Number(e.target.value))}
            />
          </label>
          <button
            type="button"
            className={isLinf ? 'btn btn--primary btn--xs' : 'btn btn--ghost btn--xs'}
            onClick={() => setIsLinf((v) => !v)}
          >
            {isLinf ? '当前 p = ∞（点此切回有限 p）' : '切换 p = ∞ 正方形'}
          </button>
        </>
      }
    >
      <svg viewBox="0 0 680 284" width="100%" role="img" aria-label="Fatou 严格不等式与 Lp 单位球实验图">
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left panel */}
        <rect x="10" y="10" width="390" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          左：函数列 f_n(x) 与控制包络 g(x)
        </text>
        {/* Grid */}
        {[1, 2, 3, 4, 5].map((gy) => (
          <line key={gy} x1={lx0} y1={mapY(gy)} x2={lx1} y2={mapY(gy)} stroke={PALETTE.grid} strokeWidth="1" />
        ))}
        <line x1={lx0} y1={ly1} x2={lx1} y2={ly1} stroke={PALETTE.ink} strokeWidth="1.4" />
        <line x1={lx0} y1={ly0} x2={lx0} y2={ly1} stroke={PALETTE.ink} strokeWidth="1.4" />
        {/* Envelope */}
        <path d={seqData.envPath} fill="none" stroke={PALETTE.red} strokeWidth="1.6" strokeDasharray="5 4" />
        {/* f_n curve & shaded area */}
        <path
          d={`${seqData.fnPath} L ${lx1} ${ly1} L ${lx0} ${ly1} Z`}
          fill={seqData.dominated ? 'rgba(46,111,64,0.18)' : 'rgba(38,92,143,0.22)'}
        />
        <path d={seqData.fnPath} fill="none" stroke={seqData.dominated ? PALETTE.green : PALETTE.blue} strokeWidth="2.4" />
        <text x={lx0 + 8} y={ly1 + 16} fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.muted}>
          {seqData.dominated ? '虚线 g∈L¹ 控制成立 · 面积→0' : '虚线 sup f_n ∉ L¹ · 面积恒为 1'}
        </text>
        <text x={lx1 - 4} y={ly0 + 14} textAnchor="end" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.blue}>
          ∫f_n = {fmt(seqData.integralFn, 3)}
        </text>

        {/* Right panel: Lp unit ball */}
        <rect x="412" y="10" width="258" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="422" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          右：ℝ² 中 L^p 单位球 (|x|^p+|y|^p ≤ 1)
        </text>
        {/* Reference L2 circle & L1 diamond */}
        <circle cx={rCx} cy={rCy} r={rScale} fill="none" stroke={PALETTE.grid} strokeWidth="1.1" strokeDasharray="3 3" />
        <line x1={rCx - 102} y1={rCy} x2={rCx + 102} y2={rCy} stroke={PALETTE.border} strokeWidth="1.1" />
        <line x1={rCx} y1={rCy - 102} x2={rCx} y2={rCy + 102} stroke={PALETTE.border} strokeWidth="1.1" />
        {/* Lp unit ball */}
        <path
          d={ballData.path}
          fill={ballData.isConvex ? 'rgba(38,92,143,0.18)' : 'rgba(184,74,39,0.20)'}
          stroke={ballData.isConvex ? PALETTE.blue : PALETTE.red}
          strokeWidth="2.3"
        />
        {/* Convex chord between (1,0) and (0,1) */}
        <line
          x1={rCx + rScale}
          y1={rCy}
          x2={rCx}
          y2={rCy - rScale}
          stroke={PALETTE.amber}
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <circle
          cx={rCx + 0.5 * rScale}
          cy={rCy - 0.5 * rScale}
          r="4.2"
          fill={ballData.isConvex ? PALETTE.green : PALETTE.red}
        />
        <text x="422" y="264" fontSize="10" fontFamily={MONO_FONT} fill={ballData.isConvex ? PALETTE.green : PALETTE.red}>
          p={isLinf ? '∞' : fmt(pExp, 1)} | ‖(½,½)‖_p={fmt(ballData.midNorm, 2)} ({ballData.isConvex ? '凸' : '非凸!'})
        </text>
      </svg>
    </LabShell>
  );
}

// ============================================================================
// LAB 2: ana-compact-spec — Compact Self-Adjoint Spectrum, Fredholm & Resolvent
// ============================================================================

type OpMode = 'compact' | 'fredholm' | 'volterra';

function AnaCompactSpecLab({ onJumpToExam }: LabWidgetProps) {
  const [opMode, setOpMode] = useState<OpMode>('compact');
  const [decayS, setDecayS] = useState<number>(1.2);
  const [lamRe, setLamRe] = useState<number>(0.42);
  const [lamIm, setLamIm] = useState<number>(0.18);
  const [alpha, setAlpha] = useState<number>(-1.5);

  const specData = useMemo(() => {
    const eigs: number[] = [];
    if (opMode === 'compact') {
      for (let k = 1; k <= 18; k++) eigs.push(1 / Math.pow(k, decayS));
    } else if (opMode === 'fredholm') {
      // T = I + alpha * K, K_k = 1/k^s => eigenvalues 1 + alpha / k^s accumulating at 1
      for (let k = 1; k <= 18; k++) eigs.push(1 + alpha / Math.pow(k, decayS));
    }
    const accum = opMode === 'fredholm' ? 1.0 : 0.0;
    const allSpec = [accum, ...eigs];

    // Distance from lambda to spectrum
    let minDist = Infinity;
    let nearest = accum;
    for (const ev of allSpec) {
      const d = Math.hypot(lamRe - ev, lamIm);
      if (d < minDist) {
        minDist = d;
        nearest = ev;
      }
    }
    const resolventNorm = minDist < 1e-4 ? Infinity : 1 / minDist;

    // Check Fredholm singularity (0 in spectrum of I + alpha K)
    let minZeroDist = Infinity;
    if (opMode === 'fredholm') {
      for (const ev of allSpec) {
        minZeroDist = Math.min(minZeroDist, Math.abs(ev));
      }
    }
    const nearResonance = opMode === 'fredholm' && minZeroDist < 0.04;

    return { eigs, accum, minDist, nearest, resolventNorm, nearResonance };
  }, [opMode, decayS, lamRe, lamIm, alpha]);

  // Complex plane mapping: Re in [-1.2, 1.8], Im in [-0.9, 0.9]
  const cx0 = 32;
  const cx1 = 420;
  const cy0 = 26;
  const cy1 = 248;
  const mapRe = (r: number) => cx0 + ((r + 1.2) / 3.0) * (cx1 - cx0);
  const mapIm = (im: number) => cy1 - ((im + 0.9) / 1.8) * (cy1 - cy0);
  const pxPerUnit = (cx1 - cx0) / 3.0;

  // Right panel: Resolvent norm profile along real slice Im = lamIm
  const rx0 = 448;
  const rx1 = 660;
  const ry0 = 34;
  const ry1 = 244;
  const resProfilePath = useMemo(() => {
    const pts: Array<[number, number]> = [];
    const imEff = Math.max(Math.abs(lamIm), 0.03);
    const allSpec = [specData.accum, ...specData.eigs];
    for (let i = 0; i <= 180; i++) {
      const r = -1.2 + (i / 180) * 3.0;
      let md = Infinity;
      for (const ev of allSpec) {
        md = Math.min(md, Math.hypot(r - ev, imEff));
      }
      const val = Math.min(1 / md, 14);
      const px = rx0 + (i / 180) * (rx1 - rx0);
      const py = ry1 - (val / 14) * (ry1 - ry0);
      pts.push([px, py]);
    }
    return pointsToPath(pts);
  }, [specData, lamIm]);

  const handleReset = () => {
    setOpMode('compact');
    setDecayS(1.2);
    setLamRe(0.42);
    setLamIm(0.18);
    setAlpha(-1.5);
  };

  const stateSummary =
    opMode === 'volterra'
      ? `Volterra 算子：σ(V) = {0}（无任何特征值！）| 探测点 λ = ${fmt(lamRe)} + ${fmt(lamIm)}i | dist(λ,σ) = ${fmt(specData.minDist, 3)}`
      : opMode === 'fredholm'
        ? `Fredholm 算子 I + (${fmt(alpha)})K：谱点聚集于 1 | ${specData.nearResonance ? '接近核空间非平凡（0 逼近谱点，失逆！）' : '0 ∉ σ(I+αK)，有界可逆'} | ‖R(λ)‖ = ${fmt(specData.resolventNorm, 2)}`
        : `紧自伴对角算子 λ_k = k^(-${fmt(decayS, 1)})：特征值向 0 聚集 | 最近谱点 ${fmt(specData.nearest, 3)} | ‖(T−λI)⁻¹‖ = ${fmt(specData.resolventNorm, 2)}`;

  return (
    <LabShell
      labId="ana-compact-spec"
      title="紧自伴算子谱聚集、Fredholm 二择一与预解式范数"
      subtitle="在复平面拖动探测点 $\\lambda$，观察紧算子特征值向聚点坍缩以及预解式范数 $\\|(T-\\lambda I)^{-1}\\|$ 的精确倒数发散"
      moduleTag="模块 2 · 泛函分析与谱理论"
      prediction={{
        question:
          '设 $K$ 是无限维 Hilbert 空间上的紧自伴算子，其非零特征值为 $\\lambda_k = 1/k$（$k=1,2,\\dots$）。关于 $0$ 点与算子 $I + \\alpha K$，以下说法正确的是：',
        options: [
          '因为每个 $1/k > 0$，所以 $0 \\notin \\sigma(K)$，$K$ 有界可逆',
          '$0 \\in \\sigma(K)$（即使 $0$ 不是特征值），且 $I + \\alpha K$ 不可逆当且仅当 $\\alpha = -k$（$k\\in\\mathbb{Z}_+$）',
          '对所有 $\\alpha < 0$，$I + \\alpha K$ 都不可逆',
          '预解式范数 $\\|(K - \\lambda I)^{-1}\\|$ 在 $\\lambda$ 趋向 $0$ 时保持有界',
        ],
        correctIndex: 1,
        explanation:
          '谱 $\\sigma(K)$ 必为闭集，故特征值极限点 $0 \\in \\sigma(K)$（无限维紧算子永不可逆）。对 $I+\\alpha K$，由 Fredholm 二择一，它失逆等价于 $-1/\\alpha$ 撞上 $K$ 的特征值 $1/k$，即 $\\alpha = -k$，其余 $\\alpha$（特别地 2024 P2 中正定情形 $\\alpha > 0$）全部有界可逆！',
      }}
      experimentPrompt="先在「紧自伴对角」模式下将 $\\operatorname{Im}\\lambda$ 拖近 $0$ 并沿实轴扫过特征值 $1/k^s$，看右图预解式尖峰；再切到「Fredholm $I+\\alpha K$」并拖动 $\\alpha$ 穿过 $-1, -2$，观察特征值如何撞击原点 $0$ 引发共振失逆。"
      equations={[
        opMode === 'volterra'
          ? `$V f(x) = \\int_0^x f(t)\\,\\mathrm{d}t,\\quad \\sigma(V)=\\{0\\},\\; \\sigma_p(V)=\\emptyset$`
          : opMode === 'fredholm'
            ? `$T = I + (${fmt(alpha)})K,\\quad \\sigma(T) = \\{1\\}\\cup\\{1 + (${fmt(alpha)})k^{-${fmt(decayS, 1)}}\\}_{k\\ge 1}$`
            : `$T e_k = k^{-${fmt(decayS, 1)}} e_k,\\quad \\sigma(T) = \\{0\\}\\cup\\{k^{-${fmt(decayS, 1)}}\\}_{k\\ge 1}$`,
        `$\\lambda = ${fmt(lamRe)} ${lamIm >= 0 ? '+' : '-'} ${fmt(Math.abs(lamIm))}i,\\quad \\operatorname{dist}(\\lambda,\\sigma(T)) = ${fmt(specData.minDist, 3)},\\quad \\|(T-\\lambda I)^{-1}\\| ${opMode === 'volterra' ? '\\ge' : '='} ${fmt(specData.resolventNorm, 2)}$`,
      ]}
      stateSummary={stateSummary}
      examProblemId="ana-p-4"
      examLinkLabel="直达 2024 P2 Fredholm 精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="算子模式">
            {(
              [
                ['compact', '紧自伴对角 K'],
                ['fredholm', 'Fredholm 扰动 I+αK'],
                ['volterra', 'Volterra（无特征值）'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={opMode === k ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
                onClick={() => setOpMode(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>Re(λ)</span>
              <span className="lab-slider__val">{fmt(lamRe)}</span>
            </div>
            <input type="range" min={-1.1} max={1.7} step={0.02} value={lamRe} onChange={(e) => setLamRe(Number(e.target.value))} />
          </label>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>Im(λ)</span>
              <span className="lab-slider__val">{fmt(lamIm)}</span>
            </div>
            <input type="range" min={-0.7} max={0.7} step={0.02} value={lamIm} onChange={(e) => setLamIm(Number(e.target.value))} />
          </label>
          {opMode !== 'volterra' && (
            <label className="lab-slider">
              <div className="lab-slider__top">
                <span>衰减指数 s</span>
                <span className="lab-slider__val">{fmt(decayS, 1)}</span>
              </div>
              <input type="range" min={0.6} max={2.4} step={0.1} value={decayS} onChange={(e) => setDecayS(Number(e.target.value))} />
            </label>
          )}
          {opMode === 'fredholm' && (
            <label className="lab-slider">
              <div className="lab-slider__top">
                <span>扰动系数 α</span>
                <span className="lab-slider__val">{fmt(alpha, 2)}</span>
              </div>
              <input type="range" min={-2.5} max={1.0} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} />
            </label>
          )}
        </>
      }
    >
      <svg viewBox="0 0 680 284" width="100%" role="img" aria-label="紧自伴算子谱与预解式范数实验图">
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left: Complex spectral plane */}
        <rect x="10" y="10" width="420" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          左：复谱平面 ℂ（蓝点特征值 · 红框聚点 · 圆半径 = dist(λ,σ)）
        </text>
        <line x1={cx0} y1={mapIm(0)} x2={cx1} y2={mapIm(0)} stroke={PALETTE.ink} strokeWidth="1.2" />
        <line x1={mapRe(0)} y1={cy0} x2={mapRe(0)} y2={cy1} stroke={PALETTE.border} strokeWidth="1.1" strokeDasharray="4 3" />
        <text x={mapRe(0) + 4} y={cy0 + 12} fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.muted}>
          Re=0
        </text>
        <text x={cx1 - 24} y={mapIm(0) - 6} fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.muted}>
          Re λ
        </text>

        {/* Distance circle centered at lambda */}
        <circle
          cx={mapRe(lamRe)}
          cy={mapIm(lamIm)}
          r={Math.min(specData.minDist * pxPerUnit, 140)}
          fill="rgba(38,92,143,0.09)"
          stroke={PALETTE.blue}
          strokeWidth="1.3"
          strokeDasharray="4 3"
        />
        <line
          x1={mapRe(lamRe)}
          y1={mapIm(lamIm)}
          x2={mapRe(specData.nearest)}
          y2={mapIm(0)}
          stroke={PALETTE.amber}
          strokeWidth="1.5"
        />

        {/* Eigenvalues */}
        {specData.eigs.map((ev, idx) => {
          const px = mapRe(ev);
          if (px < cx0 || px > cx1) return null;
          return <circle key={idx} cx={px} cy={mapIm(0)} r={idx < 4 ? 4.2 : 3.0} fill={PALETTE.blue} />;
        })}
        {/* Accumulation point */}
        <rect
          x={mapRe(specData.accum) - 5}
          y={mapIm(0) - 5}
          width="10"
          height="10"
          fill="none"
          stroke={PALETTE.red}
          strokeWidth="2"
        />
        {/* Origin marker for Fredholm invertibility */}
        {opMode === 'fredholm' && (
          <circle
            cx={mapRe(0)}
            cy={mapIm(0)}
            r="6.5"
            fill="none"
            stroke={specData.nearResonance ? PALETTE.red : PALETTE.green}
            strokeWidth="2"
          />
        )}
        {/* Probe lambda */}
        <circle cx={mapRe(lamRe)} cy={mapIm(lamIm)} r="5" fill={PALETTE.red} />
        <text x={mapRe(lamRe) + 8} y={mapIm(lamIm) - 6} fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.red}>
          λ
        </text>

        {/* Right: Resolvent norm profile */}
        <rect x="440" y="10" width="230" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="450" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          右：预解式范数 ‖(T−λI)⁻¹‖ 截面
        </text>
        <line x1={rx0} y1={ry1} x2={rx1} y2={ry1} stroke={PALETTE.ink} strokeWidth="1.2" />
        <line x1={rx0} y1={ry0} x2={rx0} y2={ry1} stroke={PALETTE.ink} strokeWidth="1.2" />
        <path d={resProfilePath} fill="none" stroke={PALETTE.blue} strokeWidth="2.1" />
        <line
          x1={rx0 + ((lamRe + 1.2) / 3.0) * (rx1 - rx0)}
          y1={ry0}
          x2={rx0 + ((lamRe + 1.2) / 3.0) * (rx1 - rx0)}
          y2={ry1}
          stroke={PALETTE.red}
          strokeWidth="1.3"
          strokeDasharray="3 3"
        />
        <text x="450" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.muted}>
          {opMode === 'fredholm' ? (specData.nearResonance ? '⚠ 0 落入谱点：不可逆' : '✓ 0∈ρ(T)：可逆') : '谱点处预解式发散'}
        </text>
      </svg>
    </LabShell>
  );
}

// ============================================================================
// LAB 3: ana-gibbs-fejer — Fourier Gibbs Overshoot vs Fejer Cesaro Uniformity
// ============================================================================

type WaveKind = 'square' | 'sawtooth';

function AnaGibbsFejerLab({ onJumpToExam }: LabWidgetProps) {
  const [nOrder, setNOrder] = useState<number>(11);
  const [waveKind, setWaveKind] = useState<WaveKind>('square');
  const [zoomJump, setZoomJump] = useState<boolean>(false);

  const data = useMemo(() => {
    const xMin = zoomJump ? -0.8 : -Math.PI;
    const xMax = zoomJump ? 0.8 : Math.PI;
    const M = 260;

    // Left plot box
    const lx0 = 36;
    const lx1 = 415;
    const ly0 = 30;
    const ly1 = 246;
    const mapX = (x: number) => lx0 + ((x - xMin) / (xMax - xMin)) * (lx1 - lx0);
    const yLim = waveKind === 'square' ? 1.45 : 2.1;
    const mapY = (y: number) => ly1 - ((y + yLim) / (2 * yLim)) * (ly1 - ly0);

    const targetPts: Array<[number, number]> = [];
    const dirPts: Array<[number, number]> = [];
    const fejPts: Array<[number, number]> = [];

    let maxDir = -Infinity;
    let maxFej = -Infinity;

    for (let i = 0; i <= M; i++) {
      const x = xMin + (i / M) * (xMax - xMin);
      let fVal = 0;
      let sDir = 0;
      let sFej = 0;

      if (waveKind === 'square') {
        fVal = x === 0 ? 0 : x > 0 ? 1 : -1;
        for (let k = 1; k <= nOrder; k += 2) {
          const term = (4 / (Math.PI * k)) * Math.sin(k * x);
          sDir += term;
          const weight = (nOrder + 1 - k) / (nOrder + 1);
          sFej += weight * term;
        }
      } else {
        // Sawtooth: f(x) = (pi - x)/2 on (0, pi), (-pi - x)/2 on (-pi, 0), jump = pi at 0
        fVal = x === 0 ? 0 : x > 0 ? (Math.PI - x) / 2 : (-Math.PI - x) / 2;
        for (let k = 1; k <= nOrder; k++) {
          const term = Math.sin(k * x) / k;
          sDir += term;
          const weight = (nOrder + 1 - k) / (nOrder + 1);
          sFej += weight * term;
        }
      }

      if (x > 0 && x < 0.7) {
        if (sDir > maxDir) maxDir = sDir;
        if (sFej > maxFej) maxFej = sFej;
      }
      targetPts.push([mapX(x), mapY(fVal)]);
      dirPts.push([mapX(x), mapY(sDir)]);
      fejPts.push([mapX(x), mapY(sFej)]);
    }

    // Right plot: Kernels D_N(theta) and F_N(theta) on [-pi, pi]
    const rx0 = 446;
    const rx1 = 660;
    const ry0 = 32;
    const ry1 = 244;
    const nKern = Math.min(nOrder, 15);
    const kMax = Math.max(2 * nKern + 1, 6);
    const kMin = -Math.max(0.32 * kMax, 2.2);
    const mapKT = (t: number) => rx0 + ((t + Math.PI) / (2 * Math.PI)) * (rx1 - rx0);
    const mapKY = (v: number) => ry1 - ((v - kMin) / (kMax - kMin)) * (ry1 - ry0);

    const dKernPts: Array<[number, number]> = [];
    const fKernPts: Array<[number, number]> = [];
    let l1Dir = 0;
    const KM = 240;
    const dt = (2 * Math.PI) / KM;
    for (let i = 0; i <= KM; i++) {
      const th = -Math.PI + i * dt;
      const sh = Math.sin(th / 2);
      const dVal = Math.abs(sh) < 1e-6 ? 2 * nKern + 1 : Math.sin((nKern + 0.5) * th) / sh;
      const fVal = Math.abs(sh) < 1e-6 ? nKern + 1 : Math.pow(Math.sin(((nKern + 1) * th) / 2) / sh, 2) / (nKern + 1);
      if (i < KM) l1Dir += Math.abs(dVal) * dt;
      dKernPts.push([mapKT(th), mapKY(dVal)]);
      fKernPts.push([mapKT(th), mapKY(fVal)]);
    }
    const lebesgueConst = l1Dir / (2 * Math.PI);

    const halfJump = waveKind === 'square' ? 1.0 : Math.PI / 2;
    const overshootPct = ((maxDir - halfJump) / (2 * halfJump)) * 100;

    return {
      targetPath: pointsToPath(targetPts),
      dirPath: pointsToPath(dirPts),
      fejPath: pointsToPath(fejPts),
      dKernPath: pointsToPath(dKernPts),
      fKernPath: pointsToPath(fKernPts),
      zeroLineY: mapY(0),
      kernZeroY: mapKY(0),
      maxDir,
      maxFej,
      halfJump,
      overshootPct,
      lebesgueConst,
      nKern,
    };
  }, [nOrder, waveKind, zoomJump]);

  const handleReset = () => {
    setNOrder(11);
    setWaveKind('square');
    setZoomJump(false);
  };

  const stateSummary = `N = ${nOrder} | Dirichlet 部分和峰值 = ${fmt(data.maxDir, 3)}（相对总跃度过冲 ${fmt(data.overshootPct, 2)}%）| Fejér 平均峰值 = ${fmt(data.maxFej, 3)} ≤ ${fmt(data.halfJump, 3)}（零过冲）| Lebesgue 常数 L_${data.nKern} = ${fmt(data.lebesgueConst, 2)}`;

  return (
    <LabShell
      labId="ana-gibbs-fejer"
      title="傅里叶级数 Gibbs 过冲与 Fejér 核 Cesàro 一致逼近"
      subtitle="左侧实时对比 $S_N f = f * D_N$（蓝线）与 Cesàro 平均 $\\sigma_N f = f * F_N$（绿线），右侧展示两核的正负瓣结构差异"
      moduleTag="模块 3 · 傅里叶分析与卷积逼近"
      prediction={{
        question:
          '当把方波傅里叶部分和 $S_N f$ 的截断阶数从 $N = 5$ 提高到 $N = 45$ 时，跳跃点 $x=0$ 旁最大过冲高度相对于总跃度的百分比如何变化？',
        options: [
          '单调衰减至 $0\\%$，部分和趋于一致收敛',
          '持续逼近非零极限约 $8.95\\%$（总跃度比例，对应半幅过冲 $17.9\\%$），峰值位置向 $0$ 靠拢但高度永不消失',
          '按 $\\ln N$ 发散至无穷大',
          'Fejér 平均 $\\sigma_N f$ 也会出现同样约 $8.95\\%$ 的过冲',
        ],
        correctIndex: 1,
        explanation:
          'Gibbs 现象源于 Dirichlet 核 $D_N$ 的负旁瓣与 $\\|D_N\\|_{L^1}\\sim\\frac{4}{\\pi^2}\\ln N$ 发散，过冲极限为 $\\frac{1}{\\pi}\\int_0^\\pi\\frac{\\sin t}{t}\\,\\mathrm{d}t - \\frac{1}{2}\\approx 8.95\\%$（总跃度比例）；而 Fejér 核 $F_N\\ge 0$ 处处非负且积分恒为 $1$，因此 $\\sigma_N f$ 严守极大极小值界，彻底消除过冲！',
      }}
      experimentPrompt="将 $N$ 从 $3$ 拖到 $45$ 并打开「放大跳点 $x=0$」，亲眼验证蓝线 $S_N f$ 过冲高度锁死在约 $8.95\\%$（总跃度），同时观察右图红虚线 $D_N$ 伸入负半轴而绿实线 $F_N$ 恒非负。"
      equations={[
        `$S_{${nOrder}} f(x) = (f * D_{${nOrder}})(x),\\quad \\max_{x>0} S_{${nOrder}} f = ${fmt(data.maxDir, 3)}\\;\\text{（总跃度过冲 } ${fmt(data.overshootPct, 2)}\\%\\text{，极限 } 8.95\\%\\text{）}$`,
        `$\\sigma_{${nOrder}} f(x) = (f * F_{${nOrder}})(x),\\quad \\max_{x>0} \\sigma_{${nOrder}} f = ${fmt(data.maxFej, 3)} \\le ${fmt(data.halfJump, 3)},\\quad \\|D_{${data.nKern}}\\|_{L^1} = ${fmt(data.lebesgueConst, 2)} > 1 = \\|F_{${data.nKern}}\\|_{L^1}$`,
      ]}
      stateSummary={stateSummary}
      examProblemId="ana-p-5"
      examLinkLabel="直达 2020 P2 傅里叶精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="周期波型">
            <button
              type="button"
              className={waveKind === 'square' ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
              onClick={() => setWaveKind('square')}
            >
              方波 sgn(sin x)
            </button>
            <button
              type="button"
              className={waveKind === 'sawtooth' ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
              onClick={() => setWaveKind('sawtooth')}
            >
              锯齿波 (π−x)/2
            </button>
            <button
              type="button"
              className={zoomJump ? 'btn btn--primary btn--xs' : 'btn btn--ghost btn--xs'}
              onClick={() => setZoomJump((v) => !v)}
            >
              {zoomJump ? '取消放大（看全周期）' : '放大跳点 x=0 附近'}
            </button>
          </div>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>傅里叶截断阶数 N</span>
              <span className="lab-slider__val">{nOrder}</span>
            </div>
            <input type="range" min={1} max={45} step={2} value={nOrder} onChange={(e) => setNOrder(Number(e.target.value))} />
          </label>
        </>
      }
    >
      <svg viewBox="0 0 680 284" width="100%" role="img" aria-label="傅里叶 Gibbs 现象与 Fejer 核实验图">
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left panel */}
        <rect x="10" y="10" width="415" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          左：Dirichlet 部分和 S_N（蓝）vs. Fejér 平均 σ_N（绿）
        </text>
        <line x1="36" y1={data.zeroLineY} x2="415" y2={data.zeroLineY} stroke={PALETTE.border} strokeWidth="1.2" />
        <line x1="225.5" y1="30" x2="225.5" y2="246" stroke={PALETTE.grid} strokeWidth="1.2" strokeDasharray="3 3" />
        <path d={data.targetPath} fill="none" stroke={PALETTE.muted} strokeWidth="1.3" strokeDasharray="4 3" />
        <path d={data.dirPath} fill="none" stroke={PALETTE.blue} strokeWidth="2.0" />
        <path d={data.fejPath} fill="none" stroke={PALETTE.green} strokeWidth="2.2" />
        <text x="20" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.blue}>
          S_N 过冲 {fmt(data.overshootPct, 2)}% | σ_N 无过冲（一致逼近）
        </text>

        {/* Right panel: Kernels */}
        <rect x="436" y="10" width="234" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="446" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          右：核函数 D_N（红虚）vs. F_N（绿实）
        </text>
        <line x1="446" y1={data.kernZeroY} x2="660" y2={data.kernZeroY} stroke={PALETTE.ink} strokeWidth="1.2" />
        <path d={data.dKernPath} fill="none" stroke={PALETTE.red} strokeWidth="1.4" strokeDasharray="4 2" />
        <path d={data.fKernPath} fill="none" stroke={PALETTE.green} strokeWidth="2.2" />
        <text x="446" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.green}>
          F_N ≥ 0（好核）| D_N 变号致 Gibbs
        </text>
      </svg>
    </LabShell>
  );
}

export const YAU_LABS_PART1: Record<string, ComponentType<LabWidgetProps>> = {
  'ana-lebesgue': AnaLebesgueLab,
  'ana-compact-spec': AnaCompactSpecLab,
  'ana-gibbs-fejer': AnaGibbsFejerLab,
};
