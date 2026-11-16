import type { Language } from "./copy";

const voiceLang: Record<Language, string> = {
  en: "en-KE",
  sw: "sw-KE",
  fr: "fr-FR",
};

export const canSpeak =
  typeof window !== "undefined" && "speechSynthesis" in window;

/** Reads text aloud for people who prefer listening to reading. */
export function speak(text: string, language: Language) {
  if (!canSpeak) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const wanted = voiceLang[language];
  const voices = synth.getVoices();
  const voice =
    voices.find((v) => v.lang.replace("_", "-") === wanted) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(language));
  utterance.lang = voice?.lang ?? wanted;
  if (voice) utterance.voice = voice;
  utterance.rate = 0.9;
  synth.speak(utterance);
}
