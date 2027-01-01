import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

// Every colour, face and radius comes from the Astryx theme in src/themes/latent.
// The second group keeps the shadcn names, pointed at the same tokens.
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "var(--color-background-body)",
        glass: "color-mix(in oklab, var(--color-background-body) 84%, transparent)",
        raised: "var(--color-background-surface)",
        well: "var(--color-background-muted)",
        ink: "var(--color-text-primary)",
        soft: "var(--color-text-secondary)",
        faint: "var(--color-text-disabled)",
        line: "var(--color-border)",
        "line-strong": "var(--color-border-emphasized)",
        signal: "var(--color-accent)",
        "on-signal": "var(--color-on-accent)",
        "signal-wash": "var(--color-accent-muted)",
        danger: "var(--color-text-error)",

        border: "var(--color-border)",
        input: "var(--color-border-control)",
        ring: "var(--color-accent)",
        background: "var(--color-background-body)",
        foreground: "var(--color-text-primary)",
        primary: { DEFAULT: "var(--color-accent)", foreground: "var(--color-on-accent)" },
        secondary: { DEFAULT: "var(--color-background-muted)", foreground: "var(--color-text-primary)" },
        destructive: { DEFAULT: "var(--color-error)", foreground: "var(--color-on-error)" },
        muted: { DEFAULT: "var(--color-background-muted)", foreground: "var(--color-text-secondary)" },
        accent: { DEFAULT: "var(--color-background-muted)", foreground: "var(--color-text-primary)" },
        popover: { DEFAULT: "var(--color-background-popover)", foreground: "var(--color-text-primary)" },
        card: { DEFAULT: "var(--color-background-card)", foreground: "var(--color-text-primary)" },
      },
      fontFamily: {
        display: ["var(--font-family-heading)"],
        sans: ["var(--font-family-body)"],
      },
      fontSize: {
        "display-1": ["var(--text-display-1-size)", { lineHeight: "var(--text-display-1-leading)", letterSpacing: "-0.012em" }],
        "display-2": ["var(--text-display-2-size)", { lineHeight: "var(--text-display-2-leading)", letterSpacing: "-0.01em" }],
        "display-3": ["var(--text-display-3-size)", { lineHeight: "var(--text-display-3-leading)" }],
        lead: ["var(--text-large-size)", { lineHeight: "var(--text-large-leading)" }],
        "numeral-s": ["clamp(4.75rem, 1rem + 9.6vw, 10rem)", { lineHeight: "0.9", letterSpacing: "-0.015em" }],
        numeral: ["clamp(5rem, 1rem + 15.2vw, 15rem)", { lineHeight: "0.86", letterSpacing: "-0.02em" }],
        footer: ["clamp(1.75rem, 9.1vw, 8.35rem)", { lineHeight: "1", letterSpacing: "-0.012em" }],
        mast: ["clamp(2.9rem, 13.6vw, 13rem)", { lineHeight: "0.9", letterSpacing: "-0.015em" }],
      },
      borderRadius: {
        lg: "var(--radius-container)",
        md: "var(--radius-element)",
        sm: "var(--radius-inner)",
        page: "var(--radius-page)",
      },
      spacing: {
        gutter: "clamp(1rem, 4.4vw, 4rem)",
        "section-s": "clamp(5rem, 9vw, 8rem)",
        section: "clamp(6rem, 11.5vw, 10.5rem)",
        "section-l": "clamp(7rem, 15vw, 14rem)",
      },
      aspectRatio: { photo: "4 / 3", plate: "21 / 10", tall: "5 / 6", near: "7 / 6", double: "2 / 1", still: "8 / 5" },
      gridTemplateColumns: {
        row: "6rem minmax(0, 1fr)",
        "row-wide": "minmax(0, 1fr) minmax(0, 0.62fr)",
        named: "8.5rem minmax(0, 1fr)",
      },
      height: { stage: "42rem" },
      maxWidth: { page: "90rem", prose: "62ch" },
      transitionTimingFunction: { arrive: "var(--ease-entrance)", leave: "var(--ease-exit)" },
      transitionDuration: { fast: "var(--duration-fast)", medium: "var(--duration-medium)", slow: "var(--duration-slow)" },
      zIndex: { raised: "10", sticky: "200", nav: "300", modal: "400" },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
