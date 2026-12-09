import { Clock3, Mail, ShieldCheck } from "lucide-react";

/** Side card on the form pages: how to reach the team. */
export function ContactAside({ title = "Butuh bantuan langsung?" }: { title?: string }) {
  return (
    <aside className="card card-pad sticky-aside">
      <h2 className="section-title">{title}</h2>
      <ul className="info-list" style={{ marginTop: 18 }}>
        <li>
          <span className="icon-tile">
            <Mail size={20} />
          </span>
          <span>
            <b>Email</b>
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
            <b>Tindak lanjut</b>
            Tim kami akan menindaklanjuti setiap permintaan yang masuk.
          </span>
        </li>
        <li>
          <span className="icon-tile">
            <ShieldCheck size={20} />
          </span>
          <span>
            <b>Data aman</b>
            Data Anda hanya dipakai untuk menanggapi permintaan ini.
          </span>
        </li>
      </ul>
    </aside>
  );
}
