import type { RawVocabulary, Vocabulary } from './type';

const mapToVocabulary = (raw: RawVocabulary): Vocabulary => ({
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

export { mapToVocabulary };
