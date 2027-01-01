// Read theme tokens as plain numbers, so WebGL uses the same colors as the page.

type RGB = [number, number, number];

/**
 * Resolve theme tokens, as seen from `host`, to sRGB in 0..1. All of them at once: each separate
 * read would make the browser restyle the whole page.
 */
export function readColors(tokens: string[], host: Element = document.documentElement): RGB[] {
  const canvas = document.createElement("canvas");
  canvas.width = tokens.length;
  canvas.height = 1;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) return tokens.map(() => [0.5, 0.5, 0.5]);

  // A real property is needed to resolve light-dark() and var().
  const nodes = tokens.map((token) => {
    const node = document.createElement("i");
    node.hidden = true;
    node.style.color = `var(${token})`;
    return node;
  });
  host.append(...nodes);
  const values = nodes.map((node) => getComputedStyle(node).color);
  nodes.forEach((node) => node.remove());

  values.forEach((value, i) => {
    pen.fillStyle = value;
    pen.fillRect(i, 0, 1, 1);
  });
  const { data } = pen.getImageData(0, 0, tokens.length, 1);
  return tokens.map((_, i) => [data[i * 4] / 255, data[i * 4 + 1] / 255, data[i * 4 + 2] / 255]);
}
