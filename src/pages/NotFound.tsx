import { useEffect } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useLocation } from "react-router-dom";
import { clsx } from "clsx";
import { frame } from "@/components/site/Band";
import { HairlineFigure } from "@/components/site/HairlineFigure";

const NotFound = () => {
  const { pathname } = useLocation();
  useEffect(() => { document.title = "Page not found, Kesavardhan Makireddi"; }, []);
  return (
    <main className={clsx(frame, "grid min-h-svh items-center gap-10 py-16 lg:grid-cols-2")}>
      <VStack className="gap-6">
        <Heading level={1} type="display-1">Nothing here</Heading>
        <Text as="p" type="large" weight="normal" color="secondary" className="max-w-md break-words">There is no page at {pathname}. It may have moved, or the link may have a typo.</Text>
        <HStack><Button label="Go to the home page" variant="primary" size="lg" href="/" /></HStack>
      </VStack>
      <HairlineFigure name="sieve" className="w-full max-w-xl" />
    </main>
  );
};

export default NotFound;
