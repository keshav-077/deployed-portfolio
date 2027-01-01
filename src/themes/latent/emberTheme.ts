import { defineTheme } from "@astryxdesign/core/theme";
import { latentTheme } from "./latent.js";

export const colorModes = ["light"] as const;

/**
 * Ember: Latent with the ground flooded in apricot, for the contact section and footer.
 * After editing, run: npx astryx theme build src/themes/latent/emberTheme.ts
 */
const field = "oklch(80% 0.125 60)";
const ink = "oklch(20% 0.05 16)";
const soft = "oklch(33% 0.065 22)";

export const emberTheme = defineTheme({
  name: "ember",
  extends: latentTheme,
  tokens: {
    "--color-background-body": field,
    "--color-background-surface": "oklch(86% 0.095 64)",
    "--color-background-card": "oklch(86% 0.095 64)",
    "--color-background-popover": "oklch(88% 0.085 64)",
    "--color-background-muted": "oklch(75% 0.13 57)",
    "--color-background-inverted": ink,
    "--color-accent": ink,
    "--color-accent-muted": "oklch(20% 0.05 16 / 0.12)",
    "--color-on-accent": "oklch(95% 0.03 60)",
    "--color-icon-accent": ink,
    "--color-text-accent": ink,
    "--color-text-primary": ink,
    "--color-text-secondary": soft,
    "--color-icon-primary": ink,
    "--color-icon-secondary": soft,
    "--color-neutral": "oklch(20% 0.05 16 / 0.10)",
    "--color-overlay-hover": "oklch(20% 0.05 16 / 0.07)",
    "--color-overlay-pressed": "oklch(20% 0.05 16 / 0.14)",
    "--color-border": "oklch(20% 0.05 16 / 0.28)",
    "--color-border-emphasized": "oklch(36% 0.07 24)",
    "--color-border-control": "oklch(36% 0.07 24)",
    "--color-track": "oklch(20% 0.05 16 / 0.28)",
    "--color-error": "oklch(38% 0.15 27)",
    "--color-error-muted": "oklch(38% 0.15 27 / 0.12)",
    "--color-on-error-muted": "oklch(34% 0.14 27)",
    "--color-text-error": "oklch(34% 0.14 27)",
  },
});
