import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import styles from "../styles/terminal.module.css";

interface ScrollbarState {
  top: number;
  height: number;
  visible: boolean;
}

export function LeftScrollbar() {
  const [state, setState] = useState<ScrollbarState>({
    top: 0,
    height: 0,
    visible: false,
  });
  const [shown, setShown] = useState(false);
  const dragging = useRef(false);
  const dragOffset = useRef(0);
  const thumbHeight = useRef(0);
  const hideTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const update = () => {
      const viewport = window.innerHeight;
      const scrollHeight = document.documentElement.scrollHeight;
      if (scrollHeight <= viewport) {
        setState({ top: 0, height: 0, visible: false });
        return;
      }
      const height = Math.max(24, (viewport / scrollHeight) * viewport);
      const maxTop = viewport - height;
      const top = (window.scrollY / (scrollHeight - viewport)) * maxTop;
      thumbHeight.current = height;
      setState({ top, height, visible: true });
      setShown(true);
      window.clearTimeout(hideTimer.current);
      if (!dragging.current) {
        hideTimer.current = window.setTimeout(() => setShown(false), 800);
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.clearTimeout(hideTimer.current);
      observer.disconnect();
    };
  }, []);

  const scrollToThumbTop = (top: number) => {
    const viewport = window.innerHeight;
    const scrollHeight = document.documentElement.scrollHeight;
    if (scrollHeight <= viewport) return;
    const maxTop = viewport - thumbHeight.current;
    if (maxTop <= 0) return;
    const ratio = Math.min(1, Math.max(0, top / maxTop));
    window.scrollTo({ top: ratio * (scrollHeight - viewport), behavior: "auto" });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.target !== event.currentTarget) {
      dragOffset.current = event.clientY - rect.top - state.top;
    } else {
      dragOffset.current = state.height / 2;
      scrollToThumbTop(event.clientY - rect.top - dragOffset.current);
    }
    dragging.current = true;
    setShown(true);
    window.clearTimeout(hideTimer.current);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    scrollToThumbTop(event.clientY - rect.top - dragOffset.current);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setShown(false), 800);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  if (!state.visible) return null;

  return (
    <div
      className={`${styles.scrollRail} ${shown ? styles.scrollRailVisible : ""}`}
      aria-hidden="true"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div
        className={styles.scrollThumb}
        style={{
          height: `${state.height}px`,
          transform: `translateY(${state.top}px)`,
        }}
      />
    </div>
  );
}
