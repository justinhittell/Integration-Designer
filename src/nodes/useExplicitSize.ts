import { useStore } from '../store';

// True once the user has resized this node with its NodeResizer handles.
// NodeProps' width/height can't answer this: React Flow fills them from the
// *measured* DOM size, so they're numbers for every node after first paint.
// Only an explicit resize (or a saved size re-applied by orcNodeToRF) sets
// the store node's own width/height.
export function useHasExplicitSize(id: string): boolean {
  return useStore((s) => {
    const n = s.nodes.find((node) => node.id === id);
    return n?.width != null && n?.height != null;
  });
}
