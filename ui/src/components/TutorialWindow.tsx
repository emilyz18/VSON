import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import referenceMd from "../assets/reference.md?raw";

type Rect = { x: number; y: number; w: number; h: number };

type Props = {
  open: boolean;
  onClose: () => void;
  title?: string;
  initialRect?: DOMRect | null;
};

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

const START_Y = 120;
const MIN_W = 320;
const MIN_H = 640;


function clampRectIntoViewport(r: Rect): Rect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const w = clamp(r.w, MIN_W, vw);
  const h = clamp(r.h, MIN_H, vh);

  const maxX = Math.max(0, vw - w);
  const maxY = Math.max(0, vh - h);

  const x = clamp(r.x, 0, maxX);
  const y = clamp(r.y, 0, maxY);

  return { x, y, w, h };
}

export default function TutorialWindow({
  open,
  onClose,
  title = "VSON Reference",
  initialRect,
}: Props) {
  const windowRef = useRef<HTMLDivElement | null>(null);

  const [rect, setRect] = useState<Rect>({
    x: 0,
    y: START_Y,
    w: 640,
    h: 520,
  });

  const dragRef = useRef<{ px: number; py: number; rx: number; ry: number } | null>(
    null
  );

  // sync schema panel's position on first open
  const hasInitializedRef = useRef(false);
  
  useLayoutEffect(() => {
    if (!open) return;
  
    if (!hasInitializedRef.current && initialRect) {
      hasInitializedRef.current = true;
      setRect(
        clampRectIntoViewport({
          x: Math.round(initialRect.left),
          y: Math.round(initialRect.top),
          w: Math.round(initialRect.width),
          h: Math.round(initialRect.height),
        })
      );
      return;
    }
  
    setRect((prev) => clampRectIntoViewport(prev));
  }, [open, initialRect]);



  // close on escape 
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);


  useEffect(() => {
    if (!open) return;

    const el = windowRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      const b = el.getBoundingClientRect();
      setRect((prev) =>
        clampRectIntoViewport({
          ...prev,
          x: Math.round(b.left),
          y: Math.round(b.top),
          w: Math.round(b.width),
          h: Math.round(b.height),
        })
      );
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  if (!open) return null;

  const onHeaderPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;

    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest("button, a, input, textarea, select")) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { px: e.clientX, py: e.clientY, rx: rect.x, ry: rect.y };
  };

  const onHeaderPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;

    const el = windowRef.current;
    const b = el?.getBoundingClientRect();

    const dx = e.clientX - drag.px;
    const dy = e.clientY - drag.py;

    setRect((prev) =>
      clampRectIntoViewport({
        ...prev,
        w: b ? Math.round(b.width) : prev.w,
        h: b ? Math.round(b.height) : prev.h,
        x: drag.rx + dx,
        y: drag.ry + dy,
      })
    );
  };

  const onHeaderPointerUp = () => {
    dragRef.current = null;

    const el = windowRef.current;
    if (!el) return;

    const b = el.getBoundingClientRect();
    setRect((prev) =>
      clampRectIntoViewport({
        ...prev,
        x: Math.round(b.left),
        y: Math.round(b.top),
        w: Math.round(b.width),
        h: Math.round(b.height),
      })
    );
  };

  return (
    <div
      ref={windowRef}
      className="tutorialWindow"
      role="dialog"
      aria-label={title}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
    >
      <div
        className="tutorialHeader"
        onPointerDown={onHeaderPointerDown}
        onPointerMove={onHeaderPointerMove}
        onPointerUp={onHeaderPointerUp}
      >
        <div className="tutorialTitle">{title}</div>
        <button
          type="button"
          className="tutorialClose"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <div className="tutorialBody">
        <div className="tutorialMarkdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {referenceMd}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
