import { useEffect } from "react";
import styles from "../styles/terminal.module.css";

export function PageGlitch() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(max-width: 900px)").matches) return;

    const source = document.querySelector<HTMLElement>("[data-page-content]");
    const root = document.querySelector<HTMLElement>("main");
    if (!source || !root) return;

    let layer: HTMLDivElement | null = null;
    let cleanupTimer = 0;

    const startTimer = window.setTimeout(() => {
      const rect = source.getBoundingClientRect();
      const el = document.createElement("div");
      el.className = `${styles.pageGlitchLayer} ${styles.pageGlitchA}`;
      el.setAttribute("aria-hidden", "true");
      el.style.left = `${rect.left}px`;
      el.style.top = `${rect.top}px`;
      el.style.width = `${rect.width}px`;
      el.style.height = `${rect.height}px`;

      const clone = source.cloneNode(true) as HTMLElement;
      clone.removeAttribute("data-page-content");
      clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
      clone.style.width = "100%";
      clone.style.maxWidth = "none";
      clone.style.margin = "0";
      clone.style.minHeight = "0";
      clone.style.position = "relative";
      clone.style.opacity = "1";
      clone.style.animation = "none";
      clone.style.transform = "none";

      el.appendChild(clone);
      root.appendChild(el);
      layer = el;

      cleanupTimer = window.setTimeout(() => {
        el.remove();
        layer = null;
      }, 2000);
    }, 1500);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(cleanupTimer);
      layer?.remove();
      layer = null;
    };
  }, []);

  return null;
}
