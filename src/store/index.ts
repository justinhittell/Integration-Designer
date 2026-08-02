import { create } from 'zustand';
import {
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';
import type {
  OrcNode,
  OrcWire,
  Design,
  Pattern,
  Settings,
  NodeSecurity,
  WireSecurity,
  RecruitingAction,
} from '../types';
import { SEEDED_PATTERNS } from '../data/seededPatterns';
import {
  initStorage,
  saveDesigns,
  saveActiveDesignId,
  savePatterns,
  saveSettings,
  checkStorageUsage,
} from '../storage/localStorage';

// Convert OrcNode → React Flow Node
export function orcNodeToRF(n: OrcNode): Node<OrcNode> {
  const node: Node<OrcNode> = {
    id: n.id,
    type:
      n.category === 'capability' ? 'capabilityNode' :
      n.category === 'system' ? 'systemNode' :
      n.category === 'state' ? 'stateNode' :
      'groupNode',
    position: { x: n.x, y: n.y },
    data: n,
  };
  if (n.parentId) {
    node.parentId = n.parentId;
    node.extent = 'parent';
  }
  if (n.category === 'group') {
    const width = n.width ?? 320;
    const height = n.height ?? 220;
    node.width = width;
    node.height = height;
    node.style = { width, height };
  }
  return node;
}

// Convert OrcWire → React Flow Edge
export function orcWireToRF(w: OrcWire): Edge<OrcWire> {
  return {
    id: w.id,
    source: w.from,
    sourceHandle: w.fromSide,
    target: w.to,
    targetHandle: w.toSide,
    type: 'orcWire',
    label: w.label,
    animated: false,
    data: w,
    style: w.style === 'dashed' ? { strokeDasharray: '6 4' } : {},
    markerEnd: { type: 'arrowclosed' as const },
  };
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let storageWarnShown = false;

function debounceSave(fn: () => void) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fn();
    checkStorageUsage(() => {
      if (!storageWarnShown) {
        storageWarnShown = true;
        useStore.getState().setStorageWarning(true);
      }
    });
  }, 500);
}

interface StoreState {
  // React Flow state
  nodes: Node<OrcNode>[];
  edges: Edge<OrcWire>[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;

  // Design state
  designs: Design[];
  activeDesignId: string;

  // Patterns
  patterns: Pattern[];

  // Settings
  settings: Settings;

  // UI state
  storageWarning: boolean;
  snapToGrid: boolean;
  paletteOpen: boolean;
  patternDrawerOpen: boolean;

  // Actions
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onNodesChange: (changes: NodeChange<any>[]) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onEdgesChange: (changes: EdgeChange<any>[]) => void;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedEdgeId: (id: string | null) => void;

  addNode: (node: OrcNode) => void;
  updateNodeData: (id: string, data: Partial<OrcNode>) => void;
  updateNodeSecurity: (id: string, security: Partial<NodeSecurity>) => void;
  updateStateActions: (stateNodeId: string, actions: RecruitingAction[]) => void;
  deleteNode: (id: string) => void;
  reparentNode: (id: string, parentId: string | null, position: { x: number; y: number }) => void;
  reparentOrphans: (updates: { id: string; position: { x: number; y: number } }[]) => void;

  addEdge: (wire: OrcWire) => void;
  updateEdgeData: (id: string, data: Partial<OrcWire>) => void;
  updateEdgeSecurity: (id: string, security: Partial<WireSecurity>) => void;
  deleteEdge: (id: string) => void;

  setActiveDesign: (id: string) => void;
  createDesign: () => void;
  updateDesignName: (name: string) => void;
  saveCurrentDesign: () => void;

  instantiatePattern: (pattern: Pattern, centerX: number, centerY: number) => void;
  saveAsPattern: (name: string, description: string, tags: string[]) => void;
  restoreDefaultPatterns: () => void;
  arrangeAsPipeline: () => void;

  updateSettings: (settings: Partial<Settings>) => void;

  setStorageWarning: (v: boolean) => void;
  setSnapToGrid: (v: boolean) => void;
  setPaletteOpen: (v: boolean) => void;
  setPatternDrawerOpen: (v: boolean) => void;

  importDesign: (design: Design) => void;
}

function getCurrentDesign(state: StoreState): Design | undefined {
  return state.designs.find((d) => d.id === state.activeDesignId);
}

function buildDesignFromState(state: StoreState): Design | null {
  const design = getCurrentDesign(state);
  if (!design) return null;
  const nodes: OrcNode[] = state.nodes.map((n) => ({
    ...n.data,
    x: n.position.x,
    y: n.position.y,
    parentId: n.parentId,
    width: n.width,
    height: n.height,
  }));
  const wires: OrcWire[] = state.edges.map((e) => e.data!);
  return { ...design, nodes, wires, updatedAt: new Date().toISOString() };
}

const initialStorage = initStorage();
const initialDesign = initialStorage.designs.find((d) => d.id === initialStorage.activeDesignId) ?? initialStorage.designs[0];

const initialNodes = (initialDesign?.nodes ?? []).map(orcNodeToRF);
const initialEdges = (initialDesign?.wires ?? []).map(orcWireToRF);

export const useStore = create<StoreState>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  selectedNodeId: null,
  selectedEdgeId: null,

  designs: initialStorage.designs,
  activeDesignId: initialStorage.activeDesignId,
  patterns: initialStorage.patterns,
  settings: initialStorage.settings,
  storageWarning: false,
  snapToGrid: true,
  paletteOpen: true,
  patternDrawerOpen: false,

  onNodesChange: (changes) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    set((s) => ({ nodes: applyNodeChanges(changes as any, s.nodes as any) as unknown as Node<OrcNode>[] }));
    debounceSave(() => get().saveCurrentDesign());
  },

  onEdgesChange: (changes) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    set((s) => ({ edges: applyEdgeChanges(changes as any, s.edges as any) as unknown as Edge<OrcWire>[] }));
    debounceSave(() => get().saveCurrentDesign());
  },

  setSelectedNodeId: (id) => set({ selectedNodeId: id, selectedEdgeId: id ? null : get().selectedEdgeId }),
  setSelectedEdgeId: (id) => set({ selectedEdgeId: id, selectedNodeId: id ? null : get().selectedNodeId }),

  addNode: (node) => {
    set((s) => ({ nodes: [...s.nodes, orcNodeToRF(node)] }));
    debounceSave(() => get().saveCurrentDesign());

  },

  updateNodeData: (id, data) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      ),
    }));
    debounceSave(() => get().saveCurrentDesign());

  },

  updateNodeSecurity: (id, security) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, security: { ...n.data.security, ...security } } } : n
      ),
    }));
    debounceSave(() => get().saveCurrentDesign());

  },

  // Keeps `intent:'trigger'` OrcWires in sync with a state's actions[]. Identity is
  // keyed by (from state, to target) rather than a per-action id: as long as ANY
  // action on this state targets a node, its trigger wire exists; when the last
  // action targeting it is removed or retargeted, the wire is removed. This is what
  // makes add/remove/retarget all "just work" without a separate action<->wire link.
  updateStateActions: (stateNodeId, actions) => {
    set((s) => {
      const nodes = s.nodes.map((n) =>
        n.id === stateNodeId ? { ...n, data: { ...n.data, recruiting: { ...n.data.recruiting, actions } } } : n
      );

      const desiredTargets = new Set(actions.filter((a) => a.targetNodeId).map((a) => a.targetNodeId!));
      const existingTargets = new Set(
        s.edges
          .filter((e) => e.data?.intent === 'trigger' && e.data.from === stateNodeId)
          .map((e) => e.data!.to)
      );

      const edges = s.edges.filter((e) => {
        if (e.data?.intent === 'trigger' && e.data.from === stateNodeId) {
          return desiredTargets.has(e.data.to);
        }
        return true;
      });

      const newWires: OrcWire[] = [...desiredTargets]
        .filter((targetId) => !existingTargets.has(targetId))
        .map((targetId) => ({
          id: crypto.randomUUID(),
          from: stateNodeId,
          fromSide: 'bottom' as const,
          to: targetId,
          toSide: 'top' as const,
          label: '',
          style: 'dashed' as const,
          intent: 'trigger' as const,
          security: {},
        }));

      return { nodes, edges: [...edges, ...newWires.map(orcWireToRF)] };
    });
    debounceSave(() => get().saveCurrentDesign());
  },

  deleteNode: (id) => {
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId,
    }));
    debounceSave(() => get().saveCurrentDesign());

  },

  reparentNode: (id, parentId, position) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id
          ? { ...n, position, parentId: parentId ?? undefined, extent: parentId ? ('parent' as const) : undefined }
          : n
      ),
    }));
    debounceSave(() => get().saveCurrentDesign());
  },

  reparentOrphans: (updates) => {
    set((s) => ({
      nodes: s.nodes.map((n) => {
        const u = updates.find((x) => x.id === n.id);
        if (!u) return n;
        const { parentId: _parentId, extent: _extent, ...rest } = n;
        return { ...rest, position: u.position };
      }),
    }));
    debounceSave(() => get().saveCurrentDesign());
  },

  addEdge: (wire) => {
    set((s) => ({ edges: [...s.edges, orcWireToRF(wire)] }));
    debounceSave(() => get().saveCurrentDesign());

  },

  updateEdgeData: (id, data) => {
    set((s) => ({
      edges: s.edges.map((e) => {
        if (e.id !== id) return e;
        const newData = { ...e.data!, ...data };
        return {
          ...e,
          label: newData.label ?? e.label,
          data: newData,
          style: newData.style === 'dashed' ? { strokeDasharray: '6 4' } : {},
        };
      }),
    }));
    debounceSave(() => get().saveCurrentDesign());

  },

  updateEdgeSecurity: (id, security) => {
    set((s) => ({
      edges: s.edges.map((e) =>
        e.id !== id ? e : { ...e, data: { ...e.data!, security: { ...e.data?.security, ...security } } }
      ),
    }));
    debounceSave(() => get().saveCurrentDesign());

  },

  deleteEdge: (id) => {
    set((s) => ({
      edges: s.edges.filter((e) => e.id !== id),
      selectedEdgeId: s.selectedEdgeId === id ? null : s.selectedEdgeId,
    }));
    debounceSave(() => get().saveCurrentDesign());

  },

  setActiveDesign: (id) => {
    const state = get();
    // Save current before switching
    state.saveCurrentDesign();
    const design = state.designs.find((d) => d.id === id);
    if (!design) return;
    set({
      activeDesignId: id,
      nodes: design.nodes.map(orcNodeToRF),
      edges: design.wires.map(orcWireToRF),
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    saveActiveDesignId(id);
  },

  createDesign: () => {
    const state = get();
    state.saveCurrentDesign();
    const newDesign: Design = {
      id: crypto.randomUUID(),
      name: 'Untitled Design',
      nodes: [],
      wires: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const designs = [...state.designs, newDesign];
    set({
      designs,
      activeDesignId: newDesign.id,
      nodes: [],
      edges: [],
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    saveDesigns(designs);
    saveActiveDesignId(newDesign.id);
  },

  updateDesignName: (name) => {
    set((s) => ({
      designs: s.designs.map((d) =>
        d.id === s.activeDesignId ? { ...d, name, updatedAt: new Date().toISOString() } : d
      ),
    }));
    debounceSave(() => get().saveCurrentDesign());
  },

  saveCurrentDesign: () => {
    const state = get();
    const updated = buildDesignFromState(state);
    if (!updated) return;
    const designs = state.designs.map((d) => (d.id === updated.id ? updated : d));
    set({ designs });
    saveDesigns(designs);
  },

  instantiatePattern: (pattern, centerX, centerY) => {
    const state = get();
    const idMap: string[] = [];

    // Calculate bounding box center from top-level (non-parented) nodes only —
    // a parented node's x/y is parent-relative, not a canvas position, so it must
    // never factor into the pattern's overall span or receive the centering offset.
    // OrcNode's `Record<string, unknown>` index signature makes `keyof OrcNode`
    // collapse to `string`, so `Omit<OrcNode, 'id'>` (PatternNodeSpec's base) loses
    // named-property specificity under structural inference — cast, as the
    // pre-existing code already did before this function knew about parentIdx.
    const patternNodes = pattern.design.nodes as (OrcNode & { parentIdx?: number })[];
    const topLevel = patternNodes.filter((n) => n.parentIdx == null);
    const xs = topLevel.map((n) => n.x as number);
    const ys = topLevel.map((n) => n.y as number);
    const patCenterX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const patCenterY = (Math.min(...ys) + Math.max(...ys)) / 2;
    const offsetX = centerX - patCenterX;
    const offsetY = centerY - patCenterY;

    // Pass 1: mint fresh ids for every node (so parentIdx can resolve to a real id).
    const newNodes: OrcNode[] = patternNodes.map((pn) => {
      const id = crypto.randomUUID();
      idMap.push(id);
      return {
        ...pn,
        id,
        x: pn.parentIdx == null ? (pn.x as number) + offsetX : (pn.x as number),
        y: pn.parentIdx == null ? (pn.y as number) + offsetY : (pn.y as number),
      };
    });

    // Pass 2: resolve parentIdx -> minted parent id, now that idMap is fully populated.
    patternNodes.forEach((pn, i) => {
      if (pn.parentIdx != null) {
        newNodes[i].parentId = idMap[pn.parentIdx];
      }
    });

    // Pass 2b: resolve each state's recruiting.actions[].targetIdx -> minted target id
    // (same idea as parentIdx, one level deeper). targetIdx is pattern-authoring-only —
    // strip it from the live action once resolved.
    newNodes.forEach((n) => {
      const actions = n.recruiting?.actions as (RecruitingAction & { targetIdx?: number })[] | undefined;
      if (!actions) return;
      n.recruiting = {
        ...n.recruiting,
        actions: actions.map((a) => {
          if (a.targetIdx == null) return a;
          const { targetIdx, ...rest } = a;
          return { ...rest, targetNodeId: idMap[targetIdx] };
        }),
      };
    });

    const newWires: OrcWire[] = pattern.design.wires.map((pw) => ({
      id: crypto.randomUUID(),
      from: idMap[pw.fromIdx],
      fromSide: 'right' as const,
      to: idMap[pw.toIdx],
      toSide: 'left' as const,
      label: pw.label ?? '',
      style: pw.style ?? 'solid',
      intent: pw.intent,
      security: pw.security,
    }));

    set((s) => ({
      nodes: [...s.nodes, ...newNodes.map(orcNodeToRF)],
      edges: [...s.edges, ...newWires.map(orcWireToRF)],
    }));
    debounceSave(() => state.saveCurrentDesign());

  },

  saveAsPattern: (name, description, tags) => {
    const state = get();
    const design = getCurrentDesign(state);
    if (!design) return;

    const nodeList = state.nodes.map((n) => ({
      ...n.data,
      x: n.position.x,
      y: n.position.y,
    }));
    const idToIdx: Record<string, number> = {};
    nodeList.forEach((n, i) => { idToIdx[n.id] = i; });

    const wireList: Pattern['design']['wires'] = state.edges
      .filter((e) => e.data && idToIdx[e.source] !== undefined && idToIdx[e.target] !== undefined)
      .map((e) => ({
        fromIdx: idToIdx[e.source],
        toIdx: idToIdx[e.target],
        label: e.data?.label ?? '',
        style: e.data?.style ?? 'solid',
        security: e.data?.security,
      }));

    const newPattern: Pattern = {
      id: crypto.randomUUID(),
      name,
      description,
      tags,
      whenToUse: description,
      gotchas: [],
      design: {
        nodes: nodeList.map(({ id: _id, ...rest }) => rest),
        wires: wireList,
      },
    };

    const patterns = [...state.patterns, newPattern];
    set({ patterns });
    savePatterns(patterns);
  },

  // "Arrange as pipeline": lays out phase groups (recruiting.phaseOrder) as equal-width
  // lanes left-to-right, sized to fit their child states, with states stacked vertically
  // entry -> normal/approval -> selected -> terminals. Pure geometry over positions
  // already in the store — safe to re-run any time to re-tidy after manual dragging.
  arrangeAsPipeline: () => {
    const LANE_WIDTH = 260;
    const LANE_GAP = 40;
    const STATE_X = 55;
    const STATE_Y_START = 40;
    const STATE_Y_STEP = 55;
    const STATE_TYPE_WEIGHT: Record<string, number> = {
      entry: 0, normal: 1, approval: 1, selected: 2, terminalRejected: 3, terminalWithdrawn: 3,
    };

    set((s) => {
      const phases = s.nodes
        .filter((n) => n.data.category === 'group' && n.data.groupType === 'phase')
        .sort((a, b) => (a.data.recruiting?.phaseOrder ?? Infinity) - (b.data.recruiting?.phaseOrder ?? Infinity));
      if (phases.length === 0) return {};

      const phaseIds = new Set(phases.map((p) => p.id));
      const childrenByPhase = new Map<string, Node<OrcNode>[]>();
      for (const n of s.nodes) {
        if (n.parentId && phaseIds.has(n.parentId)) {
          const arr = childrenByPhase.get(n.parentId) ?? [];
          arr.push(n);
          childrenByPhase.set(n.parentId, arr);
        }
      }

      const phaseLayout = new Map<string, { x: number; width: number; height: number }>();
      let cursorX = 0;
      for (const phase of phases) {
        const children = childrenByPhase.get(phase.id) ?? [];
        const height = Math.max(220, STATE_Y_START + children.length * STATE_Y_STEP + 30);
        phaseLayout.set(phase.id, { x: cursorX, width: LANE_WIDTH, height });
        cursorX += LANE_WIDTH + LANE_GAP;
      }

      const stateOrder = new Map<string, number>();
      for (const [, children] of childrenByPhase) {
        const sorted = [...children].sort((a, b) => {
          const wa = STATE_TYPE_WEIGHT[a.data.recruiting?.stateType ?? 'normal'] ?? 1;
          const wb = STATE_TYPE_WEIGHT[b.data.recruiting?.stateType ?? 'normal'] ?? 1;
          return wa - wb;
        });
        sorted.forEach((n, idx) => stateOrder.set(n.id, idx));
      }

      const nodes = s.nodes.map((n) => {
        const layout = phaseLayout.get(n.id);
        if (layout) {
          return { ...n, position: { x: layout.x, y: 0 }, width: layout.width, height: layout.height, style: { ...n.style, width: layout.width, height: layout.height } };
        }
        if (n.parentId && stateOrder.has(n.id)) {
          const idx = stateOrder.get(n.id)!;
          return { ...n, position: { x: STATE_X, y: STATE_Y_START + idx * STATE_Y_STEP } };
        }
        return n;
      });

      return { nodes };
    });
    debounceSave(() => get().saveCurrentDesign());
  },

  restoreDefaultPatterns: () => {
    const state = get();
    const seededIds = SEEDED_PATTERNS.map((p) => p.id);
    const userPatterns = state.patterns.filter((p) => !seededIds.includes(p.id));
    const patterns = [...SEEDED_PATTERNS, ...userPatterns];
    set({ patterns });
    savePatterns(patterns);
  },

  updateSettings: (settings) => {
    set((s) => ({ settings: { ...s.settings, ...settings } }));
    saveSettings(get().settings);
  },

  setStorageWarning: (v) => set({ storageWarning: v }),
  setSnapToGrid: (v) => set({ snapToGrid: v }),
  setPaletteOpen: (v) => set({ paletteOpen: v }),
  setPatternDrawerOpen: (v) => set({ patternDrawerOpen: v }),

  importDesign: (design) => {
    const state = get();
    const existing = state.designs.find((d) => d.id === design.id);
    let designs: Design[];
    if (existing) {
      designs = state.designs.map((d) => (d.id === design.id ? design : d));
    } else {
      designs = [...state.designs, design];
    }
    set({
      designs,
      activeDesignId: design.id,
      nodes: design.nodes.map(orcNodeToRF),
      edges: design.wires.map(orcWireToRF),
    });
    saveDesigns(designs);
    saveActiveDesignId(design.id);
  },
}));
