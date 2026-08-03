import { useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useStore } from '../../store';
import { getTheme, type Theme } from '../../theme';
import type { Pattern } from '../../types';

function PatternCard({
  pattern,
  onInstantiate,
  onExpand,
  expanded,
  theme,
}: {
  pattern: Pattern;
  onInstantiate: (p: Pattern) => void;
  onExpand: () => void;
  expanded: boolean;
  theme: Theme;
}) {
  const p = theme.panel;
  return (
    <div
      style={{
        background: theme.canvas.controlsBg,
        border: `1px solid ${p.inputBorder}`,
        borderRadius: 8,
        padding: 10,
        marginBottom: 8,
        fontSize: 12,
        color: p.text,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div>
          <div style={{ fontWeight: 700, color: p.accent, marginBottom: 2 }}>
            <span style={{ color: p.textMuted, fontSize: 10 }}>{pattern.id} — </span>
            {pattern.name}
          </div>
          <div style={{ color: p.textMuted, fontSize: 11, marginBottom: 6 }}>{pattern.whenToUse}</div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {pattern.tags.map((t) => (
              <span
                key={t}
                style={{
                  background: p.accentBg,
                  color: p.accent,
                  borderRadius: 10,
                  padding: '1px 7px',
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
          <button
            onClick={() => onInstantiate(pattern)}
            style={{
              background: p.accent,
              color: p.accentSolidText,
              border: 'none',
              borderRadius: 4,
              padding: '4px 10px',
              fontSize: 11,
              cursor: 'pointer',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            + Add to Canvas
          </button>
          <button
            onClick={onExpand}
            style={{
              background: 'none',
              color: p.textMuted,
              border: `1px solid ${p.inputBorder}`,
              borderRadius: 4,
              padding: '3px 10px',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            {expanded ? 'Less' : 'Details'}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: 10, borderTop: `1px solid ${p.inputBorder}`, paddingTop: 8 }}>
          <div style={{ color: p.warn, fontWeight: 600, fontSize: 11, marginBottom: 4 }}>Gotchas</div>
          <ul style={{ margin: 0, paddingLeft: 16, color: p.textMuted, fontSize: 11, lineHeight: 1.6 }}>
            {pattern.gotchas.map((g, i) => <li key={i}>{g}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

function SaveAsPatternModal({ onClose, theme }: { onClose: () => void; theme: Theme }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const saveAsPattern = useStore((s) => s.saveAsPattern);
  const p = theme.panel;

  const handleSave = () => {
    if (!name.trim()) return;
    saveAsPattern(name.trim(), description.trim(), tags.split(',').map((t) => t.trim()).filter(Boolean));
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: p.inputBg,
    border: `1px solid ${p.inputBorder}`,
    borderRadius: 4,
    color: p.text,
    padding: '6px 8px',
    fontSize: 12,
    boxSizing: 'border-box',
    marginBottom: 10,
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: '#000a', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: theme.canvas.controlsBg, border: `1px solid ${p.inputBorder}`, borderRadius: 10,
          padding: 24, width: 360, color: p.text, fontSize: 12,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: p.accent }}>Save Current Design as Pattern</div>
        <label style={{ display: 'block', fontSize: 11, color: p.textMuted, marginBottom: 3 }}>Name *</label>
        <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="My Custom Pattern" />
        <label style={{ display: 'block', fontSize: 11, color: p.textMuted, marginBottom: 3 }}>Description</label>
        <input style={inputStyle} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="When to use this pattern..." />
        <label style={{ display: 'block', fontSize: 11, color: p.textMuted, marginBottom: 3 }}>Tags (comma-separated)</label>
        <input style={inputStyle} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="inbound, bulk, HDL" />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
          <button onClick={onClose} style={{ background: 'none', color: p.textMuted, border: `1px solid ${p.inputBorder}`, borderRadius: 4, padding: '6px 14px', cursor: 'pointer', fontSize: 12 }}>Cancel</button>
          <button onClick={handleSave} style={{ background: p.accent, color: p.accentSolidText, border: 'none', borderRadius: 4, padding: '6px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>Save</button>
        </div>
      </div>
    </div>
  );
}

export function PatternDrawer() {
  const patterns = useStore((s) => s.patterns);
  const patternDrawerOpen = useStore((s) => s.patternDrawerOpen);
  const setPatternDrawerOpen = useStore((s) => s.setPatternDrawerOpen);
  const instantiatePattern = useStore((s) => s.instantiatePattern);
  const restoreDefaultPatterns = useStore((s) => s.restoreDefaultPatterns);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [filter, setFilter] = useState('');
  const rf = useReactFlow();
  const themeName = useStore((s) => s.settings.theme);
  const theme = getTheme(themeName);
  const pt = theme.panel;

  if (!patternDrawerOpen) return null;

  const handleInstantiate = (p: Pattern) => {
    const viewport = rf.getViewport();
    const vpWidth = window.innerWidth - 180 - 240;
    const vpHeight = window.innerHeight - 48;
    const centerX = (-viewport.x + vpWidth / 2) / viewport.zoom;
    const centerY = (-viewport.y + vpHeight / 2) / viewport.zoom;
    instantiatePattern(p, centerX, centerY);
    setPatternDrawerOpen(false);
  };

  const filtered = patterns.filter(
    (p) =>
      !filter ||
      p.name.toLowerCase().includes(filter.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <>
      {showSaveModal && <SaveAsPatternModal onClose={() => setShowSaveModal(false)} theme={theme} />}
      <div
        style={{
          position: 'fixed',
          top: 48,
          left: 180,
          bottom: 0,
          width: 380,
          background: theme.canvas.controlsBg,
          borderRight: `1px solid ${theme.canvas.controlsBorder}`,
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '4px 0 20px #000a',
        }}
      >
        <div
          style={{
            padding: '12px 16px',
            borderBottom: `1px solid ${theme.canvas.controlsBorder}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ fontWeight: 700, color: pt.accent, fontSize: 13 }}>Pattern Library</div>
          <button
            onClick={() => setPatternDrawerOpen(false)}
            style={{ background: 'none', border: 'none', color: pt.textMuted, fontSize: 18, cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: '8px 12px', borderBottom: `1px solid ${theme.canvas.controlsBorder}`, display: 'flex', gap: 6 }}>
          <input
            style={{
              flex: 1, background: pt.inputBg, border: `1px solid ${pt.inputBorder}`, borderRadius: 4,
              color: pt.text, padding: '5px 8px', fontSize: 12,
            }}
            placeholder="Filter patterns..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button
            onClick={() => setShowSaveModal(true)}
            style={{
              background: pt.secondary, color: pt.accentSolidText, border: 'none', borderRadius: 4,
              padding: '5px 10px', fontSize: 11, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 600,
            }}
          >
            Save as Pattern
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
          {filtered.length === 0 && (
            <div style={{ color: pt.textFaint, fontSize: 12, textAlign: 'center', marginTop: 20 }}>No patterns found</div>
          )}
          {filtered.map((p) => (
            <PatternCard
              key={p.id}
              pattern={p}
              onInstantiate={handleInstantiate}
              onExpand={() => setExpandedId(expandedId === p.id ? null : p.id)}
              expanded={expandedId === p.id}
              theme={theme}
            />
          ))}
        </div>

        <div style={{ padding: 12, borderTop: `1px solid ${theme.canvas.controlsBorder}` }}>
          <button
            onClick={restoreDefaultPatterns}
            style={{
              width: '100%', background: 'none', color: pt.textFaint, border: `1px solid ${pt.inputBorder}`,
              borderRadius: 4, padding: '6px', fontSize: 11, cursor: 'pointer',
            }}
          >
            Restore Default Patterns
          </button>
        </div>
      </div>
    </>
  );
}
