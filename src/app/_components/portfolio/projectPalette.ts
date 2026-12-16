import type { CSSProperties } from "react";
import type { ProjectPalette } from "@/data/selected-work";

export function projectPaletteStyle(palette: ProjectPalette): CSSProperties {
  return {
    "--project-background": palette.background,
    "--project-accent": palette.accent,
    "--project-ink": palette.lightText ? "#fff" : "var(--ink)",
    "--project-action": palette.lightText ? "var(--yellow)" : "var(--ink)",
    "--project-action-ink": palette.lightText ? "var(--ink)" : "var(--paper)",
  } as CSSProperties;
}
