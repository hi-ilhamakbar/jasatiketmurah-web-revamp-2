import type { ReactNode } from "react";

/** Soft gradient band at the top of every inner page; the page body overlaps its lower edge. */
export function PageHero({ eyebrow, title, lead, back, compact, children }: { eyebrow?: ReactNode; title: ReactNode; lead?: ReactNode; back?: ReactNode; compact?: boolean; children?: ReactNode }) {
  return (
    <section className={compact ? "page-hero compact" : "page-hero"}>
      <div className="container-x">
        {back}
        {eyebrow ? <div style={{ marginTop: back ? 18 : 0 }}><span className="eyebrow">{eyebrow}</span></div> : null}
        <h1>{title}</h1>
        {lead ? <p className="lead">{lead}</p> : null}
        {children}
      </div>
    </section>
  );
}
