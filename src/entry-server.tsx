import { renderToString } from "react-dom/server";
import { App } from "./App";
import { headFor, routes } from "./routes";

export { routes };

/** Pre-renders one page in Indonesian, the language a first visit sees. */
export async function render(path: string) {
  const route = routes.find((item) => item.path === path);
  if (!route) throw new Error(`No route for ${path}`);
  const Page = await route.load();
  return { head: headFor(route), html: renderToString(<App Page={Page} lang="id" />) };
}
