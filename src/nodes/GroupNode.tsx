import { memo } from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import type { OrcNode } from '../types';
import { useStore } from '../store';
import { getTheme } from '../theme';

export const GroupNode = memo(({ data, selected }: NodeProps & { data: OrcNode }) => {
  const settings = useStore((s) => s.settings);
  const theme = getTheme(settings.theme);
  const g = theme.group[data.groupType ?? 'other'];

  return (
    <>
      <NodeResizer
        isVisible={selected}
        minWidth={160}
        minHeight={120}
        lineStyle={{ borderColor: g.stroke }}
        handleStyle={{ background: g.stroke, width: 8, height: 8, borderRadius: 2 }}
      />
      <div
        style={{
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          background: g.fill,
          border: `${g.borderWidth}px ${g.borderStyle} ${g.stroke}`,
          borderRadius: g.cornerRadius,
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -9,
            left: g.labelAlign === 'left' ? 12 : '50%',
            transform: g.labelAlign === 'left' ? undefined : 'translateX(-50%)',
            background: theme.canvas.canvasBg,
            padding: '0 8px',
            fontSize: 11,
            fontWeight: 700,
            color: theme.system.text,
            fontFamily: theme.fontFamily,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {data.label}
        </div>
      </div>
    </>
  );
});

GroupNode.displayName = 'GroupNode';
