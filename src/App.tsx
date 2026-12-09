import type { ComponentType } from "react";
import { Layout } from "@/components/layout/Layout";
import { I18nProvider } from "@/i18n";

export function App({ Page, lang }: { Page: ComponentType; lang?: string }) {
  return (
    <I18nProvider initialLang={lang}>
      <Layout>
        <Page />
      </Layout>
    </I18nProvider>
  );
}
