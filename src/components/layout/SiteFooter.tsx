import { useI18n } from "@/i18n";
import { useClientValue } from "@/lib/hooks";

export function SiteFooter() {
  const { t } = useI18n();
  // Rendered at build time, then refreshed in the browser so the year never goes stale.
  const year = useClientValue(() => new Date().getFullYear(), new Date().getFullYear());
  return (
    <div id="site-footer">
      <footer>
        <div className="wrap footer-grid">
          <div>
            <img className="footer-logo" src="/assets/logo.png" alt="JasaTiketMurah.com" loading="lazy" />
            <p>Flight · Hotel · Tour · Visa · Transfer</p>
          </div>
          <div>
            <h3>{t("footerExplore", "Jelajahi")}</h3>
            <a href="/#booking">{t("flight", "Pesawat")}</a>
            <a href="/#booking">{t("hotel", "Hotel")}</a>
            <a href="/#booking">{t("tour", "Tur")}</a>
            <a href="/#booking">{t("visa", "Visa")}</a>
          </div>
          <div>
            <h3>{t("footerCompany", "Perusahaan")}</h3>
            <a href="/about/">{t("about", "Tentang kami")}</a>
            <a href="/contact/">{t("contact", "Hubungi kami")}</a>
            <a href="/terms/">Syarat &amp; ketentuan</a>
            <a href="/privacy/">Kebijakan privasi</a>
          </div>
          <div>
            <h3>{t("footerHelp", "Bantuan")}</h3>
            <a href="mailto:cs@jasatiketmurah.com">cs@jasatiketmurah.com</a>
            <a href="/contact/">Pusat bantuan</a>
          </div>
        </div>
        <div className="wrap copyright">
          Copyright © 2011-<span id="year">{year}</span> JasaTiketMurah.com by PT Shiro Xpress International.{" "}
          <span>{t("rights", "All rights reserved.")}</span>
        </div>
      </footer>
    </div>
  );
}
