import type { Vocabulary as ApiVocabulary } from '@evovocab/shared-api';
import type { CefrLevel, RawVocabulary, Vocabulary } from './type';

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

// Map dữ liệu api
const mapApiVocabulary = (raw: ApiVocabulary): Vocabulary => ({
  id: raw.id ?? 0,
  word: raw.word ?? '',
  meaningVi: raw.meaningVi ?? '',
  definitionEn: raw.definitionEn ?? '',
  partOfSpeech: raw.partOfSpeech ?? '',
  ipaUk: raw.ipaUk ?? '',
  ipaUs: raw.ipaUs ?? '',
  exampleVi: raw.exampleVi ?? '',
  exampleEn: raw.exampleEn ?? '',
  cefrLevel: (raw.cefrLevel ?? 'A1') as CefrLevel,
});

export { mapApiVocabulary, mapToVocabulary };
