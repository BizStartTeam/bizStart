import { Icon } from "./Icon";
import { canSpeak, speak } from "../lib/speak";
import type { Language } from "../lib/copy";

/** Small speaker button that reads `text` aloud. */
export function Say({
  text,
  language,
  label,
  light = false,
}: {
  text: string;
  language: Language;
  label: string;
  light?: boolean;
}) {
  if (!canSpeak) return null;
  return (
    <button
      type="button"
      className={`say-button ${light ? "say-light" : ""}`}
      aria-label={`${label}: ${text}`}
      onClick={(event) => {
        event.stopPropagation();
        speak(text, language);
      }}
    >
      <Icon name="speaker" size={20} />
    </button>
  );
}
