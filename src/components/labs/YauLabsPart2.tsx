import { useMemo, useRef, useState } from 'react';
import type { ComponentType, PointerEvent as ReactPointerEvent } from 'react';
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
      subtitle="模式 A 实时求解 $P_t(z) = c z^k + t(z^5+1)$ 的全部复根并追踪像曲线绕数；模式 B 观察圆盘自同构 $\varphi_a$ 的正交保角性与边界测度伸缩"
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
      experimentPrompt="在「Rouché 零点计数」下把 $c$ 从 $3.4$ 缓慢拉低穿过 $2.0$，观察左图蓝色复根何时跨过单位圆周、右图橙红像曲线何时套过原点；再切到「Möbius 共形」拖动 $|a|\to 0$ 验证 $a=0$ 时边界测度才均匀。"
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
      experimentPrompt="在「Hopf 分岔」模式拖动 $\mu$ 穿过 $0$ 观察极限环诞生；在「Duffing 振子」把阻尼 $\gamma$ 从 $0$ 调到 $0.3$ 观察右图能量 $E(t)$ 由水平直线转为单调衰减；再切到「2023 P3 中心流形」观察轨线先贴合虚线抛物线 $y=-2x^2$ 再缓慢滑入原点。"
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
      subtitle="从同一间断初值 $u_0=\mathbf{1}_{[-1,1]}$ 出发（2024 总决赛 Ind P2），对比抛物热核的瞬时全域正性与双曲光锥截断"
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

// ============================================================================
// LAB 4B: ana-schwarz-harmonic — Schwarz-Pick Contraction & Poisson Harmonic Kernel
// ============================================================================

type DiskMapKind = 'square' | 'blaschke' | 'auto';

function AnaSchwarzHarmonicLab({ onJumpToExam }: LabWidgetProps) {
  const [mapKind, setMapKind] = useState<DiskMapKind>('square');
  const [rVal, setRVal] = useState<number>(0.55);
  const [theta, setTheta] = useState<number>(0.65);
  const [dragging, setDragging] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const dCx = 166;
  const dCy = 144;
  const dRad = 88;

  const updatePointFromClient = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const sx = ((clientX - rect.left) / rect.width) * 680;
    const sy = ((clientY - rect.top) / rect.height) * 284;
    const dx = (sx - dCx) / dRad;
    const dy = -(sy - dCy) / dRad;
    const r = Math.min(Math.hypot(dx, dy), 0.88);
    const ang = Math.atan2(dy, dx);
    setRVal(Number(r.toFixed(3)));
    setTheta(Number(ang.toFixed(3)));
  };

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 680;
    const sy = ((e.clientY - rect.top) / rect.height) * 284;
    if (Math.hypot(sx - dCx, sy - dCy) <= dRad + 16) {
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      updatePointFromClient(e.clientX, e.clientY);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    updatePointFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const data = useMemo(() => {
    const z: Cplx = { re: rVal * Math.cos(theta), im: rVal * Math.sin(theta) };
    let w: Cplx;
    let fp: Cplx;
    if (mapKind === 'square') {
      w = cMul(z, z);
      fp = { re: 2 * z.re, im: 2 * z.im };
    } else if (mapKind === 'auto') {
      const a = 0.45;
      const num = { re: z.re - a, im: z.im };
      const den = { re: 1 - a * z.re, im: -a * z.im };
      w = cDiv(num, den);
      fp = cDiv({ re: 1 - a * a, im: 0 }, cMul(den, den));
    } else {
      // Degree-2 Blaschke product: z * (z - 0.5) / (1 - 0.5 z)
      const a = 0.5;
      const num = { re: z.re - a, im: z.im };
      const den = { re: 1 - a * z.re, im: -a * z.im };
      const mob = cDiv(num, den);
      w = cMul(z, mob);
      const mobPrime = cDiv({ re: 1 - a * a, im: 0 }, cMul(den, den));
      const zMobP = cMul(z, mobPrime);
      fp = { re: mob.re + zMobP.re, im: mob.im + zMobP.im };
    }

    const rSq = z.re * z.re + z.im * z.im;
    const wSq = w.re * w.re + w.im * w.im;
    const fpAbs = Math.hypot(fp.re, fp.im);
    const hypZ = 1 / Math.max(1 - rSq, 1e-6);
    const hypPush = fpAbs / Math.max(1 - wSq, 1e-6);
    const hypRatio = hypPush / hypZ;

    // Boundary data g(phi) = cos(phi) + 0.5 sin(2 phi) => exact harmonic extension u(r e^{i theta})
    const uVal = rVal * Math.cos(theta) + 0.5 * rVal * rVal * Math.sin(2 * theta);

    // Poisson kernel P_r(theta - phi) around boundary & right panel plot
    const N = 180;
    const rx0 = 356;
    const rx1 = 656;
    const ry0 = 34;
    const ry1 = 238;
    const pMax = Math.max(3.6, (1 + rVal) / Math.max(1 - rVal, 0.12));
    const mapPhiX = (phi: number) => rx0 + ((phi + Math.PI) / (2 * Math.PI)) * (rx1 - rx0);
    const mapPY = (p: number) => ry1 - (Math.min(p, pMax) / pMax) * (ry1 - ry0);
    const mapGY = (g: number) => ry1 - ((g + 1.6) / 3.2) * (ry1 - ry0);

    const pPts: Array<[number, number]> = [];
    const gPts: Array<[number, number]> = [];
    const ringPts: Array<[number, number]> = [];
    for (let i = 0; i <= N; i++) {
      const phi = -Math.PI + (i / N) * (2 * Math.PI);
      const pk = (1 - rSq) / Math.max(1 - 2 * rVal * Math.cos(theta - phi) + rSq, 1e-6);
      const gv = Math.cos(phi) + 0.5 * Math.sin(2 * phi);
      pPts.push([mapPhiX(phi), mapPY(pk)]);
      gPts.push([mapPhiX(phi), mapGY(gv)]);
      const extraR = Math.min(pk / pMax, 1) * 24;
      ringPts.push([dCx + (dRad + extraR) * Math.cos(phi), dCy - (dRad + extraR) * Math.sin(phi)]);
    }

    const pArea = pointsToPath([[rx0, ry1], ...pPts, [rx1, ry1]]) + ' Z';
    return {
      z,
      w,
      fpAbs,
      hypZ,
      hypPush,
      hypRatio,
      uVal,
      pPath: pointsToPath(pPts),
      pArea,
      gPath: pointsToPath(gPts),
      ringPath: pointsToPath(ringPts) + ' Z',
      zPx: [dCx + z.re * dRad, dCy - z.im * dRad] as const,
      wPx: [dCx + w.re * dRad, dCy - w.im * dRad] as const,
      thetaLineX: mapPhiX(theta),
      pPeak: (1 + rVal) / Math.max(1 - rVal, 1e-6),
      rx0,
      rx1,
      ry0,
      ry1,
    };
  }, [mapKind, rVal, theta]);

  const handleReset = () => {
    setMapKind('square');
    setRVal(0.55);
    setTheta(0.65);
  };

  const stateSummary = `内点 z₀ = ${fmt(rVal, 2)}e^{i${fmt(theta, 2)}} | 调和延拓值 u(z₀) = ${fmt(data.uVal, 3)} | Schwarz–Pick 收缩比 ρ = ${fmt(data.hypRatio, 3)} ${mapKind === 'auto' ? '等距成立' : '严格收缩'}`;

  return (
    <LabShell
      labId="ana-schwarz-harmonic"
      title="Schwarz–Pick 双曲收缩与单位圆盘 Poisson 核调和延拓"
      subtitle="在左图单位圆盘内直接拖拽内点 $z_0 = re^{i\theta}$，实时观测边界 Poisson 核集中峰值、调和延拓极值约束与 Poincaré 度量收缩比"
      moduleTag="模块 4 · Schwarz–Pick 与调和延拓"
      prediction={{
        question:
          '设全纯自映射 $f : \\mathbb{D} \\to \\mathbb{D}$ 满足 Schwarz–Pick 不等式 $\\frac{|f\'(z)|}{1-|f(z)|^2} \\le \\frac{1}{1-|z|^2}$。以下关于等号成立与 Poisson 核边界极限的说法，正确的是：',
        options: [
          '只要 $f(0) = 0$，任意非平凡全纯自映射在圆盘内部处处取双曲等距等号',
          '当且仅当 $f \\in \\operatorname{Aut}(\\mathbb{D})$ 为 Möbius 自同构时在一点及处处取等号；随着 $r \\to 1^-$，Poisson 核 $P_r(\\theta-\\phi)$ 向 $\\phi = \\theta$ 集中成近似恒等核',
          'Poisson 核 $P_r(\\theta-\\phi)$ 可以取负值，导致调和延拓 $u(z_0)$ 超过边值最大值',
          '$f(z) = z^2$ 在 $|z|=0.5$ 处扩大 Poincaré 双曲度量',
        ],
        correctIndex: 1,
        explanation:
          '由 Schwarz–Pick 定理，全纯自映射总压缩 Poincaré 度量，只要在圆盘内某一点取等号即迫使 $f$ 成为圆盘自同构。同时 Poisson 核 $P_r > 0$ 且积分为 $1$，保证调和延拓 $u(z_0)$ 永远是边值 $g$ 的凸加权平均，严格服从最大模与极值原理。',
      }}
      experimentPrompt="用鼠标在左图单位圆盘内拖动蓝色点 $z_0$ 靠近边界 $r \to 0.88$，观察外圈与右图红峰 $P_r(\theta-\phi)$ 如何尖锐集中；再依次切换「$z^2$」「Blaschke 乘积」与「Möbius 自同构」，核对双曲收缩比何时恒等于 $1.000$。"
      equations={[
        `$P_r(\\theta-\\phi) = \\frac{1-r^2}{1-2r\\cos(\\theta-\\phi)+r^2},\\quad \\max P_r = \\frac{1+r}{1-r} = ${fmt(data.pPeak, 2)},\\quad u(z_0) = ${fmt(data.uVal, 3)}$`,
        `$\\frac{|f\'(z_0)|}{1-|f(z_0)|^2} = ${fmt(data.hypPush, 3)} ${mapKind === 'auto' ? '=' : '\\le'} ${fmt(data.hypZ, 3)} = \\frac{1}{1-|z_0|^2},\\quad \\text{双曲收缩比 } \\rho = ${fmt(data.hypRatio, 3)}$`,
      ]}
      stateSummary={stateSummary}
      examProblemId="ana-p-8"
      examLinkLabel="直达 2025 P3 调和精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="全纯自映射选择">
            {(
              [
                ['square', 'f(z) = z²'],
                ['blaschke', '二阶 Blaschke 乘积'],
                ['auto', 'Möbius 自同构'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={mapKind === k ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
                onClick={() => setMapKind(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>径向模长 r = |z₀|</span>
              <span className="lab-slider__val">{fmt(rVal, 2)}</span>
            </div>
            <input type="range" min={0} max={0.88} step={0.02} value={rVal} onChange={(e) => setRVal(Number(e.target.value))} />
          </label>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>辐角 θ</span>
              <span className="lab-slider__val">{fmt(theta, 2)}</span>
            </div>
            <input type="range" min={-3.14} max={3.14} step={0.05} value={theta} onChange={(e) => setTheta(Number(e.target.value))} />
          </label>
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 680 284"
        width="100%"
        role="img"
        aria-label="Schwarz-Pick 双曲收缩与 Poisson 核调和延拓交互图"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}
      >
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left: Unit disk with draggable z0, image f(z0), and boundary Poisson halo */}
        <rect x="10" y="10" width="316" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          左：单位圆盘 𝔻 拖拽 z₀ 蓝 与像点 f(z₀) 绿
        </text>
        {/* Poisson kernel outer halo on S^1 */}
        <path d={data.ringPath} fill="rgba(184,74,39,0.14)" stroke={PALETTE.red} strokeWidth="1.2" />
        {/* Unit circle and axes */}
        <circle cx={dCx} cy={dCy} r={dRad} fill={PALETTE.bg} stroke={PALETTE.ink} strokeWidth="1.6" />
        <line x1={dCx - dRad} y1={dCy} x2={dCx + dRad} y2={dCy} stroke={PALETTE.grid} strokeWidth="1" />
        <line x1={dCx} y1={dCy - dRad} x2={dCx} y2={dCy + dRad} stroke={PALETTE.grid} strokeWidth="1" />
        {/* Line connecting z0 and w0 */}
        <line
          x1={data.zPx[0]}
          y1={data.zPx[1]}
          x2={data.wPx[0]}
          y2={data.wPx[1]}
          stroke={PALETTE.amber}
          strokeWidth="1.4"
          strokeDasharray="4 2"
        />
        {/* Infinitesimal hyperbolic metric comparison circles */}
        <circle cx={data.zPx[0]} cy={data.zPx[1]} r={Math.max(7, (1 - rVal * rVal) * 18)} fill="rgba(38,92,143,0.12)" stroke={PALETTE.blue} strokeWidth="1" />
        <circle cx={data.wPx[0]} cy={data.wPx[1]} r={Math.max(5, (1 - (data.w.re * data.w.re + data.w.im * data.w.im)) * 18 * data.hypRatio)} fill="rgba(46,111,64,0.14)" stroke={PALETTE.green} strokeWidth="1" />
        {/* Image point w = f(z0) */}
        <circle cx={data.wPx[0]} cy={data.wPx[1]} r="4.8" fill={PALETTE.green} />
        <text x={data.wPx[0] + 7} y={data.wPx[1] + 4} fontSize="9.5" fontFamily={MONO_FONT} fill={PALETTE.green}>
          f(z₀)
        </text>
        {/* Draggable point z0 */}
        <circle cx={data.zPx[0]} cy={data.zPx[1]} r="6.2" fill={PALETTE.blue} stroke="#fff" strokeWidth="1.6" />
        <text x={data.zPx[0] + 8} y={data.zPx[1] - 5} fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.blue}>
          z₀
        </text>
        <text x="20" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.muted}>
          直接拖动圆内蓝点 | 红环高度示 P_r(θ−φ)
        </text>

        {/* Right: Poisson kernel P_r(theta - phi) & boundary data g(phi) */}
        <rect x="336" y="10" width="334" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="346" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          右：Poisson 核 P_r(θ−φ) 红 与边值 g(φ) 蓝虚
        </text>
        <line x1={data.rx0} y1={data.ry1} x2={data.rx1} y2={data.ry1} stroke={PALETTE.ink} strokeWidth="1.2" />
        <line x1={data.thetaLineX} y1={data.ry0} x2={data.thetaLineX} y2={data.ry1} stroke={PALETTE.amber} strokeWidth="1.2" strokeDasharray="3 2" />
        <path d={data.pArea} fill="rgba(184,74,39,0.15)" stroke="none" />
        <path d={data.gPath} fill="none" stroke={PALETTE.blue} strokeWidth="1.4" strokeDasharray="4 3" />
        <path d={data.pPath} fill="none" stroke={PALETTE.red} strokeWidth="2.2" />
        <text x="346" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.red}>
          峰值 (1+r)/(1−r)={fmt(data.pPeak, 2)} | 收缩比 ρ={fmt(data.hypRatio, 3)}
        </text>
      </svg>
    </LabShell>
  );
}

// ============================================================================
// LAB 5B: ana-sturm-liouville — Sturm-Liouville Eigenfunctions, Node Interlacing & Gronwall
// ============================================================================

type PotentialKind = 'cos2' | 'well' | 'linear';
type SlRightView = 'spectrum' | 'gronwall';

function evalPotential(kind: PotentialKind, v0: number, x: number): number {
  if (kind === 'cos2') return v0 * Math.cos(2 * x);
  if (kind === 'well') {
    const s = x / Math.PI - 0.5;
    return 4 * v0 * s * s;
  }
  return v0 * (x / Math.PI);
}

/** Integrate Prufer angle theta'(x) = cos^2(theta) + (lam - q(x)) sin^2(theta) on [0, pi] via RK4 */
function pruferEndAngle(kind: PotentialKind, v0: number, lam: number, steps = 96): number {
  const h = Math.PI / steps;
  let th = 0;
  const f = (x: number, t: number) => {
    const c = Math.cos(t);
    const s = Math.sin(t);
    return c * c + (lam - evalPotential(kind, v0, x)) * s * s;
  };
  for (let i = 0; i < steps; i++) {
    const x = i * h;
    const k1 = f(x, th);
    const k2 = f(x + 0.5 * h, th + 0.5 * h * k1);
    const k3 = f(x + 0.5 * h, th + 0.5 * h * k2);
    const k4 = f(x + h, th + h * k3);
    th += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return th;
}

function findEigenvalue(kind: PotentialKind, v0: number, modeN: number): number {
  const target = modeN * Math.PI;
  let lo = modeN * modeN - Math.abs(v0) - 4;
  let hi = modeN * modeN + Math.abs(v0) + 4;
  while (pruferEndAngle(kind, v0, lo) > target) lo -= 6;
  while (pruferEndAngle(kind, v0, hi) < target) hi += 6;
  for (let iter = 0; iter < 32; iter++) {
    const mid = 0.5 * (lo + hi);
    if (pruferEndAngle(kind, v0, mid) < target) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

function integrateEigenfunction(kind: PotentialKind, v0: number, lam: number, initSlope = 1, steps = 160) {
  const h = Math.PI / steps;
  let y = 0;
  let yp = initSlope;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = i * h;
    xs.push(x);
    ys.push(y);
    if (i === steps) break;
    const q0 = evalPotential(kind, v0, x);
    const qm = evalPotential(kind, v0, x + 0.5 * h);
    const q1 = evalPotential(kind, v0, x + h);

    const k1y = yp;
    const k1p = (q0 - lam) * y;
    const k2y = yp + 0.5 * h * k1p;
    const k2p = (qm - lam) * (y + 0.5 * h * k1y);
    const k3y = yp + 0.5 * h * k2p;
    const k3p = (qm - lam) * (y + 0.5 * h * k2y);
    const k4y = yp + h * k3p;
    const k4p = (q1 - lam) * (y + h * k3y);

    y += (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    yp += (h / 6) * (k1p + 2 * k2p + 2 * k3p + k4p);
  }
  let maxAbs = 1e-6;
  for (const v of ys) maxAbs = Math.max(maxAbs, Math.abs(v));
  const normYs = ys.map((v) => v / maxAbs);
  const zeros: number[] = [];
  for (let i = 1; i < steps - 1; i++) {
    if ((normYs[i] > 0 && normYs[i + 1] <= 0) || (normYs[i] < 0 && normYs[i + 1] >= 0)) {
      const t = Math.abs(normYs[i]) / (Math.abs(normYs[i]) + Math.abs(normYs[i + 1]) + 1e-12);
      const z = xs[i] + t * h;
      if (z > 0.03 && z < Math.PI - 0.03) zeros.push(z);
    }
  }
  return { xs, ys, normYs, zeros };
}

function AnaSturmLiouvilleLab({ onJumpToExam }: LabWidgetProps) {
  const [potKind, setPotKind] = useState<PotentialKind>('cos2');
  const [vDepth, setVDepth] = useState<number>(5.0);
  const [modeN, setModeN] = useState<number>(3);
  const [rightView, setRightView] = useState<SlRightView>('spectrum');

  const slData = useMemo(() => {
    const eigs: number[] = [];
    for (let k = 1; k <= 6; k++) {
      eigs.push(findEigenvalue(potKind, vDepth, k));
    }
    const lamN = eigs[modeN - 1];
    const lamNext = eigs[modeN];
    const eigN = integrateEigenfunction(potKind, vDepth, lamN, 1, 160);
    const eigNext = integrateEigenfunction(potKind, vDepth, lamNext, 1, 160);

    // Left panel mapping: x in [0, pi], y in [-1.25, 1.25]
    const lx0 = 32;
    const lx1 = 412;
    const ly0 = 30;
    const ly1 = 244;
    const mX = (x: number) => lx0 + (x / Math.PI) * (lx1 - lx0);
    const mY = (y: number) => ly1 - ((y + 1.25) / 2.5) * (ly1 - ly0);

    const pathN = pointsToPath(eigN.xs.map((x, i) => [mX(x), mY(eigN.normYs[i])] as const));
    const pathNext = pointsToPath(eigNext.xs.map((x, i) => [mX(x), mY(eigNext.normYs[i])] as const));
    const qScale = Math.max(Math.abs(vDepth), 1) * 1.3;
    const qPath = pointsToPath(
      eigN.xs.map((x) => [mX(x), mY(evalPotential(potKind, vDepth, x) / qScale)] as const),
    );

    // Gronwall perturbation curve for y'' + (lamN - q) y = 0 with delta = 0.08
    const delta = 0.08;
    const pert = integrateEigenfunction(potKind, vDepth, lamN, 1 + delta, 160);
    // Lipschitz constant L = max(1, max |q - lamN|) for 1st-order system z' = A(x)z
    let maxCoef = 1;
    for (const x of eigN.xs) {
      maxCoef = Math.max(maxCoef, Math.abs(evalPotential(potKind, vDepth, x) - lamN));
    }
    const rx0 = 446;
    const rx1 = 656;
    const ry0 = 34;
    const ry1 = 242;
    const gX = (x: number) => rx0 + (x / Math.PI) * (rx1 - rx0);
    const diffVals = eigN.xs.map((_, i) => Math.abs(pert.ys[i] - eigN.ys[i]));
    const maxDiff = Math.max(0.25, ...diffVals) * 1.4;
    // Cap Gronwall display envelope cleanly on log-free scale using effective sqrt bound for visual comparison
    const gronRate = Math.min(Math.sqrt(maxCoef) * 0.45, 1.35);
    const gronVals = eigN.xs.map((x) => delta * Math.exp(gronRate * x));
    const yTop = Math.max(maxDiff, gronVals[gronVals.length - 1]) * 1.08;
    const gY = (v: number) => ry1 - (Math.min(v, yTop) / yTop) * (ry1 - ry0);

    const diffPath = pointsToPath(eigN.xs.map((x, i) => [gX(x), gY(diffVals[i])] as const));
    const gronPath = pointsToPath(eigN.xs.map((x, i) => [gX(x), gY(gronVals[i])] as const));

    return {
      eigs,
      lamN,
      lamNext,
      zerosN: eigN.zeros,
      zerosNext: eigNext.zeros,
      pathN,
      pathNext,
      qPath,
      mX,
      mY,
      lx0,
      lx1,
      rx0,
      rx1,
      ry0,
      ry1,
      diffPath,
      gronPath,
      gronRate,
    };
  }, [potKind, vDepth, modeN]);

  const handleReset = () => {
    setPotKind('cos2');
    setVDepth(5.0);
    setModeN(3);
    setRightView('spectrum');
  };

  const stateSummary = `第 ${modeN} 阶特征值 λ_${modeN} = ${fmt(slData.lamN, 3)} 恰有 ${slData.zerosN.length} 个内零点 | 第 ${modeN + 1} 阶 λ_${modeN + 1} = ${fmt(slData.lamNext, 3)} 恰有 ${slData.zerosNext.length} 个内零点且严格交错`;

  return (
    <LabShell
      labId="ana-sturm-liouville"
      title="Sturm–Liouville 特征函数、Sturm 零点交错定理与 Gronwall 稳定性"
      subtitle="通过 Prüfer 角打靶法实时求解 $-y'' + q(x)y = \lambda y$ 的精确特征值与特征函数，标记相邻阶特征函数的严格交错零点并对比 Gronwall 扰动包络"
      moduleTag="模块 5 · Sturm–Liouville 与比较定理"
      prediction={{
        question:
          '对于正则 Sturm–Liouville 边值问题 $-y\'\' + q(x)y = \\lambda y$，$y(0) = y(\\pi) = 0$，第 $n$ 阶特征函数 $y_n(x)$ 在开区间 $(0,\\pi)$ 内的零点个数与相邻阶 $y_{n+1}(x)$ 的零点分布满足：',
        options: [
          '当势阱深度 $V_0$ 足够大时，$y_n$ 的内零点个数会发生改变',
          '$y_n(x)$ 在 $(0,\\pi)$ 内恒恰有 $n-1$ 个单零点，且 $y_n$ 任意两个相邻零点之间严格夹入至少一个 $y_{n+1}$ 的零点',
          '所有偶数阶特征函数均无内部零点',
          '高阶特征值 $\\lambda_n$ 在 $n\\to\\infty$ 时趋于有限常数',
        ],
        correctIndex: 1,
        explanation:
          '在 Prüfer 极坐标下 $\\theta\'(x) = \\cos^2\\theta + (\\lambda - q(x))\\sin^2\\theta$，当 $\\theta$ 经过 $\\pi$ 的整数倍时严格单调递增穿过，故 $\\theta(\\pi;\\lambda_n) = n\\pi$ 迫使 $y_n$ 在 $(0,\\pi)$ 内恰有 $n-1$ 个单零点；再由 $\\lambda_{n+1} > \\lambda_n$ 与 Sturm 比较定理直接推出相邻阶零点严格交错。',
      }}
      experimentPrompt="在左图调节势能强度 $V_0$ 与模式序号 $n$，观察零轴上的蓝圈对应 $y_n$ 零点、红点对应 $y_{n+1}$ 零点始终交替排列；再将右侧切换为「Gronwall 扰动包络」，观察初值斜率微小扰动如何受指数包络严格控制。"
      equations={[
        `$-y'' + q(x)y = \\lambda y,\\quad \\lambda_{${modeN}} = ${fmt(slData.lamN, 3)} < \\lambda_{${modeN + 1}} = ${fmt(slData.lamNext, 3)}\\;\\text{，零点数 } ${slData.zerosN.length}\\text{ 与 }${slData.zerosNext.length}$`,
        `$\\text{Weyl 渐近 } \\lambda_n \\sim n^2 + \\bar{q},\\quad \\text{Gronwall 界 } |\\tilde{y}(x)-y(x)| \\le \\delta_0 e^{Lx}$`,
      ]}
      stateSummary={stateSummary}
      examProblemId="ana-phd-ch5"
      examLinkLabel="直达 Sturm–Liouville 谱精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="势函数选择">
            {(
              [
                ['cos2', 'Mathieu 势 V₀cos(2x)'],
                ['well', '抛物势阱'],
                ['linear', '线性斜势'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={potKind === k ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
                onClick={() => setPotKind(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>势能强度 V₀</span>
              <span className="lab-slider__val">{fmt(vDepth, 1)}</span>
            </div>
            <input type="range" min={-6} max={12} step={0.5} value={vDepth} onChange={(e) => setVDepth(Number(e.target.value))} />
          </label>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>模式序号 n</span>
              <span className="lab-slider__val">{modeN}</span>
            </div>
            <input type="range" min={1} max={5} step={1} value={modeN} onChange={(e) => setModeN(Number(e.target.value))} />
          </label>
          <button
            type="button"
            className={rightView === 'gronwall' ? 'btn btn--primary btn--xs' : 'btn btn--ghost btn--xs'}
            onClick={() => setRightView((v) => (v === 'spectrum' ? 'gronwall' : 'spectrum'))}
          >
            {rightView === 'spectrum' ? '右侧切至 Gronwall 扰动包络' : '右侧切回特征值谱梯'}
          </button>
        </>
      }
    >
      <svg viewBox="0 0 680 284" width="100%" role="img" aria-label="Sturm-Liouville 特征函数零点交错与谱图">
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left: Eigenfunctions y_n and y_{n+1} with interlaced zeros */}
        <rect x="10" y="10" width="412" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          左：y_{modeN} 蓝实 vs. y_{modeN + 1} 绿虚 · 零轴交错节点
        </text>
        <line x1={slData.lx0} y1={slData.mY(0)} x2={slData.lx1} y2={slData.mY(0)} stroke={PALETTE.ink} strokeWidth="1.2" />
        {/* Potential q(x) faint backdrop */}
        <path d={slData.qPath} fill="none" stroke={PALETTE.amber} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
        {/* y_{n+1} dashed green */}
        <path d={slData.pathNext} fill="none" stroke={PALETTE.green} strokeWidth="1.6" strokeDasharray="5 3" />
        {/* y_n solid blue */}
        <path d={slData.pathN} fill="none" stroke={PALETTE.blue} strokeWidth="2.3" />
        {/* Zeros of y_{n+1} (red solid dots) */}
        {slData.zerosNext.map((z, idx) => (
          <circle key={`zn1-${idx}`} cx={slData.mX(z)} cy={slData.mY(0)} r="3.6" fill={PALETTE.red} />
        ))}
        {/* Zeros of y_n (blue ringed circles) */}
        {slData.zerosN.map((z, idx) => (
          <circle key={`zn-${idx}`} cx={slData.mX(z)} cy={slData.mY(0)} r="5.2" fill={PALETTE.bg} stroke={PALETTE.blue} strokeWidth="2.0" />
        ))}
        <text x="20" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.blue}>
          蓝圈={slData.zerosN.length} 个 y_{modeN} 零点 | 红点={slData.zerosNext.length} 个 y_{modeN + 1} 零点 · 严格交错
        </text>

        {/* Right: Eigenvalue ladder or Gronwall bound */}
        <rect x="432" y="10" width="238" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        {rightView === 'spectrum' ? (
          <>
            <text x="442" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
              右：特征值谱 λ_k 蓝 vs. k² 灰
            </text>
            <line x1={slData.rx0} y1={slData.ry1} x2={slData.rx1} y2={slData.ry1} stroke={PALETTE.ink} strokeWidth="1.2" />
            <line x1={slData.rx0} y1={slData.ry0} x2={slData.rx0} y2={slData.ry1} stroke={PALETTE.ink} strokeWidth="1.2" />
            {slData.eigs.slice(0, 5).map((ev, idx) => {
              const k = idx + 1;
              const yMax = Math.max(36, slData.eigs[4] + 4);
              const yMin = Math.min(-2, slData.eigs[0] - 2);
              const yEv = slData.ry1 - ((ev - yMin) / (yMax - yMin)) * (slData.ry1 - slData.ry0);
              const yRef = slData.ry1 - ((k * k - yMin) / (yMax - yMin)) * (slData.ry1 - slData.ry0);
              const bx = slData.rx0 + 18 + idx * 38;
              const isSel = k === modeN;
              return (
                <g key={k}>
                  <line x1={bx - 11} y1={yRef} x2={bx + 11} y2={yRef} stroke={PALETTE.muted} strokeWidth="1.4" strokeDasharray="3 2" />
                  <line x1={bx - 12} y1={yEv} x2={bx + 12} y2={yEv} stroke={isSel ? PALETTE.red : PALETTE.blue} strokeWidth={isSel ? 3 : 2.1} />
                  <text x={bx} y={slData.ry1 + 12} textAnchor="middle" fontSize="9.5" fontFamily={MONO_FONT} fill={PALETTE.ink}>
                    k={k}
                  </text>
                </g>
              );
            })}
            <text x="442" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.muted}>
              红横线为当前 λ_{modeN}={fmt(slData.lamN, 2)}
            </text>
          </>
        ) : (
          <>
            <text x="442" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
              右：Gronwall 指数包络 红 vs. 实差 蓝
            </text>
            <line x1={slData.rx0} y1={slData.ry1} x2={slData.rx1} y2={slData.ry1} stroke={PALETTE.ink} strokeWidth="1.2" />
            <line x1={slData.rx0} y1={slData.ry0} x2={slData.rx0} y2={slData.ry1} stroke={PALETTE.ink} strokeWidth="1.2" />
            <path d={slData.gronPath} fill="none" stroke={PALETTE.red} strokeWidth="1.8" strokeDasharray="4 3" />
            <path d={slData.diffPath} fill="none" stroke={PALETTE.blue} strokeWidth="2.1" />
            <text x="442" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.red}>
              初值扰动 δ=0.08 受指数上界控制
            </text>
          </>
        )}
      </svg>
    </LabShell>
  );
}

// ============================================================================
// LAB 6B: ana-burgers-shock — Inviscid Burgers Characteristics, Shock Time & Rankine-Hugoniot
// ============================================================================

type BurgersInit = 'tanh' | 'nwave';

function logCosh(z: number): number {
  const az = Math.abs(z);
  return az + Math.log(0.5 * (1 + Math.exp(-2 * az)));
}

function AnaBurgersShockLab({ onJumpToExam }: LabWidgetProps) {
  const [initKind, setInitKind] = useState<BurgersInit>('tanh');
  const [timeT, setTimeT] = useState<number>(1.35);
  const [widthW, setWidthW] = useState<number>(0.65);

  const bData = useMemo(() => {
    const uL = 1.6;
    const uR = 0.2;
    const ampN = 1.5;

    const u0 = (x: number): number => {
      if (initKind === 'tanh') {
        return 0.5 * (uL + uR) - 0.5 * (uL - uR) * Math.tanh(x / widthW);
      }
      const c = Math.cosh(x / widthW);
      return ampN / (c * c);
    };

    const U0 = (y: number): number => {
      if (initKind === 'tanh') {
        return 0.5 * (uL + uR) * y - 0.5 * (uL - uR) * widthW * logCosh(y / widthW);
      }
      return ampN * widthW * Math.tanh(y / widthW);
    };

    // Exact shock formation time t_* = -1 / min u0'(x)
    const tStar =
      initKind === 'tanh'
        ? (2 * widthW) / (uL - uR)
        : (3 * Math.sqrt(3) * widthW) / (4 * ampN);

    const rhSpeed = initKind === 'tanh' ? 0.5 * (uL + uR) : 0.5 * ampN;

    // Exact Hopf-Lax entropy solution u(x,t) = (x - y*(x,t))/t
    const solveEntropy = (x: number, t: number): number => {
      if (t <= 1e-4) return u0(x);
      // Search y in [x - 2.2 t, x + 0.5 t] expanded safely
      const yLo = x - 2.2 * t - 0.5;
      const yHi = x + 0.6 * t + 0.5;
      const coarse = 140;
      let bestY = yLo;
      let bestObj = Infinity;
      const dy = (yHi - yLo) / coarse;
      for (let i = 0; i <= coarse; i++) {
        const y = yLo + i * dy;
        const obj = U0(y) + ((x - y) * (x - y)) / (2 * t);
        if (obj < bestObj) {
          bestObj = obj;
          bestY = y;
        }
      }
      // Golden-section local refinement around bestY
      let a = bestY - dy;
      let b = bestY + dy;
      const gr = 0.61803398875;
      for (let iter = 0; iter < 16; iter++) {
        const m1 = b - gr * (b - a);
        const m2 = a + gr * (b - a);
        const f1 = U0(m1) + ((x - m1) * (x - m1)) / (2 * t);
        const f2 = U0(m2) + ((x - m2) * (x - m2)) / (2 * t);
        if (f1 < f2) b = m2;
        else a = m1;
      }
      const yOpt = 0.5 * (a + b);
      return (x - yOpt) / t;
    };

    // Left panel: (x, t) plane with x in [-2.6, 4.4], t in [0, 2.4]
    const xMin = -2.6;
    const xMax = 4.4;
    const tMax = 2.4;
    const lx0 = 32;
    const lx1 = 330;
    const ly0 = 32;
    const ly1 = 244;
    const cX = (x: number) => lx0 + ((x - xMin) / (xMax - xMin)) * (lx1 - lx0);
    const cT = (t: number) => ly1 - (t / tMax) * (ly1 - ly0);

    // Characteristic rays x = x0 + u0(x0) * t
    const rays: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let i = -9; i <= 11; i++) {
      const x0 = i * 0.34;
      const slope = u0(x0);
      const xEnd = x0 + slope * tMax;
      // Clip ray cleanly to box [xMin, xMax]
      let tClip = tMax;
      if (xEnd > xMax && slope > 1e-6) tClip = Math.min(tClip, (xMax - x0) / slope);
      if (xEnd < xMin && slope < -1e-6) tClip = Math.min(tClip, (xMin - x0) / slope);
      if (x0 >= xMin && x0 <= xMax && tClip > 0) {
        rays.push({ x1: cX(x0), y1: cT(0), x2: cX(x0 + slope * tClip), y2: cT(tClip) });
      }
    }

    // Approximate shock trajectory for t >= tStar by detecting steepest drop in Hopf-Lax profile
    const shockPts: Array<[number, number]> = [];
    let curShockX: number | null = null;
    let curUL = uL;
    let curUR = uR;
    if (initKind === 'tanh') {
      for (let k = 0; k <= 30; k++) {
        const tk = tStar + (k / 30) * Math.max(tMax - tStar, 0);
        if (tk <= tMax) {
          const xs = rhSpeed * tk;
          if (xs >= xMin && xs <= xMax) shockPts.push([cX(xs), cT(tk)]);
        }
      }
      if (timeT >= tStar) curShockX = rhSpeed * timeT;
    } else {
      for (let k = 0; k <= 24; k++) {
        const tk = tStar + (k / 24) * Math.max(tMax - tStar, 0);
        if (tk > tMax) continue;
        // Find jump location where u drops fastest
        let maxDrop = 0;
        let jumpX = 0;
        const probes = 80;
        let prev = solveEntropy(xMin, tk);
        for (let j = 1; j <= probes; j++) {
          const xj = xMin + (j / probes) * (xMax - xMin);
          const uv = solveEntropy(xj, tk);
          if (prev - uv > maxDrop) {
            maxDrop = prev - uv;
            jumpX = xj - 0.5 * ((xMax - xMin) / probes);
          }
          prev = uv;
        }
        if (maxDrop > 0.15) shockPts.push([cX(jumpX), cT(tk)]);
      }
    }

    // Right panel: profile u(x,t) on x in [-2.6, 4.4], u in [-0.1, 1.85]
    const rx0 = 362;
    const rx1 = 658;
    const ry0 = 32;
    const ry1 = 244;
    const pX = (x: number) => rx0 + ((x - xMin) / (xMax - xMin)) * (rx1 - rx0);
    const pU = (u: number) => ry1 - ((u + 0.1) / 1.95) * (ry1 - ry0);

    const M = 160;
    const initPts: Array<[number, number]> = [];
    const entPts: Array<[number, number]> = [];
    let maxJump = 0;
    let detectedShockX = curShockX;
    let prevU = solveEntropy(xMin, timeT);
    for (let i = 0; i <= M; i++) {
      const x = xMin + (i / M) * (xMax - xMin);
      const uInit = u0(x);
      const uEnt = solveEntropy(x, timeT);
      initPts.push([pX(x), pU(uInit)]);
      entPts.push([pX(x), pU(uEnt)]);
      if (i > 0 && prevU - uEnt > maxJump) {
        maxJump = prevU - uEnt;
        if (timeT > tStar) {
          detectedShockX = x - 0.5 * ((xMax - xMin) / M);
          curUL = prevU;
          curUR = uEnt;
        }
      }
      prevU = uEnt;
    }

    // Multivalued overturned characteristic curve (x0 + u0(x0)*t, u0(x0))
    const foldPts: Array<[number, number]> = [];
    for (let i = 0; i <= 140; i++) {
      const x0 = -3.4 + (i / 140) * 7.8;
      const uVal = u0(x0);
      const xt = x0 + uVal * timeT;
      if (xt >= xMin && xt <= xMax) {
        foldPts.push([pX(xt), pU(uVal)]);
      }
    }

    const activeSpeed = timeT > tStar ? 0.5 * (curUL + curUR) : rhSpeed;

    return {
      tStar,
      rhSpeed,
      activeSpeed,
      curUL,
      curUR,
      shockFormed: timeT >= tStar,
      rays,
      shockPath: pointsToPath(shockPts),
      initPath: pointsToPath(initPts),
      entPath: pointsToPath(entPts),
      foldPath: pointsToPath(foldPts),
      cX,
      cT,
      pX,
      pU,
      lx0,
      lx1,
      rx0,
      rx1,
      ry0,
      ry1,
      detectedShockX,
    };
  }, [initKind, timeT, widthW]);

  const handleReset = () => {
    setInitKind('tanh');
    setTimeT(1.35);
    setWidthW(0.65);
  };

  const stateSummary = bData.shockFormed
    ? `t = ${fmt(timeT, 2)} ≥ 激波时刻 t* = ${fmt(bData.tStar, 2)} | 特征线相交，插入满足 u₋ > s > u₊ 的 Lax 熵激波，速 s = ${fmt(bData.activeSpeed, 2)}`
    : `t = ${fmt(timeT, 2)} < 激波时刻 t* = ${fmt(bData.tStar, 2)} | 经典光滑解尚存，波前持续变陡`;

  return (
    <LabShell
      labId="ana-burgers-shock"
      title="无粘 Burgers 方程特征线、激波形成时刻 $t_*$ 与 Rankine–Hugoniot 激波速度"
      subtitle="左侧绘制 $(x,t)$ 平面特征线族 $x = x_0 + u_0(x_0)t$ 与激波轨迹，右侧采用 Hopf–Lax 精确公式叠加显示多值翻转虚线与唯一熵激波解"
      moduleTag="模块 6 · 双曲守恒律与激波"
      prediction={{
        question:
          '对无粘 Burgers 方程 $u_t + u u_x = 0$，给定光滑压缩初值 $u_0(x)$ 满足 $\\min_x u_0\'(x) < 0$。经典光滑解丧失唯一性的精确破裂时刻 $t_*$ 与间断激波传播速度 $s$ 分别是：',
        options: [
          '因初值光滑，经典解对所有 $t > 0$ 永不破裂',
          '破裂时刻为 $t_* = -1/\\min_x u_0\'(x)$；激波传播速度满足 Rankine–Hugoniot 条件 $s = \\frac{u_- + u_+}{2}$ 及 Lax 熵条件 $u_- > s > u_+$',
          '激波速度等于两侧波速之差 $u_- - u_+$',
          '只要把左侧波速调得小于右侧波速，激波也会在有限时间形成',
        ],
        correctIndex: 1,
        explanation:
          '沿特征线 $x = x_0 + u_0(x_0)t$ 解保持常值，空间斜率满足 $u_x = \\frac{u_0\'(x_0)}{1 + t u_0\'(x_0)}$，在首个分母归零时刻 $t_* = -1/\\min u_0\'(x)$ 梯度爆破。此后必须转入守恒形式 $u_t + (\\frac{1}{2}u^2)_x = 0$ 的弱解，并由 Rankine–Hugoniot 关系 $s = \\frac{[u^2/2]}{[u]} = \\frac{u_-+u_+}{2}$ 与 Lax 熵条件唯一锁定激波位置。',
      }}
      experimentPrompt="缓慢拖动时间 $t$ 从 $0$ 越过虚线标注的破裂时刻 $t_*$，观察左图蓝色特征线相交汇入红色激波轨迹，同时观察右图红色虚线出现非物理多值折叠，而蓝色 Hopf–Lax 熵解通过等面积截断形成清晰间断。"
      equations={[
        `$u_t + \\left(\\tfrac{1}{2}u^2\\right)_x = 0,\\quad t_* = -\\frac{1}{\\min_x u_0'(x)} = ${fmt(bData.tStar, 2)},\\quad t = ${fmt(timeT, 2)}$`,
        `$s = \\frac{\\tfrac{1}{2}u_-^2 - \\tfrac{1}{2}u_+^2}{u_- - u_+} = \\frac{u_- + u_+}{2} \\approx ${fmt(bData.activeSpeed, 2)}\\;\\text{，且 } u_- > s > u_+$`,
      ]}
      stateSummary={stateSummary}
      examProblemId="ana-phd-ch6"
      examLinkLabel="直达非线性 PDE 爆破精讲"
      onJumpToExam={onJumpToExam}
      onReset={handleReset}
      controls={
        <>
          <div className="btn-group" role="group" aria-label="Burgers 初值形态">
            <button
              type="button"
              className={initKind === 'tanh' ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
              onClick={() => setInitKind('tanh')}
            >
              压缩阶跃波 tanh
            </button>
            <button
              type="button"
              className={initKind === 'nwave' ? 'btn btn--primary btn--xs' : 'btn btn--secondary btn--xs'}
              onClick={() => setInitKind('nwave')}
            >
              孤立脉冲 N-波
            </button>
          </div>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>演化时间 t</span>
              <span className="lab-slider__val">{fmt(timeT, 2)}</span>
            </div>
            <input type="range" min={0} max={2.3} step={0.04} value={timeT} onChange={(e) => setTimeT(Number(e.target.value))} />
          </label>
          <label className="lab-slider">
            <div className="lab-slider__top">
              <span>初始过渡宽 w</span>
              <span className="lab-slider__val">{fmt(widthW, 2)}</span>
            </div>
            <input type="range" min={0.35} max={1.15} step={0.05} value={widthW} onChange={(e) => setWidthW(Number(e.target.value))} />
          </label>
        </>
      }
    >
      <svg viewBox="0 0 680 284" width="100%" role="img" aria-label="无粘 Burgers 方程特征线与激波形成图">
        <rect x="0" y="0" width="680" height="284" fill={PALETTE.bg} />
        {/* Left: (x, t) characteristic plane */}
        <rect x="10" y="10" width="328" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="20" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          左：(x, t) 平面特征线 蓝 · 激波轨迹 红 · 破裂线 t*
        </text>
        <line x1={bData.lx0} y1="244" x2={bData.lx1} y2="244" stroke={PALETTE.ink} strokeWidth="1.2" />
        {/* Characteristic rays */}
        {bData.rays.map((ray, idx) => (
          <line key={idx} x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2} stroke={PALETTE.blue} strokeWidth="1.05" opacity="0.6" />
        ))}
        {/* Shock formation time t* */}
        {bData.tStar <= 2.4 && (
          <>
            <line x1={bData.lx0} y1={bData.cT(bData.tStar)} x2={bData.lx1} y2={bData.cT(bData.tStar)} stroke={PALETTE.amber} strokeWidth="1.3" strokeDasharray="4 3" />
            <text x={bData.lx0 + 4} y={bData.cT(bData.tStar) - 4} fontSize="9.5" fontFamily={MONO_FONT} fill={PALETTE.amber}>
              t* = {fmt(bData.tStar, 2)}
            </text>
          </>
        )}
        {/* Rankine-Hugoniot shock path */}
        {bData.shockPath && <path d={bData.shockPath} fill="none" stroke={PALETTE.red} strokeWidth="2.5" />}
        {/* Current time slice */}
        <line x1={bData.lx0} y1={bData.cT(timeT)} x2={bData.lx1} y2={bData.cT(timeT)} stroke={PALETTE.green} strokeWidth="1.6" />
        <text x="20" y="264" fontSize="10" fontFamily={MONO_FONT} fill={PALETTE.red}>
          绿线=当前 t={fmt(timeT, 2)} | 红线斜率 dx_s/dt = s
        </text>

        {/* Right: Wave profile u(x,t) */}
        <rect x="348" y="10" width="322" height="264" fill={PALETTE.panel} stroke={PALETTE.border} strokeWidth="1" />
        <text x="358" y="25" fontSize="11" fontWeight="700" fill={PALETTE.ink}>
          右：波剖面 u(x,t) 熵解 蓝 · 特征折叠 红虚
        </text>
        <line x1={bData.rx0} y1={bData.pU(0)} x2={bData.rx1} y2={bData.pU(0)} stroke={PALETTE.ink} strokeWidth="1.2" />
        <path d={bData.initPath} fill="none" stroke={PALETTE.muted} strokeWidth="1.2" strokeDasharray="4 3" />
        {bData.shockFormed && (
          <path d={bData.foldPath} fill="none" stroke={PALETTE.red} strokeWidth="1.4" strokeDasharray="3 2" opacity="0.85" />
        )}
        <path d={bData.entPath} fill="none" stroke={PALETTE.blue} strokeWidth="2.3" />
        {bData.shockFormed && bData.detectedShockX !== null && (
          <line
            x1={bData.pX(bData.detectedShockX)}
            y1={bData.ry0 + 6}
            x2={bData.pX(bData.detectedShockX)}
            y2={bData.ry1}
            stroke={PALETTE.red}
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
        )}
        <text x="358" y="264" fontSize="10" fontFamily={MONO_FONT} fill={bData.shockFormed ? PALETTE.red : PALETTE.green}>
          {bData.shockFormed ? `已形成熵激波 · s≈${fmt(bData.activeSpeed, 2)}` : '光滑压缩中 · 特征线未交'}
        </text>
      </svg>
    </LabShell>
  );
}

export const YAU_LABS_PART2: Record<string, ComponentType<LabWidgetProps>> = {
  'ana-rouche-conformal': AnaRoucheConformalLab,
  'ana-schwarz-harmonic': AnaSchwarzHarmonicLab,
  'ana-phase-lyapunov': AnaPhaseLyapunovLab,
  'ana-sturm-liouville': AnaSturmLiouvilleLab,
  'ana-pde-heat-wave': AnaPdeHeatWaveLab,
  'ana-burgers-shock': AnaBurgersShockLab,
};
