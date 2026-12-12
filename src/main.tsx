import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import App from "./App";
import { isLocale } from "./content/types";
import { currentRoute } from "./lib/routes";
import "./styles/tokens.css";
import "./styles/premium.css";

const root = document.getElementById("root");
if (root === null) throw new Error("Missing #root element.");

const language = document.documentElement.lang;
const initialLocale = isLocale(language) ? language : "ar";
const app = <StrictMode><App initialLocale={initialLocale} /></StrictMode>;

if (root.dataset.prerendered === "true" && root.dataset.route === currentRoute()) {
  hydrateRoot(root, app);
} else {
  // The static root is the pre-rendered overview. Dedicated routes replace it
  // before rendering so stale overview content never flashes on a subpage.
  root.replaceChildren();
  createRoot(root).render(app);
}
