import { useCallback, useEffect, useRef, useState } from "react";
import styles from "../styles/terminal.module.css";

const GLYPHS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:',.<>?/\\`~";
const DURATION = 1000;

export function DecodeAscii({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(text);
  const preRef = useRef<HTMLPreElement>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<number>(0);

  const run = useCallback(
    (delay: number) => {
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(timerRef.current);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDisplay(text);
        return;
      }

      const chars = text.split("");
      const randomGlyph = () =>
        GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

      setDisplay(
        chars
          .map((ch) =>
            ch === " " || ch === "\n" || ch === "\t" ? ch : randomGlyph(),
          )
          .join(""),
      );

      let start = 0;
      let lastScramble = 0;
      const tick = (now: number) => {
        if (!start) start = now;
        const elapsed = now - start;
        if (elapsed >= DURATION) {
          setDisplay(text);
          return;
        }
        const resolved = Math.floor((elapsed / DURATION) * chars.length);
        const shouldScramble = now - lastScramble > 45;
        if (shouldScramble) lastScramble = now;
        setDisplay((prev) => {
          const prevChars = prev.split("");
          return chars
            .map((ch, i) => {
              if (ch === " " || ch === "\n" || ch === "\t") return ch;
              if (i < resolved) return ch;
              if (!shouldScramble && prevChars[i]) return prevChars[i];
              return randomGlyph();
            })
            .join("");
        });
        rafRef.current = requestAnimationFrame(tick);
      };

      timerRef.current = window.setTimeout(() => {
        rafRef.current = requestAnimationFrame(tick);
      }, delay);
    },
    [text],
  );

  useEffect(() => {
    let delay = 0;
    const el = preRef.current;
    if (el) {
      const parsed = parseFloat(getComputedStyle(el).animationDelay);
      if (!Number.isNaN(parsed)) delay = parsed * 1000;
    }
    run(delay);
    return () => {
      window.clearTimeout(timerRef.current);
      cancelAnimationFrame(rafRef.current);
    };
  }, [run]);

  return (
    <pre
      ref={preRef}
      className={className}
      onPointerEnter={() => run(0)}
    >
      <span aria-hidden="true">{display}</span>
      <span className={styles.srOnly}>{text}</span>
    </pre>
  );
}
