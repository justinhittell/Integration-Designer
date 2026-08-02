import { useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useStore } from '../../store';
import type { Pattern } from '../../types';

function PatternCard({
  pattern,
  onInstantiate,
  onExpand,
  expanded,
}: {
  pattern: Pattern;
  onInstantiate: (p: Pattern) => void;
  onExpand: () => void;
  expanded: boolean;
}) {
  return (
    <div
      style={{
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: 8,
        padding: 10,
        marginBottom: 8,
        fontSize: 12,
        color: '#e2e8f0',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div>
          <div style={{ fontWeight: 700, color: '#7dd3fc', marginBottom: 2 }}>
            <span style={{ color: '#64748b', fontSize: 10 }}>{pattern.id} — </span>
            {pattern.name}
          </div>
          <div style={{ color: '#94a3b8', fontSize: 11, marginBottom: 6 }}>{pattern.whenToUse}</div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {pattern.tags.map((t) => (
              <span
                key={t}
                style={{
                  background: '#0f3460',
                  color: '#7dd3fc',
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
              background: '#0891b2',
              color: '#fff',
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
              color: '#94a3b8',
              border: '1px solid #334155',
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
        <div style={{ marginTop: 10, borderTop: '1px solid #334155', paddingTop: 8 }}>
          <div style={{ color: '#fbbf24', fontWeight: 600, fontSize: 11, marginBottom: 4 }}>Gotchas</div>
          <ul style={{ margin: 0, paddingLeft: 16, color: '#94a3b8', fontSize: 11, lineHeight: 1.6 }}>
            {pattern.gotchas.map((g, i) => <li key={i}>{g}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

function SaveAsPatternModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const saveAsPattern = useStore((s) => s.saveAsPattern);

  const handleSave = () => {
    if (!name.trim()) return;
    saveAsPattern(name.trim(), description.trim(), tags.split(',').map((t) => t.trim()).filter(Boolean));
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: 4,
    color: '#e2e8f0',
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
          background: '#0f172a', border: '1px solid #334155', borderRadius: 10,
          padding: 24, width: 360, color: '#e2e8f0', fontSize: 12,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: '#7dd3fc' }}>Save Current Design as Pattern</div>
        <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 3 }}>Name *</label>
        <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="My Custom Pattern" />
        <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 3 }}>Description</label>
        <input style={inputStyle} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="When to use this pattern..." />
        <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 3 }}>Tags (comma-separated)</label>
        <input style={inputStyle} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="inbound, bulk, HDL" />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
          <button onClick={onClose} style={{ background: 'none', color: '#64748b', border: '1px solid #334155', borderRadius: 4, padding: '6px 14px', cursor: 'pointer', fontSize: 12 }}>Cancel</button>
          <button onClick={handleSave} style={{ background: '#0891b2', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>Save</button>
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
      {showSaveModal && <SaveAsPatternModal onClose={() => setShowSaveModal(false)} />}
      <div
        style={{
          position: 'fixed',
          top: 48,
          left: 180,
          bottom: 0,
          width: 380,
          background: '#0f172a',
          borderRight: '1px solid #1e293b',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '4px 0 20px #000a',
        }}
      >
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid #1e293b',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ fontWeight: 700, color: '#7dd3fc', fontSize: 13 }}>Pattern Library</div>
          <button
            onClick={() => setPatternDrawerOpen(false)}
            style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 18, cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: '8px 12px', borderBottom: '1px solid #1e293b', display: 'flex', gap: 6 }}>
          <input
            style={{
              flex: 1, background: '#1e293b', border: '1px solid #334155', borderRadius: 4,
              color: '#e2e8f0', padding: '5px 8px', fontSize: 12,
            }}
            placeholder="Filter patterns..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button
            onClick={() => setShowSaveModal(true)}
            style={{
              background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 4,
              padding: '5px 10px', fontSize: 11, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 600,
            }}
          >
            Save as Pattern
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
          {filtered.length === 0 && (
            <div style={{ color: '#475569', fontSize: 12, textAlign: 'center', marginTop: 20 }}>No patterns found</div>
          )}
          {filtered.map((p) => (
            <PatternCard
              key={p.id}
              pattern={p}
              onInstantiate={handleInstantiate}
              onExpand={() => setExpandedId(expandedId === p.id ? null : p.id)}
              expanded={expandedId === p.id}
            />
          ))}
        </div>

        <div style={{ padding: 12, borderTop: '1px solid #1e293b' }}>
          <button
            onClick={restoreDefaultPatterns}
            style={{
              width: '100%', background: 'none', color: '#475569', border: '1px solid #334155',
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
