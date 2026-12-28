import { useCallback, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import type * as ThreeNS from 'three';
import {
  ThreeViewport,
  addCoordinateAxes3D,
  buildParametricSurface,
  hslToRgb01,
  makeSpriteLabel,
  viridisRgb01,
} from './ThreeViewport';
import type { ThreeModule } from './ThreeViewport';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function fmt(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return '∞';
  return (Math.abs(v) < 1e-9 ? 0 : v).toFixed(digits);
}

/** Abramowitz & Stegun 7.1.26 error function approximation (max error < 1.5e-7). */
function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    t *
    (0.254829592 +
      t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return sign * (1 - poly * Math.exp(-ax * ax));
}

/** Exact roots of depressed cubic z^3 + c*z + q = 0 for real c >= 0, q > 0 via Cardano formula. */
function solveDepressedCubic(c: number, q: number): Array<{ re: number; im: number }> {
  const halfQ = q * 0.5;
  const disc = halfQ * halfQ + (c / 3) * (c / 3) * (c / 3);
  const sqrtD = Math.sqrt(Math.max(0, disc));
  const u = Math.cbrt(-halfQ + sqrtD);
  const v = Math.cbrt(-halfQ - sqrtD);
  const r1 = u + v;
  const rePair = -0.5 * r1;
  const imPair = (Math.sqrt(3) * 0.5) * (u - v);
  return [
    { re: r1, im: 0 },
    { re: rePair, im: imPair },
    { re: rePair, im: -imPair },
  ];
}

/* ============================================================================
 * 1. ana-rouche-conformal — 3D Complex Modular Surface with HSL Domain Coloring
 * ========================================================================== */
type ComplexPreset = 'rouche' | 'meromorphic' | 'mobius';

function evalComplexPreset(
  preset: ComplexPreset,
  param: number,
  x: number,
  y: number,
): { fr: number; fi: number } {
  if (preset === 'rouche') {
    // f(z) = z^3 + c z + 0.6
    const x2 = x * x;
    const y2 = y * y;
    const fr = x * (x2 - 3 * y2) + param * x + 0.6;
    const fi = y * (3 * x2 - y2) + param * y;
    return { fr, fi };
  }
  if (preset === 'meromorphic') {
    // f(z) = (z^2 - 1) / (z - i * param), default param = 0.5
    const nr = x * x - y * y - 1;
    const ni = 2 * x * y;
    const dr = x;
    const di = y - param;
    const denom = dr * dr + di * di + 1e-6;
    return {
      fr: (nr * dr + ni * di) / denom,
      fi: (ni * dr - nr * di) / denom,
    };
  }
  // Mobius disk automorphism phi_a(z) = (z - a) / (1 - a z), real a in (-0.85, 0.85)
  const nr = x - param;
  const ni = y;
  const dr = 1 - param * x;
  const di = -param * y;
  const denom = dr * dr + di * di + 1e-6;
  return {
    fr: (nr * dr + ni * di) / denom,
    fi: (ni * dr - nr * di) / denom,
  };
}

function modularHeight(mag: number): number {
  const raw = Math.log(1 + mag);
  if (raw <= 2.15) return raw;
  return 2.15 + 0.6 * Math.tanh((raw - 2.15) / 0.6);
}

function RoucheConformal3DScene() {
  const [preset, setPreset] = useState<ComplexPreset>('rouche');
  const [roucheC, setRoucheC] = useState(1.85);
  const [poleY, setPoleY] = useState(0.5);
  const [mobiusA, setMobiusA] = useState(0.55);

  const activeParam = preset === 'rouche' ? roucheC : preset === 'meromorphic' ? poleY : mobiusA;

  const { zeros, poles, zerosInDisk } = useMemo(() => {
    if (preset === 'rouche') {
      const roots = solveDepressedCubic(roucheC, 0.6);
      const inside = roots.filter((r) => Math.hypot(r.re, r.im) < 1).length;
      return { zeros: roots, poles: [] as Array<{ re: number; im: number }>, zerosInDisk: inside };
    }
    if (preset === 'meromorphic') {
      return {
        zeros: [
          { re: 1, im: 0 },
          { re: -1, im: 0 },
        ],
        poles: [{ re: 0, im: poleY }],
        zerosInDisk: 0,
      };
    }
    const poleList = Math.abs(mobiusA) > 0.05 ? [{ re: 1 / mobiusA, im: 0 }] : [];
    return {
      zeros: [{ re: mobiusA, im: 0 }],
      poles: poleList,
      zerosInDisk: 1,
    };
  }, [preset, roucheC, poleY, mobiusA]);

  const buildScene = useCallback(
    (THREE: ThreeModule, scene: ThreeNS.Scene) => {
      const S = 1.25; // world units per complex unit
      const domMax = 1.85;
      const cylHeight = 2.75;

      addCoordinateAxes3D(THREE, scene, 2.65, ['Re z', 'ln(1+|f|)', 'Im z'], true);

      // Base complex plane grid
      const grid = new THREE.GridHelper(domMax * 2 * S, 16, 0x3a4d6d, 0x222d42);
      grid.position.y = -0.005;
      scene.add(grid);

      // 3D modular surface z = ln(1 + |f(x+iy)|) with HSL phase coloring
      const surfGeo = buildParametricSurface(THREE, 92, 92, (u, v) => {
        const zx = (u * 2 - 1) * domMax;
        const zy = (v * 2 - 1) * domMax;
        const { fr, fi } = evalComplexPreset(preset, activeParam, zx, zy);
        const mag = Math.hypot(fr, fi);
        const h = modularHeight(mag);
        const arg = Math.atan2(fi, fr);
        const hue = ((arg / (2 * Math.PI)) % 1 + 1) % 1;
        const [r, g, b] = hslToRgb01(hue, 0.82, 0.54);
        return { x: zx * S, y: h, z: zy * S, r, g, b };
      });
      const surfMat = new THREE.MeshPhongMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        shininess: 70,
        specular: new THREE.Color(0x2e3b52),
      });
      scene.add(new THREE.Mesh(surfGeo, surfMat));

      // Translucent unit-circle cylinder |z| = 1
      const cylGeo = new THREE.CylinderGeometry(S, S, cylHeight, 72, 1, true);
      const cylMat = new THREE.MeshBasicMaterial({
        color: 0x7bc2ff,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const cylMesh = new THREE.Mesh(cylGeo, cylMat);
      cylMesh.position.y = cylHeight * 0.5;
      scene.add(cylMesh);

      // Unit circle base ring |z| = 1 on y = 0
      const baseRing = new THREE.Mesh(
        new THREE.TorusGeometry(S, 0.022, 10, 96),
        new THREE.MeshBasicMaterial({ color: 0xf4c553 }),
      );
      baseRing.rotation.x = Math.PI / 2;
      scene.add(baseRing);

      const unitLbl = makeSpriteLabel(THREE, '|z| = 1', '#FFE08A', 0.4);
      unitLbl.position.set(S + 0.36, 0.2, 0);
      scene.add(unitLbl);

      // Curve on surface directly above unit circle |z| = 1
      const circlePts: ThreeNS.Vector3[] = [];
      const steps = 128;
      for (let i = 0; i <= steps; i++) {
        const th = (i / steps) * Math.PI * 2;
        const cx = Math.cos(th);
        const cy = Math.sin(th);
        const { fr, fi } = evalComplexPreset(preset, activeParam, cx, cy);
        const h = modularHeight(Math.hypot(fr, fi));
        circlePts.push(new THREE.Vector3(cx * S, h + 0.02, cy * S));
      }
      const circleCurve = new THREE.CatmullRomCurve3(circlePts, true);
      scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(circleCurve, 128, 0.026, 8, true),
          new THREE.MeshBasicMaterial({ color: 0xffe484 }),
        ),
      );

      // Zero markers (rainbow funnel bottoms)
      const animatedMarkers: ThreeNS.Mesh[] = [];
      zeros.forEach((zPt) => {
        if (Math.abs(zPt.re) > domMax + 0.1 || Math.abs(zPt.im) > domMax + 0.1) return;
        const inside = Math.hypot(zPt.re, zPt.im) < 1;
        const color = inside ? 0x52f2b8 : 0xff9e75;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 18, 18),
          new THREE.MeshBasicMaterial({ color }),
        );
        orb.position.set(zPt.re * S, 0.08, zPt.im * S);
        scene.add(orb);
        animatedMarkers.push(orb);

        const pinGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(zPt.re * S, 0, zPt.im * S),
          new THREE.Vector3(zPt.re * S, 1.35, zPt.im * S),
        ]);
        scene.add(
          new THREE.Line(
            pinGeo,
            new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.72 }),
          ),
        );
      });

      // Pole markers (volcano summits)
      poles.forEach((pPt) => {
        if (Math.abs(pPt.re) > domMax + 0.1 || Math.abs(pPt.im) > domMax + 0.1) return;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 18, 18),
          new THREE.MeshBasicMaterial({ color: 0xff5a5f }),
        );
        orb.position.set(pPt.re * S, 2.78, pPt.im * S);
        scene.add(orb);
        animatedMarkers.push(orb);

        const pLbl = makeSpriteLabel(THREE, '极点 ∞', '#FF9A9E', 0.38);
        pLbl.position.set(pPt.re * S, 3.12, pPt.im * S);
        scene.add(pLbl);
      });

      // Orbiting tracer dot along |z| = 1 showing phase & modulus variation
      const tracer = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      );
      scene.add(tracer);

      return {
        onFrame: (elapsed: number) => {
          const th = elapsed * 0.75;
          const cx = Math.cos(th);
          const cy = Math.sin(th);
          const { fr, fi } = evalComplexPreset(preset, activeParam, cx, cy);
          const h = modularHeight(Math.hypot(fr, fi));
          tracer.position.set(cx * S, h + 0.03, cy * S);

          const pulse = 1 + 0.16 * Math.sin(elapsed * 3.4);
          for (const m of animatedMarkers) {
            m.scale.setScalar(pulse);
          }
        },
      };
    },
    [preset, activeParam, zeros, poles],
  );

  const badgeText =
    preset === 'rouche'
      ? `3D 复模面 · f(z)=z³+${fmt(roucheC, 2)}z+0.6 · 单位圆盘内零点数 = ${zerosInDisk}`
      : preset === 'meromorphic'
        ? `3D 亚纯模面 · (z²-1)/(z-${fmt(poleY, 2)}i) · 零点彩虹漏斗与极点火山峰`
        : `3D Möbius 圆盘自同构 · a = ${fmt(mobiusA, 2)} · 单位圆周恒高 ln 2 ≈ 0.69`;

  return (
    <div className="three-lab-block">
      <ThreeViewport
        buildScene={buildScene}
        rebuildKey={`complex-${preset}-${activeParam.toFixed(2)}`}
        height={365}
        cameraPos={[4.3, 3.6, 4.5]}
        cameraTarget={[0, 0.85, 0]}
        backdrop="space"
        badge={badgeText}
        ariaLabel="三维复函数模面与 HSL 相位着色交互图解，展示 Rouché 零点穿越、亚纯极点峰与 Möbius 圆盘自同构"
      />
      <div className="three-lab-controls">
        <div className="three-pill-row" role="tablist" aria-label="选择复函数预设">
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'rouche'}
            className={preset === 'rouche' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setPreset('rouche')}
          >
            Rouché 同伦 z³ + c z + 0.6
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'meromorphic'}
            className={preset === 'meromorphic' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setPreset('meromorphic')}
          >
            亚纯函数 (z²-1)/(z-bi)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'mobius'}
            className={preset === 'mobius' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setPreset('mobius')}
          >
            Möbius 自同构 φₐ(z)
          </button>
        </div>

        {preset === 'rouche' && (
          <label className="three-slider">
            <span>
              同伦系数 c = <strong>{fmt(roucheC, 2)}</strong> · 穿越临界 c = 0.64 · Rouché 严格判据 c &gt; 1.60
            </span>
            <input
              type="range"
              min={0}
              max={2.8}
              step={0.04}
              value={roucheC}
              onChange={(e) => setRoucheC(parseFloat(e.target.value))}
            />
          </label>
        )}

        {preset === 'meromorphic' && (
          <label className="three-slider">
            <span>
              极点虚部位置 b = <strong>{fmt(poleY, 2)}</strong> · 零点位于 ±1，极点位于 i·{fmt(poleY, 2)}
            </span>
            <input
              type="range"
              min={0.1}
              max={1.15}
              step={0.05}
              value={poleY}
              onChange={(e) => setPoleY(parseFloat(e.target.value))}
            />
          </label>
        )}

        {preset === 'mobius' && (
          <label className="three-slider">
            <span>
              圆盘内零点位置 a = <strong>{fmt(mobiusA, 2)}</strong> · 反射极点位于 1/a ={' '}
              <strong>{Math.abs(mobiusA) > 0.05 ? fmt(1 / mobiusA, 2) : '∞'}</strong>
            </span>
            <input
              type="range"
              min={-0.82}
              max={0.82}
              step={0.02}
              value={mobiusA}
              onChange={(e) => setMobiusA(parseFloat(e.target.value))}
            />
          </label>
        )}

        <span className="three-metric num">
          {preset === 'rouche'
            ? `盘内零点 ${zerosInDisk} 个 · 盘外 ${3 - zerosInDisk} 个`
            : preset === 'meromorphic'
              ? '零点相位逆时针增 2π · 极点顺时针减 2π'
              : '|φₐ(e^{iθ})| ≡ 1 · 高度恒定 ln 2'}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. ana-schwarz-harmonic — 3D Harmonic Dirichlet Surface over Unit Disk D
 * ========================================================================== */
type BoundaryPreset = 'trig' | 'step' | 'dipole';

interface FourierCoeffs {
  a0: number;
  ak: number[];
  bk: number[];
  gMin: number;
  gMax: number;
}

function evalBoundaryG(preset: BoundaryPreset, phi: number): number {
  if (preset === 'trig') {
    return Math.cos(2 * phi) + 0.65 * Math.sin(3 * phi);
  }
  if (preset === 'step') {
    return 1.15 * Math.tanh(5.5 * Math.sin(phi));
  }
  // Twin dipole peaks on opposite sides of the unit circle
  return (
    1.35 * Math.exp(-6.0 * (1 - Math.cos(phi - 0.55))) -
    1.2 * Math.exp(-6.0 * (1 - Math.cos(phi + 2.15)))
  );
}

function computeHarmonicCoeffs(preset: BoundaryPreset, maxK = 28): FourierCoeffs {
  const N = 256;
  const vals = new Float64Array(N);
  let gMin = Infinity;
  let gMax = -Infinity;
  for (let i = 0; i < N; i++) {
    const phi = (i / N) * Math.PI * 2;
    const v = evalBoundaryG(preset, phi);
    vals[i] = v;
    if (v < gMin) gMin = v;
    if (v > gMax) gMax = v;
  }

  let a0 = 0;
  for (let i = 0; i < N; i++) a0 += vals[i];
  a0 = (2 / N) * a0;

  const ak: number[] = [];
  const bk: number[] = [];
  for (let k = 1; k <= maxK; k++) {
    let ca = 0;
    let cb = 0;
    for (let i = 0; i < N; i++) {
      const ang = (k * i * Math.PI * 2) / N;
      ca += vals[i] * Math.cos(ang);
      cb += vals[i] * Math.sin(ang);
    }
    ak.push((2 / N) * ca);
    bk.push((2 / N) * cb);
  }
  return { a0, ak, bk, gMin, gMax };
}

function evalHarmonicU(coeffs: FourierCoeffs, r: number, theta: number): number {
  let sum = coeffs.a0 * 0.5;
  let rk = r;
  for (let k = 1; k <= coeffs.ak.length; k++) {
    sum += rk * (coeffs.ak[k - 1] * Math.cos(k * theta) + coeffs.bk[k - 1] * Math.sin(k * theta));
    rk *= r;
  }
  return sum;
}

function poissonKernel(r: number, delta: number): number {
  return (1 - r * r) / Math.max(1e-4, 1 - 2 * r * Math.cos(delta) + r * r);
}

function SchwarzHarmonic3DScene() {
  const [preset, setPreset] = useState<BoundaryPreset>('trig');
  const [radius, setRadius] = useState(0.62);
  const [angleDeg, setAngleDeg] = useState(50);

  const theta0 = (angleDeg * Math.PI) / 180;
  const coeffs = useMemo(() => computeHarmonicCoeffs(preset, 28), [preset]);
  const uVal = useMemo(() => evalHarmonicU(coeffs, radius, theta0), [coeffs, radius, theta0]);
  const peakKernel = (1 + radius) / Math.max(0.05, 1 - radius);

  const buildScene = useCallback(
    (THREE: ThreeModule, scene: ThreeNS.Scene) => {
      const R = 2.05;
      const yScale = 0.85;
      const basePlaneY = -1.35;
      const span = Math.max(0.2, coeffs.gMax - coeffs.gMin);

      addCoordinateAxes3D(THREE, scene, 2.55, ['Re z', 'u(r,θ)', 'Im z'], true);

      // Reference unit disk on base plane y = basePlaneY
      const baseDisk = new THREE.Mesh(
        new THREE.CircleGeometry(R, 72),
        new THREE.MeshBasicMaterial({
          color: 0x263854,
          transparent: true,
          opacity: 0.32,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      baseDisk.rotation.x = -Math.PI / 2;
      baseDisk.position.y = basePlaneY;
      scene.add(baseDisk);

      const baseRim = new THREE.Mesh(
        new THREE.TorusGeometry(R, 0.016, 8, 96),
        new THREE.MeshBasicMaterial({ color: 0x5c80b0 }),
      );
      baseRim.rotation.x = Math.PI / 2;
      baseRim.position.y = basePlaneY;
      scene.add(baseRim);

      // Exact 3D harmonic Dirichlet surface over the unit disk
      const surfGeo = buildParametricSurface(THREE, 40, 96, (u, v) => {
        const rr = 0.002 + u * 0.998;
        const th = v * Math.PI * 2;
        const val = evalHarmonicU(coeffs, rr, th);
        const normT = clamp((val - coeffs.gMin) / span, 0, 1);
        const [r, g, b] = viridisRgb01(normT);
        return {
          x: R * rr * Math.cos(th),
          y: val * yScale,
          z: R * rr * Math.sin(th),
          r,
          g,
          b,
        };
      });
      const surfMesh = new THREE.Mesh(
        surfGeo,
        new THREE.MeshPhongMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
          shininess: 75,
          transparent: true,
          opacity: 0.88,
        }),
      );
      scene.add(surfMesh);

      // Glowing boundary data curve g(theta) along |z| = 1
      const rimPts: ThreeNS.Vector3[] = [];
      for (let i = 0; i <= 128; i++) {
        const phi = (i / 128) * Math.PI * 2;
        const gv = evalHarmonicU(coeffs, 1, phi);
        rimPts.push(new THREE.Vector3(R * Math.cos(phi), gv * yScale, R * Math.sin(phi)));
      }
      const rimCurve = new THREE.CatmullRomCurve3(rimPts, true);
      scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(rimCurve, 128, 0.036, 8, true),
          new THREE.MeshBasicMaterial({ color: 0xffd260 }),
        ),
      );

      // Glowing elevated Poisson-kernel weight curtain + crest around base circle |z| = 1
      const kernelTopPts: ThreeNS.Vector3[] = [];
      const ribbonGeo = buildParametricSurface(THREE, 1, 128, (u, v) => {
        const phi = v * Math.PI * 2;
        const pk = poissonKernel(radius, theta0 - phi);
        // Smooth elevation proportional to Poisson weight concentration
        const h = 0.1 + 0.56 * Math.log(1 + 1.45 * pk);
        const y = basePlaneY + u * h;
        const hot = clamp(pk / Math.max(1.5, peakKernel), 0, 1);
        return {
          x: R * Math.cos(phi),
          y,
          z: R * Math.sin(phi),
          r: 0.25 + 0.75 * hot,
          g: 0.72 + 0.16 * (1 - hot),
          b: 1.0 - 0.65 * hot,
        };
      });
      scene.add(
        new THREE.Mesh(
          ribbonGeo,
          new THREE.MeshBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        ),
      );

      for (let i = 0; i <= 128; i++) {
        const phi = (i / 128) * Math.PI * 2;
        const pk = poissonKernel(radius, theta0 - phi);
        const h = 0.1 + 0.56 * Math.log(1 + 1.45 * pk);
        kernelTopPts.push(new THREE.Vector3(R * Math.cos(phi), basePlaneY + h, R * Math.sin(phi)));
      }
      const kernelCurve = new THREE.CatmullRomCurve3(kernelTopPts, true);
      scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(kernelCurve, 128, 0.025, 8, true),
          new THREE.MeshBasicMaterial({ color: 0x62e5ff }),
        ),
      );

      // Live interior evaluation pin at z_0 = r e^{i theta_0}
      const px = R * radius * Math.cos(theta0);
      const pz = R * radius * Math.sin(theta0);
      const py = uVal * yScale;

      const pinGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(px, basePlaneY, pz),
        new THREE.Vector3(px, py, pz),
      ]);
      scene.add(new THREE.Line(pinGeo, new THREE.LineBasicMaterial({ color: 0xff7b5c })));

      const baseFoot = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xff9b7a }),
      );
      baseFoot.position.set(px, basePlaneY, pz);
      scene.add(baseFoot);

      // Ray from base projection of z_0 to Poisson peak direction on |z| = 1
      const rayGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(px, basePlaneY + 0.01, pz),
        new THREE.Vector3(R * Math.cos(theta0), basePlaneY + 0.01, R * Math.sin(theta0)),
      ]);
      scene.add(new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: 0x62e5ff })));

      const topOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 18, 18),
        new THREE.MeshBasicMaterial({ color: 0xff6b4a }),
      );
      topOrb.position.set(px, py, pz);
      scene.add(topOrb);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.11, 0.16, 28),
        new THREE.MeshBasicMaterial({
          color: 0xffd260,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.78,
        }),
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(px, py + 0.02, pz);
      scene.add(halo);

      const zLbl = makeSpriteLabel(THREE, `u(z₀)=${fmt(uVal, 2)}`, '#FFB399', 0.42);
      zLbl.position.set(px, py + 0.42, pz);
      scene.add(zLbl);

      const pLbl = makeSpriteLabel(THREE, 'Poisson 核权峰', '#8CEEFF', 0.38);
      const peakH = 0.1 + 0.56 * Math.log(1 + 1.45 * peakKernel);
      pLbl.position.set((R + 0.35) * Math.cos(theta0), basePlaneY + peakH + 0.25, (R + 0.35) * Math.sin(theta0));
      scene.add(pLbl);

      return {
        onFrame: (elapsed: number) => {
          const s = 1 + 0.22 * Math.sin(elapsed * 3.2);
          halo.scale.setScalar(s);
          topOrb.scale.setScalar(1 + 0.08 * Math.sin(elapsed * 3.2));
        },
      };
    },
    [coeffs, radius, theta0, uVal, peakKernel],
  );

  return (
    <div className="three-lab-block">
      <ThreeViewport
        buildScene={buildScene}
        rebuildKey={`harmonic-${preset}-${radius.toFixed(2)}-${angleDeg}`}
        height={365}
        cameraPos={[4.4, 3.1, 4.7]}
        cameraTarget={[0, -0.15, 0]}
        backdrop="space"
        badge={`3D 调和延拓曲面 · u(z₀) = ${fmt(uVal, 2)} · 核峰值 Pᵣ(0) = ${fmt(peakKernel, 2)}`}
        ariaLabel="单位圆盘上三维调和 Dirichlet 延拓曲面与底部圆周 Poisson 核权重集中带交互模型"
      />
      <div className="three-lab-controls">
        <div className="three-pill-row" role="tablist" aria-label="选择单位圆周给定量函数">
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'trig'}
            className={preset === 'trig' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setPreset('trig')}
          >
            cos 2θ + 0.65 sin 3θ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'step'}
            className={preset === 'step' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setPreset('step')}
          >
            光滑阶跃 tanh(5.5 sin θ)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'dipole'}
            className={preset === 'dipole' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setPreset('dipole')}
          >
            偶极正负双峰
          </button>
        </div>

        <label className="three-slider">
          <span>
            内点半径 r = <strong>{fmt(radius, 2)}</strong> · r = 0 对应圆周均值，r 越大核权越集中
          </span>
          <input
            type="range"
            min={0}
            max={0.88}
            step={0.02}
            value={radius}
            onChange={(e) => setRadius(parseFloat(e.target.value))}
          />
        </label>

        <label className="three-slider">
          <span>
            内点辐角 θ₀ = <strong>{angleDeg}°</strong>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            step={5}
            value={angleDeg}
            onChange={(e) => setAngleDeg(parseInt(e.target.value, 10))}
          />
        </label>

        <span className="three-metric num">
          极值范围 [{fmt(coeffs.gMin, 2)}, {fmt(coeffs.gMax, 2)}] · 内点值 {fmt(uVal, 2)} 严格介于圆周极值之间
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. ana-lebesgue — 3D L^p(R^3) Unit Ball Convexity Phase Transition
 * ========================================================================== */
function signedPow(v: number, exp: number): number {
  return Math.sign(v) * Math.pow(Math.abs(v), exp);
}

function LpUnitBall3DScene() {
  const [pVal, setPVal] = useState(0.7);

  // Midpoint of A = (1,0,0) and B = (0,1,0) has M = (0.5, 0.5, 0)
  // ||M||_p = (0.5^p + 0.5^p)^(1/p) = 2^(1/p - 1)
  const midNorm = Math.pow(2, 1 / pVal - 1);
  const isNonConvex = pVal < 0.995;
  const isBoundary = Math.abs(pVal - 1) <= 0.015;

  const buildScene = useCallback(
    (THREE: ThreeModule, scene: ThreeNS.Scene) => {
      const R = 1.85;
      const exp = 2 / pVal;

      addCoordinateAxes3D(THREE, scene, 2.45, ['x', 'y', 'z'], true);

      // 3D Superellipsoid |x|^p + |y|^p + |z|^p = 1
      const surfGeo = buildParametricSurface(THREE, 64, 96, (u, v) => {
        const theta = 0.004 + u * (Math.PI - 0.008);
        const phi = v * Math.PI * 2;
        const sx = Math.sin(theta) * Math.cos(phi);
        const sy = Math.cos(theta);
        const sz = Math.sin(theta) * Math.sin(phi);
        const px = signedPow(sx, exp);
        const py = signedPow(sy, exp);
        const pz = signedPow(sz, exp);
        const rad = Math.sqrt(px * px + py * py + pz * pz);
        const colorT = clamp((rad - 0.35) / 1.35, 0, 1);
        const [r, g, b] = viridisRgb01(0.16 + 0.72 * colorT);
        return { x: px * R, y: py * R, z: pz * R, r, g, b };
      });
      const surfMat = new THREE.MeshPhongMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.74,
        side: THREE.DoubleSide,
        shininess: 85,
        depthWrite: false,
      });
      scene.add(new THREE.Mesh(surfGeo, surfMat));

      // Three orthogonal coordinate-plane section curves on the L^p ball surface
      const ringMat = new THREE.LineBasicMaterial({ color: 0xaad4ff, transparent: true, opacity: 0.65 });
      const makePlaneRing = (plane: 'xy' | 'xz' | 'yz') => {
        const pts: ThreeNS.Vector3[] = [];
        for (let i = 0; i <= 128; i++) {
          const ang = (i / 128) * Math.PI * 2;
          const a = signedPow(Math.cos(ang), exp) * R;
          const b = signedPow(Math.sin(ang), exp) * R;
          if (plane === 'xy') pts.push(new THREE.Vector3(a, b, 0));
          else if (plane === 'xz') pts.push(new THREE.Vector3(a, 0, b));
          else pts.push(new THREE.Vector3(0, a, b));
        }
        return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat);
      };
      scene.add(makePlaneRing('xy'));
      scene.add(makePlaneRing('xz'));
      scene.add(makePlaneRing('yz'));

      // Two unit-ball vertices A = (1, 0, 0) and B = (0, 1, 0) + test chord
      const ptA = new THREE.Vector3(R, 0, 0);
      const ptB = new THREE.Vector3(0, R, 0);
      const ptMid = new THREE.Vector3(0.5 * R, 0.5 * R, 0);
      const surfMid = ptMid.clone().divideScalar(midNorm);

      const chordColor = isNonConvex ? 0xff495c : isBoundary ? 0xffcf56 : 0x4ee89e;
      const chordCurve = new THREE.LineCurve3(ptA, ptB);
      const chordMesh = new THREE.Mesh(
        new THREE.TubeGeometry(chordCurve, 24, 0.042, 10, false),
        new THREE.MeshBasicMaterial({ color: chordColor }),
      );
      scene.add(chordMesh);

      for (const endPt of [ptA, ptB]) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xffffff }),
        );
        dot.position.copy(endPt);
        scene.add(dot);
      }

      // Midpoint sphere on chord + projection on surface along ray from origin
      const midOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 18, 18),
        new THREE.MeshBasicMaterial({ color: chordColor }),
      );
      midOrb.position.copy(ptMid);
      scene.add(midOrb);

      const surfDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffe28a }),
      );
      surfDot.position.copy(surfMid);
      scene.add(surfDot);

      const gapGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        isNonConvex ? ptMid : surfMid,
      ]);
      scene.add(
        new THREE.Line(
          gapGeo,
          new THREE.LineBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.7 }),
        ),
      );

      const midLbl = makeSpriteLabel(
        THREE,
        isNonConvex ? `弦外露 ‖M‖ₚ=${fmt(midNorm, 2)}>1` : `‖M‖ₚ=${fmt(midNorm, 2)}≤1`,
        isNonConvex ? '#FF98A3' : '#8EF5C0',
        0.44,
      );
      midLbl.position.set(ptMid.x + 0.55, ptMid.y + 0.42, 0.12);
      scene.add(midLbl);

      return {
        onFrame: (elapsed: number) => {
          const pulse = isNonConvex
            ? 1 + 0.24 * Math.sin(elapsed * 4.2)
            : 1 + 0.09 * Math.sin(elapsed * 2.2);
          midOrb.scale.setScalar(pulse);
        },
      };
    },
    [pVal, midNorm, isNonConvex, isBoundary],
  );

  const shapeTag =
    pVal < 0.99
      ? '凹星形非凸体 · 三角不等式失效'
      : pVal <= 1.02
        ? 'L¹ 正八面体 · 凸性临界'
        : Math.abs(pVal - 2) < 0.08
          ? 'L² 欧氏单位球'
          : pVal >= 10
            ? '逼近 L∞ 单位立方体'
            : '严格凸超椭球';

  return (
    <div className="three-lab-block">
      <ThreeViewport
        buildScene={buildScene}
        rebuildKey={`lp-${pVal.toFixed(2)}`}
        height={365}
        cameraPos={[3.9, 2.9, 4.1]}
        backdrop="space"
        badge={`3D Lᵖ 单位球 · p = ${fmt(pVal, 2)} · ${shapeTag}`}
        ariaLabel="三维 L^p 单位球随指数 p 变化的凸性相变模型，连线弦在 p 小于 1 时变为红色并穿出球面外部"
      />
      <div className="three-lab-controls">
        <div className="three-pill-row" role="group" aria-label="快捷切换典型指数 p">
          {[
            { p: 0.55, label: 'p = 0.55 非凸星体' },
            { p: 1.0, label: 'p = 1.0 八面体' },
            { p: 2.0, label: 'p = 2.0 欧氏球' },
            { p: 12.0, label: 'p = 12 逼近立方体' },
          ].map((item) => (
            <button
              key={item.p}
              type="button"
              className={Math.abs(pVal - item.p) < 0.04 ? 'three-pill three-pill--active' : 'three-pill'}
              onClick={() => setPVal(item.p)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="three-slider">
          <span>
            指数 p = <strong>{fmt(pVal, 2)}</strong> · 弦中点拟范数 ‖(e₁+e₂)/2‖ₚ = 2^(1/p-1) ={' '}
            <strong>{fmt(midNorm, 3)}</strong>
          </span>
          <input
            type="range"
            min={0.45}
            max={12}
            step={0.05}
            value={pVal}
            onChange={(e) => setPVal(parseFloat(e.target.value))}
          />
        </label>

        <span className="three-metric num">
          {isNonConvex ? '红弦穿出单位球外，Minkowski 三角不等式失效' : '绿弦完全落入球内，单位球保持凸集'}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. ana-pde-heat-wave — 3D Space-Time u(x,t): Heat Smoothing vs. Wave Cone
 * ========================================================================== */
type PdeMode = 'heat' | 'wave';

function evalHeatWaveU(mode: PdeMode, rate: number, halfW: number, x: number, t: number): number {
  if (mode === 'heat') {
    const tSafe = Math.max(1e-4, t);
    const denom = 2 * Math.sqrt(rate * tSafe);
    return 0.5 * (erfApprox((x + halfW) / denom) - erfApprox((x - halfW) / denom));
  }
  // 1D wave d'Alembert exact splitting with crisp flat-top pulse
  const pulse = (s: number) => 0.5 * (Math.tanh(9.0 * (s + halfW)) - Math.tanh(9.0 * (s - halfW)));
  return 0.5 * (pulse(x - rate * t) + pulse(x + rate * t));
}

function PdeHeatWave3DScene() {
  const [mode, setMode] = useState<PdeMode>('wave');
  const [kappa, setKappa] = useState(0.55);
  const [waveC, setWaveC] = useState(1.05);
  const [halfW, setHalfW] = useState(0.7);

  const rate = mode === 'heat' ? kappa : waveC;

  const buildScene = useCallback(
    (THREE: ThreeModule, scene: ThreeNS.Scene) => {
      const xMax = 3.8;
      const tMax = 2.6;
      const sx = 0.72;
      const st = 1.25;
      const su = 1.75;

      // Center time axis visually along Z from -tMax/2 to +tMax/2
      const zOfT = (t: number) => (t - tMax * 0.5) * st;
      const xOfX = (x: number) => x * sx;

      // Custom axes anchored at (x=0, u=0, t=0)
      const origin = new THREE.Vector3(0, 0, zOfT(0));
      scene.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), origin, xMax * sx + 0.35, 0xef6c57, 0.2, 0.1));
      scene.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), origin, su + 0.45, 0x52c48c, 0.2, 0.1));
      scene.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), origin, tMax * st + 0.45, 0x5da9e9, 0.2, 0.1));

      const xLbl = makeSpriteLabel(THREE, '空间 x', '#FF9A8B', 0.42);
      xLbl.position.set(xMax * sx + 0.65, 0.1, zOfT(0));
      scene.add(xLbl);
      const uLbl = makeSpriteLabel(THREE, 'u(x, t)', '#7CE6B0', 0.42);
      uLbl.position.set(0, su + 0.72, zOfT(0));
      scene.add(uLbl);
      const tLbl = makeSpriteLabel(THREE, '时间 t', '#8CC8FF', 0.42);
      tLbl.position.set(0.28, 0.1, zOfT(tMax) + 0.55);
      scene.add(tLbl);

      // Base (x, t) domain plane
      const basePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(xMax * 2 * sx, tMax * st),
        new THREE.MeshBasicMaterial({
          color: 0x1a2538,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
        }),
      );
      basePlane.rotation.x = -Math.PI / 2;
      basePlane.position.y = -0.01;
      scene.add(basePlane);

      // 3D space-time solution surface u(x, t)
      const surfGeo = buildParametricSurface(THREE, 96, 68, (u, v) => {
        const x = (u * 2 - 1) * xMax;
        const t = v * tMax;
        const val = evalHeatWaveU(mode, rate, halfW, x, t);
        const [r, g, b] = viridisRgb01(clamp(val, 0, 1));
        return { x: xOfX(x), y: val * su, z: zOfT(t), r, g, b };
      });
      scene.add(
        new THREE.Mesh(
          surfGeo,
          new THREE.MeshPhongMaterial({
            vertexColors: true,
            side: THREE.DoubleSide,
            shininess: 78,
            transparent: true,
            opacity: 0.9,
          }),
        ),
      );

      // Highlight causal light-cone rays (wave) or diffusion spread parabolas (heat) on base plane
      if (mode === 'wave') {
        const makeRay = (x0: number, slope: number, color: number, radiusTube: number) => {
          const tEnd = Math.min(tMax, (xMax - Math.abs(x0)) / Math.max(0.05, Math.abs(slope)));
          const p0 = new THREE.Vector3(xOfX(x0), 0.025, zOfT(0));
          const p1 = new THREE.Vector3(xOfX(x0 + slope * tEnd), 0.025, zOfT(tEnd));
          return new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.LineCurve3(p0, p1), 16, radiusTube, 8, false),
            new THREE.MeshBasicMaterial({ color }),
          );
        };
        // Outer causal domain-of-influence rays x = ±(a + ct)
        scene.add(makeRay(halfW, waveC, 0xffc857, 0.028));
        scene.add(makeRay(-halfW, -waveC, 0xffc857, 0.028));
        // Center ridge rays x = ±ct
        scene.add(makeRay(0, waveC, 0x62e5ff, 0.022));
        scene.add(makeRay(0, -waveC, 0x62e5ff, 0.022));

        const coneLbl = makeSpriteLabel(THREE, '因果光锥 x=±(a+ct)', '#FFD875', 0.42);
        coneLbl.position.set(xOfX(Math.min(xMax - 0.3, halfW + waveC * tMax * 0.72)), 0.32, zOfT(tMax * 0.72));
        scene.add(coneLbl);
      } else {
        // Diffusion envelope x = ±(a + 2 sqrt(kappa t)) on base plane
        for (const sgn of [-1, 1]) {
          const pts: ThreeNS.Vector3[] = [];
          for (let i = 0; i <= 48; i++) {
            const t = (i / 48) * tMax;
            const x = clamp(sgn * (halfW + 2 * Math.sqrt(kappa * t)), -xMax, xMax);
            pts.push(new THREE.Vector3(xOfX(x), 0.025, zOfT(t)));
          }
          scene.add(
            new THREE.Line(
              new THREE.BufferGeometry().setFromPoints(pts),
              new THREE.LineBasicMaterial({ color: 0xffc857 }),
            ),
          );
        }
        const diffLbl = makeSpriteLabel(THREE, '全域瞬间严格正尾', '#FFD875', 0.42);
        diffLbl.position.set(xOfX(2.4), 0.32, zOfT(tMax * 0.45));
        scene.add(diffLbl);
      }

      // Animated time-slice scanner curve gliding along t from 0 to tMax
      const sliceCount = 100;
      const slicePos = new Float32Array(sliceCount * 3);
      const sliceGeo = new THREE.BufferGeometry();
      sliceGeo.setAttribute('position', new THREE.BufferAttribute(slicePos, 3));
      const sliceLine = new THREE.Line(
        sliceGeo,
        new THREE.LineBasicMaterial({ color: 0xffffff }),
      );
      scene.add(sliceLine);

      const updateSlice = (tCur: number) => {
        const attr = sliceGeo.getAttribute('position') as ThreeNS.BufferAttribute;
        const zCur = zOfT(tCur);
        for (let i = 0; i < sliceCount; i++) {
          const x = ((i / (sliceCount - 1)) * 2 - 1) * xMax;
          const u = evalHeatWaveU(mode, rate, halfW, x, tCur);
          attr.setXYZ(i, xOfX(x), u * su + 0.035, zCur);
        }
        attr.needsUpdate = true;
      };
      updateSlice(0.05);

      return {
        onFrame: (elapsed: number) => {
          const tCur = ((elapsed * 0.48) % tMax);
          updateSlice(tCur);
        },
      };
    },
    [mode, rate, halfW, kappa, waveC],
  );

  return (
    <div className="three-lab-block">
      <ThreeViewport
        buildScene={buildScene}
        rebuildKey={`pde-${mode}-${rate.toFixed(2)}-${halfW.toFixed(2)}`}
        height={365}
        cameraPos={[4.6, 3.3, 4.7]}
        cameraTarget={[0, 0.55, 0]}
        backdrop="space"
        badge={
          mode === 'heat'
            ? `3D 热方程时空解曲面 · κ = ${fmt(kappa, 2)} · 无穷速瞬时光滑化`
            : `3D 波动方程时空解曲面 · c = ${fmt(waveC, 2)} · 严格因果光锥双行波`
        }
        ariaLabel="三维热方程瞬时光滑化曲面与波动方程因果光锥双行波时空曲面对比模型"
      />
      <div className="three-lab-controls">
        <div className="three-pill-row" role="tablist" aria-label="切换热方程或波动方程">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'heat'}
            className={mode === 'heat' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setMode('heat')}
          >
            1D 热方程 uₜ = κ uₓₓ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'wave'}
            className={mode === 'wave' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setMode('wave')}
          >
            1D 波动方程 uₜₜ = c² uₓₓ
          </button>
        </div>

        {mode === 'heat' ? (
          <label className="three-slider">
            <span>
              热扩散系数 κ = <strong>{fmt(kappa, 2)}</strong>
            </span>
            <input
              type="range"
              min={0.15}
              max={1.5}
              step={0.05}
              value={kappa}
              onChange={(e) => setKappa(parseFloat(e.target.value))}
            />
          </label>
        ) : (
          <label className="three-slider">
            <span>
              波速 c = <strong>{fmt(waveC, 2)}</strong> · 特征光锥斜率 dx/dt = ±{fmt(waveC, 2)}
            </span>
            <input
              type="range"
              min={0.4}
              max={1.75}
              step={0.05}
              value={waveC}
              onChange={(e) => setWaveC(parseFloat(e.target.value))}
            />
          </label>
        )}

        <label className="three-slider">
          <span>
            初始脉冲半宽 a = <strong>{fmt(halfW, 2)}</strong>
          </span>
          <input
            type="range"
            min={0.35}
            max={1.3}
            step={0.05}
            value={halfW}
            onChange={(e) => setHalfW(parseFloat(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. ana-burgers-shock — 3D Inviscid Burgers Hopf-Lax Entropy Shock Surface
 * ========================================================================== */
type BurgersInit = 'gauss' | 'sine';

function evalBurgersInit(kind: BurgersInit, amp: number, y: number): number {
  if (kind === 'gauss') return amp * Math.exp(-y * y);
  return -amp * Math.sin(y);
}

function evalBurgersPrimitive(kind: BurgersInit, amp: number, y: number): number {
  if (kind === 'gauss') return amp * (Math.sqrt(Math.PI) * 0.5) * erfApprox(y);
  return amp * Math.cos(y);
}

/** Exact Hopf-Lax entropy minimizer u(x,t) = (x - y*)/t for u_t + (u^2/2)_x = 0. */
function evalHopfLaxBurgers(kind: BurgersInit, amp: number, x: number, t: number): number {
  if (t <= 1e-4) return evalBurgersInit(kind, amp, x);
  const yLo = x - amp * t - 0.06;
  const yHi = kind === 'gauss' ? x + 0.06 : x + amp * t + 0.06;
  const samples = 76;
  const inv2t = 0.5 / t;

  let bestY = yLo;
  let bestObj = Infinity;
  for (let i = 0; i <= samples; i++) {
    const y = yLo + (i / samples) * (yHi - yLo);
    const dx = x - y;
    const obj = evalBurgersPrimitive(kind, amp, y) + dx * dx * inv2t;
    if (obj < bestObj) {
      bestObj = obj;
      bestY = y;
    }
  }

  // Local golden-section refinement around global minimizer
  const step = (yHi - yLo) / samples;
  let a = bestY - step;
  let b = bestY + step;
  const gr = 0.61803398875;
  let c = b - gr * (b - a);
  let d = a + gr * (b - a);
  let fc = evalBurgersPrimitive(kind, amp, c) + (x - c) * (x - c) * inv2t;
  let fd = evalBurgersPrimitive(kind, amp, d) + (x - d) * (x - d) * inv2t;
  for (let iter = 0; iter < 10; iter++) {
    if (fc < fd) {
      b = d;
      d = c;
      fd = fc;
      c = b - gr * (b - a);
      fc = evalBurgersPrimitive(kind, amp, c) + (x - c) * (x - c) * inv2t;
    } else {
      a = c;
      c = d;
      fc = fd;
      d = a + gr * (b - a);
      fd = evalBurgersPrimitive(kind, amp, d) + (x - d) * (x - d) * inv2t;
    }
  }
  const yStar = 0.5 * (a + b);
  return (x - yStar) / t;
}

function BurgersShock3DScene() {
  const [initKind, setInitKind] = useState<BurgersInit>('gauss');
  const [amp, setAmp] = useState(1.45);

  const tStar = initKind === 'gauss' ? Math.sqrt(Math.E / 2) / amp : 1 / amp;

  const buildScene = useCallback(
    (THREE: ThreeModule, scene: ThreeNS.Scene) => {
      const xMin = initKind === 'gauss' ? -2.2 : -Math.PI;
      const xMax = initKind === 'gauss' ? 4.4 : Math.PI;
      const xMid = 0.5 * (xMin + xMax);
      const tMax = 2.6;
      const sx = initKind === 'gauss' ? 0.88 : 0.85;
      const st = 1.25;
      const su = 1.15;

      const xOf = (x: number) => (x - xMid) * sx;
      const zOf = (t: number) => (t - tMax * 0.5) * st;

      // Axes anchored at (x = xMid, u = 0, t = 0)
      const origin = new THREE.Vector3(xOf(0), 0, zOf(0));
      scene.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), origin, (xMax - 0) * sx + 0.35, 0xef6c57, 0.2, 0.1));
      scene.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), origin, 2.5, 0x52c48c, 0.2, 0.1));
      scene.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), origin, tMax * st + 0.4, 0x5da9e9, 0.2, 0.1));

      const xLbl = makeSpriteLabel(THREE, '空间 x', '#FF9A8B', 0.42);
      xLbl.position.set(xOf(xMax) + 0.55, 0.1, zOf(0));
      scene.add(xLbl);
      const uLbl = makeSpriteLabel(THREE, 'u(x, t)', '#7CE6B0', 0.42);
      uLbl.position.set(xOf(0), 2.75, zOf(0));
      scene.add(uLbl);
      const tLbl = makeSpriteLabel(THREE, '时间 t', '#8CC8FF', 0.42);
      tLbl.position.set(xOf(0) + 0.35, 0.1, zOf(tMax) + 0.5);
      scene.add(tLbl);

      // Base plane u = 0
      const basePlane = new THREE.Mesh(
        new THREE.PlaneGeometry((xMax - xMin) * sx, tMax * st),
        new THREE.MeshBasicMaterial({
          color: 0x162033,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
        }),
      );
      basePlane.rotation.x = -Math.PI / 2;
      basePlane.position.y = -0.015;
      scene.add(basePlane);

      // Precompute exact Hopf-Lax solution grid
      const nx = 108;
      const nt = 58;
      const gridU = new Float32Array((nx + 1) * (nt + 1));
      for (let it = 0; it <= nt; it++) {
        const t = (it / nt) * tMax;
        for (let ix = 0; ix <= nx; ix++) {
          const x = xMin + (ix / nx) * (xMax - xMin);
          gridU[ix * (nt + 1) + it] = evalHopfLaxBurgers(initKind, amp, x, t);
        }
      }

      // Build 3D Hopf-Lax surface with shock-gradient glow tint
      const surfGeo = buildParametricSurface(THREE, nx, nt, (u, v) => {
        const ix = Math.round(u * nx);
        const it = Math.round(v * nt);
        const x = xMin + u * (xMax - xMin);
        const t = v * tMax;
        const val = gridU[ix * (nt + 1) + it];
        const prevVal = gridU[Math.max(0, ix - 1) * (nt + 1) + it];
        const nextVal = gridU[Math.min(nx, ix + 1) * (nt + 1) + it];
        const jump = Math.max(Math.abs(val - prevVal), Math.abs(nextVal - val));
        const isShockWall = t > tStar * 0.96 && jump > 0.24 * amp;

        const normU = initKind === 'gauss' ? clamp(val / Math.max(0.4, amp), 0, 1) : clamp((val + amp) / (2 * amp), 0, 1);
        const [vr, vg, vb] = viridisRgb01(normU);
        return {
          x: xOf(x),
          y: val * su,
          z: zOf(t),
          r: isShockWall ? 1.0 : vr,
          g: isShockWall ? 0.38 : vg,
          b: isShockWall ? 0.34 : vb,
        };
      });
      scene.add(
        new THREE.Mesh(
          surfGeo,
          new THREE.MeshPhongMaterial({
            vertexColors: true,
            side: THREE.DoubleSide,
            shininess: 72,
          }),
        ),
      );

      // Characteristic lines on base plane u = 0: x(t) = y_0 + u_0(y_0) t
      const charMat = new THREE.LineBasicMaterial({ color: 0x6ba7e8, transparent: true, opacity: 0.42 });
      const nChar = 28;
      for (let i = 0; i <= nChar; i++) {
        const y0 = xMin + (i / nChar) * (xMax - xMin);
        const slope = evalBurgersInit(initKind, amp, y0);
        const xEnd = y0 + slope * tMax;
        let tClip = tMax;
        if (xEnd > xMax && slope > 1e-4) tClip = (xMax - y0) / slope;
        else if (xEnd < xMin && slope < -1e-4) tClip = (xMin - y0) / slope;
        tClip = clamp(tClip, 0, tMax);
        const pts = [
          new THREE.Vector3(xOf(y0), 0.015, zOf(0)),
          new THREE.Vector3(xOf(y0 + slope * tClip), 0.015, zOf(tClip)),
        ];
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), charMat));
      }

      // Highlight t = t_* critical shock-formation line on base plane
      if (tStar < tMax) {
        const tLinePts = [
          new THREE.Vector3(xOf(xMin), 0.025, zOf(tStar)),
          new THREE.Vector3(xOf(xMax), 0.025, zOf(tStar)),
        ];
        scene.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(tLinePts),
            new THREE.LineBasicMaterial({ color: 0xffd260 }),
          ),
        );
        const tsLbl = makeSpriteLabel(THREE, `激波形成 t*=${fmt(tStar, 2)}`, '#FFD875', 0.4);
        tsLbl.position.set(xOf(xMax) + 0.55, 0.25, zOf(tStar));
        scene.add(tsLbl);
      }

      // Extract & draw glowing Rankine-Hugoniot shock path on base plane for t >= t_*
      const shockBasePts: ThreeNS.Vector3[] = [];
      for (let it = 0; it <= nt; it++) {
        const t = (it / nt) * tMax;
        if (t < tStar * 1.02) continue;
        let maxDrop = 0;
        let shockIx = -1;
        for (let ix = 1; ix <= nx; ix++) {
          const drop = gridU[(ix - 1) * (nt + 1) + it] - gridU[ix * (nt + 1) + it];
          if (drop > maxDrop) {
            maxDrop = drop;
            shockIx = ix;
          }
        }
        if (shockIx > 0 && maxDrop > 0.16 * amp) {
          const xs = xMin + ((shockIx - 0.5) / nx) * (xMax - xMin);
          shockBasePts.push(new THREE.Vector3(xOf(xs), 0.038, zOf(t)));
        }
      }
      if (shockBasePts.length >= 2) {
        const shockCurve = new THREE.CatmullRomCurve3(shockBasePts);
        scene.add(
          new THREE.Mesh(
            new THREE.TubeGeometry(shockCurve, 40, 0.032, 8, false),
            new THREE.MeshBasicMaterial({ color: 0xff5a5f }),
          ),
        );
      }

      // Animated time-slice profile gliding across t in [0, tMax]
      const sliceCount = nx + 1;
      const slicePos = new Float32Array(sliceCount * 3);
      const sliceGeo = new THREE.BufferGeometry();
      sliceGeo.setAttribute('position', new THREE.BufferAttribute(slicePos, 3));
      scene.add(new THREE.Line(sliceGeo, new THREE.LineBasicMaterial({ color: 0xffffff })));

      const updateSlice = (tCur: number) => {
        const attr = sliceGeo.getAttribute('position') as ThreeNS.BufferAttribute;
        const ft = clamp((tCur / tMax) * nt, 0, nt);
        const it0 = Math.min(nt - 1, Math.floor(ft));
        const alpha = ft - it0;
        const zCur = zOf(tCur);
        for (let ix = 0; ix <= nx; ix++) {
          const x = xMin + (ix / nx) * (xMax - xMin);
          const u0 = gridU[ix * (nt + 1) + it0];
          const u1 = gridU[ix * (nt + 1) + it0 + 1];
          const val = u0 + (u1 - u0) * alpha;
          attr.setXYZ(ix, xOf(x), val * su + 0.04, zCur);
        }
        attr.needsUpdate = true;
      };
      updateSlice(0.05);

      return {
        onFrame: (elapsed: number) => {
          updateSlice((elapsed * 0.45) % tMax);
        },
      };
    },
    [initKind, amp, tStar],
  );

  return (
    <div className="three-lab-block">
      <ThreeViewport
        buildScene={buildScene}
        rebuildKey={`burgers-${initKind}-${amp.toFixed(2)}`}
        height={365}
        cameraPos={[4.6, 3.2, 4.9]}
        cameraTarget={[0, 0.5, 0]}
        backdrop="space"
        badge={`3D 无粘 Burgers 熵激波曲面 · 振幅 A = ${fmt(amp, 2)} · 破裂时刻 t* = ${fmt(tStar, 2)}`}
        ariaLabel="三维无粘 Burgers 方程 Hopf-Lax 熵解曲面与底面特征线汇聚形成 Rankine-Hugoniot 激波峭壁模型"
      />
      <div className="three-lab-controls">
        <div className="three-pill-row" role="tablist" aria-label="选择 Burgers 初始波剖面">
          <button
            type="button"
            role="tab"
            aria-selected={initKind === 'gauss'}
            className={initKind === 'gauss' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setInitKind('gauss')}
          >
            高斯孤包 u₀(x) = A e^(-x²)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={initKind === 'sine'}
            className={initKind === 'sine' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setInitKind('sine')}
          >
            驻定正弦波 u₀(x) = -A sin x
          </button>
        </div>

        <label className="three-slider">
          <span>
            初始振幅 A = <strong>{fmt(amp, 2)}</strong> · 破裂时刻 t* = -1 / min u₀′ ={' '}
            <strong>{fmt(tStar, 2)}</strong>
          </span>
          <input
            type="range"
            min={0.5}
            max={2.2}
            step={0.05}
            value={amp}
            onChange={(e) => setAmp(parseFloat(e.target.value))}
          />
        </label>

        <span className="three-metric num">
          {initKind === 'gauss'
            ? '右侧陡化并于 x*=√2 破裂后沿激波速 s=(u₋+u₊)/2 右移'
            : '正负两支在 x=0 迎头汇聚，驻定激波速 s = 0'}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. ana-phase-lyapunov — 3D Lorenz Attractor & 3D Hopf Mexican-Hat Potential
 * ========================================================================== */
type DynamicalMode = 'lorenz' | 'hopf';

function integrateLorenz(
  rho: number,
  x0: number,
  y0: number,
  z0: number,
  steps: number,
  dt: number,
): Array<[number, number, number]> {
  const sigma = 10;
  const beta = 8 / 3;
  const out: Array<[number, number, number]> = [[x0, y0, z0]];
  let x = x0;
  let y = y0;
  let z = z0;

  const deriv = (px: number, py: number, pz: number): [number, number, number] => [
    sigma * (py - px),
    px * (rho - pz) - py,
    px * py - beta * pz,
  ];

  for (let i = 0; i < steps; i++) {
    const [k1x, k1y, k1z] = deriv(x, y, z);
    const [k2x, k2y, k2z] = deriv(x + 0.5 * dt * k1x, y + 0.5 * dt * k1y, z + 0.5 * dt * k1z);
    const [k3x, k3y, k3z] = deriv(x + 0.5 * dt * k2x, y + 0.5 * dt * k2y, z + 0.5 * dt * k2z);
    const [k4x, k4y, k4z] = deriv(x + dt * k3x, y + dt * k3y, z + dt * k3z);
    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    z += (dt / 6) * (k1z + 2 * k2z + 2 * k3z + k4z);
    out.push([x, y, z]);
  }
  return out;
}

function integrateHopf2D(
  mu: number,
  x0: number,
  y0: number,
  steps: number,
  dt: number,
): Array<[number, number]> {
  const omega = 2.1;
  const out: Array<[number, number]> = [[x0, y0]];
  let x = x0;
  let y = y0;

  const deriv = (px: number, py: number): [number, number] => {
    const r2 = px * px + py * py;
    return [mu * px - omega * py - r2 * px, omega * px + mu * py - r2 * py];
  };

  for (let i = 0; i < steps; i++) {
    const [k1x, k1y] = deriv(x, y);
    const [k2x, k2y] = deriv(x + 0.5 * dt * k1x, y + 0.5 * dt * k1y);
    const [k3x, k3y] = deriv(x + 0.5 * dt * k2x, y + 0.5 * dt * k2y);
    const [k4x, k4y] = deriv(x + dt * k3x, y + dt * k3y);
    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    out.push([x, y]);
  }
  return out;
}

function evalHopfV(mu: number, x: number, y: number): number {
  const r2 = x * x + y * y;
  return -0.5 * mu * r2 + 0.25 * r2 * r2;
}

function PhaseLyapunov3DScene() {
  const [mode, setMode] = useState<DynamicalMode>('lorenz');
  const [rho, setRho] = useState(28);
  const [mu, setMu] = useState(1.0);

  const eqXY = rho > 1 ? Math.sqrt((8 / 3) * (rho - 1)) : 0;
  const limitR = mu > 0 ? Math.sqrt(mu) : 0;

  const buildScene = useCallback(
    (THREE: ThreeModule, scene: ThreeNS.Scene) => {
      if (mode === 'lorenz') {
        const scale = 0.095;
        const zOffset = Math.max(10, rho * 0.78);
        const toVec = ([lx, ly, lz]: [number, number, number]) =>
          new THREE.Vector3(lx * scale, (lz - zOffset) * scale, ly * scale);

        // Origin saddle marker (0, 0, 0)
        const originPt = toVec([0, 0, 0]);
        scene.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(0.09, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xffd260 }),
          ),
        );
        scene.children[scene.children.length - 1].position.copy(originPt);

        const oLbl = makeSpriteLabel(THREE, 'O(0,0,0) 鞍点', '#FFE08A', 0.38);
        oLbl.position.set(originPt.x, originPt.y - 0.32, originPt.z);
        scene.add(oLbl);

        // Subtle axes from origin
        scene.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), originPt, 2.2, 0xef6c57, 0.16, 0.08));
        scene.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), originPt, 3.6, 0x52c48c, 0.16, 0.08));
        scene.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), originPt, 2.2, 0x5da9e9, 0.16, 0.08));

        // Twin spiral equilibria C+ / C-
        if (rho > 1) {
          const cPlus = toVec([eqXY, eqXY, rho - 1]);
          const cMinus = toVec([-eqXY, -eqXY, rho - 1]);
          for (const [pt, txt] of [
            [cPlus, 'C₊'],
            [cMinus, 'C₋'],
          ] as Array<[ThreeNS.Vector3, string]>) {
            const m = new THREE.Mesh(
              new THREE.SphereGeometry(0.1, 18, 18),
              new THREE.MeshBasicMaterial({ color: 0x52f2a8 }),
            );
            m.position.copy(pt);
            scene.add(m);
            const lbl = makeSpriteLabel(THREE, txt, '#8EF5C0', 0.38);
            lbl.position.set(pt.x, pt.y + 0.3, pt.z);
            scene.add(lbl);
          }
        }

        // Two nearby RK4 trajectories diverging exponentially when chaotic
        const steps = 2500;
        const dt = 0.008;
        const trajA = integrateLorenz(rho, 1.0, 1.0, 1.0, steps, dt);
        const trajB = integrateLorenz(rho, 1.02, 1.0, 1.0, steps, dt);

        const makeCurveLine = (pts: Array<[number, number, number]>, colorA: [number, number, number], colorB: [number, number, number]) => {
          const pos = new Float32Array(pts.length * 3);
          const col = new Float32Array(pts.length * 3);
          for (let i = 0; i < pts.length; i++) {
            const v = toVec(pts[i]);
            pos[i * 3] = v.x;
            pos[i * 3 + 1] = v.y;
            pos[i * 3 + 2] = v.z;
            const frac = i / (pts.length - 1);
            col[i * 3] = colorA[0] + (colorB[0] - colorA[0]) * frac;
            col[i * 3 + 1] = colorA[1] + (colorB[1] - colorA[1]) * frac;
            col[i * 3 + 2] = colorA[2] + (colorB[2] - colorA[2]) * frac;
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
          geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
          return new THREE.Line(
            geo,
            new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.82 }),
          );
        };

        scene.add(makeCurveLine(trajA, [0.22, 0.72, 1.0], [0.46, 0.96, 0.84]));
        scene.add(makeCurveLine(trajB, [1.0, 0.42, 0.42], [1.0, 0.78, 0.34]));

        // Live racing comets + separation tether line
        const cometA = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 18, 18),
          new THREE.MeshBasicMaterial({ color: 0x62f0ff }),
        );
        const cometB = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 18, 18),
          new THREE.MeshBasicMaterial({ color: 0xff6b5c }),
        );
        scene.add(cometA);
        scene.add(cometB);

        const tetherPos = new Float32Array(6);
        const tetherGeo = new THREE.BufferGeometry();
        tetherGeo.setAttribute('position', new THREE.BufferAttribute(tetherPos, 3));
        scene.add(new THREE.Line(tetherGeo, new THREE.LineBasicMaterial({ color: 0xffffff })));

        return {
          onFrame: (elapsed: number) => {
            const idx = Math.floor((elapsed * 145) % steps);
            const va = toVec(trajA[idx]);
            const vb = toVec(trajB[idx]);
            cometA.position.copy(va);
            cometB.position.copy(vb);
            const attr = tetherGeo.getAttribute('position') as ThreeNS.BufferAttribute;
            attr.setXYZ(0, va.x, va.y, va.z);
            attr.setXYZ(1, vb.x, vb.y, vb.z);
            attr.needsUpdate = true;
          },
        };
      }

      // Mode 2: 3D Supercritical Hopf Mexican-Hat Potential Surface V(x,y) = -mu/2 r^2 + 1/4 r^4
      const rMax = 1.72;
      const sx = 1.45;
      const sy = 1.25;

      addCoordinateAxes3D(THREE, scene, 2.55, ['x', 'V(x,y)', 'y'], true);

      const vMin = mu > 0 ? -0.25 * mu * mu : 0;
      const vTop = evalHopfV(mu, rMax, 0);
      const vSpan = Math.max(0.3, vTop - vMin);

      const surfGeo = buildParametricSurface(THREE, 48, 84, (u, v) => {
        const rr = 0.005 + u * (rMax - 0.005);
        const th = v * Math.PI * 2;
        const x = rr * Math.cos(th);
        const y = rr * Math.sin(th);
        const val = evalHopfV(mu, x, y);
        const [r, g, b] = viridisRgb01(clamp((val - vMin) / vSpan, 0, 1));
        return { x: x * sx, y: val * sy, z: y * sx, r, g, b };
      });
      scene.add(
        new THREE.Mesh(
          surfGeo,
          new THREE.MeshPhongMaterial({
            vertexColors: true,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8,
            shininess: 80,
          }),
        ),
      );

      // Equilibrium dot at origin (0, 0, 0)
      const eqOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 18, 18),
        new THREE.MeshBasicMaterial({ color: mu > 0 ? 0xff5a5f : 0x52f2a8 }),
      );
      scene.add(eqOrb);
      const eqLbl = makeSpriteLabel(
        THREE,
        mu > 0 ? '原点失稳' : '原点全局吸引',
        mu > 0 ? '#FF9A9E' : '#8EF5C0',
        0.38,
      );
      eqLbl.position.set(0, 0.38, 0);
      scene.add(eqLbl);

      // Circular limit-cycle trough ring r = sqrt(mu) when mu > 0
      if (mu > 0.02) {
        const lcRing = new THREE.Mesh(
          new THREE.TorusGeometry(limitR * sx, 0.032, 10, 96),
          new THREE.MeshBasicMaterial({ color: 0xffd260 }),
        );
        lcRing.rotation.x = Math.PI / 2;
        lcRing.position.y = vMin * sy + 0.02;
        scene.add(lcRing);

        const lcLbl = makeSpriteLabel(THREE, `极限环谷底 r=${fmt(limitR, 2)}`, '#FFE08A', 0.4);
        lcLbl.position.set(limitR * sx + 0.48, vMin * sy + 0.34, 0);
        scene.add(lcLbl);
      }

      // Two RK4 trajectories gliding downhill on V(x,y): one from near origin, one from outer wall
      const hSteps = 900;
      const hDt = 0.015;
      const innerTraj = integrateHopf2D(mu, 0.16, 0.04, hSteps, hDt);
      const outerTraj = integrateHopf2D(mu, 1.56, 0.0, hSteps, hDt);

      const addHopfLine = (pts: Array<[number, number]>, color: number) => {
        const v3s = pts.map(([x, y]) => new THREE.Vector3(x * sx, evalHopfV(mu, x, y) * sy + 0.035, y * sx));
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(v3s), new THREE.LineBasicMaterial({ color })));
      };
      addHopfLine(innerTraj, 0x62e5ff);
      addHopfLine(outerTraj, 0xff8a65);

      const orbIn = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x62f0ff }),
      );
      const orbOut = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xff8a65 }),
      );
      scene.add(orbIn);
      scene.add(orbOut);

      return {
        onFrame: (elapsed: number) => {
          const idx = Math.floor((elapsed * 95) % hSteps);
          const [ix, iy] = innerTraj[idx];
          const [ox, oy] = outerTraj[idx];
          orbIn.position.set(ix * sx, evalHopfV(mu, ix, iy) * sy + 0.055, iy * sx);
          orbOut.position.set(ox * sx, evalHopfV(mu, ox, oy) * sy + 0.055, oy * sx);
        },
      };
    },
    [mode, rho, mu, eqXY, limitR],
  );

  const lorenzRegime =
    rho < 24.74 ? '螺旋平衡点吸引区' : '混沌奇异吸引子 · 初值指数发散';

  return (
    <div className="three-lab-block">
      <ThreeViewport
        buildScene={buildScene}
        rebuildKey={`dyn-${mode}-${mode === 'lorenz' ? rho.toFixed(1) : mu.toFixed(2)}`}
        height={365}
        cameraPos={mode === 'lorenz' ? [4.6, 2.2, 5.2] : [4.2, 3.2, 4.4]}
        cameraTarget={[0, mode === 'lorenz' ? 0.1 : 0.35, 0]}
        backdrop="space"
        badge={
          mode === 'lorenz'
            ? `3D Lorenz 系统 · ρ = ${fmt(rho, 1)} · ${lorenzRegime}`
            : `3D 超临界 Hopf 势能曲面 · μ = ${fmt(mu, 2)} · ${mu > 0 ? `极限环半径 √μ = ${fmt(limitR, 2)}` : '单井吸引原点'}`
        }
        ariaLabel="三维 Lorenz 奇异吸引子双轨线发散与三维超临界 Hopf 墨西哥帽 Lyapunov 势能碗切换模型"
      />
      <div className="three-lab-controls">
        <div className="three-pill-row" role="tablist" aria-label="切换三维动力系统场景">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'lorenz'}
            className={mode === 'lorenz' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setMode('lorenz')}
          >
            3D Lorenz 奇异吸引子
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'hopf'}
            className={mode === 'hopf' ? 'three-pill three-pill--active' : 'three-pill'}
            onClick={() => setMode('hopf')}
          >
            3D Hopf 墨西哥帽 Lyapunov 势能碗
          </button>
        </div>

        {mode === 'lorenz' ? (
          <label className="three-slider">
            <span>
              瑞利参数 ρ = <strong>{fmt(rho, 1)}</strong> · σ = 10, β = 8/3 · Hopf 混沌阈值 ρ_H ≈ 24.74
            </span>
            <input
              type="range"
              min={2}
              max={32}
              step={0.5}
              value={rho}
              onChange={(e) => setRho(parseFloat(e.target.value))}
            />
          </label>
        ) : (
          <label className="three-slider">
            <span>
              分岔参数 μ = <strong>{fmt(mu, 2)}</strong> · V(x,y) = -μr²/2 + r⁴/4 · dV/dt = -(r³-μr)² ≤ 0
            </span>
            <input
              type="range"
              min={-1.0}
              max={1.5}
              step={0.05}
              value={mu}
              onChange={(e) => setMu(parseFloat(e.target.value))}
            />
          </label>
        )}

        <span className="three-metric num">
          {mode === 'lorenz'
            ? `双平衡点 C± = (±${fmt(eqXY, 2)}, ±${fmt(eqXY, 2)}, ${fmt(rho - 1, 1)}) · 初值差 Δx₀ = 0.02`
            : mu > 0
              ? `中心隆起失稳，内外双轨线滑落至半径 r = ${fmt(limitR, 2)} 极限环`
              : '全局单势井，全部轨线严格沿势能面下滑并收敛至原点'}
        </span>
      </div>
    </div>
  );
}

export const THREE_SCENES: Record<string, ComponentType> = {
  'ana-rouche-conformal': RoucheConformal3DScene,
  'ana-schwarz-harmonic': SchwarzHarmonic3DScene,
  'ana-lebesgue': LpUnitBall3DScene,
  'ana-pde-heat-wave': PdeHeatWave3DScene,
  'ana-burgers-shock': BurgersShock3DScene,
  'ana-phase-lyapunov': PhaseLyapunov3DScene,
};
