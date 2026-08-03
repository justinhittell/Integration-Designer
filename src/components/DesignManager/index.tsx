import { useState } from 'react';
import { useStore } from '../../store';
import { getTheme } from '../../theme';

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function DesignManagerModal({ onClose }: { onClose: () => void }) {
  const designs = useStore((s) => s.designs);
  const activeDesignId = useStore((s) => s.activeDesignId);
  const setActiveDesign = useStore((s) => s.setActiveDesign);
  const deleteDesigns = useStore((s) => s.deleteDesigns);
  const themeName = useStore((s) => s.settings.theme);
  const theme = getTheme(themeName);
  const p = theme.panel;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);

  const sorted = [...designs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const allSelected = designs.length > 0 && selected.size === designs.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggle = (id: string) => {
    setConfirming(false);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setConfirming(false);
    setSelected(allSelected ? new Set() : new Set(designs.map((d) => d.id)));
  };

  const handleOpen = (id: string) => {
    if (id === activeDesignId) return;
    setActiveDesign(id);
  };

  const handleConfirmDelete = () => {
    deleteDesigns([...selected]);
    setSelected(new Set());
    setConfirming(false);
  };

  const deletingActive = selected.has(activeDesignId);
  const deletingAll = selected.size === designs.length;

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
          padding: 20, width: 480, maxHeight: '80vh', display: 'flex', flexDirection: 'column',
          color: p.text, fontSize: 12,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: p.accent }}>Manage Designs</div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: p.textMuted, fontSize: 18, cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10,
            paddingBottom: 10, borderBottom: `1px solid ${theme.canvas.controlsBorder}`,
          }}
        >
          <input
            type="checkbox"
            checked={allSelected}
            ref={(el) => { if (el) el.indeterminate = someSelected; }}
            onChange={toggleAll}
            style={{ cursor: 'pointer' }}
          />
          <span style={{ color: p.textMuted }}>
            {selected.size > 0 ? `${selected.size} selected` : 'Select all'}
          </span>
          <div style={{ flex: 1 }} />
          {confirming ? (
            <>
              <span style={{ color: p.warn, fontSize: 11 }}>
                {deletingAll ? 'Delete all designs?' : `Delete ${selected.size}?`}
              </span>
              <button
                onClick={handleConfirmDelete}
                style={{
                  background: p.danger, color: '#fff', border: 'none', borderRadius: 4,
                  padding: '5px 10px', fontSize: 11, cursor: 'pointer', fontWeight: 700, whiteSpace: 'nowrap',
                }}
              >
                Confirm Delete
              </button>
              <button
                onClick={() => setConfirming(false)}
                style={{
                  background: 'none', color: p.textMuted, border: `1px solid ${p.inputBorder}`, borderRadius: 4,
                  padding: '5px 10px', fontSize: 11, cursor: 'pointer', whiteSpace: 'nowrap',
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              disabled={selected.size === 0}
              style={{
                background: 'none',
                color: selected.size === 0 ? p.textFaint : p.danger,
                border: `1px solid ${selected.size === 0 ? p.inputBorder : p.danger}`,
                borderRadius: 4,
                padding: '5px 10px', fontSize: 11, cursor: selected.size === 0 ? 'default' : 'pointer', whiteSpace: 'nowrap',
              }}
            >
              Delete Selected
            </button>
          )}
        </div>

        {confirming && deletingActive && (
          <div style={{ color: p.warn, fontSize: 11, marginBottom: 10, marginTop: -4 }}>
            {deletingAll
              ? "That's everything — a new blank design will be created."
              : 'Your current design is in this selection — another one will be opened after deleting.'}
          </div>
        )}

        <div style={{ overflowY: 'auto', flex: 1 }}>
          {sorted.map((d) => {
            const isActive = d.id === activeDesignId;
            const isChecked = selected.has(d.id);
            return (
              <div
                key={d.id}
                style={{
                  background: isActive ? p.accentBg : theme.canvas.controlsBg,
                  border: `1px solid ${isActive ? p.accent : p.inputBorder}`,
                  borderRadius: 6,
                  padding: 10,
                  marginBottom: 8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(d.id)}
                  style={{ cursor: 'pointer', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, color: isActive ? p.accent : p.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {d.name} {isActive && <span style={{ color: p.secondary, fontSize: 10, fontWeight: 600 }}>(current)</span>}
                  </div>
                  <div style={{ color: p.textMuted, fontSize: 11, marginTop: 2 }}>
                    {d.nodes.length} node{d.nodes.length === 1 ? '' : 's'}, {d.wires.length} wire{d.wires.length === 1 ? '' : 's'} · updated {formatDate(d.updatedAt)}
                  </div>
                </div>
                {!isActive && (
                  <button
                    onClick={() => handleOpen(d.id)}
                    style={{
                      background: p.accent, color: p.accentSolidText, border: 'none', borderRadius: 4,
                      padding: '5px 10px', fontSize: 11, cursor: 'pointer', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0,
                    }}
                  >
                    Open
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
