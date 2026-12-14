import { ChartNoAxesCombined, CodeXml, Cog, HeartPulse, Lightbulb, Palette } from "lucide-react";

// Colours and icons of the published release.
export const careerStyle = {
  finance: { Icon: ChartNoAxesCombined, ink: "#047857", bg: "#d6faeb" },
  it: { Icon: CodeXml, ink: "#2563eb", bg: "#e3efff" },
  engineering: { Icon: Cog, ink: "#b4570a", bg: "#fff0d5" },
  medicine: { Icon: HeartPulse, ink: "#d4345c", bg: "#ffe6ec" },
  business: { Icon: Lightbulb, ink: "#08708e", bg: "#dcf5fb" },
  design: { Icon: Palette, ink: "#7c45cd", bg: "#f0e7ff" },
};

export default function CareerIcon({ id, size = 52, className = "" }) {
  const { Icon, ink, bg } = careerStyle[id] ?? careerStyle.it;
  return (
    <span
      aria-hidden="true"
      className={"career-icon " + className}
      style={{ background: bg, color: ink, width: size, height: size, borderRadius: Math.round(size * 0.29) }}
    >
      <Icon size={Math.round(size * 0.53)} strokeWidth={2} />
    </span>
  );
}
