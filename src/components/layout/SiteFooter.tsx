import { Mail } from "lucide-react";
import { useI18n } from "@/i18n";
import { useClientValue } from "@/lib/hooks";

export function SiteFooter() {
  const { t } = useI18n();
  // Rendered at build time, then refreshed in the browser so the year never goes stale.
  const year = useClientValue(() => new Date().getFullYear(), new Date().getFullYear());
  return (
    <footer className="ftr">
      <div className="container-x">
        <div className="ftr-grid">
          <div>
            <img src="/assets/logo-wide.png" alt="JasaTiketMurah.com" width={177} height={42} loading="lazy" />
            <p>Flight · Hotel · Tour · Visa · Transfer</p>
            <a className="text-link" href="mailto:cs@jasatiketmurah.com" style={{ marginTop: 16, fontSize: 14 }}>
              <Mail size={16} /> cs@jasatiketmurah.com
            </a>
          </div>
          <div>
            <h3>{t("footerExplore", "Jelajahi")}</h3>
            <nav>
              <a href="/#booking">{t("flight", "Pesawat")}</a>
              <a href="/#booking">{t("hotel", "Hotel")}</a>
              <a href="/#booking">{t("tour", "Tur")}</a>
              <a href="/visa/">{t("visa", "Visa")}</a>
            </nav>
          </div>
          <div>
            <h3>{t("footerCompany", "Perusahaan")}</h3>
            <nav>
              <a href="/about/">{t("about", "Tentang kami")}</a>
              <a href="/contact/">{t("contact", "Hubungi kami")}</a>
              <a href="/terms/">Syarat &amp; ketentuan</a>
              <a href="/privacy/">Kebijakan privasi</a>
            </nav>
          </div>
          <div>
            <h3>{t("footerHelp", "Bantuan")}</h3>
            <nav>
              <a href="mailto:cs@jasatiketmurah.com">cs@jasatiketmurah.com</a>
              <a href="/contact/">Pusat bantuan</a>
              <a href="/group-booking/">Group booking</a>
              <a href="/charter/">Private Jet Charter</a>
            </nav>
          </div>
        </div>
        <div className="ftr-bottom">
          Copyright © 2011-<span id="year">{year}</span> JasaTiketMurah.com by PT Shiro Xpress International. <span>{t("rights", "All rights reserved.")}</span>
        </div>
      </div>
    </footer>
  );
}
