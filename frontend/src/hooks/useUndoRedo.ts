import { useState, useCallback, useEffect, useRef } from "react";
import { Node, Edge } from "reactflow";

interface Snapshot {
  nodes: Node[];
  edges: Edge[];
}

const MAX_HISTORY = 50;

function deepCopy<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function useUndoRedo() {
  const history = useRef<Snapshot[]>([]);
  const pointer = useRef(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const updateFlags = useCallback(() => {
    setCanUndo(pointer.current > 0);
    setCanRedo(pointer.current < history.current.length - 1);
  }, []);

  const takeSnapshot = useCallback(
    (nodes: Node[], edges: Edge[]) => {
      const snap: Snapshot = { nodes: deepCopy(nodes), edges: deepCopy(edges) };
      history.current = history.current.slice(0, pointer.current + 1);
      history.current.push(snap);
      if (history.current.length > MAX_HISTORY) {
        history.current.shift();
      } else {
        pointer.current += 1;
      }
      updateFlags();
    },
    [updateFlags]
  );

  const undo = useCallback((): Snapshot | null => {
    if (pointer.current <= 0) return null;
    pointer.current -= 1;
    updateFlags();
    return deepCopy(history.current[pointer.current]);
  }, [updateFlags]);

  const redo = useCallback((): Snapshot | null => {
    if (pointer.current >= history.current.length - 1) return null;
    pointer.current += 1;
    updateFlags();
    return deepCopy(history.current[pointer.current]);
  }, [updateFlags]);

  return { takeSnapshot, undo, redo, canUndo, canRedo };
}

export function useUndoRedoKeyboard(
  undoFn: () => void,
  redoFn: () => void
) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        if (e.shiftKey) {
          e.preventDefault();
          redoFn();
        } else {
          e.preventDefault();
          undoFn();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        redoFn();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undoFn, redoFn]);
}
