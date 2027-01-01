import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

export const colorModes = ["light", "dark"] as const;

/**
 * Latent: the portfolio's one source of colour, type, radius and motion.
 *
 * Dark is the default ground (deep wine). Light is the "paper" used by the publication
 * section, through a nested <Theme mode="light">. Every pair is [light, dark].
 * After editing, run: npx astryx theme build src/themes/latent/latentTheme.ts
 */
const shell = "oklch(94% 0.016 28)";
const wine = "oklch(19.5% 0.045 14)";
const apricot = "oklch(80% 0.125 60)";
const apricotInk = "oklch(22% 0.05 20)";
const rust = "oklch(47% 0.135 32)";

export const latentTheme = defineTheme({
  name: "latent",
  extends: neutralTheme,

  typography: {
    scale: { base: 16, ratio: 1.25 },
    body: { family: "Switzer", fallbacks: "ui-sans-serif, system-ui, sans-serif" },
    heading: { family: "Melodrama", fallbacks: "ui-serif, Georgia, serif" },
    code: { family: "Switzer", fallbacks: "ui-sans-serif, system-ui, sans-serif" },
  },

  tokens: {
    "--color-background-body": [shell, wine],
    "--color-background-surface": ["oklch(96.5% 0.012 28)", "oklch(23.5% 0.05 14)"],
    "--color-background-card": ["oklch(96.5% 0.012 28)", "oklch(23.5% 0.05 14)"],
    "--color-background-popover": ["oklch(97% 0.012 28)", "oklch(25% 0.052 14)"],
    "--color-background-muted": ["oklch(89% 0.024 26)", "oklch(28% 0.055 14)"],
    "--color-background-inverted": [wine, shell],

    "--color-accent": [rust, apricot],
    "--color-accent-muted": ["oklch(47% 0.135 32 / 0.12)", "oklch(80% 0.125 60 / 0.16)"],
    "--color-on-accent": ["oklch(96% 0.014 40)", apricotInk],
    "--color-icon-accent": [rust, apricot],
    "--color-text-accent": [rust, apricot],

    "--color-text-primary": ["oklch(21% 0.045 14)", "oklch(94% 0.016 28)"],
    "--color-text-secondary": ["oklch(41% 0.045 14)", "oklch(79% 0.026 24)"],
    "--color-text-disabled": ["oklch(56% 0.035 14)", "oklch(60% 0.032 18)"],
    "--color-icon-primary": ["oklch(21% 0.045 14)", "oklch(94% 0.016 28)"],
    "--color-icon-secondary": ["oklch(41% 0.045 14)", "oklch(79% 0.026 24)"],

    "--color-neutral": ["oklch(21% 0.045 14 / 0.08)", "oklch(94% 0.016 28 / 0.10)"],
    "--color-overlay": ["oklch(16% 0.04 14 / 0.6)", "oklch(12% 0.035 14 / 0.72)"],
    "--color-overlay-hover": ["oklch(21% 0.045 14 / 0.06)", "oklch(94% 0.016 28 / 0.08)"],
    "--color-overlay-pressed": ["oklch(21% 0.045 14 / 0.12)", "oklch(94% 0.016 28 / 0.14)"],
    "--color-border": ["oklch(21% 0.045 14 / 0.18)", "oklch(94% 0.016 28 / 0.16)"],
    "--color-border-emphasized": ["oklch(48% 0.045 14)", "oklch(66% 0.035 20)"],
    "--color-border-control": ["oklch(48% 0.045 14)", "oklch(66% 0.035 20)"],
    "--color-track": ["oklch(21% 0.045 14 / 0.2)", "oklch(94% 0.016 28 / 0.24)"],
    "--color-error": ["oklch(48% 0.18 27)", "oklch(76% 0.13 25)"],
    "--color-error-muted": ["oklch(48% 0.18 27 / 0.12)", "oklch(76% 0.13 25 / 0.16)"],
    "--color-on-error-muted": ["oklch(46% 0.18 27)", "oklch(82% 0.10 25)"],
    "--color-text-error": ["oklch(46% 0.18 27)", "oklch(82% 0.10 25)"],

    "--radius-inner": "3px",
    "--radius-element": "8px",
    "--radius-container": "10px",
    "--radius-page": "18px",

    // Fluid display sizes. One heading weight throughout: Melodrama 600.
    "--text-display-1-size": "clamp(3.1rem, 1.2rem + 7.6vw, 8.25rem)",
    "--text-display-1-weight": "600",
    "--text-display-1-leading": "0.96",
    "--text-display-2-size": "clamp(2.375rem, 1.3rem + 3.4vw, 4.5rem)",
    "--text-display-2-weight": "600",
    "--text-display-2-leading": "1.03",
    "--text-display-3-size": "clamp(1.625rem, 1.2rem + 1.2vw, 2.375rem)",
    "--text-display-3-weight": "600",
    "--text-display-3-leading": "1.1",
    "--text-body-leading": "1.6",
    "--text-large-size": "clamp(1.125rem, 1rem + 0.45vw, 1.375rem)",
    "--text-large-weight": "400",
    "--text-large-leading": "1.5",
    "--text-supporting-size": "0.875rem",
    "--text-supporting-leading": "1.5",
    "--text-label-weight": "500",
  },

  components: {
    button: {
      base: { borderRadius: "999px", whiteSpace: "nowrap" },
      "size:md": { minHeight: "44px", paddingInline: "18px" },
      "size:lg": { minHeight: "48px", paddingInline: "22px" },
    },
    "toggle-button": {
      base: { borderRadius: "999px", minHeight: "44px", paddingInline: "16px", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--color-border-emphasized)" },
      "isPressed:true": { backgroundColor: "var(--color-accent)", color: "var(--color-on-accent)", borderColor: "var(--color-accent)" },
    },
    "collapsible-trigger": { base: { minHeight: "48px" } },
    "text-input": { "size:lg": { minHeight: "48px" } },
  },
});
