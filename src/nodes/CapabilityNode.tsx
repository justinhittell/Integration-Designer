import { memo } from 'react';
import { Handle, Position, NodeResizer, type NodeProps } from '@xyflow/react';
import type { OrcNode } from '../types';
import { useStore } from '../store';
import { useHasExplicitSize } from './useExplicitSize';
import { getTheme, MONO_FONT } from '../theme';

const KIND_ICONS: Record<string, string> = {
  RESTAPICall: '🔗',
  HCMExtract: '📤',
  BIPublisher: '📊',
  OICIntegration: '⚙️',
  ATOMFeed: '📡',
  HDLLoad: '📥',
  BusinessEvent: '⚡',
  SOAPService: '🔧',
};

export const CapabilityNode = memo(({ id, data, selected }: NodeProps & { data: OrcNode }) => {
  const settings = useStore((s) => s.settings);
  const securityOverlayOn = settings.securityOverlayOn;
  const t = getTheme(settings.theme).capability;
  const fontFamily = getTheme(settings.theme).fontFamily;

  const icon = KIND_ICONS[data.kind] ?? '⬜';
  const sec = data.security ?? {};
  const hasAuth = sec.auth && sec.auth !== 'None';
  const roleCount = sec.roles?.length ?? 0;

  // Auto-size to content until the user drags a resize handle; after that the node
  // carries an explicit width/height and fills the box React Flow assigns it.
  const isSized = useHasExplicitSize(id);

  return (
    <div
      className="orc-node-wrap"
      style={{ position: 'relative', display: isSized ? 'block' : 'inline-block', width: isSized ? '100%' : undefined, height: isSized ? '100%' : undefined }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={130}
        minHeight={60}
        lineStyle={{ borderColor: t.borderSelected }}
        handleStyle={{ background: t.borderSelected, width: 8, height: 8, borderRadius: 2 }}
      />
      <Handle type="source" position={Position.Left} id="left" style={{ background: t.handle }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: t.handle }} />
      <Handle type="source" position={Position.Top} id="top" style={{ background: t.handle }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: t.handle }} />

      <div
        className="orc-node-surface"
        style={{
          background: selected ? t.bgSelected : t.bg,
          border: `1.5px solid ${selected ? t.borderSelected : t.border}`,
          borderRadius: 10,
          padding: '8px 14px',
          minWidth: isSized ? undefined : 140,
          maxWidth: isSized ? undefined : 180,
          width: isSized ? '100%' : undefined,
          height: isSized ? '100%' : undefined,
          boxSizing: 'border-box',
          color: t.text,
          fontSize: 12,
          fontFamily,
          boxShadow: selected ? t.shadowSelected : t.shadow,
          cursor: 'default',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: t.kindText, flexShrink: 0 }} />
          <span style={{ fontWeight: 700, fontSize: 11, fontFamily: MONO_FONT, color: t.kindText, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {data.kind}
          </span>
        </div>
        <div style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.3, wordBreak: 'break-word' }}>{data.label}</div>

        {securityOverlayOn && (
          <div style={{ marginTop: 6, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <span title={hasAuth ? `Auth: ${sec.auth}` : 'No auth set'} style={{ fontSize: 14 }}>
              {hasAuth ? '🔒' : '🔓'}
            </span>
            {hasAuth && (
              <span
                style={{
                  background: roleCount === 0 ? '#dc2626' : '#166534',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '1px 6px',
                  fontSize: 10,
                  fontWeight: 700,
                }}
                title={roleCount === 0 ? 'No roles declared!' : `${roleCount} role(s)`}
              >
                {roleCount} roles
              </span>
            )}
            {sec.auth && (
              <span
                style={{
                  background: t.chipBg,
                  color: t.chipText,
                  borderRadius: 4,
                  padding: '1px 5px',
                  fontSize: 10,
                }}
              >
                {sec.auth}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

CapabilityNode.displayName = 'CapabilityNode';
