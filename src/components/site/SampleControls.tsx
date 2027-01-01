import { useState, type RefObject } from "react";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Slider } from "@astryxdesign/core/Slider";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Pause, Play, Shuffle } from "lucide-react";
import { SAMPLES, type Sample } from "@/data/samples";
import type { StageHandle } from "./SculptureStage";
import { useSite } from "./site-context";

type SampleControlsProps = { stage: RefObject<StageHandle | null>; onSample: (sample: Sample) => void };

/** Scrub the sculpture's noise, resolve another project's object, or hold still. */
export default function SampleControls({ stage, onSample }: SampleControlsProps) {
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const { openProject, paused, setPaused } = useSite();
  const sample = SAMPLES[index];

  const next = async () => {
    const i = (index + 1) % SAMPLES.length;
    setBusy(true);
    setStep(0);
    try {
      await stage.current?.show(SAMPLES[i].form);
      setIndex(i);
      onSample(SAMPLES[i]);
    } catch {
      // The file did not arrive: keep the current sample, and the button can be pressed again.
    } finally {
      setBusy(false);
    }
  };

  return (
    <VStack className="w-full gap-1 rounded-page lg:border lg:border-line lg:bg-glass lg:p-4 lg:backdrop-blur-md">
      <Text as="p" type="supporting" color="secondary" aria-live="polite">
        {sample.shows} From{" "}
        <button type="button" onClick={() => openProject(sample.id)} className="inline-flex min-h-11 items-center text-ink underline decoration-1 underline-offset-4 hover:text-signal">
          {sample.project}
        </button>
      </Text>
      <HStack gap={3} align="center">
        <Slider
          label="Noise"
          value={step}
          min={0}
          max={1000}
          step={5}
          valueDisplay="none"
          formatValue={(v) => `step ${v} of 1000`}
          onChange={(v: number) => { setStep(v); stage.current?.setStep(v); }}
          width="100%"
        />
        <Button label="Next sample" isIconOnly variant="secondary" size="lg" icon={<Shuffle size={18} aria-hidden="true" />} tooltip="Next sample" isLoading={busy} onClick={next} />
        <Button
          label={paused ? "Resume motion" : "Pause motion"}
          isIconOnly
          variant="ghost"
          size="lg"
          icon={paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
          tooltip={paused ? "Resume motion" : "Pause motion"}
          onClick={() => setPaused(!paused)}
        />
      </HStack>
    </VStack>
  );
}
