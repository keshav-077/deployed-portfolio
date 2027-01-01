import type { Plugin } from "vite";

/**
 * Hairline's kernel and figures are plain scripts, kept byte for byte as the hairline-create
 * skill writes and checks them. This wraps them as modules on the way into the bundle:
 * kernel.js exports HL, and each *.fig.js exports the object it passes to hairline().
 */
export function hairline(): Plugin {
  return {
    name: "hairline-figures",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0].replace(/\\/g, "/");
      if (file.endsWith("/figures/kernel.js")) return { code: `${code}\nexport default HL;`, map: null };
      if (file.endsWith(".fig.js")) {
        return {
          code: `import HL from "./kernel.js";\nlet __figure;\nconst hairline = (figure) => { __figure = figure; };\n${code}\nexport default __figure;`,
          map: null,
        };
      }
    },
  };
}
