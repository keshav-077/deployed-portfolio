import "./layers.css";
import "./index.css";
import { createRoot } from "react-dom/client";
import { Theme } from "@astryxdesign/core/theme";
import App from "./App.tsx";
import { themes, defaultThemeSlug, themeModes } from "./astryx-themes";

createRoot(document.getElementById("root")!).render(
  <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? "system"}>
    <App />
  </Theme>,
);
