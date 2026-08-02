import { memo } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getStraightPath,
  type EdgeProps,
} from '@xyflow/react';
import type { OrcWire } from '../types';
import { useStore } from '../store';
import { getTheme } from '../theme';

function getWireSecurityLabel(wire: OrcWire | undefined): string {
  if (!wire?.security) return '';
  const s = wire.security;
  if (s.encryption === 'PGP' && s.signed) return 'PGP+signed ✓';
  if (s.encryption === 'PGP') return 'PGP ✓';
  if (s.transport === 'HTTPS') return 'HTTPS';
  if (s.transport === 'SFTP-SSH') return 'SFTP-SSH';
  if (s.transport === 'internal') return 'internal';
  return 'cleartext ⚠';
}

export const OrcWireEdge = memo(({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
  selected,
  label,
}: EdgeProps & { data?: OrcWire }) => {
  const settings = useStore((s) => s.settings);
  const securityOverlayOn = settings.securityOverlayOn;
  const theme = getTheme(settings.theme);
  const t = theme.edge;

  const [edgePath, labelX, labelY] = getStraightPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
  });

  const isTrigger = data?.intent === 'trigger';
  const isDashed = data?.style === 'dashed' || isTrigger;
  const strokeColor = selected ? t.strokeSelected : isTrigger ? t.strokeTrigger : t.stroke;
  const secLabel = securityOverlayOn ? getWireSecurityLabel(data) : '';
  const isCleartext = secLabel === 'cleartext ⚠';
  // unique marker ids per theme so the two themes' arrowhead colors don't collide
  const markerSuffix = theme.name;
  const markerVariant = selected ? 'sel' : isTrigger ? 'trigger' : 'def';

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: selected ? t.strokeSelected : isCleartext ? t.strokeCleartext : strokeColor,
          strokeWidth: selected ? 2.5 : 2,
          strokeDasharray: isDashed ? '6 4' : undefined,
        }}
        markerEnd={`url(#arrowhead-${markerSuffix}-${markerVariant})`}
      />
      <defs>
        <marker id={`arrowhead-${markerSuffix}-def`} markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
          <polyline points="1,1 11,6 1,11" fill="none" stroke={t.stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
        <marker id={`arrowhead-${markerSuffix}-sel`} markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
          <polyline points="1,1 11,6 1,11" fill="none" stroke={t.strokeSelected} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
        <marker id={`arrowhead-${markerSuffix}-trigger`} markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
          <polyline points="1,1 11,6 1,11" fill="none" stroke={t.strokeTrigger} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      <EdgeLabelRenderer>
        {(label || secLabel) && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
            className="nodrag nopan"
          >
            {label && (
              <div
                style={{
                  background: t.labelBg,
                  color: t.labelText,
                  border: `1px solid ${t.labelBorder}`,
                  borderRadius: 4,
                  padding: '2px 6px',
                  fontSize: 10,
                  fontFamily: theme.fontFamily,
                  whiteSpace: 'nowrap',
                }}
              >
                {String(label)}
              </div>
            )}
            {secLabel && (
              <div
                style={{
                  background: isCleartext ? '#7f1d1d' : '#14532d',
                  color: isCleartext ? '#fca5a5' : '#86efac',
                  border: `1px solid ${isCleartext ? '#dc2626' : '#16a34a'}`,
                  borderRadius: 4,
                  padding: '1px 5px',
                  fontSize: 9,
                  fontFamily: 'system-ui, sans-serif',
                  whiteSpace: 'nowrap',
                }}
              >
                {secLabel}
              </div>
            )}
          </div>
        )}
      </EdgeLabelRenderer>
    </>
  );
});

OrcWireEdge.displayName = 'OrcWireEdge';
