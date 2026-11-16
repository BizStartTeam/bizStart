import { Icon, IconTile, type IconName } from "./Icon";
import { Say } from "./Say";
import type { Language, Text } from "../lib/copy";

const businessPics: { icon: IconName; tone: string }[] = [
  { icon: "plus", tone: "green" },
  { icon: "minus", tone: "orange" },
  { icon: "smile", tone: "blue" },
];
const ideaPics: { icon: IconName; tone: string }[] = [
  { icon: "bulb", tone: "amber" },
  { icon: "box", tone: "brown" },
  { icon: "wallet", tone: "teal" },
];

function Steps({
  title,
  icon,
  tone,
  steps,
  pics,
  t,
  language,
  onGo,
}: {
  title: string;
  icon: IconName;
  tone: string;
  steps: string[];
  pics: { icon: IconName; tone: string }[];
  t: Text;
  language: Language;
  onGo: () => void;
}) {
  return (
    <section className="panel guide-panel">
      <div className="panel-head">
        <IconTile name={icon} tone={tone} size="md" />
        <h2>{title}</h2>
        <Say text={`${title}. ${steps.join(" ")}`} language={language} label={t.listen} />
      </div>
      <ol className="guide-steps">
        {steps.map((step, index) => (
          <li key={step}>
            <span className="guide-number" aria-hidden="true">
              {index + 1}
            </span>
            <IconTile name={pics[index].icon} tone={pics[index].tone} size="lg" />
            <p>{step}</p>
          </li>
        ))}
      </ol>
      <button className="button button-primary go-button" onClick={onGo}>
        {title}
        <Icon name="arrow" size={22} stroke={2.4} />
      </button>
    </section>
  );
}

export function GuidePage({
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
    <div className="guide-page">
      <div className="page-title">
        <IconTile name="book" tone="blue" size="lg" />
        <h1>{t.guide}</h1>
      </div>
      <div className="guide-grid">
        <Steps
          title={t.business}
          icon="shop"
          tone="orange"
          steps={t.guideBusiness}
          pics={businessPics}
          t={t}
          language={language}
          onGo={onBusiness}
        />
        <Steps
          title={t.idea}
          icon="bulb"
          tone="green"
          steps={t.guideIdea}
          pics={ideaPics}
          t={t}
          language={language}
          onGo={onIdea}
        />
      </div>
      <div className="tip-card">
        <IconTile name="people" tone="amber" size="lg" />
        <p>{t.tip}</p>
        <Say text={t.tip} language={language} label={t.listen} />
      </div>
    </div>
  );
}
