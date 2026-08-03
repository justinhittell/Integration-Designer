import type { Settings, GroupType, RecruitingMeta } from '../types';

/**
 * Theme tokens for the canvas. E1 (OCI Style-Alignment PRD) + the Warm Industrial
 * restyle, extended to a multi-theme picker (`light` plus three dark options:
 * `industrial`, `slate`, `mono`). `mono` is the default for a fresh install and
 * the fallback for an unrecognised value.
 *
 * `light` uses the Oracle Redwood palette / notation tokens extracted from the
 * official OCI drawio library (see OCI-Style-Alignment-PRD.md Appendix A) —
 * presented to users as "Light Mode" — and is untouched by any of the dark themes.
 * The dark themes each have a distinct palette and character; see the palette
 * consts below (INDUSTRIAL / SLATE / MONOCHROME) for the design intent of each.
 */

export interface NodeTokens {
  bg: string;
  bgSelected: string;
  border: string;
  borderSelected: string;
  text: string;
  kindText: string;
  handle: string;
  shadow: string;
  shadowSelected: string;
  chipBg: string;
  chipText: string;
}

export interface EdgeTokens {
  stroke: string;
  strokeSelected: string;
  strokeCleartext: string;
  strokeTrigger: string;
  labelBg: string;
  labelText: string;
  labelBorder: string;
}

export interface GroupTokens {
  fill: string;
  stroke: string;
  borderStyle: 'solid' | 'dashed' | 'dotted';
  borderWidth: number;
  cornerRadius: number;
  labelAlign: 'center' | 'left';
}

export type GroupTokenSet = Record<GroupType, GroupTokens>;

export interface CanvasTokens {
  appBg: string;
  canvasBg: string;
  backgroundDots: string;
  controlsBg: string;
  controlsBorder: string;
  minimapBg: string;
  minimapBorder: string;
  minimapCapability: string;
  minimapSystem: string;
  colorMode: 'dark' | 'light';
}

// Chrome tokens for the app shell around the canvas (Toolbar, Palette, FieldPanel,
// PatternDrawer, DesignManager, SpecGenerator). Container bg/border reuse the
// existing `canvas.appBg`/`canvas.controlsBg`/`canvas.controlsBorder` tokens —
// these cover what's left: text hierarchy, accents, and form controls.
export interface PanelTokens {
  text: string;
  textMuted: string;
  textFaint: string;
  accent: string;          // logo, active toggle, primary solid-accent buttons
  accentBg: string;        // active/selected chip or row background
  accentSolidText: string; // text color on a solid-accent button
  secondary: string;       // second accent hue for a distinct action/heading
  warn: string;            // warning/gotcha text
  danger: string;          // delete/error text
  inputBg: string;
  inputBorder: string;
}

// One color per recruiting stateType — StateNode uses the same value for both
// border and text. `entry`/`normal` are the only keys a theme can choose to
// ignore: Light mode instead inherits the owning phase's stroke color there
// (see StateNode.tsx) to keep its pre-restyle behavior exactly unchanged.
export type StateTokens = Record<NonNullable<RecruitingMeta['stateType']>, string>;

export type ThemeId = 'light' | 'industrial' | 'slate' | 'mono';

export interface Theme {
  name: ThemeId;
  fontFamily: string;
  capability: NodeTokens;
  system: NodeTokens;
  edge: EdgeTokens;
  canvas: CanvasTokens;
  group: GroupTokenSet;
  panel: PanelTokens;
  state: StateTokens;
}

// Shared monospace stack for node type-tags.
export const MONO_FONT = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

// Oracle Redwood palette (Appendix A.1)
export const REDWOOD = {
  neutral1: '#F5F4F2',
  neutral2: '#DFDCD8',
  neutral3: '#9E9892',
  neutral4: '#70736E',
  ocean: '#2C5967',
  ivy: '#759C6C',
  sienna: '#AE562C',
  air: '#FCFBFA',
  bark: '#312D2A',
  oRed: '#C74634',
  rose: '#A36472',
} as const;

// Warm Industrial palette — warm charcoal instead of navy (kills the "AI" tell),
// desaturated stone neutrals, a single amber signal, rust + sage as secondary accents.
export const INDUSTRIAL = {
  ink900: '#171412',   // app background (warmest black)
  ink800: '#1C1917',   // canvas background
  ink700: '#262220',   // node / panel surface
  ink600: '#302B27',   // hover / selected surface
  line:   '#3A342F',   // hairline border
  line2:  '#4A433C',   // stronger border / phase lane
  dots:   '#2A2521',   // canvas background dots
  mist:   '#8A8178',   // muted text
  fog:    '#A8A096',   // secondary text + SYSTEM accent (stone)
  paper:  '#EDE7DD',   // primary text
  amber:  '#E08A2B',   // signal: CAPABILITY accent + selection
  amberHi:'#F0A54A',   // brighter amber (selected border)
  rust:   '#C4603A',   // STATE accent (warm)
  sage:   '#7FA99B',   // TRIGGER wire accent (cool + desaturated, distinct from amber)
  clay:   '#B4442E',   // cleartext / danger (deep warm red)
} as const;

// Slate — a cool "engineering console" dark theme: graphite-blue instead of
// charcoal, one crisp cobalt signal color, a coral secondary for STATE, teal
// for TRIGGER wires. Meant to read as precise/technical rather than warm.
export const SLATE = {
  ink900: '#0C0F14',
  ink800: '#11151C',
  ink700: '#1A1F29',
  ink600: '#232936',
  line:   '#2E3644',
  line2:  '#3D4759',
  dots:   '#161B24',
  mist:   '#6B7686',
  fog:    '#94A3B8',
  paper:  '#EAEDF2',
  accent:   '#5B8DEF', // signal: CAPABILITY accent + selection (cobalt)
  accentHi: '#7FA6F5',
  coral:  '#E2795A',   // STATE accent
  teal:   '#4FD1C5',   // TRIGGER wire accent
  red:    '#EF4444',   // cleartext / danger
} as const;

// Monochrome — true grayscale plus a single vivid signal color, reused for every
// "this matters" cue (selection, capability identity, warnings) rather than
// spreading meaning across several hues. Deliberately restrained/high-contrast.
export const MONOCHROME = {
  ink900: '#0A0A0A',
  ink800: '#111111',
  ink700: '#1C1C1C',
  ink600: '#282828',
  line:   '#3A3A3A',
  line2:  '#4A4A4A',
  dots:   '#161616',
  mist:   '#8A8A8A',
  fog:    '#B5B5B5',
  paper:  '#F5F5F5',
  signal:   '#D6FF3F', // the one accent: CAPABILITY, selection, "selected" state, warn
  signalHi: '#E4FF7A',
  red:    '#FF5C5C',   // cleartext / danger — the only other hue in the palette
} as const;

// Warm Industrial group containers.
const INDUSTRIAL_GROUPS: GroupTokenSet = {
  location: { fill: INDUSTRIAL.ink700, stroke: INDUSTRIAL.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  other: { fill: 'transparent', stroke: INDUSTRIAL.mist, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  ociRegion: { fill: INDUSTRIAL.ink700, stroke: INDUSTRIAL.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  availabilityDomain: { fill: INDUSTRIAL.ink700, stroke: INDUSTRIAL.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  faultDomain: { fill: INDUSTRIAL.ink700, stroke: INDUSTRIAL.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 7, labelAlign: 'center' },
  compartment: { fill: 'transparent', stroke: INDUSTRIAL.rust, borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tenancy: { fill: 'transparent', stroke: INDUSTRIAL.line, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tier: { fill: 'transparent', stroke: INDUSTRIAL.mist, borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  vcn: { fill: 'transparent', stroke: INDUSTRIAL.rust, borderStyle: 'dashed', borderWidth: 2, cornerRadius: 8, labelAlign: 'left' },
  subnet: { fill: 'transparent', stroke: INDUSTRIAL.rust, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'left' },
  userGroup: { fill: INDUSTRIAL.ink700, stroke: INDUSTRIAL.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  phase: { fill: INDUSTRIAL.ink700, stroke: INDUSTRIAL.line2, borderStyle: 'solid', borderWidth: 1, cornerRadius: 6, labelAlign: 'center' },
};

const SLATE_GROUPS: GroupTokenSet = {
  location: { fill: SLATE.ink700, stroke: SLATE.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  other: { fill: 'transparent', stroke: SLATE.mist, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  ociRegion: { fill: SLATE.ink700, stroke: SLATE.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  availabilityDomain: { fill: SLATE.ink700, stroke: SLATE.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  faultDomain: { fill: SLATE.ink700, stroke: SLATE.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 7, labelAlign: 'center' },
  compartment: { fill: 'transparent', stroke: SLATE.coral, borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tenancy: { fill: 'transparent', stroke: SLATE.line, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tier: { fill: 'transparent', stroke: SLATE.mist, borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  vcn: { fill: 'transparent', stroke: SLATE.coral, borderStyle: 'dashed', borderWidth: 2, cornerRadius: 8, labelAlign: 'left' },
  subnet: { fill: 'transparent', stroke: SLATE.coral, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'left' },
  userGroup: { fill: SLATE.ink700, stroke: SLATE.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  phase: { fill: SLATE.ink700, stroke: SLATE.line2, borderStyle: 'solid', borderWidth: 1, cornerRadius: 6, labelAlign: 'center' },
};

const MONOCHROME_GROUPS: GroupTokenSet = {
  location: { fill: MONOCHROME.ink700, stroke: MONOCHROME.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  other: { fill: 'transparent', stroke: MONOCHROME.mist, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  ociRegion: { fill: MONOCHROME.ink700, stroke: MONOCHROME.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  availabilityDomain: { fill: MONOCHROME.ink700, stroke: MONOCHROME.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  faultDomain: { fill: MONOCHROME.ink700, stroke: MONOCHROME.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 7, labelAlign: 'center' },
  compartment: { fill: 'transparent', stroke: MONOCHROME.signal, borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tenancy: { fill: 'transparent', stroke: MONOCHROME.line, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tier: { fill: 'transparent', stroke: MONOCHROME.mist, borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  vcn: { fill: 'transparent', stroke: MONOCHROME.signal, borderStyle: 'dashed', borderWidth: 2, cornerRadius: 8, labelAlign: 'left' },
  subnet: { fill: 'transparent', stroke: MONOCHROME.signal, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'left' },
  userGroup: { fill: MONOCHROME.ink700, stroke: MONOCHROME.line, borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  phase: { fill: MONOCHROME.ink700, stroke: MONOCHROME.line2, borderStyle: 'solid', borderWidth: 1, cornerRadius: 6, labelAlign: 'center' },
};

// Redwood group tokens (Appendix A.4 logical / A.5 physical grouping boxes).
const REDWOOD_GROUPS: GroupTokenSet = {
  location: { fill: REDWOOD.neutral1, stroke: REDWOOD.neutral3, borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  other: { fill: 'transparent', stroke: REDWOOD.bark, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  ociRegion: { fill: REDWOOD.neutral1, stroke: REDWOOD.neutral3, borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  availabilityDomain: { fill: REDWOOD.neutral2, stroke: REDWOOD.neutral3, borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  faultDomain: { fill: REDWOOD.air, stroke: REDWOOD.neutral3, borderStyle: 'solid', borderWidth: 1, cornerRadius: 7, labelAlign: 'center' },
  compartment: { fill: 'transparent', stroke: REDWOOD.sienna, borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tenancy: { fill: 'transparent', stroke: REDWOOD.neutral3, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tier: { fill: 'transparent', stroke: REDWOOD.neutral3, borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  vcn: { fill: 'transparent', stroke: REDWOOD.sienna, borderStyle: 'dashed', borderWidth: 2, cornerRadius: 8, labelAlign: 'left' },
  subnet: { fill: 'transparent', stroke: REDWOOD.sienna, borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'left' },
  userGroup: { fill: REDWOOD.neutral1, stroke: REDWOOD.neutral3, borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  phase: { fill: REDWOOD.neutral1, stroke: REDWOOD.neutral3, borderStyle: 'solid', borderWidth: 1, cornerRadius: 6, labelAlign: 'center' },
};

// App-shell chrome (Toolbar, Palette, FieldPanel, PatternDrawer, DesignManager,
// SpecGenerator) — previously hardcoded to the old navy/cyan/violet literals and
// completely ignored the theme setting.
const INDUSTRIAL_PANEL: PanelTokens = {
  text: INDUSTRIAL.paper,
  textMuted: INDUSTRIAL.mist,
  textFaint: INDUSTRIAL.line2,
  accent: INDUSTRIAL.amber,
  accentBg: INDUSTRIAL.ink600,
  accentSolidText: INDUSTRIAL.ink900,
  secondary: INDUSTRIAL.rust,
  warn: INDUSTRIAL.amber,
  danger: INDUSTRIAL.clay,
  inputBg: INDUSTRIAL.ink700,
  inputBorder: INDUSTRIAL.line2,
};

const SLATE_PANEL: PanelTokens = {
  text: SLATE.paper,
  textMuted: SLATE.mist,
  textFaint: SLATE.line2,
  accent: SLATE.accent,
  accentBg: SLATE.ink600,
  accentSolidText: SLATE.paper,
  secondary: SLATE.teal,
  warn: SLATE.coral,
  danger: SLATE.red,
  inputBg: SLATE.ink700,
  inputBorder: SLATE.line2,
};

const MONOCHROME_PANEL: PanelTokens = {
  text: MONOCHROME.paper,
  textMuted: MONOCHROME.mist,
  textFaint: MONOCHROME.line2,
  accent: MONOCHROME.signal,
  accentBg: MONOCHROME.ink600,
  accentSolidText: MONOCHROME.ink900,
  secondary: MONOCHROME.fog,
  warn: MONOCHROME.signal,
  danger: MONOCHROME.red,
  inputBg: MONOCHROME.ink700,
  inputBorder: MONOCHROME.line2,
};

const LIGHT_PANEL: PanelTokens = {
  text: REDWOOD.bark,
  textMuted: REDWOOD.neutral4,
  textFaint: REDWOOD.neutral3,
  accent: REDWOOD.sienna,
  accentBg: REDWOOD.neutral2,
  accentSolidText: REDWOOD.air,
  secondary: REDWOOD.ocean,
  warn: REDWOOD.sienna,
  danger: REDWOOD.oRed,
  inputBg: REDWOOD.air,
  inputBorder: REDWOOD.neutral3,
};

const INDUSTRIAL_STATE: StateTokens = {
  entry: INDUSTRIAL.fog,
  normal: INDUSTRIAL.fog,
  selected: INDUSTRIAL.amber,
  approval: INDUSTRIAL.rust,
  terminalRejected: INDUSTRIAL.clay,
  terminalWithdrawn: INDUSTRIAL.mist,
};

const SLATE_STATE: StateTokens = {
  entry: SLATE.fog,
  normal: SLATE.fog,
  selected: SLATE.accent,
  approval: SLATE.coral,
  terminalRejected: SLATE.red,
  terminalWithdrawn: SLATE.mist,
};

const MONOCHROME_STATE: StateTokens = {
  entry: MONOCHROME.fog,
  normal: MONOCHROME.fog,
  selected: MONOCHROME.signal,
  approval: MONOCHROME.paper,
  terminalRejected: MONOCHROME.red,
  terminalWithdrawn: MONOCHROME.mist,
};

const INDUSTRIAL_THEME: Theme = {
  name: 'industrial',
  fontFamily: 'system-ui, sans-serif',
  capability: {
    bg: INDUSTRIAL.ink700, bgSelected: INDUSTRIAL.ink600,
    border: INDUSTRIAL.line, borderSelected: INDUSTRIAL.amberHi,
    text: INDUSTRIAL.paper, kindText: INDUSTRIAL.amber, handle: INDUSTRIAL.amber,
    shadow: '0 1px 2px #00000040', shadowSelected: `0 0 0 2px ${INDUSTRIAL.amber}55`,
    chipBg: INDUSTRIAL.ink600, chipText: INDUSTRIAL.fog,
  },
  system: {
    bg: INDUSTRIAL.ink700, bgSelected: INDUSTRIAL.ink600,
    border: INDUSTRIAL.line, borderSelected: INDUSTRIAL.amberHi,
    text: INDUSTRIAL.paper, kindText: INDUSTRIAL.fog, handle: INDUSTRIAL.fog,
    shadow: '0 1px 2px #00000040', shadowSelected: `0 0 0 2px ${INDUSTRIAL.amber}55`,
    chipBg: INDUSTRIAL.ink600, chipText: INDUSTRIAL.fog,
  },
  edge: {
    stroke: '#6E655C', strokeSelected: INDUSTRIAL.amber, strokeCleartext: INDUSTRIAL.clay,
    strokeTrigger: INDUSTRIAL.sage,
    labelBg: INDUSTRIAL.ink700, labelText: INDUSTRIAL.paper, labelBorder: INDUSTRIAL.line,
  },
  canvas: {
    appBg: INDUSTRIAL.ink900, canvasBg: INDUSTRIAL.ink800, backgroundDots: INDUSTRIAL.dots,
    controlsBg: INDUSTRIAL.ink700, controlsBorder: INDUSTRIAL.line,
    minimapBg: INDUSTRIAL.ink800, minimapBorder: INDUSTRIAL.line,
    minimapCapability: INDUSTRIAL.amber, minimapSystem: INDUSTRIAL.fog,
    colorMode: 'dark',
  },
  group: INDUSTRIAL_GROUPS,
  panel: INDUSTRIAL_PANEL,
  state: INDUSTRIAL_STATE,
};

const SLATE_THEME: Theme = {
  name: 'slate',
  fontFamily: 'system-ui, sans-serif',
  capability: {
    bg: SLATE.ink700, bgSelected: SLATE.ink600,
    border: SLATE.line, borderSelected: SLATE.accentHi,
    text: SLATE.paper, kindText: SLATE.accent, handle: SLATE.accent,
    shadow: '0 1px 2px #00000040', shadowSelected: `0 0 0 2px ${SLATE.accent}55`,
    chipBg: SLATE.ink600, chipText: SLATE.fog,
  },
  system: {
    bg: SLATE.ink700, bgSelected: SLATE.ink600,
    border: SLATE.line, borderSelected: SLATE.accentHi,
    text: SLATE.paper, kindText: SLATE.fog, handle: SLATE.fog,
    shadow: '0 1px 2px #00000040', shadowSelected: `0 0 0 2px ${SLATE.accent}55`,
    chipBg: SLATE.ink600, chipText: SLATE.fog,
  },
  edge: {
    stroke: '#525C6B', strokeSelected: SLATE.accent, strokeCleartext: SLATE.red,
    strokeTrigger: SLATE.teal,
    labelBg: SLATE.ink700, labelText: SLATE.paper, labelBorder: SLATE.line,
  },
  canvas: {
    appBg: SLATE.ink900, canvasBg: SLATE.ink800, backgroundDots: SLATE.dots,
    controlsBg: SLATE.ink700, controlsBorder: SLATE.line,
    minimapBg: SLATE.ink800, minimapBorder: SLATE.line,
    minimapCapability: SLATE.accent, minimapSystem: SLATE.fog,
    colorMode: 'dark',
  },
  group: SLATE_GROUPS,
  panel: SLATE_PANEL,
  state: SLATE_STATE,
};

const MONOCHROME_THEME: Theme = {
  name: 'mono',
  fontFamily: 'system-ui, sans-serif',
  capability: {
    bg: MONOCHROME.ink700, bgSelected: MONOCHROME.ink600,
    border: MONOCHROME.line, borderSelected: MONOCHROME.signalHi,
    text: MONOCHROME.paper, kindText: MONOCHROME.signal, handle: MONOCHROME.signal,
    shadow: '0 1px 2px #00000040', shadowSelected: `0 0 0 2px ${MONOCHROME.signal}55`,
    chipBg: MONOCHROME.ink600, chipText: MONOCHROME.fog,
  },
  system: {
    bg: MONOCHROME.ink700, bgSelected: MONOCHROME.ink600,
    border: MONOCHROME.line, borderSelected: MONOCHROME.signalHi,
    text: MONOCHROME.paper, kindText: MONOCHROME.fog, handle: MONOCHROME.fog,
    shadow: '0 1px 2px #00000040', shadowSelected: `0 0 0 2px ${MONOCHROME.signal}55`,
    chipBg: MONOCHROME.ink600, chipText: MONOCHROME.fog,
  },
  edge: {
    stroke: '#5A5A5A', strokeSelected: MONOCHROME.signal, strokeCleartext: MONOCHROME.red,
    strokeTrigger: MONOCHROME.paper,
    labelBg: MONOCHROME.ink700, labelText: MONOCHROME.paper, labelBorder: MONOCHROME.line,
  },
  canvas: {
    appBg: MONOCHROME.ink900, canvasBg: MONOCHROME.ink800, backgroundDots: MONOCHROME.dots,
    controlsBg: MONOCHROME.ink700, controlsBorder: MONOCHROME.line,
    minimapBg: MONOCHROME.ink800, minimapBorder: MONOCHROME.line,
    minimapCapability: MONOCHROME.signal, minimapSystem: MONOCHROME.fog,
    colorMode: 'dark',
  },
  group: MONOCHROME_GROUPS,
  panel: MONOCHROME_PANEL,
  state: MONOCHROME_STATE,
};

// Light Mode: built on the Oracle Redwood palette. capability = OCI component
// (Air fill / Ivy stroke); system = external component (Neutral-1 fill / Bark
// stroke). Selection accent = Sienna. Connectors in Bark. Canvas in Air. (Appendix A.2–A.5)
const LIGHT_THEME: Theme = {
  name: 'light',
  fontFamily: "'Oracle Sans', Arial, Calibri, sans-serif",
  capability: {
    bg: REDWOOD.air,
    bgSelected: '#EEF3EC', // faint Ivy tint
    border: REDWOOD.ivy,
    borderSelected: REDWOOD.sienna,
    text: REDWOOD.bark,
    kindText: REDWOOD.ivy,
    handle: REDWOOD.ivy,
    shadow: '0 1px 3px #31292608',
    shadowSelected: `0 0 0 2px ${REDWOOD.sienna}55`,
    chipBg: REDWOOD.neutral2,
    chipText: REDWOOD.bark,
  },
  system: {
    bg: REDWOOD.neutral1,
    bgSelected: REDWOOD.neutral2,
    border: REDWOOD.bark,
    borderSelected: REDWOOD.sienna,
    text: REDWOOD.bark,
    kindText: REDWOOD.ocean,
    handle: REDWOOD.bark,
    shadow: '0 1px 3px #31292608',
    shadowSelected: `0 0 0 2px ${REDWOOD.sienna}55`,
    chipBg: REDWOOD.neutral2,
    chipText: REDWOOD.bark,
  },
  edge: {
    stroke: REDWOOD.bark,
    strokeSelected: REDWOOD.sienna,
    strokeCleartext: REDWOOD.oRed,
    strokeTrigger: REDWOOD.ocean,
    labelBg: REDWOOD.air,
    labelText: REDWOOD.bark,
    labelBorder: REDWOOD.neutral3,
  },
  canvas: {
    appBg: REDWOOD.neutral2,
    canvasBg: REDWOOD.air,
    backgroundDots: REDWOOD.neutral2,
    controlsBg: REDWOOD.air,
    controlsBorder: REDWOOD.neutral3,
    minimapBg: REDWOOD.neutral1,
    minimapBorder: REDWOOD.neutral3,
    minimapCapability: REDWOOD.ivy,
    minimapSystem: REDWOOD.neutral3,
    colorMode: 'light',
  },
  group: REDWOOD_GROUPS,
  panel: LIGHT_PANEL,
  // entry/normal are handled specially in StateNode.tsx for light — it inherits
  // the owning phase's stroke color instead of a fixed token (pre-restyle behavior,
  // left untouched). The values here are unused fallbacks for that pair.
  state: {
    entry: REDWOOD.bark,
    normal: REDWOOD.bark,
    selected: REDWOOD.ivy,
    approval: REDWOOD.sienna,
    terminalRejected: REDWOOD.oRed,
    terminalWithdrawn: REDWOOD.oRed,
  },
};

export const THEME_LIST: { id: ThemeId; label: string }[] = [
  { id: 'light', label: 'Light (Redwood)' },
  { id: 'industrial', label: 'Industrial' },
  { id: 'slate', label: 'Slate' },
  { id: 'mono', label: 'Mono' },
];

const THEMES: Record<ThemeId, Theme> = {
  light: LIGHT_THEME,
  industrial: INDUSTRIAL_THEME,
  slate: SLATE_THEME,
  mono: MONOCHROME_THEME,
};

export function getTheme(theme: Settings['theme']): Theme {
  return THEMES[theme] ?? MONOCHROME_THEME;
}
