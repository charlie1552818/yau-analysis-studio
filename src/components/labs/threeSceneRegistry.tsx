import { lazy } from 'react';

export const THREE_LAB_IDS: ReadonlySet<string> = new Set([
  'ana-rouche-conformal',
  'ana-schwarz-harmonic',
  'ana-lebesgue',
  'ana-pde-heat-wave',
  'ana-burgers-shock',
  'ana-phase-lyapunov',
]);

export const LazyThreeScene = lazy(() =>
  import('./ThreeAnalysisScenes').then((mod) => ({
    default: function ThreeSceneDispatcher({ labId }: { labId: string }) {
      const Comp = mod.THREE_SCENES[labId];
      return Comp ? <Comp /> : null;
    },
  })),
);
