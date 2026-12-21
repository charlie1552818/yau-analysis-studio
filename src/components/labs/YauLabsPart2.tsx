import { useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import { LabShell } from './LabShell';
import type { LabWidgetProps } from './YauLabsPart1';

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
// LAB 4: ana-rouche-conformal — Rouche Zero Counting & Mobius Conformal Map
// ============================================================================

type ComplexMode = 'rouche' | 'mobius';

interface Cplx {
  re: number;
  im: number;
}

function cSub(a: Cplx, b: Cplx): Cplx {
  return { re: a.re - b.re, im: a.im - b.im };
}
function cMul(a: Cplx, b: Cplx): Cplx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}
function cDiv(a: Cplx, b: Cplx): Cplx {
  const den = Math.max(b.re * b.re + b.im * b.im, 1e-12);
  return { re: (a.re * b.re + a.im * b.im) / den, im: (a.im * b.re - a.re * b.im) / den };
}
function cPow(z: Cplx, n: number): Cplx {
  let r: Cplx = { re: 1, im: 0 };
  for (let i = 0; i < n; i++) r = cMul(r, z);
  return r;
}

/** Durand-Kerner root solver for P(z) = t*z^5 + c*z^k + t (when t>0) */
function solveRoucheRoots(cVal: number, kDeg: number, tVal: number): Cplx[] {
  if (tVal < 1e-4) {
    return Array.from({ length: kDeg }, () => ({ re: 0, im: 0 }));
  }
  // Normalize to monic: z^5 + (c/t) z^k + 1 = 0
  const evalP = (z: Cplx): Cplx => {
    const z5 = cPow(z, 5);
    const zk = cPow(z, kDeg);
    return { re: z5.re + (cVal / tVal) * zk.re + 1, im: z5.im + (cVal / tVal) * zk.im };
  };
  const roots: Cplx[] = Array.from({ length: 5 }, (_, i) => {
    const ang = (2 * Math.PI * i) / 5 + 0.37;
    const rad = 0.7 + 0.12 * i;
    return { re: rad * Math.cos(ang), im: rad * Math.sin(ang) };
  });
  for (let iter = 0; iter < 55; iter++) {
    for (let i = 0; i < 5; i++) {
      let denom: Cplx = { re: 1, im: 0 };
      for (let j = 0; j < 5; j++) {
        if (j === i) continue;
        denom = cMul(denom, cSub(roots[i], roots[j]));
      }
      const delta = cDiv(evalP(roots[i]), denom);
      roots[i] = cSub(roots[i], delta);
    }
  }
  return roots;
}

function AnaRoucheConformalLab({ onJumpToExam }: LabWidgetProps) {
  const [mode, setMode] = useState<ComplexMode>('rouche');
  const [domC, setDomC] = useState<number>(3.4);
  const [kDeg, setKDeg] = useState<number>(2);
  const [homotopyT, setHomotopyT] = useState<number>(1.0);
  const [mobA, setMobA] = useState<number>(0.55);
  const [mobAng, setMobAng] = useState<number>(0.4);

  // Rouché computations: P_t(z) = c z^k + t(z^5 + 1) on |z|=1
  const roucheData = useMemo(() => {
    const roots = solveRoucheRoots(domC, kDeg, homotopyT);
    const insideCount = roots.filter((r) => Math.hypot(r.re, r.im) < 1 - 1e-4).length;

    // Image curve P_t(e^{i theta}) and exact winding number
    const N = 300;
    const imgPts: Array<[number, number]> = [];
    const domPts: Array<[number, number]> = [];
    let dArgTotal = 0;
    let prevAng = 0;
    const rCx = 524;
    const rCy = 142;
    const wMax = Math.max(domC + 2 * homotopyT, 3.0);
    const wScale = 94 / wMax;

    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2;
      const z: Cplx = { re: Math.cos(th), im: Math.sin(th) };
      const fz = { re: domC * Math.cos(kDeg * th), im: domC * Math.sin(kDeg * th) };
      const gz = { re: Math.cos(5 * th) + 1, im: Math.sin(5 * th) };
      const wz = { re: fz.re + homotopyT * gz.re, im: fz.im + homotopyT * gz.im };
      const ang = Math.atan2(wz.im, wz.re);
      if (i > 0) {
        let diff = ang - prevAng;
        while (diff > Math.PI) diff -= 2 * Math.PI;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        dArgTotal += diff;
      }
      prevAng = ang;
      imgPts.push([rCx + wz.re * wScale, rCy - wz.im * wScale]);
      domPts.push([rCx + fz.re * wScale, rCy - fz.im * wScale]);
      void z;
    }
    const winding = Math.round(dArgTotal / (2 * Math.PI));
    const roucheSafe = 2 * homotopyT < domC;
    return {
      roots,
      insideCount,
      winding,
      roucheSafe,
      imgPath: pointsToPath(imgPts),
      domPath: pointsToPath(domPts),
      wScale,
    };
  }, [domC, kDeg, homotopyT]);

  // Möbius disk automorphism phi_a(z) = (z - a)/(1 - conj(a) z)
  const mobiusData = useMemo(() => {
    const a: Cplx = { re: mobA * Math.cos(mobAng), im: mobA * Math.sin(mobAng) };
    const aConj: Cplx = { re: a.re, im: -a.im };
    const mapDisk = (z: Cplx): Cplx => cDiv(cSub(z, a), cSub({ re: 1, im: 0 }, cMul(aConj, z)));

    const rCx = 524;
    const rCy = 142;
    const radPx = 92;

    const imgCircles: string[] = [];
    for (const r of [0.25, 0.5, 0.75]) {
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= 96; i++) {
        const th = (i / 96) * Math.PI * 2;
        const w = mapDisk({ re: r * Math.cos(th), im: r * Math.sin(th) });
        pts.push([rCx + w.re * radPx, rCy - w.im * radPx]);
      }
      imgCircles.push(pointsToPath(pts) + ' Z');
    }
    const imgRays: string[] = [];
    for (let j = 0; j < 8; j++) {
      const th = (j / 8) * Math.PI * 2;
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= 40; i++) {
        const r = i / 40;
        const w = mapDisk({ re: r * Math.cos(th), im: r * Math.sin(th) });
        pts.push([rCx + w.re * radPx, rCy - w.im * radPx]);
      }
      imgRays.push(pointsToPath(pts));
    }

    const poissonMax = (1 + mobA) / Math.max(1 - mobA, 0.05);
    const poissonMin = (1 - mobA) / (1 + mobA);
    return { a, imgCircles, imgRays, poissonMax, poissonMin };
  }, [mobA, mobAng]);

  const lCx = 186;
  const lCy = 142;
  const lRad = 72;

  const handleReset = () => {
    setMode('rouche');
    setDomC(3.4);
    setKDeg(2);
    setHomotopyT(1.0);
    setMobA(0.55);
    setMobAng(0.4);
  };

  const stateSummary =
    mode === 'rouche'
      ? `P(z) = ${fmt(domC, 1)}z^${kDeg} + ${fmt(homotopyT, 2)}(z⁵+1) | 单位圆内精确零点数 = ${roucheData.insideCount} | 辐角绕数 = ${roucheData.winding} | ${roucheData.roucheSafe ? '满足 Rouché 严格条件 |g|<|f|' : '边界条件突破（零点可能穿出/入单位圆！）'}`
      : `Möbius 自同构 φ_a(z) = (z−a)/(1−āz)，|a|=${fmt(mobA, 2)} | 边界拉伸比（Poisson 核）范围 [${fmt(mobiusData.poissonMin, 2)}, ${fmt(mobiusData.poissonMax, 2)}]`;

  return (
    <LabShell
      labId="ana-rouche-conformal"
      title="复分析 Rouché 零点计数、辐角原理与 Möbius 共形映射"
      subtitle="模式 A 实时求解 $P_t(z) = c z^k + t(z^5+1)$ 的全部复根并追踪像曲线绕数；模式 B 观察圆盘自同构 $\\varphi_a$ 的正交保角性与边界测度伸缩"
      moduleTag="模块 4 · 复分析与共形映射"
      prediction={{
        question:
          '考察 $P(z) = c z^2 + (z^5 + 1)$ 在单位圆盘 $|z|<1$ 内的零点数。当把主项系数 $c$ 从 $3.4$ 逐步降低到 $1.4$（低于边界上 $|z^5+1|$ 的最大值 $2$）时，会发生什么？',
        options: [
          '零点数永远保持 $2$ 个，与 $c$ 无关',
          '只要 $c > 2$，$|z^5+1| \\le 2 < c = |cz^2|$ 严格锁死圆内恰有 $2$ 个根且绕数为 $2$；一旦 $c < 2$，像曲线可跨过原点，复根可穿越单位圆周改变根数',
          '圆内零点数立即跳变为 $5$ 个',
          '像曲线 $P(S^1)$ 永远不会穿过原点',
        ],
        correctIndex: 1,
        explanation:
          'Rouché 条件 $|g|<|f|$ 保证了同伦期间像曲线被锁在避开原点的管道内，绕数（零点数）严格守恒；一旦 $c \\le 2$，在 $z=1$ 处 $|1^5+1|=2 \\ge c$，条件失效，零点即可穿越单位圆周 $S^1$。',
      }}
      experimentPrompt="在「Rouché 零点计数」下把 $c$ 从 $3.4$ 缓慢拉低穿过 $2.0$，观察左图蓝色复根何时跨过单位圆周、右图橙红像曲线何时套过原点；再切到「Möbius 共形」拖动 $|a|\\to 0$ 验证 $a=0$ 时边界测度才均匀。"
      equations={
        mode === 'rouche'
          ? [
              `$P_t(z) = ${fmt(domC, 1)}z^${kDeg} + ${fmt(homotopyT, 2)}(z^5+1),\\quad \\max_{S^1}|tg| = ${fmt(2 * homotopyT, 2)} ${roucheData.roucheSafe ? '<' : '\\ge'} ${fmt(domC, 1)} = |f|_{S^1}$`,
              `$N_{\\mathbb{D}} = \\frac{1}{2\\pi i}\\oint_{S^1}\\frac{P_t\'(z)}{P_t(z)}\\,\\mathrm{d}z = ${roucheData.winding}\\quad (\\text{实测圆内复根数 } ${roucheData.insideCount})$`,
            ]
          : [
              `$\\varphi_a(z) = \\frac{z - a}{1 - \\bar{a}z},\\quad |a| = ${fmt(mobA, 2)},\\; |\\varphi_a\'(a)| = \\frac{1}{1-|a|^2} = ${fmt(1 / Math.max(1 - mobA * mobA, 0.05), 2)}$`,
              `$\\frac{\\mathrm{d}\\arg\\varphi_a(e^{i\\theta})}{\\mathrm{d}\\theta} = P_a(\\theta) = \\frac{1-|a|^2}{|e^{i\\theta}-a|^2} \\in [${fmt(mobiusData.poissonMin, 2)},\\; ${fmt(mobiusData.poissonMax, 2)}]$`,
            ]
      }
      stateSummary={stateSummary}
      examProblemId="ana-p-7"
      examLinkLabel="直达 2020 P6 Blaschke 精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="复分析模式">
            <button
              type="button"
              className={mode === 'rouche' ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
              onClick={() => setMode('rouche')}
            >
              Rouché 零点计数与绕数
            </button>
            <button
              type="button"
              className={mode === 'mobius' ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
              onClick={() => setMode('mobius')}
            >
              Möbius 共形自同构 φ_a
            </button>
          </div>
          {mode === 'rouche' ? (
            <>
              <label className="lab-slider">
                <div className="lab-slider__top">
                  <span>主项系数 c（阈值 2.0）</span>
                  <span className="lab-slider__val">{fmt(domC, 1)}</span>
                </div>
                <input type="range" min={1.2} max={4.8} step={0.1} value={domC} onChange={(e) => setDomC(Number(e.target.value))} />
              </label>
              <label className="lab-slider">
                <div className="lab-slider__top">
                  <span>同伦参数 t</span>
                  <span className="lab-slider__val">{fmt(homotopyT, 2)}</span>
                </div>
                <input type="range" min={0} max={1} step={0.05} value={homotopyT} onChange={(e) => setHomotopyT(Number(e.target.value))} />
              </label>
              <button
                type="button"
                className="btn btn--ghost btn--xs"
                onClick={() => setKDeg((k) => (k === 2 ? 3 : 2))}
              >
                主项次数 k = {kDeg}（点此切换 {kDeg === 2 ? 'z³' : 'z²'}）
              </button>
            </>
          ) : (
            <>
              <label className="lab-slider">
                <div className="lab-slider__top">
                  <span>圆盘零点模长 |a|</span>
                  <span className="lab-slider__val">{fmt(mobA, 2)}</span>
                </div>
                <input type="range" min={0} max={0.82} step={0.02} value={mobA} onChange={(e) => setMobA(Number(e.target.value))} />
              </label>
              <label className="lab-slider">
                <div className="lab-slider__top">
                  <span>辐角 arg(a)</span>
                  <span className="lab-slider__val">{fmt(mobAng, 2)} rad</span>
                </div>
                <input type="range" min={-3.14} max={3.14} step={0.08} value={mobAng} onChange={(e) => setMobAng(Number(e.target.value))} />
              </label>
            </>
          )}
        </>
      }
    >
      <svg viewBox="0 0 680 284" width="100%" role="img" aria-label="Rouché 零点计数与 Möbius 共形映射实验图">
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left z-plane */}
        <rect x="10" y="10" width="350" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          {mode === 'rouche' ? '左：z-平面单位圆与实时复根位置' : '左：z-平面正交极坐标网'}
        </text>
        <line x1="26" y1={lCy} x2="346" y2={lCy} stroke={PALETTE.border} strokeWidth="1" />
        <line x1={lCx} y1="36" x2={lCx} y2="250" stroke={PALETTE.border} strokeWidth="1" />
        <circle cx={lCx} cy={lCy} r={lRad} fill="rgba(38,92,143,0.06)" stroke={PALETTE.ink} strokeWidth="1.8" />
        {mode === 'rouche' ? (
          <>
            {roucheData.roots.map((rt, idx) => {
              const inside = Math.hypot(rt.re, rt.im) < 1 - 1e-4;
              const px = lCx + rt.re * lRad;
              const py = lCy - rt.im * lRad;
              if (px < 18 || px > 352 || py < 28 || py > 266) return null;
              return (
                <circle
                  key={idx}
                  cx={px}
                  cy={py}
                  r="5.2"
                  fill={inside ? PALETTE.red : PALETTE.blue}
                  stroke="#fff"
                  strokeWidth="1.2"
                />
              );
            })}
            <text x="20" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.red}>
              红点=圆内根({roucheData.insideCount}) · 蓝点=圆外根({roucheData.roots.length - roucheData.insideCount})
            </text>
          </>
        ) : (
          <>
            {[0.25, 0.5, 0.75].map((r) => (
              <circle key={r} cx={lCx} cy={lCy} r={r * lRad} fill="none" stroke={PALETTE.blue} strokeWidth="1.2" />
            ))}
            {Array.from({ length: 8 }, (_, j) => {
              const th = (j / 8) * Math.PI * 2;
              return (
                <line
                  key={j}
                  x1={lCx}
                  y1={lCy}
                  x2={lCx + lRad * Math.cos(th)}
                  y2={lCy - lRad * Math.sin(th)}
                  stroke={PALETTE.green}
                  strokeWidth="1.2"
                />
              );
            })}
            <circle cx={lCx + mobiusData.a.re * lRad} cy={lCy - mobiusData.a.im * lRad} r="5" fill={PALETTE.red} />
            <text x="20" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.red}>
              红点 a = {fmt(mobiusData.a.re, 2)} + {fmt(mobiusData.a.im, 2)}i → φ_a(a) = 0
            </text>
          </>
        )}

        {/* Right w-plane */}
        <rect x="372" y="10" width="298" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="382" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          {mode === 'rouche' ? '右：w-平面像曲线 P_t(S¹) 与绕数' : '右：w-平面保角像网 φ_a(𝔻)'}
        </text>
        <line x1="386" y1="142" x2="658" y2="142" stroke={PALETTE.border} strokeWidth="1" />
        <line x1="524" y1="36" x2="524" y2="250" stroke={PALETTE.border} strokeWidth="1" />
        {mode === 'rouche' ? (
          <>
            <path d={roucheData.domPath} fill="none" stroke={PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 3" />
            <path
              d={roucheData.imgPath}
              fill="none"
              stroke={roucheData.roucheSafe ? PALETTE.blue : PALETTE.red}
              strokeWidth="2.1"
            />
            <circle cx="524" cy="142" r="4" fill={PALETTE.ink} />
            <text x="382" y="264" fontSize="10" fontFamily={MONO_FONT} fill={roucheData.roucheSafe ? PALETTE.green : PALETTE.red}>
              绕原点圈数 = {roucheData.winding} ({roucheData.roucheSafe ? 'Rouché 保护' : '已突破阈值!'})
            </text>
          </>
        ) : (
          <>
            <circle cx="524" cy="142" r="92" fill="rgba(46,111,64,0.05)" stroke={PALETTE.ink} strokeWidth="1.8" />
            {mobiusData.imgCircles.map((d, i) => (
              <path key={i} d={d} fill="none" stroke={PALETTE.blue} strokeWidth="1.3" />
            ))}
            {mobiusData.imgRays.map((d, i) => (
              <path key={i} d={d} fill="none" stroke={PALETTE.green} strokeWidth="1.3" />
            ))}
            <circle cx="524" cy="142" r="4" fill={PALETTE.red} />
            <text x="382" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.green}>
              所有蓝圆与绿弧仍严格正交（共形保角）
            </text>
          </>
        )}
      </svg>
    </LabShell>
  );
}

// ============================================================================
// LAB 5: ana-phase-lyapunov — ODE Phase Plane, Hopf Bifurcation & Lyapunov
// ============================================================================

type OdeKind = 'hopf' | 'duffing' | 'center';

function AnaPhaseLyapunovLab({ onJumpToExam }: LabWidgetProps) {
  const [odeKind, setOdeKind] = useState<OdeKind>('hopf');
  const [mu, setMu] = useState<number>(0.45);
  const [gamma, setGamma] = useState<number>(0.0);
  const [initR, setInitR] = useState<number>(0.95);

  const sim = useMemo(() => {
    const rhs = (x: number, y: number): [number, number] => {
      if (odeKind === 'hopf') {
        const r2 = x * x + y * y;
        return [mu * x - y - x * r2, x + mu * y - y * r2];
      }
      if (odeKind === 'duffing') {
        return [y, -x - x * x * x - gamma * y];
      }
      // 2023 Finals Ind P3: dx/dt = xy + x^3, dy/dt = -y - 2x^2
      return [x * y + x * x * x, -y - 2 * x * x];
    };

    const lyap = (x: number, y: number): number => {
      if (odeKind === 'hopf') return 0.5 * (x * x + y * y);
      if (odeKind === 'duffing') return 0.5 * y * y + 0.5 * x * x + 0.25 * x * x * x * x;
      const w = y + 2 * x * x;
      return 0.5 * x * x + 0.5 * w * w;
    };

    const integrate = (x0: number, y0: number, tMax: number, steps: number) => {
      const dt = tMax / steps;
      let x = x0;
      let y = y0;
      const pts: Array<{ t: number; x: number; y: number; v: number }> = [];
      for (let i = 0; i <= steps; i++) {
        pts.push({ t: i * dt, x, y, v: lyap(x, y) });
        if (Math.hypot(x, y) > 4.5) break;
        const [k1x, k1y] = rhs(x, y);
        const [k2x, k2y] = rhs(x + 0.5 * dt * k1x, y + 0.5 * dt * k1y);
        const [k3x, k3y] = rhs(x + 0.5 * dt * k2x, y + 0.5 * dt * k2y);
        const [k4x, k4y] = rhs(x + dt * k3x, y + dt * k3y);
        x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
        y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
      }
      return pts;
    };

    const mainSeed: [number, number] =
      odeKind === 'hopf' ? [initR, 0.1] : odeKind === 'duffing' ? [initR, 0] : [Math.min(initR, 0.72), 0.35];
    const mainTraj = integrate(mainSeed[0], mainSeed[1], 18, 420);
    const auxSeeds: Array<[number, number]> =
      odeKind === 'hopf'
        ? [
            [0.2, 0.05],
            [-1.35, 0.4],
          ]
        : odeKind === 'duffing'
          ? [
              [0.45, 0],
              [1.35, 0],
            ]
          : [
              [-0.62, 0.4],
              [0.55, -0.55],
            ];
    const auxTrajs = auxSeeds.map(([sx, sy]) => integrate(sx, sy, 14, 280));

    // Vector field arrows
    const arrows: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const lim = odeKind === 'center' ? 1.15 : 1.75;
    const px0 = 28;
    const px1 = 382;
    const py0 = 30;
    const py1 = 250;
    const mX = (x: number) => px0 + ((x + lim) / (2 * lim)) * (px1 - px0);
    const mY = (y: number) => py1 - ((y + lim) / (2 * lim)) * (py1 - py0);

    for (let ix = -3; ix <= 3; ix++) {
      for (let iy = -3; iy <= 3; iy++) {
        const gx = (ix / 3.5) * lim;
        const gy = (iy / 3.5) * lim;
        const [vx, vy] = rhs(gx, gy);
        const mag = Math.hypot(vx, vy);
        if (mag < 1e-4) continue;
        const len = 11;
        const ux = (vx / mag) * len;
        const uy = -(vy / mag) * len;
        const sx = mX(gx);
        const sy = mY(gy);
        arrows.push({ x1: sx - ux * 0.4, y1: sy - uy * 0.4, x2: sx + ux * 0.6, y2: sy + uy * 0.6 });
      }
    }

    const toSvgPath = (tr: ReadonlyArray<{ x: number; y: number }>) =>
      pointsToPath(tr.map((p) => [mX(p.x), mY(p.y)] as const));

    // Right panel: V(t) curve
    const vx0 = 426;
    const vx1 = 658;
    const vy0 = 36;
    const vy1 = 244;
    const vMax = Math.max(0.25, ...mainTraj.map((p) => p.v)) * 1.12;
    const tMax = mainTraj[mainTraj.length - 1]?.t || 1;
    const vPath = pointsToPath(
      mainTraj.map((p) => [vx0 + (p.t / tMax) * (vx1 - vx0), vy1 - (p.v / vMax) * (vy1 - vy0)] as const),
    );

    // Center manifold curve y = -2x^2 for 'center' mode
    const cmPts: Array<[number, number]> = [];
    if (odeKind === 'center') {
      for (let i = -40; i <= 40; i++) {
        const x = (i / 40) * 0.78;
        const y = -2 * x * x;
        if (Math.abs(y) <= lim) cmPts.push([mX(x), mY(y)]);
      }
    }

    const vStart = mainTraj[0]?.v ?? 0;
    const vEnd = mainTraj[mainTraj.length - 1]?.v ?? 0;
    const hopfRad = mu > 0 ? Math.sqrt(mu) : 0;

    return {
      mainPath: toSvgPath(mainTraj),
      auxPaths: auxTrajs.map(toSvgPath),
      arrows,
      vPath,
      cmPath: pointsToPath(cmPts),
      mX,
      mY,
      lim,
      vStart,
      vEnd,
      hopfRad,
      seedPx: [mX(mainSeed[0]), mY(mainSeed[1])] as const,
      hopfRadPx: (hopfRad / (2 * lim)) * (px1 - px0),
    };
  }, [odeKind, mu, gamma, initR]);

  const handleReset = () => {
    setOdeKind('hopf');
    setMu(0.45);
    setGamma(0.0);
    setInitR(0.95);
  };

  const stateSummary =
    odeKind === 'hopf'
      ? `超临界 Hopf 分岔 μ = ${fmt(mu, 2)} | ${mu > 0 ? `原点失稳，稳定极限环半径 r = √μ = ${fmt(sim.hopfRad, 3)}` : 'μ ≤ 0：原点全局渐近稳定（无极限环）'} | V(0)=${fmt(sim.vStart, 3)} → V(T)=${fmt(sim.vEnd, 3)}`
      : odeKind === 'duffing'
        ? `Duffing 振子阻尼 γ = ${fmt(gamma, 2)} | 能量 E(0)=${fmt(sim.vStart, 3)} → E(T)=${fmt(sim.vEnd, 3)}（${gamma === 0 ? '严格守恒闭轨，2020 P5！' : '耗散衰减趋于原点'}）`
        : `2023 Ind P3 中心流形非双曲奇点 | 沿慢流形 y≈−2x² 满足 ẋ≈−x³，Lyapunov V(0)=${fmt(sim.vStart, 3)} → V(T)=${fmt(sim.vEnd, 4)} 严格单降（渐近稳定！）`;

  return (
    <LabShell
      labId="ana-phase-lyapunov"
      title="常微分方程相平面 Hopf 分岔、极限环与 Lyapunov 函数"
      subtitle="采用 RK4 实时积分相轨线并同步绘制能量 / Lyapunov 函数 $V(t)$ 演化，直观连接 2020 P5 与 2023 总决赛 P3"
      moduleTag="模块 5 · 常微分方程与动力系统"
      prediction={{
        question:
          '在 2023 丘赛总决赛个人第 3 题系统 $\\dot{x} = xy + x^3,\\; \\dot{y} = -y - 2x^2$ 中，原点 $(0,0)$ 处线性化特征值为 $0$ 和 $-1$。平衡点 $(0,0)$ 的真实非线性稳定性是：',
        options: [
          '不稳定，因为第一式含有正三次项 $+x^3$',
          '渐近稳定：快变量先坍缩到慢中心流形 $y \\approx -2x^2$，代入得 $\\dot{x} \\approx -x^3$ 严格拉回原点',
          '中心型周期闭轨，能量守恒',
          '所有非零轨道都在有限时间内爆破',
        ],
        correctIndex: 1,
        explanation:
          '千万别只看 $\\dot{x}$ 里的 $+x^3$！快变量 $y$ 按 $e^{-t}$ 快速松弛到慢流形 $y = -2x^2 + O(x^4)$，耦合项 $xy \\approx -2x^3$ 压过 $+x^3$，得到 $\\dot{x} \\approx -x^3$；构造严格 Lyapunov 函数 $V = \\frac{1}{2}x^2 + \\frac{1}{2}(y+2x^2)^2$ 可验证 $\\dot{V} < 0$！',
      }}
      experimentPrompt="在「Hopf 分岔」模式拖动 $\\mu$ 穿过 $0$ 观察极限环诞生；在「Duffing 振子」把阻尼 $\\gamma$ 从 $0$ 调到 $0.3$ 观察右图能量 $E(t)$ 由水平直线转为单调衰减；再切到「2023 P3 中心流形」观察轨线先贴合虚线抛物线 $y=-2x^2$ 再缓慢滑入原点。"
      equations={
        odeKind === 'hopf'
          ? [
              `$\\dot{r} = r(\\mu - r^2),\\; \\dot{\\theta}=1,\\quad \\mu = ${fmt(mu, 2)}$`,
              mu > 0
                ? `$\\text{稳定极限环半径 } r_* = \\sqrt{\\mu} = ${fmt(sim.hopfRad, 3)},\\quad V = \\tfrac{1}{2}r^2 \\to ${fmt(0.5 * mu, 3)}$`
                : `$\\dot{V} = r^2(\\mu - r^2) < 0\\;(\\forall r>0) \\implies \\text{原点全局渐近稳定}$`,
            ]
          : odeKind === 'duffing'
            ? [
                `$x'' + ${fmt(gamma, 2)}x' + x + x^3 = 0,\\quad E(t) = \\frac{1}{2}(x')^2 + \\frac{1}{2}x^2 + \\frac{1}{4}x^4$`,
                `$\\frac{\\mathrm{d}E}{\\mathrm{d}t} = -${fmt(gamma, 2)}(x')^2 ${gamma === 0 ? '\\equiv 0\\;\\text{（闭轨周期解）}' : '\\le 0\\;\\text{（LaSalle 趋原点）}'}$`,
              ]
            : [
                `$\\dot{x} = xy + x^3,\\; \\dot{y} = -y - 2x^2,\\quad \\text{慢流形 } y \\approx -2x^2 \\implies \\dot{x} \\approx -x^3$`,
                `$V(x,y) = \\frac{1}{2}x^2 + \\frac{1}{2}(y+2x^2)^2,\\quad V(0)=${fmt(sim.vStart, 3)} \\searrow V(T)=${fmt(sim.vEnd, 4)}$`,
              ]
      }
      stateSummary={stateSummary}
      examProblemId="ana-p-9"
      examLinkLabel="直达 2020 P5 Duffing 精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="ODE 系统切换">
            {(
              [
                ['hopf', '超临界 Hopf 分岔'],
                ['duffing', '2020 P5 Duffing 振子'],
                ['center', '2023 P3 中心流形'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={odeKind === k ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
                onClick={() => setOdeKind(k)}
              >
                {label}
              </button>
            ))}
          </div>
          {odeKind === 'hopf' && (
            <label className="lab-slider">
              <div className="lab-slider__top">
                <span>分岔参数 μ</span>
                <span className="lab-slider__val">{fmt(mu, 2)}</span>
              </div>
              <input type="range" min={-0.6} max={1.1} step={0.05} value={mu} onChange={(e) => setMu(Number(e.target.value))} />
            </label>
          )}
          {odeKind === 'duffing' && (
            <label className="lab-slider">
              <div className="lab-slider__top">
                <span>阻尼系数 γ</span>
                <span className="lab-slider__val">{fmt(gamma, 2)}</span>
              </div>
              <input type="range" min={0} max={0.7} step={0.05} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} />
            </label>
          )}
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>初始位移 x₀</span>
              <span className="lab-slider__val">{fmt(initR, 2)}</span>
            </div>
            <input type="range" min={0.2} max={1.4} step={0.05} value={initR} onChange={(e) => setInitR(Number(e.target.value))} />
          </label>
        </>
      }
    >
      <svg viewBox="0 0 680 284" width="100%" role="img" aria-label="常微分方程相平面与 Lyapunov 函数演化图">
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left: Phase plane */}
        <rect x="10" y="10" width="390" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          左：相平面 (x, y) 向量场与 RK4 轨线
        </text>
        <line x1="28" y1={sim.mY(0)} x2="382" y2={sim.mY(0)} stroke={PALETTE.border} strokeWidth="1" />
        <line x1={sim.mX(0)} y1="30" x2={sim.mX(0)} y2="250" stroke={PALETTE.border} strokeWidth="1" />
        {/* Vector field */}
        {sim.arrows.map((a, idx) => (
          <line key={idx} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke={PALETTE.grid} strokeWidth="1.2" />
        ))}
        {/* Limit cycle or center manifold */}
        {odeKind === 'hopf' && mu > 0 && (
          <circle
            cx={sim.mX(0)}
            cy={sim.mY(0)}
            r={sim.hopfRadPx}
            fill="none"
            stroke={PALETTE.green}
            strokeWidth="2.0"
            strokeDasharray="5 3"
          />
        )}
        {odeKind === 'center' && (
          <path d={sim.cmPath} fill="none" stroke={PALETTE.amber} strokeWidth="1.8" strokeDasharray="5 3" />
        )}
        {/* Aux trajectories */}
        {sim.auxPaths.map((d, idx) => (
          <path key={idx} d={d} fill="none" stroke={PALETTE.muted} strokeWidth="1.2" opacity="0.65" />
        ))}
        {/* Main trajectory */}
        <path d={sim.mainPath} fill="none" stroke={PALETTE.blue} strokeWidth="2.3" />
        <circle cx={sim.seedPx[0]} cy={sim.seedPx[1]} r="4.5" fill={PALETTE.red} />
        <circle cx={sim.mX(0)} cy={sim.mY(0)} r="3.5" fill={PALETTE.ink} />
        <text x="20" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.muted}>
          {odeKind === 'hopf' ? '绿虚圆=极限环 r=√μ' : odeKind === 'center' ? '橙虚线=慢流形 y=−2x²' : '红点=初值 (x₀,0)'}
        </text>

        {/* Right: V(t) curve */}
        <rect x="412" y="10" width="258" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="422" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          右：能量 / Lyapunov 函数 V(t)
        </text>
        <line x1="426" y1="244" x2="658" y2="244" stroke={PALETTE.ink} strokeWidth="1.2" />
        <line x1="426" y1="36" x2="426" y2="244" stroke={PALETTE.ink} strokeWidth="1.2" />
        <path d={sim.vPath} fill="none" stroke={PALETTE.red} strokeWidth="2.2" />
        <text x="422" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.red}>
          V(0)={fmt(sim.vStart, 3)} → V(T)={fmt(sim.vEnd, 3)}
        </text>
      </svg>
    </LabShell>
  );
}

// ============================================================================
// LAB 6: ana-pde-heat-wave — Heat Kernel Infinite Smoothing vs Wave Finite Speed
// ============================================================================

type InitProfile = 'box' | 'tent' | 'double';

/** Abramowitz & Stegun 7.1.26 erf approximation (max error < 1.5e-7) */
function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) *
      Math.exp(-ax * ax);
  return sign * y;
}

function evalU0(kind: InitProfile, x: number): number {
  if (kind === 'box') return Math.abs(x) <= 1 ? 1 : 0;
  if (kind === 'tent') return Math.max(0, 1 - Math.abs(x));
  return (Math.abs(x + 0.7) <= 0.35 ? 1 : 0) + (Math.abs(x - 0.7) <= 0.35 ? 1 : 0);
}

function evalHeatExact(kind: InitProfile, x: number, t: number, kappa: number): number {
  const denom = Math.sqrt(4 * kappa * Math.max(t, 1e-5));
  if (kind === 'box') {
    return 0.5 * (erfApprox((x + 1) / denom) - erfApprox((x - 1) / denom));
  }
  if (kind === 'double') {
    const p1 = 0.5 * (erfApprox((x + 1.05) / denom) - erfApprox((x + 0.35) / denom));
    const p2 = 0.5 * (erfApprox((x - 0.35) / denom) - erfApprox((x - 1.05) / denom));
    return p1 + p2;
  }
  // Tent: numerical Gauss quadrature on [-1, 1] (48 midpoint bins)
  const M = 48;
  const dy = 2 / M;
  const pref = 1 / (Math.sqrt(Math.PI) * denom);
  let sum = 0;
  for (let i = 0; i < M; i++) {
    const y = -1 + (i + 0.5) * dy;
    const u0 = 1 - Math.abs(y);
    const z = (x - y) / denom;
    sum += u0 * Math.exp(-z * z);
  }
  return pref * sum * dy;
}

function AnaPdeHeatWaveLab({ onJumpToExam }: LabWidgetProps) {
  const [profile, setProfile] = useState<InitProfile>('box');
  const [timeT, setTimeT] = useState<number>(0.45);
  const [waveC, setWaveC] = useState<number>(1.2);
  const [kappa, setKappa] = useState<number>(0.4);

  const pdeData = useMemo(() => {
    const xLim = 5.0;
    const lx0 = 32;
    const lx1 = 420;
    const ly0 = 30;
    const ly1 = 246;
    const mX = (x: number) => lx0 + ((x + xLim) / (2 * xLim)) * (lx1 - lx0);
    const mY = (u: number) => ly1 - (u / 1.2) * (ly1 - ly0);

    const N = 260;
    const u0Pts: Array<[number, number]> = [];
    const heatPts: Array<[number, number]> = [];
    const wavePts: Array<[number, number]> = [];

    let heatL2 = 0;
    let waveL2 = 0;
    const dx = (2 * xLim) / N;

    for (let i = 0; i <= N; i++) {
      const x = -xLim + i * dx;
      const u0 = evalU0(profile, x);
      const uH = evalHeatExact(profile, x, timeT, kappa);
      const uW = 0.5 * (evalU0(profile, x - waveC * timeT) + evalU0(profile, x + waveC * timeT));
      if (i < N) {
        heatL2 += uH * uH * dx;
        waveL2 += uW * uW * dx;
      }
      u0Pts.push([mX(x), mY(u0)]);
      heatPts.push([mX(x), mY(uH)]);
      wavePts.push([mX(x), mY(uW)]);
    }

    const probeX = 3.2;
    const heatProbe = evalHeatExact(profile, probeX, timeT, kappa);
    const waveProbe = 0.5 * (evalU0(profile, probeX - waveC * timeT) + evalU0(profile, probeX + waveC * timeT));
    const coneEdge = 1.0 + waveC * timeT;

    // Right panel: Spacetime (x, t) causal cone vs heat spread sqrt(4 k t)
    const rx0 = 446;
    const rx1 = 658;
    const ry0 = 34;
    const ry1 = 244;
    const sX = (x: number) => rx0 + ((x + xLim) / (2 * xLim)) * (rx1 - rx0);
    const sT = (t: number) => ry1 - (t / 2.0) * (ry1 - ry0);

    const diffRight: Array<[number, number]> = [];
    const diffLeft: Array<[number, number]> = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * 2.0;
      const sp = Math.min(1 + Math.sqrt(4 * kappa * t), xLim);
      diffRight.push([sX(sp), sT(t)]);
      diffLeft.push([sX(-sp), sT(t)]);
    }

    return {
      u0Path: pointsToPath(u0Pts),
      heatPath: pointsToPath(heatPts),
      wavePath: pointsToPath(wavePts),
      diffRightPath: pointsToPath(diffRight),
      diffLeftPath: pointsToPath(diffLeft),
      heatL2,
      waveL2,
      heatProbe,
      waveProbe,
      coneEdge,
      sX,
      sT,
      mX,
    };
  }, [profile, timeT, waveC, kappa]);

  const handleReset = () => {
    setProfile('box');
    setTimeT(0.45);
    setWaveC(1.2);
    setKappa(0.4);
  };

  const stateSummary = `t = ${fmt(timeT, 2)} | 波支撑边界 ±${fmt(pdeData.coneEdge, 2)} | 远点 x=3.2：热解 u_H = ${pdeData.heatProbe.toExponential(2)} > 0（瞬时非零光滑），波解 u_W = ${fmt(pdeData.waveProbe, 3)}（因果锥外严格为零）`;

  return (
    <LabShell
      labId="ana-pde-heat-wave"
      title="热核无穷速光滑化 vs. 波动方程 d'Alembert 有限传播速度"
      subtitle="从同一间断初值 $u_0=\\mathbf{1}_{[-1,1]}$ 出发（2024 总决赛 Ind P2），对比抛物热核的瞬时全域正性与双曲光锥截断"
      moduleTag="模块 6 · 偏微分方程与 Sobolev 空间"
      prediction={{
        question:
          '从紧支间断初值 $u_0(x) = \\mathbf{1}_{[-1,1]}(x)$（$u_t(x,0)=0$）出发，在极短时刻 $t = 0.01$ 时观察远点 $x = 3.2$：热方程解 $u_H$ 与波速 $c=1$ 的波动方程解 $u_W$ 取值有何本质区别？',
        options: [
          '两者在 $x=3.2$ 处都严格为零',
          '热方程解 $u_H(3.2, 0.01)$ 已严格大于 $0$ 且全空间 $C^\\infty$ 光滑；波动方程解 $u_W(3.2, 0.01)$ 严格等于 $0$ 且仍保持跳跃间断',
          '波动方程解比热方程解更早到达 $x=3.2$',
          '热方程在 $t=0.01$ 时仍保留阶跃间断点',
        ],
        correctIndex: 1,
        explanation:
          '高斯热核 $(4\\pi\\kappa t)^{-1/2}e^{-x^2/(4\\kappa t)}$ 在全实轴处处严格为正且无限可微，使热方程具有无穷传播速度与瞬时光滑化效应（因此反向热方程不适定）；波动方程由 d\'Alembert 公式 $u_W = \\frac{1}{2}[u_0(x-ct)+u_0(x+ct)]$ 严格锁在因果锥 $|x|\\le 1+ct$ 内并原样传播间断！',
      }}
      experimentPrompt="把时间 $t$ 调到极小值 $0.05$ 再逐步推向 $1.80$：看红线（热方程）如何瞬间抹平阶跃角点并在 $x=3.2$ 处立刻大于 $0$，而蓝线（波动方程）裂成两半矩形严格按特征线 $|x|=1+ct$ 推进。"
      equations={[
        `$u_H(x,t) = (\\Phi_t * u_0)(x) \\in C^\\infty(\\mathbb{R}),\\quad u_H(3.2, ${fmt(timeT, 2)}) = ${pdeData.heatProbe.toExponential(2)} > 0,\\quad \\|u_H\\|_{L^2}^2 = ${fmt(pdeData.heatL2, 3)}$`,
        `$u_W(x,t) = \\frac{1}{2}\\big(u_0(x-${fmt(waveC, 1)}t) + u_0(x+${fmt(waveC, 1)}t)\\big),\\quad \\operatorname{supp} u_W \\subset [-${fmt(pdeData.coneEdge, 2)},\\; ${fmt(pdeData.coneEdge, 2)}],\\; u_W(3.2,t) = ${fmt(pdeData.waveProbe, 3)}$`,
      ]}
      stateSummary={stateSummary}
      examProblemId="ana-p-11"
      examLinkLabel="直达 2026 P5 热核精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="初值波形">
            {(
              [
                ['box', '2024 P2 方脉冲 1_[-1,1]'],
                ['tent', '三角帐篷波'],
                ['double', '双峰脉冲'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={profile === k ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
                onClick={() => setProfile(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>演化时间 t</span>
              <span className="lab-slider__val">{fmt(timeT, 2)}</span>
            </div>
            <input type="range" min={0.01} max={1.8} step={0.02} value={timeT} onChange={(e) => setTimeT(Number(e.target.value))} />
          </label>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>波速 c</span>
              <span className="lab-slider__val">{fmt(waveC, 1)}</span>
            </div>
            <input type="range" min={0.5} max={2.0} step={0.1} value={waveC} onChange={(e) => setWaveC(Number(e.target.value))} />
          </label>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>热扩散率 κ</span>
              <span className="lab-slider__val">{fmt(kappa, 2)}</span>
            </div>
            <input type="range" min={0.1} max={1.0} step={0.05} value={kappa} onChange={(e) => setKappa(Number(e.target.value))} />
          </label>
        </>
      }
    >
      <svg viewBox="0 0 680 284" width="100%" role="img" aria-label="热方程与波动方程传播特性对比图">
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left: Spatial profiles */}
        <rect x="10" y="10" width="420" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          左：热方程光滑解 u_H（红）vs. 波动方程 d'Alembert 解 u_W（蓝）
        </text>
        <line x1="32" y1="246" x2="420" y2="246" stroke={PALETTE.ink} strokeWidth="1.2" />
        <line x1={pdeData.mX(0)} y1="30" x2={pdeData.mX(0)} y2="246" stroke={PALETTE.grid} strokeWidth="1" />
        {/* Probe vertical line at x=3.2 */}
        <line x1={pdeData.mX(3.2)} y1="36" x2={pdeData.mX(3.2)} y2="246" stroke={PALETTE.amber} strokeWidth="1.2" strokeDasharray="3 3" />
        <text x={pdeData.mX(3.2) - 2} y="48" textAnchor="end" fontSize="9.5" fontFamily={MONO_FONT} fill={PALETTE.amber}>
          采样点 x=3.2
        </text>
        <path d={pdeData.u0Path} fill="none" stroke={PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 3" />
        <path d={pdeData.wavePath} fill="none" stroke={PALETTE.blue} strokeWidth="2.1" />
        <path d={pdeData.heatPath} fill="none" stroke={PALETTE.red} strokeWidth="2.3" />
        <text x="20" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.muted}>
          灰虚=初值 u₀ | 蓝=波解（保间断）| 红=热解（瞬时光滑）
        </text>

        {/* Right: Spacetime causal cone */}
        <rect x="440" y="10" width="230" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="450" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          右：时空 (x, t) 波动光锥 vs. 扩散尺度
        </text>
        <line x1="446" y1="244" x2="658" y2="244" stroke={PALETTE.ink} strokeWidth="1.2" />
        <line x1={pdeData.sX(0)} y1="34" x2={pdeData.sX(0)} y2="244" stroke={PALETTE.border} strokeWidth="1" />
        {/* Wave causal cone polygon */}
        <polygon
          points={`${pdeData.sX(-1)},${pdeData.sT(0)} ${pdeData.sX(1)},${pdeData.sT(0)} ${pdeData.sX(Math.min(1 + waveC * 2, 5))},${pdeData.sT(2)} ${pdeData.sX(-Math.min(1 + waveC * 2, 5))},${pdeData.sT(2)}`}
          fill="rgba(38,92,143,0.14)"
          stroke={PALETTE.blue}
          strokeWidth="1.5"
        />
        {/* Heat parabolic spread ~ sqrt(4 k t) */}
        <path d={pdeData.diffRightPath} fill="none" stroke={PALETTE.red} strokeWidth="1.6" strokeDasharray="4 3" />
        <path d={pdeData.diffLeftPath} fill="none" stroke={PALETTE.red} strokeWidth="1.6" strokeDasharray="4 3" />
        {/* Current time slice */}
        <line x1="446" y1={pdeData.sT(timeT)} x2="658" y2={pdeData.sT(timeT)} stroke={PALETTE.green} strokeWidth="1.6" />
        <text x="450" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.blue}>
          蓝锥=|x|≤1+ct | 红虚=√(4κt)
        </text>
      </svg>
    </LabShell>
  );
}

export const YAU_LABS_PART2: Record<string, ComponentType<LabWidgetProps>> = {
  'ana-rouche-conformal': AnaRoucheConformalLab,
  'ana-phase-lyapunov': AnaPhaseLyapunovLab,
  'ana-pde-heat-wave': AnaPdeHeatWaveLab,
};
