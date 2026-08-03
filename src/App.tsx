import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Connection,
  type Node,
  type NodeTypes,
  type EdgeTypes,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type OnBeforeDelete,
  ConnectionMode,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useStore } from './store';
import { getTheme } from './theme';
import { CapabilityNode } from './nodes/CapabilityNode';
import { SystemNode } from './nodes/SystemNode';
import { GroupNode } from './nodes/GroupNode';
import { StateNode } from './nodes/StateNode';
import { OrcWireEdge } from './nodes/OrcWireEdge';
import { Palette } from './components/Palette';
import { FieldPanel } from './components/FieldPanel';
import { PatternDrawer } from './components/PatternDrawer';
import { Toolbar } from './components/Toolbar';
import type { OrcNode, OrcWire } from './types';
import type { PaletteItem } from './components/Palette';

const NODE_TYPES: NodeTypes = {
  capabilityNode: CapabilityNode as unknown as NodeTypes[string],
  systemNode: SystemNode as unknown as NodeTypes[string],
  groupNode: GroupNode as unknown as NodeTypes[string],
  stateNode: StateNode as unknown as NodeTypes[string],
};

const EDGE_TYPES: EdgeTypes = {
  orcWire: OrcWireEdge as unknown as EdgeTypes[string],
};

// React Flow requires a parent node to appear before its children in the nodes
// array. Store insertion order doesn't guarantee that (a node can be dropped
// into a group created after it), so sort by parent-depth right before render.
//
// Groups are background containers, not workflow content, so they're also
// bucketed before every non-group node — not just their own children. Without
// this, a group added (or resized) after an unrelated workflow node paints
// over that node (and swallows its clicks/drags), even though the node was
// never parented into it.
function sortForRenderOrder(nodes: Node<OrcNode>[]): Node<OrcNode>[] {
  const depthCache = new Map<string, number>();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  function depthOf(n: Node<OrcNode>): number {
    if (depthCache.has(n.id)) return depthCache.get(n.id)!;
    const parent = n.parentId ? byId.get(n.parentId) : undefined;
    const depth = parent ? depthOf(parent) + 1 : 0;
    depthCache.set(n.id, depth);
    return depth;
  }
  return [...nodes].sort((a, b) => {
    const aIsGroup = a.data.category === 'group';
    const bIsGroup = b.data.category === 'group';
    if (aIsGroup !== bIsGroup) return aIsGroup ? -1 : 1;
    return depthOf(a) - depthOf(b);
  });
}

function Canvas() {
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);
  const snapToGrid = useStore((s) => s.snapToGrid);
  const theme = useStore((s) => s.settings.theme);
  const themeObj = getTheme(theme);
  const c = themeObj.canvas;
  const minimapState = themeObj.panel.secondary;

  const onNodesChange: OnNodesChange = useStore((s) => s.onNodesChange) as unknown as OnNodesChange;
  const onEdgesChange: OnEdgesChange = useStore((s) => s.onEdgesChange) as unknown as OnEdgesChange;
  const setSelectedNodeId = useStore((s) => s.setSelectedNodeId);
  const setSelectedEdgeId = useStore((s) => s.setSelectedEdgeId);
  const addNode = useStore((s) => s.addNode);
  const addEdgeToStore = useStore((s) => s.addEdge);
  const reparentNode = useStore((s) => s.reparentNode);
  const reparentOrphans = useStore((s) => s.reparentOrphans);

  const { screenToFlowPosition, getIntersectingNodes, getInternalNode } = useReactFlow();

  const orderedNodes = useMemo(() => sortForRenderOrder(nodes), [nodes]);

  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const wire: OrcWire = {
        id: crypto.randomUUID(),
        from: connection.source,
        fromSide: (connection.sourceHandle as OrcWire['fromSide']) ?? 'right',
        to: connection.target,
        toSide: (connection.targetHandle as OrcWire['toSide']) ?? 'left',
        label: '',
        style: 'solid',
      };
      addEdgeToStore(wire);
    },
    [addEdgeToStore]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  const onEdgeClick = useCallback(
    (_: React.MouseEvent, edge: { id: string }) => {
      setSelectedEdgeId(edge.id);
    },
    [setSelectedEdgeId]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, [setSelectedNodeId, setSelectedEdgeId]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData('application/orc-node');
      if (!raw) return;
      const item: PaletteItem = JSON.parse(raw) as PaletteItem;

      // screenToFlowPosition accounts for viewport pan/zoom
      const position = screenToFlowPosition({ x: e.clientX - 70, y: e.clientY - 30 });

      addNode({
        id: crypto.randomUUID(),
        kind: item.kind,
        category: item.category,
        label: item.label,
        fields: {},
        x: position.x,
        y: position.y,
        ...(item.category === 'group' ? { groupType: item.groupType, width: 320, height: 220 } : {}),
      });
    },
    [addNode, screenToFlowPosition]
  );

  // Dropping a node onto (or off of) a group container sets/clears its parentId,
  // converting between absolute and group-relative coordinates as needed.
  const onNodeDragStop = useCallback(
    (_: unknown, node: Node<OrcNode>) => {
      if (node.data.category === 'group') return;

      const intersections = getIntersectingNodes(node).filter((n) => (n.data as OrcNode).category === 'group');
      const groupNode = intersections[0];
      const newParentId = groupNode?.id ?? null;
      const oldParentId = node.parentId ?? null;
      if (newParentId === oldParentId) return;

      const internalNode = getInternalNode(node.id);
      const absPos = internalNode?.internals.positionAbsolute ?? node.position;

      if (newParentId) {
        const groupInternal = getInternalNode(newParentId);
        const groupAbsPos = groupInternal?.internals.positionAbsolute ?? { x: 0, y: 0 };
        reparentNode(node.id, newParentId, { x: absPos.x - groupAbsPos.x, y: absPos.y - groupAbsPos.y });
      } else {
        reparentNode(node.id, null, absPos);
      }
    },
    [getIntersectingNodes, getInternalNode, reparentNode]
  );

  // Deleting a group reparents its direct children to the canvas root rather than
  // cascading the delete to them (Open Question in the PRD; "Lean: reparent").
  const onBeforeDelete: OnBeforeDelete = useCallback(
    async ({ nodes: toRemove, edges: edgesToRemove }) => {
      const removingIds = new Set(toRemove.map((n) => n.id));
      const rescued = toRemove.filter((n) => n.parentId && removingIds.has(n.parentId) && !n.selected);
      if (rescued.length > 0) {
        const rescuedIds = new Set(rescued.map((n) => n.id));
        const updates = rescued.map((n) => {
          const internal = getInternalNode(n.id);
          return { id: n.id, position: internal?.internals.positionAbsolute ?? n.position };
        });
        reparentOrphans(updates);
        return { nodes: toRemove.filter((n) => !rescuedIds.has(n.id)), edges: edgesToRemove };
      }
      return { nodes: toRemove, edges: edgesToRemove };
    },
    [getInternalNode, reparentOrphans]
  );

  return (
    <div
      style={{ width: '100%', height: '100%' }}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={orderedNodes as unknown as Parameters<typeof ReactFlow>[0]['nodes']}
        edges={edges as unknown as Parameters<typeof ReactFlow>[0]['edges']}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        connectionMode={ConnectionMode.Loose}
        onNodeClick={onNodeClick as Parameters<typeof ReactFlow>[0]['onNodeClick']}
        onEdgeClick={onEdgeClick as Parameters<typeof ReactFlow>[0]['onEdgeClick']}
        onNodeDragStop={onNodeDragStop as unknown as Parameters<typeof ReactFlow>[0]['onNodeDragStop']}
        onBeforeDelete={onBeforeDelete}
        onPaneClick={onPaneClick}
        snapToGrid={snapToGrid}
        snapGrid={[20, 20]}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        colorMode={c.colorMode}
        style={{ background: c.canvasBg }}
        deleteKeyCode="Delete"
        multiSelectionKeyCode="Shift"
      >
        <Background color={c.backgroundDots} gap={20} />
        <Controls style={{ background: c.controlsBg, border: `1px solid ${c.controlsBorder}` }} />
        <MiniMap
          style={{ background: c.minimapBg, border: `1px solid ${c.minimapBorder}` }}
          nodeColor={(n) =>
            n.type === 'capabilityNode' ? c.minimapCapability :
            n.type === 'groupNode' ? 'transparent' :
            n.type === 'stateNode' ? minimapState :
            c.minimapSystem
          }
        />
      </ReactFlow>
    </div>
  );
}

export function App() {
  const theme = useStore((s) => s.settings.theme);
  const appTheme = getTheme(theme);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        width: '100vw',
        background: appTheme.canvas.appBg,
        fontFamily: appTheme.fontFamily,
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes orcNodeIn { from { opacity: 0; transform: translateY(4px) scale(.98); } to { opacity: 1; transform: none; } }
        .orc-node-surface { animation: orcNodeIn 180ms ease-out both; transition: transform 120ms ease, border-color 120ms ease; }
        .orc-node-wrap:hover .orc-node-surface { transform: translateY(-1px); }
        @media (prefers-reduced-motion: reduce) {
          .orc-node-surface { animation: none; transition: none; }
        }

        body { background: ${appTheme.canvas.appBg}; color: ${appTheme.panel.text}; }
        ::-webkit-scrollbar-track { background: ${appTheme.canvas.appBg}; }
        ::-webkit-scrollbar-thumb { background: ${appTheme.panel.inputBorder}; }
        ::-webkit-scrollbar-thumb:hover { background: ${appTheme.panel.textMuted}; }

        /* React Flow's control-button icons are fill:currentColor, so they follow
           inherited text color — pin them to the theme's panel text instead. */
        .react-flow__controls-button { color: ${appTheme.panel.text}; border-bottom-color: ${appTheme.canvas.controlsBorder}; }
        .react-flow__controls-button:hover { background: ${appTheme.panel.accentBg}; }
        .react-flow__controls-button svg { fill: currentColor; }
      `}</style>

      <Toolbar />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        {/* Left Palette */}
        <Palette />

        {/* Pattern Drawer (overlay) */}
        <PatternDrawer />

        {/* Canvas — ReactFlow must be inside ReactFlowProvider (wrapped in main.tsx) */}
        <div style={{ flex: 1, position: 'relative' }}>
          <Canvas />
        </div>

        {/* Right Field Panel */}
        <FieldPanel />
      </div>

    </div>
  );
}
