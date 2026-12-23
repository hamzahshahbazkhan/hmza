import { useEffect, useRef, useState } from "react";
import styles from "../styles/terminal.module.css";

export function EyeArt() {
  const [active, setActive] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const el = wrapRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width;
        const ny = (event.clientY - rect.top) / rect.height;
        // Only the actual eye area (excludes the outer dust field).
        const inside = nx >= 0.3 && nx <= 0.98 && ny >= 0.12 && ny <= 0.78;
        setActive((prev) => (prev === inside ? prev : inside));
      });
    };
    const onLeave = () => setActive(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useEffect(() => {
    if (active) {
      window.dispatchEvent(new Event("portfolio:eye-hover-glitch"));
    }
  }, [active]);

  return (
    <div className={styles.eye} ref={wrapRef}>
      <div
        className={`${styles.eyeJitter} ${active ? styles.eyeJitterActive : ""}`}
      >
        <picture className={styles.eyePicture}>
          <source srcSet="/images/halftone-eye.webp" type="image/webp" />
          <img
            src="/images/halftone-eye.png"
            alt=""
            aria-hidden="true"
            width={1384}
            height={1610}
            decoding="async"
            {...({ fetchpriority: "low" } as Record<string, string>)}
            className={styles.eyeImg}
          />
        </picture>
      </div>
    </div>
  );
}
