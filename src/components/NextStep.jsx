import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { nextStep } from "../lib/journey.js";

/** "Continue my path": the next step along test → simulator → route → opportunities → contact → result. */
export default function NextStep({ skip }) {
  const { lang, state, current } = useStore();
  const step = nextStep(state, current, lang);
  if (skip && skip(step)) return null;
  return (
    <div className="v2-next-step">
      <p>
        <b>{step.title}.</b> {step.text}
      </p>
      <Link className="btn primary small" to={step.to}>
        {step.label}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
