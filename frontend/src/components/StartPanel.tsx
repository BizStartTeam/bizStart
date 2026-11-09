import { Icon } from "./Icon";
import { copy } from "../lib/copy";
export function StartPanel({
  text: t,
  onStart,
}: {
  text: typeof copy.en;
  onStart: () => void;
}) {
  return (
    <section className="start-panel" aria-labelledby="start-title">
      <div className="start-copy">
        <span className="panel-label">
          <span />
          {t.firstStep}
        </span>
        <h2 id="start-title">{t.hero}</h2>
        <p>{t.heroDescription}</p>
        <button className="button button-cream" onClick={() => onStart()}>
          {t.create}
          <Icon name="arrow" size={20} />
        </button>
        <span className="start-caption">{t.caption}</span>
      </div>
      <div className="budget-preview" aria-hidden="true">
        <div className="preview-top">
          <span className="preview-icon">
            <Icon name="calculator" size={24} />
          </span>
          <span>
            {t.budget}
            <small>KES</small>
          </span>
          <Icon name="check" size={19} />
        </div>
        <div className="preview-line">
          <span>{t.equipment}</span>
          <span>—</span>
        </div>
        <div className="preview-line">
          <span>{t.supplies}</span>
          <span>—</span>
        </div>
        <div className="preview-line">
          <span>{t.other}</span>
          <span>—</span>
        </div>
        <div className="preview-total">
          <span>{t.total}</span>
          <strong>
            {t.findOut}
            <Icon name="arrow" size={16} />
          </strong>
        </div>
        <div className="preview-stamp">
          <Icon name="sprout" size={17} />
          {t.stamp}
        </div>
      </div>
    </section>
  );
}
