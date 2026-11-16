import { Icon } from "./Icon";
import { Say } from "./Say";
import type { Language, Text } from "../lib/copy";

/** First screen: one big picture-button per path. */
export function Welcome({
  t,
  language,
  onBusiness,
  onIdea,
}: {
  t: Text;
  language: Language;
  onBusiness: () => void;
  onIdea: () => void;
}) {
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div className="welcome-head">
        <h1 id="welcome-title">{t.welcome}</h1>
        <Say text={t.welcome} language={language} label={t.listen} />
      </div>
      <div className="choice-grid">
        <div className="choice-card choice-business">
          <button className="choice-main" onClick={onBusiness}>
            <span className="choice-art" aria-hidden="true">
              <span className="art-circle">
                <Icon name="shop" size={70} stroke={1.6} />
              </span>
              <span className="art-badge badge-in">
                <Icon name="plus" size={26} stroke={3} />
              </span>
              <span className="art-badge badge-out">
                <Icon name="minus" size={26} stroke={3} />
              </span>
            </span>
            <span className="choice-title">{t.haveBusiness}</span>
            <span className="choice-hint">{t.haveBusinessHint}</span>
            <span className="choice-go" aria-hidden="true">
              <Icon name="arrow" size={28} stroke={2.4} />
            </span>
          </button>
          <Say
            text={`${t.haveBusiness}. ${t.haveBusinessHint}`}
            language={language}
            label={t.listen}
            light
          />
        </div>
        <div className="choice-card choice-idea">
          <button className="choice-main" onClick={onIdea}>
            <span className="choice-art" aria-hidden="true">
              <span className="art-circle">
                <Icon name="bulb" size={70} stroke={1.6} />
              </span>
              <span className="art-badge badge-sprout">
                <Icon name="sprout" size={26} stroke={2.4} />
              </span>
            </span>
            <span className="choice-title">{t.haveIdea}</span>
            <span className="choice-hint">{t.haveIdeaHint}</span>
            <span className="choice-go" aria-hidden="true">
              <Icon name="arrow" size={28} stroke={2.4} />
            </span>
          </button>
          <Say
            text={`${t.haveIdea}. ${t.haveIdeaHint}`}
            language={language}
            label={t.listen}
            light
          />
        </div>
      </div>
    </section>
  );
}
