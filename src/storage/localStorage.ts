import type { Design, Pattern, Settings } from '../types';
import { SEEDED_PATTERNS } from '../data/seededPatterns';

const SCHEMA_VERSION = '4';
const WARN_THRESHOLD_BYTES = 4 * 1024 * 1024; // 4 MB

const KEYS = {
  schemaVersion: 'orc.schemaVersion',
  patterns: 'orc.patterns',
  designs: 'orc.designs',
  activeDesignId: 'orc.activeDesignId',
  settings: 'orc.settings',
} as const;

function getStorageUsageBytes(): number {
  let total = 0;
  for (const key of Object.keys(localStorage)) {
    const val = localStorage.getItem(key);
    if (val) total += key.length + val.length;
  }
  return total * 2; // UTF-16
}

export function checkStorageUsage(onWarn?: () => void): void {
  const bytes = getStorageUsageBytes();
  if (bytes > WARN_THRESHOLD_BYTES) {
    console.warn(`[ORC Studio] localStorage usage ~${(bytes / 1024 / 1024).toFixed(1)} MB — approaching browser limit. Consider exporting JSON.`);
    onWarn?.();
  }
}

function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function setItem(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Migration: if schemaVersion < 2, add security fields if missing
function runMigration(designs: Design[]): Design[] {
  return designs.map((d) => ({
    ...d,
    nodes: d.nodes.map((n) => ({
      ...n,
      security: n.security ?? {},
    })),
    wires: d.wires.map((w) => ({
      ...w,
      security: w.security ?? {},
    })),
  }));
}

export function initStorage(): {
  designs: Design[];
  patterns: Pattern[];
  activeDesignId: string;
  settings: Settings;
} {
  const version = localStorage.getItem(KEYS.schemaVersion);
  let designs = getItem<Design[]>(KEYS.designs, []);
  const patterns = getItem<Pattern[]>(KEYS.patterns, []);
  const defaultSettings: Settings = {
    theme: 'industrial',
    arrowMode: 'snap',
    securityOverlayOn: false,
  };
  const settings = getItem<Settings>(KEYS.settings, defaultSettings);
  // Pre-rename theme value ("Redwood theme" → "Light Mode"); remap so old saves don't
  // silently fall back to dark.
  if ((settings.theme as string) === 'redwood') {
    settings.theme = 'light';
  }
  // Pre-multi-theme value ("dark" → the single old dark theme, now named "industrial");
  // remap so old saves keep their look instead of falling through to the getTheme() default.
  if ((settings.theme as string) === 'dark') {
    settings.theme = 'industrial';
  }

  // Run migration if needed
  if (version == null || parseInt(version) < 2) {
    designs = runMigration(designs);
  }
  // v3 (E3 grouping): additive only — new OrcNode fields (parentId, width, height,
  // groupType) are optional and default to absent, which behaves exactly like v2.
  // v4 (recruiting R1-R4): additive only — new OrcNode.recruiting, Design.mode fields
  // are optional and default to absent, which behaves exactly like v3.
  localStorage.setItem(KEYS.schemaVersion, SCHEMA_VERSION);

  // Seed patterns on first run
  const seededIds = SEEDED_PATTERNS.map((p) => p.id);
  const userPatterns = patterns.filter((p) => !seededIds.includes(p.id));
  const mergedPatterns = [...SEEDED_PATTERNS, ...userPatterns];

  let activeDesignId = localStorage.getItem(KEYS.activeDesignId) ?? '';

  // Create a default design if none exist
  if (designs.length === 0) {
    const newDesign: Design = {
      id: crypto.randomUUID(),
      name: 'Untitled Design',
      nodes: [],
      wires: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    designs = [newDesign];
    activeDesignId = newDesign.id;
  } else if (!designs.find((d) => d.id === activeDesignId)) {
    activeDesignId = designs[0].id;
  }

  return { designs, patterns: mergedPatterns, activeDesignId, settings };
}

export function saveDesigns(designs: Design[]): void {
  setItem(KEYS.designs, designs);
  localStorage.setItem(KEYS.schemaVersion, SCHEMA_VERSION);
}

export function saveActiveDesignId(id: string): void {
  localStorage.setItem(KEYS.activeDesignId, id);
}

export function savePatterns(patterns: Pattern[]): void {
  setItem(KEYS.patterns, patterns);
}

export function saveSettings(settings: Settings): void {
  setItem(KEYS.settings, settings);
}

export function exportAllJson(): string {
  return JSON.stringify({
    schemaVersion: SCHEMA_VERSION,
    designs: getItem<Design[]>(KEYS.designs, []),
    patterns: getItem<Pattern[]>(KEYS.patterns, []),
    settings: getItem<Settings>(KEYS.settings, { theme: 'industrial', arrowMode: 'snap', securityOverlayOn: false }),
  }, null, 2);
}

export function importAllJson(json: string): void {
  try {
    const data = JSON.parse(json);
    if (data.designs) setItem(KEYS.designs, data.designs);
    if (data.patterns) setItem(KEYS.patterns, data.patterns);
    if (data.settings) setItem(KEYS.settings, data.settings);
    localStorage.setItem(KEYS.schemaVersion, SCHEMA_VERSION);
  } catch (e) {
    throw new Error(`Invalid JSON: ${e}`);
  }
}
