import { Theme } from "@astryxdesign/core/theme";
import { LazyMotion } from "framer-motion";
import { Route, Routes } from "react-router-dom";
import { defaultThemeSlug, themes } from "./astryx-themes";
import { SiteProvider } from "./components/site/site-context";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const motionFeatures = () => import("./motion-features").then((m) => m.default);

const App = () => (
  <LazyMotion features={motionFeatures}>
    <Theme theme={themes[defaultThemeSlug]} mode="dark">
      <SiteProvider>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SiteProvider>
    </Theme>
  </LazyMotion>
);

export default App;
