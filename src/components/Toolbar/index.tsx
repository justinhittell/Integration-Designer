import { useState, useRef } from 'react';
import { useReactFlow } from '@xyflow/react';
import { toPng } from 'html-to-image';
import { useStore } from '../../store';
import { getTheme, THEME_LIST } from '../../theme';
import { exportAllJson, importAllJson } from '../../storage/localStorage';
import { SpecGeneratorModal } from '../SpecGenerator';
import { DesignManagerModal } from '../DesignManager';

export function Toolbar() {
  const designs = useStore((s) => s.designs);
  const activeDesignId = useStore((s) => s.activeDesignId);
  const settings = useStore((s) => s.settings);
  const snapToGrid = useStore((s) => s.snapToGrid);
  const patternDrawerOpen = useStore((s) => s.patternDrawerOpen);
  const storageWarning = useStore((s) => s.storageWarning);
  const patterns = useStore((s) => s.patterns);

  const updateDesignName = useStore((s) => s.updateDesignName);
  const createDesign = useStore((s) => s.createDesign);
  const setActiveDesign = useStore((s) => s.setActiveDesign);
  const updateSettings = useStore((s) => s.updateSettings);
  const setSnapToGrid = useStore((s) => s.setSnapToGrid);
  const setPatternDrawerOpen = useStore((s) => s.setPatternDrawerOpen);
  const setStorageWarning = useStore((s) => s.setStorageWarning);
  const importDesign = useStore((s) => s.importDesign);
  const instantiatePattern = useStore((s) => s.instantiatePattern);

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [showSpec, setShowSpec] = useState(false);
  const [showDesignManager, setShowDesignManager] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const rf = useReactFlow();

  const activeDesign = designs.find((d) => d.id === activeDesignId);

  const handleNameClick = () => {
    setNameValue(activeDesign?.name ?? '');
    setEditingName(true);
  };

  const handleNameBlur = () => {
    updateDesignName(nameValue);
    setEditingName(false);
  };

  const handlePngExport = async () => {
    const el = document.querySelector('.react-flow__viewport') as HTMLElement | null;
    if (!el) return;
    try {
      const dataUrl = await toPng(el, { backgroundColor: getTheme(settings.theme).canvas.canvasBg, pixelRatio: 2 });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${(activeDesign?.name ?? 'design').replace(/\s+/g, '-')}.png`;
      a.click();
    } catch (e) {
      console.error('PNG export failed', e);
    }
  };

  const handleInsertStandardCsp = () => {
    const pattern = patterns.find((p) => p.id === 'R-CSP-1');
    if (!pattern) return;
    const viewport = rf.getViewport();
    const vpWidth = window.innerWidth - 180 - 240;
    const vpHeight = window.innerHeight - 48;
    const centerX = (-viewport.x + vpWidth / 2) / viewport.zoom;
    const centerY = (-viewport.y + vpHeight / 2) / viewport.zoom;
    instantiatePattern(pattern, centerX, centerY);
  };

  const handleJsonExport = () => {
    const json = exportAllJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orc-studio-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJsonImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = ev.target?.result as string;
        // Try importing as single design first
        const parsed = JSON.parse(json);
        if (parsed.nodes && parsed.wires && parsed.id) {
          importDesign(parsed);
        } else {
          importAllJson(json);
          window.location.reload();
        }
      } catch (err) {
        alert(`Import failed: ${err}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const theme = getTheme(settings.theme);
  const p = theme.panel;

  const btnStyle = (active?: boolean): React.CSSProperties => ({
    background: active ? p.accentBg : 'none',
    color: active ? p.accent : p.textMuted,
    border: `1px solid ${active ? p.accent : p.inputBorder}`,
    borderRadius: 4,
    padding: '4px 10px',
    fontSize: 11,
    cursor: 'pointer',
    fontWeight: active ? 700 : 400,
    whiteSpace: 'nowrap',
  });

  return (
    <>
      {showSpec && <SpecGeneratorModal onClose={() => setShowSpec(false)} />}
      {showDesignManager && <DesignManagerModal onClose={() => setShowDesignManager(false)} />}
      <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleJsonImport} />

      <div
        style={{
          height: 48,
          background: theme.canvas.appBg,
          borderBottom: `1px solid ${theme.canvas.controlsBorder}`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          gap: 8,
          zIndex: 100,
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div style={{ color: p.accent, fontWeight: 800, fontSize: 13, letterSpacing: 1, marginRight: 8, whiteSpace: 'nowrap' }}>
          ORC Studio
        </div>

        {/* Design selector */}
        {designs.length > 1 && (
          <select
            style={{
              background: theme.canvas.controlsBg, color: p.textMuted, border: `1px solid ${p.inputBorder}`,
              borderRadius: 4, padding: '4px 6px', fontSize: 11, cursor: 'pointer',
            }}
            value={activeDesignId}
            onChange={(e) => setActiveDesign(e.target.value)}
          >
            {designs.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        )}

        {/* Design name */}
        {editingName ? (
          <input
            autoFocus
            style={{
              background: p.inputBg, color: p.text, border: `1px solid ${p.accent}`,
              borderRadius: 4, padding: '4px 8px', fontSize: 13, fontWeight: 600, width: 220,
            }}
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={handleNameBlur}
            onKeyDown={(e) => { if (e.key === 'Enter') handleNameBlur(); if (e.key === 'Escape') setEditingName(false); }}
          />
        ) : (
          <button
            onClick={handleNameClick}
            style={{
              background: 'none', color: p.text, border: 'none',
              fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: '4px 4px',
            }}
            title="Click to rename"
          >
            {activeDesign?.name ?? 'Untitled'} ✏
          </button>
        )}

        <div style={{ flex: 1 }} />

        {storageWarning && (
          <span
            style={{ background: p.accentBg, color: p.warn, borderRadius: 4, padding: '2px 8px', fontSize: 11, cursor: 'pointer' }}
            onClick={() => { handleJsonExport(); setStorageWarning(false); }}
            title="Click to export JSON backup"
          >
            Storage ~4MB — click to export
          </span>
        )}

        <button style={btnStyle()} onClick={createDesign}>+ New</button>
        <button style={btnStyle()} onClick={() => setShowDesignManager(true)} title="Manage designs — open or delete old ones">
          🗂 Manage Designs
        </button>
        <button style={btnStyle()} onClick={() => setPatternDrawerOpen(!patternDrawerOpen)}>
          📚 Patterns
        </button>
        <button style={btnStyle()} onClick={handleInsertStandardCsp} title="Instantiate the standard 5-phase recruiting CSP, pre-arranged">
          🧩 Insert Standard CSP
        </button>
        <button
          style={btnStyle(snapToGrid)}
          onClick={() => setSnapToGrid(!snapToGrid)}
          title="Toggle snap to grid"
        >
          {snapToGrid ? '⊞ Snap On' : '⊠ Snap Off'}
        </button>
        <select
          value={settings.theme}
          onChange={(e) => updateSettings({ theme: e.target.value as typeof settings.theme })}
          title="Theme"
          style={{
            background: p.accentBg, color: p.accent, border: `1px solid ${p.accent}`,
            borderRadius: 4, padding: '4px 8px', fontSize: 11, fontWeight: 700, cursor: 'pointer',
          }}
        >
          {THEME_LIST.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
        <button
          style={btnStyle(settings.securityOverlayOn)}
          onClick={() => updateSettings({ securityOverlayOn: !settings.securityOverlayOn })}
          title="Toggle security overlay"
        >
          🔒 Overlay
        </button>
        <button style={btnStyle()} onClick={() => rf.fitView()}>Fit</button>
        <button style={btnStyle()} onClick={handlePngExport}>PNG</button>
        <button style={btnStyle()} onClick={handleJsonExport}>Export JSON</button>
        <button style={btnStyle()} onClick={() => fileInputRef.current?.click()}>Import JSON</button>
        <button
          style={{ ...btnStyle(), background: p.accentBg, color: p.accent, border: `1px solid ${p.accent}`, fontWeight: 700 }}
          onClick={() => setShowSpec(true)}
        >
          Generate Spec
        </button>
      </div>
    </>
  );
}
