import React, { useCallback, useRef, useState } from 'react';

export interface DragState<T extends string> {
  draggingId: T | null;
  dx: number;
  dy: number;
  clientX: number;
  clientY: number;
}

interface UsePointerDragOptions<T extends string> {
  onStart?: (id: T) => void;
  onMove?: (id: T, clientX: number, clientY: number) => void;
  onEnd: (id: T, clientX: number, clientY: number) => void;
}

export function usePointerDrag<T extends string>({
  onStart,
  onMove,
  onEnd,
}: UsePointerDragOptions<T>) {
  const [drag, setDrag] = useState<DragState<T>>({
    draggingId: null,
    dx: 0,
    dy: 0,
    clientX: 0,
    clientY: 0,
  });

  const startPosRef = useRef<{ x: number; y: number; id: T } | null>(null);

  const getDragProps = useCallback(
    (id: T, disabled = false) => ({
      onPointerDown: (e: React.PointerEvent) => {
        if (disabled) return;
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        startPosRef.current = { x: e.clientX, y: e.clientY, id };
        setDrag({ draggingId: id, dx: 0, dy: 0, clientX: e.clientX, clientY: e.clientY });
        onStart?.(id);
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (!startPosRef.current || startPosRef.current.id !== id) return;
        const dx = e.clientX - startPosRef.current.x;
        const dy = e.clientY - startPosRef.current.y;
        setDrag({ draggingId: id, dx, dy, clientX: e.clientX, clientY: e.clientY });
        onMove?.(id, e.clientX, e.clientY);
      },
      onPointerUp: (e: React.PointerEvent) => {
        if (!startPosRef.current || startPosRef.current.id !== id) return;
        startPosRef.current = null;
        setDrag({ draggingId: null, dx: 0, dy: 0, clientX: 0, clientY: 0 });
        onEnd(id, e.clientX, e.clientY);
      },
      onPointerCancel: () => {
        if (!startPosRef.current || startPosRef.current.id !== id) return;
        startPosRef.current = null;
        setDrag({ draggingId: null, dx: 0, dy: 0, clientX: 0, clientY: 0 });
      },
    }),
    [onStart, onMove, onEnd]
  );

  return { drag, getDragProps };
}

export function findHitTarget<K extends string>(
  clientX: number,
  clientY: number,
  targets: Record<K, HTMLElement | null>,
  generousMargin = 28
): K | null {
  let bestKey: K | null = null;
  let bestDist = Infinity;

  (Object.keys(targets) as K[]).forEach((key) => {
    const el = targets[key];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (
      clientX >= rect.left - generousMargin &&
      clientX <= rect.right + generousMargin &&
      clientY >= rect.top - generousMargin &&
      clientY <= rect.bottom + generousMargin
    ) {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const d = Math.hypot(clientX - cx, clientY - cy);
      if (d < bestDist) {
        bestDist = d;
        bestKey = key;
      }
    }
  });

  return bestKey;
}
