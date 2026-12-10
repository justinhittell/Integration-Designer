import { memo } from 'react';
import { Handle, Position, NodeResizer, type NodeProps } from '@xyflow/react';
import type { OrcNode, RecruitingMeta, RecruitingActionType } from '../types';
import { useStore } from '../store';
import { useHasExplicitSize } from './useExplicitSize';
import { getTheme, MONO_FONT, type Theme } from '../theme';

type StateAccent = { border: string; text: string };

const ACTION_ICONS: Record<RecruitingActionType, string> = {
  move: '➡️',
  sendNotification: '🔔',
  sendInterviewInvite: '📅',
  requestAssessment: '📝',
  requestInformation: 'ℹ️',
  initiateBackgroundCheck: '🛡️',
  requestTaxCredit: '💳',
  moveToHR: '👔',
  addPendingWorker: '👤',
};

// Per-stateType accent (border + text), driven by the theme's `state` token set.
// Exception: Light mode's entry/normal inherit the owning phase's own stroke color
// instead of a fixed token — this is Light's pre-restyle behavior, left untouched;
// every dark theme uses its fixed `state.entry`/`state.normal` tone instead.
function stateAccent(stateType: RecruitingMeta['stateType'], theme: Theme, phaseStroke: string): StateAccent {
  const isLight = theme.name === 'light';
  if (isLight && (stateType === 'entry' || stateType === 'normal' || !stateType)) {
    return { border: phaseStroke, text: theme.panel.text };
  }
  const color = theme.state[stateType ?? 'normal'];
  return { border: color, text: color };
}

export const StateNode = memo(({ id, data, selected }: NodeProps & { data: OrcNode }) => {
  const settings = useStore((s) => s.settings);
  const nodes = useStore((s) => s.nodes);
  const theme = getTheme(settings.theme);

  // Auto-size to content until the user drags a resize handle; after that the pill
  // carries an explicit width/height and fills the box React Flow assigns it.
  const isSized = useHasExplicitSize(id);

  // Fill takes its color from the owning phase (parentId lookup) — falls back to
  // the generic 'other' group token for an orphan state not yet dropped into a phase.
  const parent = data.parentId ? nodes.find((n) => n.id === data.parentId) : undefined;
  const isInPhase = parent?.data.groupType === 'phase';
  const phaseTokens = isInPhase ? theme.group.phase : theme.group.other;

  const stateType = data.recruiting?.stateType;
  const accent = stateAccent(stateType, theme, phaseTokens.stroke);
  const isEntry = stateType === 'entry';
  const actions = data.recruiting?.actions ?? [];

  return (
    <div
      className="orc-node-wrap"
      style={{ position: 'relative', display: isSized ? 'block' : 'inline-block', width: isSized ? '100%' : undefined, height: isSized ? '100%' : undefined }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={90}
        minHeight={44}
        lineStyle={{ borderColor: accent.border }}
        handleStyle={{ background: accent.border, width: 8, height: 8, borderRadius: 2 }}
      />
      <Handle type="source" position={Position.Left} id="left" style={{ background: accent.border }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: accent.border }} />
      <Handle type="source" position={Position.Top} id="top" style={{ background: accent.border }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: accent.border }} />

      <div
        className="orc-node-surface"
        style={{
          background: phaseTokens.fill === 'transparent' ? theme.canvas.controlsBg : phaseTokens.fill,
          borderWidth: isEntry ? 4 : selected ? 3 : 2,
          borderColor: accent.border,
          borderStyle: isEntry ? 'double' : 'solid',
          borderRadius: 999,
          padding: '6px 14px',
          minWidth: isSized ? undefined : 110,
          maxWidth: isSized ? undefined : 170,
          width: isSized ? '100%' : undefined,
          height: isSized ? '100%' : undefined,
          boxSizing: 'border-box',
          color: accent.text,
          fontSize: 12,
          fontWeight: 600,
          fontFamily: theme.fontFamily,
          textAlign: 'center',
          boxShadow: selected ? `0 0 0 2px ${accent.border}44` : '0 1px 4px #0003',
          cursor: 'default',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 2 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: accent.border, flexShrink: 0 }} />
          <span style={{ fontWeight: 700, fontSize: 11, fontFamily: MONO_FONT, color: accent.text, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {stateType ?? 'STATE'}
          </span>
        </div>
        <div style={{ lineHeight: 1.3, wordBreak: 'break-word' }}>{data.label}</div>

        {actions.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 3, marginTop: 4, flexWrap: 'wrap' }}>
            {actions.map((a) => (
              <span
                key={a.id}
                title={`${a.type} · ${a.event}${a.condition ? ` · ${a.condition}` : ''}`}
                style={{ fontSize: 12, lineHeight: 1, cursor: 'default' }}
              >
                {ACTION_ICONS[a.type] ?? '•'}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

StateNode.displayName = 'StateNode';
