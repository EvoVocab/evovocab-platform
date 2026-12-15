import type { RawVocabulary, VocabularyWithRooWord } from './type';

const mapToVocabulary = (raw: RawVocabulary): VocabularyWithRooWord => ({
  id: raw.id,
  word: raw.word,
  meaningVi: raw.meaning_vi,
  definitionEn: raw.definition_en,
  partOfSpeech: raw.part_of_speech,
  ipaUk: raw.ipa_uk,
  ipaUs: raw.ipa_us,
  exampleVi: raw.example_vi,
  exampleEn: raw.example_en,
  cefrLevel: raw.cefr_level,
  rootWord: raw.root_word,
});
// RawVocabulary là kiểu được frontend giả định trước sẽ được đưa vào
// Vocab lúc đầu cũng giả định nhưng phải được thay bằng kịch bản thật bên shared

const speakText = (text: string, lang: 'en-GB' | 'en-US') => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
};

export { mapToVocabulary, speakText };
