declare module "@/figures/kernel.js" {
  const HL: {
    inject: (root: Document | ShadowRoot) => void;
    reducedMotion: () => boolean;
    tour: (stage: HTMLElement, stops: ([number, number] | null)[], onStop?: (index: number) => void) => { stop: () => void };
  };
  export default HL;
}

declare module "*.fig.js" {
  type Mounted = { set: (value: number) => void; destroy: () => void };
  const figure: {
    name: string;
    means: string;
    range: [number, number, number];
    tour: ([number, number] | null)[];
    mount: (host: { stage: HTMLElement; svg: SVGSVGElement; read: HTMLElement }, value: number) => Mounted;
  };
  export default figure;
}
