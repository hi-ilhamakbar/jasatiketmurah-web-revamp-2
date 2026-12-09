import { Clock3, Mail, ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n";

/** Side card on the form pages: how to reach the team. */
export function ContactAside({ title }: { title?: string }) {
  const { t } = useI18n();
  return (
    <aside className="card card-pad sticky-aside">
      <h2 className="section-title">{title ?? t("needHelp")}</h2>
      <ul className="info-list" style={{ marginTop: 18 }}>
        <li>
          <span className="icon-tile">
            <Mail size={20} />
          </span>
          <span>
            <b>{t("email")}</b>
            <a className="text-link" href="mailto:cs@jasatiketmurah.com">
              cs@jasatiketmurah.com
            </a>
          </span>
        </li>
        <li>
          <span className="icon-tile">
            <Clock3 size={20} />
          </span>
          <span>
            <b>{t("followUp")}</b>
            {t("followUpText")}
          </span>
        </li>
        <li>
          <span className="icon-tile">
            <ShieldCheck size={20} />
          </span>
          <span>
            <b>{t("dataSafe")}</b>
            {t("dataSafeText")}
          </span>
        </li>
      </ul>
    </aside>
  );
}
