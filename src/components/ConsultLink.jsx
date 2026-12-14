import { CalendarCheck, ExternalLink } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { link } from "../config.js";

const T = {
  ru: { label: "Записаться на консультацию команды QADAM", note: "Откроется Google Форма команды QADAM. Укажи только то, что просит форма." },
  kz: { label: "QADAM командасының кеңесіне жазылу", note: "QADAM командасының Google формасы ашылады. Тек форма сұрайтын ақпаратты жаз." },
};

/** Booking link to the team's own Google Form; renders nothing until CONFIG.consultationForm is set. */
export default function ConsultLink() {
  const { lang } = useStore();
  const url = link("consultationForm");
  if (!url) return null;
  return (
    <div className="v2-consult">
      <a className="btn" href={url} target="_blank" rel="noopener noreferrer">
        <CalendarCheck size={18} />
        {T[lang].label}
        <ExternalLink size={15} />
      </a>
      <small>{T[lang].note}</small>
    </div>
  );
}
