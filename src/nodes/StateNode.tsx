import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { OrcNode, RecruitingMeta, RecruitingActionType } from '../types';
import { useStore } from '../store';
import { getTheme, REDWOOD } from '../theme';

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

// Per-stateType accent (border + text), independent of theme fill. Terminal states
// read as muted/red, 'selected' as an advance/Ivy accent, 'approval' distinct —
// entry/normal fall back to the owning phase's own stroke color.
function stateAccent(stateType: RecruitingMeta['stateType'], isRedwood: boolean, phaseStroke: string): StateAccent {
  switch (stateType) {
    case 'terminalRejected':
    case 'terminalWithdrawn':
      return { border: isRedwood ? REDWOOD.oRed : '#ef4444', text: isRedwood ? REDWOOD.oRed : '#fca5a5' };
    case 'selected':
      return { border: isRedwood ? REDWOOD.ivy : '#4ade80', text: isRedwood ? REDWOOD.ivy : '#86efac' };
    case 'approval':
      return { border: isRedwood ? REDWOOD.sienna : '#f59e0b', text: isRedwood ? REDWOOD.sienna : '#fcd34d' };
    case 'entry':
    case 'normal':
    default:
      return { border: phaseStroke, text: isRedwood ? REDWOOD.bark : '#e2e8f0' };
  }
}

export const StateNode = memo(({ data, selected }: NodeProps & { data: OrcNode }) => {
  const settings = useStore((s) => s.settings);
  const nodes = useStore((s) => s.nodes);
  const theme = getTheme(settings.theme);
  const isRedwood = theme.name === 'redwood';

  // Fill takes its color from the owning phase (parentId lookup) — falls back to
  // the generic 'other' group token for an orphan state not yet dropped into a phase.
  const parent = data.parentId ? nodes.find((n) => n.id === data.parentId) : undefined;
  const isInPhase = parent?.data.groupType === 'phase';
  const phaseTokens = isInPhase ? theme.group.phase : theme.group.other;

  const stateType = data.recruiting?.stateType;
  const accent = stateAccent(stateType, isRedwood, phaseTokens.stroke);
  const isEntry = stateType === 'entry';
  const actions = data.recruiting?.actions ?? [];

  return (
    <div
      style={{
        background: phaseTokens.fill === 'transparent' ? (isRedwood ? REDWOOD.air : '#1e293b') : phaseTokens.fill,
        borderWidth: isEntry ? 4 : selected ? 3 : 2,
        borderColor: accent.border,
        borderStyle: isEntry ? 'double' : 'solid',
        borderRadius: 999,
        padding: '6px 14px',
        minWidth: 110,
        maxWidth: 170,
        color: accent.text,
        fontSize: 12,
        fontWeight: 600,
        fontFamily: theme.fontFamily,
        textAlign: 'center',
        boxShadow: selected ? `0 0 0 2px ${accent.border}44` : '0 1px 4px #0003',
        cursor: 'default',
        position: 'relative',
      }}
    >
      <Handle type="source" position={Position.Left} id="left" style={{ background: accent.border }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: accent.border }} />
      <Handle type="source" position={Position.Top} id="top" style={{ background: accent.border }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: accent.border }} />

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
  );
});

StateNode.displayName = 'StateNode';
