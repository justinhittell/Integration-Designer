import type { Settings, GroupType } from '../types';

/**
 * Theme tokens for the canvas. E1 (OCI Style-Alignment PRD).
 *
 * `dark` reproduces the original hardcoded literals exactly so the default
 * theme is visually unchanged. `redwood` uses the Oracle Redwood palette /
 * notation tokens extracted from the official OCI drawio library
 * (see OCI-Style-Alignment-PRD.md Appendix A).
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

export interface Theme {
  name: 'dark' | 'redwood';
  fontFamily: string;
  capability: NodeTokens;
  system: NodeTokens;
  edge: EdgeTokens;
  canvas: CanvasTokens;
  group: GroupTokenSet;
}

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

// Dark-theme analogs for group containers (no official Oracle spec for dark mode;
// reuses the app's existing slate/amber palette so groups read consistently with
// the rest of the dark UI). Redwood values below are the authoritative ones (Appendix A.4/A.5).
const DARK_GROUPS: GroupTokenSet = {
  location: { fill: '#1e293b', stroke: '#334155', borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  other: { fill: 'transparent', stroke: '#475569', borderStyle: 'dashed', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  ociRegion: { fill: '#1e293b', stroke: '#334155', borderStyle: 'solid', borderWidth: 1, cornerRadius: 10, labelAlign: 'center' },
  availabilityDomain: { fill: '#243244', stroke: '#334155', borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  faultDomain: { fill: '#0f172a', stroke: '#334155', borderStyle: 'solid', borderWidth: 1, cornerRadius: 7, labelAlign: 'center' },
  compartment: { fill: 'transparent', stroke: '#f59e0b', borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tenancy: { fill: 'transparent', stroke: '#475569', borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  tier: { fill: 'transparent', stroke: '#475569', borderStyle: 'dotted', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  vcn: { fill: 'transparent', stroke: '#f59e0b', borderStyle: 'dashed', borderWidth: 2, cornerRadius: 8, labelAlign: 'left' },
  subnet: { fill: 'transparent', stroke: '#f59e0b', borderStyle: 'dashed', borderWidth: 1, cornerRadius: 8, labelAlign: 'left' },
  userGroup: { fill: '#1e293b', stroke: '#334155', borderStyle: 'solid', borderWidth: 1, cornerRadius: 8, labelAlign: 'center' },
  phase: { fill: '#1a2942', stroke: '#3b5580', borderStyle: 'solid', borderWidth: 1, cornerRadius: 6, labelAlign: 'center' },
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

const DARK: Theme = {
  name: 'dark',
  fontFamily: 'system-ui, sans-serif',
  capability: {
    bg: '#155e75',
    bgSelected: '#0e7490',
    border: '#0891b2',
    borderSelected: '#22d3ee',
    text: '#e0f2fe',
    kindText: '#67e8f9',
    handle: '#22d3ee',
    shadow: '0 2px 8px #0003',
    shadowSelected: '0 0 0 2px #22d3ee44',
    chipBg: '#1e3a5f',
    chipText: '#7dd3fc',
  },
  system: {
    bg: '#3b0764',
    bgSelected: '#4c1d95',
    border: '#7c3aed',
    borderSelected: '#a855f7',
    text: '#ede9fe',
    kindText: '#c4b5fd',
    handle: '#a855f7',
    shadow: '0 2px 8px #0003',
    shadowSelected: '0 0 0 2px #a855f744',
    chipBg: '#2e1065',
    chipText: '#c4b5fd',
  },
  edge: {
    stroke: '#94a3b8',
    strokeSelected: '#f59e0b',
    strokeCleartext: '#ef4444',
    strokeTrigger: '#38bdf8',
    labelBg: '#1e293b',
    labelText: '#cbd5e1',
    labelBorder: '#334155',
  },
  canvas: {
    appBg: '#0a0f1e',
    canvasBg: '#0f172a',
    backgroundDots: '#1e293b',
    controlsBg: '#1e293b',
    controlsBorder: '#334155',
    minimapBg: '#0f172a',
    minimapBorder: '#1e293b',
    minimapCapability: '#155e75',
    minimapSystem: '#3b0764',
    colorMode: 'dark',
  },
  group: DARK_GROUPS,
};

// Redwood: capability = OCI component (Air fill / Ivy stroke); system = external
// component (Neutral-1 fill / Bark stroke). Selection accent = Sienna.
// Connectors in Bark. Canvas in Air. (Appendix A.2–A.5)
const REDWOOD_THEME: Theme = {
  name: 'redwood',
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
};

export function getTheme(theme: Settings['theme']): Theme {
  return theme === 'redwood' ? REDWOOD_THEME : DARK;
}
