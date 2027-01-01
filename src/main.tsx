import "./layers.css";
import "./index.css";
import "./themes/latent/ember.css";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// The production build ships the home page as HTML (scripts/prerender.mjs), so that one is hydrated.
// Anywhere else, or in development, there is nothing to match and the page renders from scratch.
if (root.firstElementChild && window.location.pathname === "/") {
  hydrateRoot(root, app);
} else {
  root.replaceChildren();
  createRoot(root).render(app);
}
