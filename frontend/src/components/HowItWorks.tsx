import { Icon } from "./Icon";
import { copy } from "../lib/copy";
export function HowItWorks({
  text: t,
  onGuide,
}: {
  text: typeof copy.en;
  onGuide: () => void;
}) {
  return (
    <section className="how-section" aria-labelledby="how-title">
      <div className="section-heading">
        <h2 id="how-title">{t.how}</h2>
        <button className="text-button" onClick={onGuide}>
          {t.howLink}
          <Icon name="arrow" size={17} />
        </button>
      </div>
      <div className="steps">
        {t.steps.map((step, index) => (
          <div className="step" key={step.title}>
            <span className="step-number">0{index + 1}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
