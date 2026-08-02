import { useState, useRef } from 'react';
import { useReactFlow } from '@xyflow/react';
import { toPng } from 'html-to-image';
import { useStore } from '../../store';
import { getTheme } from '../../theme';
import { exportAllJson, importAllJson } from '../../storage/localStorage';
import { SpecGeneratorModal } from '../SpecGenerator';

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
  const arrangeAsPipeline = useStore((s) => s.arrangeAsPipeline);

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [showSpec, setShowSpec] = useState(false);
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
    // Pattern already ships pre-arranged; re-run arrange so it lands tidy even if
    // the pattern's raw layout drifts, and so the same button always yields a clean CSP.
    arrangeAsPipeline();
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

  const btnStyle = (active?: boolean): React.CSSProperties => ({
    background: active ? '#1e3a5f' : 'none',
    color: active ? '#7dd3fc' : '#94a3b8',
    border: `1px solid ${active ? '#0891b2' : '#334155'}`,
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
      <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleJsonImport} />

      <div
        style={{
          height: 48,
          background: '#020617',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          gap: 8,
          zIndex: 100,
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div style={{ color: '#0891b2', fontWeight: 800, fontSize: 13, letterSpacing: 1, marginRight: 8, whiteSpace: 'nowrap' }}>
          ORC Studio
        </div>

        {/* Design selector */}
        {designs.length > 1 && (
          <select
            style={{
              background: '#0f172a', color: '#94a3b8', border: '1px solid #334155',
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
              background: '#1e293b', color: '#e2e8f0', border: '1px solid #0891b2',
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
              background: 'none', color: '#e2e8f0', border: 'none',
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
            style={{ background: '#78350f', color: '#fcd34d', borderRadius: 4, padding: '2px 8px', fontSize: 11, cursor: 'pointer' }}
            onClick={() => { handleJsonExport(); setStorageWarning(false); }}
            title="Click to export JSON backup"
          >
            Storage ~4MB — click to export
          </span>
        )}

        <button style={btnStyle()} onClick={createDesign}>+ New</button>
        <button style={btnStyle()} onClick={() => setPatternDrawerOpen(!patternDrawerOpen)}>
          📚 Patterns
        </button>
        <button style={btnStyle()} onClick={handleInsertStandardCsp} title="Instantiate the standard 5-phase recruiting CSP, pre-arranged">
          🧩 Insert Standard CSP
        </button>
        <button style={btnStyle()} onClick={arrangeAsPipeline} title="Re-tidy phase lanes and their states into a left-to-right pipeline">
          📐 Arrange as Pipeline
        </button>
        <button
          style={btnStyle(snapToGrid)}
          onClick={() => setSnapToGrid(!snapToGrid)}
          title="Toggle snap to grid"
        >
          {snapToGrid ? '⊞ Snap On' : '⊠ Snap Off'}
        </button>
        <button
          style={btnStyle(settings.theme === 'redwood')}
          onClick={() => updateSettings({ theme: settings.theme === 'redwood' ? 'dark' : 'redwood' })}
          title="Toggle Oracle Redwood theme"
        >
          🎨 Redwood
        </button>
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
          style={{ ...btnStyle(), background: '#1e3a5f', color: '#7dd3fc', border: '1px solid #0891b2', fontWeight: 700 }}
          onClick={() => setShowSpec(true)}
        >
          Generate Spec
        </button>
      </div>
    </>
  );
}
