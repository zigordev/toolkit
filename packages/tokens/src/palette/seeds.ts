import type { Mode, Product } from '../index.ts';
import type { Oklch } from './color.ts';
import type { RampOverrides } from './ramp.ts';

export const statusRamps = ['danger', 'success', 'warning', 'info'] as const;
export const ramps = ['accent', 'neutral', ...statusRamps] as const;

export type StatusRamp = (typeof statusRamps)[number];
export type RampName = (typeof ramps)[number];
export type Palette = 'default' | Product;

export type ModeOverrides = Partial<Record<Mode, RampOverrides>>;

export interface RampSeed {
  seed: Oklch;
  overrides?: ModeOverrides;
}

export interface Colours {
  accent: RampSeed;
  neutral: RampSeed;
  status: Record<StatusRamp, RampSeed>;
}

interface DarkSurfaces {
  readonly chroma: number;
  readonly chromaStep?: number;
  readonly darker?: number;
}

const liftedSurfaces = [0.255, 0.285, 0.315, 0.345, 0.375, 0.415, 0.47];

function lifted({ chroma, chromaStep = 0.0015, darker = 0 }: DarkSurfaces): RampOverrides {
  const overrides: RampOverrides = {};
  liftedSurfaces.forEach((l, index) => {
    overrides[(index + 1) as keyof RampOverrides] = {
      l: l - darker,
      c: chroma + index * chromaStep,
    };
  });
  return overrides;
}

function background(seed: Oklch, dark: DarkSurfaces): RampSeed {
  return { seed, overrides: { dark: lifted(dark) } };
}

function brightInDark(seed: Oklch, share: number): RampSeed {
  return { seed, overrides: { dark: { 11: { l: 0.8, c: seed.c * share } } } };
}

export const backgrounds = {
  anthracite: background({ l: 0.56, c: 0.024, h: 215 }, { chroma: 0.013 }),
  ash: background({ l: 0.56, c: 0.006, h: 250 }, { chroma: 0.004 }),
  graphite: background(
    { l: 0.55, c: 0.012, h: 264 },
    { chroma: 0.012, chromaStep: 0.0008, darker: 0.045 }
  ),
  ivory: background({ l: 0.56, c: 0.018, h: 88 }, { chroma: 0.01 }),
  pine: background({ l: 0.56, c: 0.032, h: 168 }, { chroma: 0.018 }),
  plum: background({ l: 0.56, c: 0.035, h: 318 }, { chroma: 0.02 }),
  umber: background({ l: 0.56, c: 0.018, h: 62 }, { chroma: 0.011 }),
};

export const accents = {
  lavender: brightInDark({ l: 0.76, c: 0.12, h: 295 }, 0.85),
  mint: brightInDark({ l: 0.81, c: 0.105, h: 175 }, 0.85),
  copper: brightInDark({ l: 0.62, c: 0.14, h: 52 }, 0.85),
  cobalt: brightInDark({ l: 0.5, c: 0.25, h: 264 }, 0.42),
  scarlet: brightInDark({ l: 0.5756, c: 0.2221, h: 28.53 }, 0.85),
  baize: brightInDark({ l: 0.4437, c: 0.1033, h: 157.42 }, 0.85),
  apricot: brightInDark({ l: 0.81, c: 0.11, h: 60 }, 0.85),
};

const status: Record<StatusRamp, Oklch> = {
  danger: { l: 0.6, c: 0.2, h: 18 },
  success: { l: 0.64, c: 0.15, h: 155 },
  warning: { l: 0.82, c: 0.15, h: 90 },
  info: { l: 0.64, c: 0.13, h: 245 },
};

function colours(
  neutral: RampSeed,
  accent: RampSeed,
  moved: Partial<Record<StatusRamp, Oklch>> = {}
): Colours {
  const seeds = { ...status, ...moved };
  return {
    accent,
    neutral,
    status: {
      danger: brightInDark(seeds.danger, 0.75),
      success: brightInDark(seeds.success, 0.75),
      warning: brightInDark(seeds.warning, 0.75),
      info: brightInDark(seeds.info, 0.75),
    },
  };
}

export const palettes: Record<Palette, Colours> = {
  default: colours(backgrounds.anthracite, accents.lavender),
  gpool: colours(backgrounds.pine, accents.mint, { success: { l: 0.64, c: 0.15, h: 135 } }),
  'trading-bot': colours(backgrounds.plum, accents.copper, {
    danger: { l: 0.6, c: 0.2, h: 12 },
  }),
  cv: colours(backgrounds.graphite, accents.cobalt),
  kini: colours(backgrounds.ash, accents.scarlet, { danger: { l: 0.6, c: 0.2, h: 350 } }),
  mustache: colours(backgrounds.ivory, accents.baize, {
    success: { l: 0.64, c: 0.14, h: 215 },
    info: { l: 0.64, c: 0.13, h: 275 },
  }),
  'co-live': colours(backgrounds.umber, accents.apricot, {
    warning: { l: 0.82, c: 0.15, h: 100 },
  }),
};

export const statusInkHue = 270;
