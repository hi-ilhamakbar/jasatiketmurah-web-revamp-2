import "./styles/app.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import { DEFAULT_LANG, readStoredLanguage } from "./i18n";
import { findRoute } from "./routes";

const container = document.getElementById("root")!;
const route = findRoute(location.pathname);

if (route) {
  const lang = readStoredLanguage();
  route.load().then((Page) => {
    const app = <App Page={Page} lang={lang} />;
    // The HTML was rendered in Indonesian: hydrate it as is, or draw anew in the visitor's language.
    if (lang === DEFAULT_LANG) hydrateRoot(container, app);
    else createRoot(container).render(app);
  });
}
