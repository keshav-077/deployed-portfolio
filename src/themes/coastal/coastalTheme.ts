import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

// The site only has a light design, so the theme draws light on every page.
export const colorModes = ["light"] as const;

const navy = "#1C2B36";
const cream = "#F6F2EE";
const mist = "#E3EBF0";
const terracotta = "#C8462A";
const white = "#FFFFFF";

/**
 * Astryx's neutral theme, recoloured to match the portfolio.
 * After editing, run: npx astryx theme build src/themes/coastal/coastalTheme.ts
 */
export const coastalTheme = defineTheme({
  name: "coastal",
  extends: neutralTheme,

  // These families are loaded by the Google Fonts link in index.html.
  typography: {
    body: { family: "DM Sans", fallbacks: "sans-serif" },
    heading: { family: "Fraunces", fallbacks: "serif" },
    code: { family: "DM Mono", fallbacks: "monospace" },
  },

  tokens: {
    "--color-background-body": cream,
    "--color-background-surface": white,
    "--color-background-card": white,
    "--color-background-popover": white,
    "--color-background-muted": mist,
    "--color-background-inverted": navy,

    "--color-accent": terracotta,
    "--color-accent-muted": `${terracotta}1A`,
    "--color-on-accent": white,
    "--color-icon-accent": terracotta,
    // Darker than the accent so small text keeps 4.5:1 contrast on cream.
    "--color-text-accent": "#B03A20",

    "--color-text-primary": navy,
    "--color-text-secondary": "#4F6675",
    "--color-text-disabled": "#8A9BA6",
    "--color-icon-primary": navy,
    "--color-icon-secondary": "#617A8A",
    "--color-icon-disabled": "#8A9BA6",

    "--color-neutral": `${navy}0F`,
    "--color-overlay": `${navy}80`,
    "--color-overlay-hover": `${navy}0D`,
    "--color-overlay-pressed": `${navy}1A`,
    "--color-border": `${navy}1A`,
    "--color-border-emphasized": "#C5D0D7",
    "--color-border-control": "#C5D0D7",

    "--radius-inner": "2px",
    "--radius-element": "2px",
    "--radius-container": "4px",
    "--radius-page": "8px",
  },
});
