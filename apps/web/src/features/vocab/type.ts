import type { Vocabulary } from '@evovocab/shared-api';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface VocabularyWithRooWord extends Vocabulary {
  // Nếu kiểu bên shared chưa đáp ứng được giả định thì kế thừa lại tạo thành interface phù hợp
  rootWord?: string;
}

export interface RawVocabulary {
  id: number;
  word: string;
  meaning_vi: string;
  definition_en: string;
  part_of_speech: string;
  ipa_uk: string;
  ipa_us: string;
  example_vi: string;
  example_en: string;
  cefr_level: CefrLevel;
  root_word?: string;
}
