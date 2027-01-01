import { useState, type FormEvent } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Theme } from "@astryxdesign/core/theme";
import { VStack } from "@astryxdesign/core/VStack";
import { Check, Copy } from "lucide-react";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { OutLink } from "@/components/site/OutLink";
import { ResumeButton } from "@/components/site/ResumeButton";
import { SculptureStage } from "@/components/site/SculptureStage";
import { profile } from "@/data/profile";
import { SECTIONS } from "@/data/sections";
import { useContactForm } from "@/hooks/useContactForm";
import { useInView } from "@/hooks/useInView";
import { useMagnetic } from "@/hooks/useMagnetic";
import { emberTheme } from "@/themes/latent/ember.js";

const layout = (_: string, wide: boolean) => (wide ? { x: 0.06, y: -0.03, scale: 1.16 } : { x: 0, y: -0.02, scale: 1.0 });

const PROBLEM = {
  rate_limited: "Too many messages in a short time. Wait a few minutes, then send it again.",
  error: "The message was not delivered. What you wrote is still here, so you can try again or email me.",
} as const;

function Form() {
  const { values, errors, status, setField, submit } = useContactForm();
  const send = useMagnetic();
  const invalid = Object.keys(errors).length > 0;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    await submit();
    // A failed check puts the cursor in the field that needs fixing.
    window.setTimeout(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 30);
  };

  const error = (field: "name" | "email" | "message") => (errors[field] ? { type: "error" as const, message: errors[field] } : undefined);

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Send me a message" className="flex flex-col gap-5">
      {/* Honeypot: out of sight and out of the tab order. A filled one is dropped silently. */}
      <fieldset aria-hidden="true" className="absolute -left-full h-px w-px overflow-hidden border-0 p-0">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => setField("website", e.target.value)} />
      </fieldset>
      <TextInput label="Name" size="lg" value={values.name} onChange={(v) => setField("name", v)} htmlName="name" autoComplete="name" isRequired status={error("name")} statusVariant="detached" />
      <TextInput label="Email" type="email" size="lg" value={values.email} onChange={(v) => setField("email", v)} htmlName="email" autoComplete="email" inputMode="email" isRequired status={error("email")} statusVariant="detached" />
      <TextArea label="Message" size="lg" rows={5} value={values.message} onChange={(v) => setField("message", v)} htmlName="message" isRequired status={error("message")} statusVariant="detached" />
      <HStack gap={4} align="center" wrap="wrap">
        <Button ref={send} type="submit" label={status === "submitting" ? "Sending" : "Send message"} variant="primary" size="lg" isLoading={status === "submitting"} />
        {status === "success" && <Text as="p" role="status" weight="medium">Sent. Thank you, I will reply by email.</Text>}
        {!invalid && (status === "error" || status === "rate_limited") && <Text as="p" role="alert" className="max-w-sm text-danger">{PROBLEM[status]}</Text>}
      </HStack>
    </form>
  );
}

function Address() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard access: the address is a link and can be selected.
    }
  };
  return (
    <HStack gap={3} align="center" wrap="wrap">
      <OutLink href={`mailto:${profile.email}`} className="text-lead">{profile.email}</OutLink>
      <Button label={copied ? "Copied" : "Copy"} variant="secondary" aria-live="polite" icon={copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} onClick={copy} />
    </HStack>
  );
}

/** Contact and footer share one flooded field, so the page ends on a colour and a name. */
export function Contact() {
  const [near, close] = useInView<HTMLElement>({ margin: "60% 0px", once: true });

  return (
    <Theme theme={emberTheme} mode="light">
      <Band id="contact" aria-labelledby="contact-title" className="bg-ground pb-section-s pt-section text-ink">
        <section ref={near} className={clsx(frame, "grid gap-x-8 gap-y-12 lg:grid-cols-12")}>
          <VStack className="gap-6 lg:col-span-7">
            <Heading id="contact-title" level={2} className="pb-2 font-display text-mast leading-none text-ink">Say hi.</Heading>
            <Text as="p" type="large" weight="normal" className="max-w-md">Open to collaborations, research and roles, or just a good conversation about AI.</Text>
            <Address />
            {close ? (
              <SculptureStage form="wave" label="An open hand, waving, built from the same small tablets. Drag to turn it." layout={layout} still="/art/sculpture-wave.webp" className="-mt-4 h-96 w-full lg:-mb-6 lg:h-stage" />
            ) : (
              <figure className="-mt-4 h-96 lg:-mb-6 lg:h-stage" />
            )}
          </VStack>
          <VStack className="gap-10 self-start rounded-page bg-raised p-5 sm:p-9 lg:col-span-5 lg:col-start-8 lg:mt-8">
            <Form />
          </VStack>
        </section>
      </Band>

      <footer className="overflow-clip bg-ground pb-8 text-ink">
        <VStack className={clsx(frame, "gap-12")}>
          <section className="grid gap-x-8 gap-y-8 border-t border-line-strong pt-8 lg:grid-cols-12">
            <nav aria-label="Footer" className="lg:col-span-8">
              <ul className="flex flex-wrap gap-x-7">
                {SECTIONS.map(({ id, label }) => <li key={id}><OutLink href={`#${id}`} className="no-underline hover:underline">{label}</OutLink></li>)}
              </ul>
            </nav>
            <HStack gap={5} wrap="wrap" align="center" className="lg:col-span-4 lg:justify-end">
              <OutLink href={profile.githubUrl}>GitHub</OutLink>
              <OutLink href={profile.linkedinUrl}>LinkedIn</OutLink>
              <ResumeButton size="md" />
            </HStack>
          </section>
          <p className="whitespace-nowrap font-display text-footer font-semibold">{profile.name}</p>
          <HStack justify="between" wrap="wrap" gap={3}>
            <Text type="supporting">© {new Date().getFullYear()} {profile.name}</Text>
            <Text type="supporting">{profile.title}. {profile.availability}.</Text>
          </HStack>
        </VStack>
      </footer>
    </Theme>
  );
}
