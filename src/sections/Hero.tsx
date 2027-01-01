import { lazy, Suspense, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { ResumeButton } from "@/components/site/ResumeButton";
import { SculptureStage, type StageHandle } from "@/components/site/SculptureStage";
import { profile } from "@/data/profile";
import { useMagnetic } from "@/hooks/useMagnetic";
import { SAMPLES } from "@/data/samples";
import type { FormName } from "@/three/sculpture";

const SampleControls = lazy(() => import("@/components/site/SampleControls"));

type Spot = { x: number; y: number; scale: number };

/** Where each form stands: clear of the name on wide screens, above it on narrow ones. */
const SPOTS: Record<FormName, [wide: Spot, narrow: Spot]> = {
  sign: [{ x: 0.17, y: -0.075, scale: 1.16 }, { x: 0.03, y: 0.165, scale: 0.7 }],
  seismic: [{ x: 0.245, y: 0.12, scale: 0.94 }, { x: 0, y: 0.2, scale: 0.6 }],
  leaf: [{ x: 0.24, y: 0.13, scale: 0.94 }, { x: 0, y: 0.2, scale: 0.6 }],
  parcels: [{ x: 0.21, y: -0.01, scale: 0.86 }, { x: 0, y: 0.17, scale: 0.56 }],
  voices: [{ x: 0.24, y: 0.1, scale: 0.94 }, { x: 0, y: 0.2, scale: 0.6 }],
  wave: [{ x: 0.17, y: -0.075, scale: 1.16 }, { x: 0.03, y: 0.165, scale: 0.7 }],
};

const layout = (form: FormName, wide: boolean) => SPOTS[form][wide ? 0 : 1];

const [first, last] = profile.name.split(" ");

export function Hero() {
  const stage = useRef<StageHandle>(null);
  const [sample, setSample] = useState(SAMPLES[0]);
  const [live, setLive] = useState(true);
  const cta = useMagnetic();

  return (
    <Band id="home" aria-label="Introduction" className="isolate min-h-svh overflow-clip">
      <SculptureStage
        ref={stage}
        form="sign"
        label={`${sample.shows} A sculpture of small tablets that you can turn by dragging.`}
        layout={layout}
        dissolves
        onFail={() => setLive(false)}
        still="/art/sculpture-sign.webp"
        className="hero-stage absolute inset-0 -z-10"
      />

      <VStack className={clsx(frame, "pointer-events-none min-h-svh justify-end pb-6 pt-28 lg:pb-12")}>
        <VStack className="max-w-page gap-5 lg:gap-7">
          <Heading level={1} type="display-1" className="tracking-tight">
            {first}
            <br />
            {last}
          </Heading>
          <Text as="p" type="large" weight="normal" className="max-w-md">{profile.headline}</Text>
          <HStack gap={3} wrap="wrap" className="pointer-events-auto">
            <Button ref={cta} label="Get in touch" variant="primary" size="lg" href="#contact" />
            <ResumeButton />
          </HStack>
        </VStack>

        <VStack className="js-only pointer-events-auto mt-6 min-h-28 w-full lg:absolute lg:bottom-10 lg:right-gutter lg:mt-0 lg:min-h-0 lg:w-80">
          <Suspense fallback={null}>
            {live && <SampleControls stage={stage} onSample={setSample} />}
          </Suspense>
        </VStack>
      </VStack>
    </Band>
  );
}
