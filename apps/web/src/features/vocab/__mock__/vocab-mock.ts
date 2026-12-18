import type { RawVocabulary, VocabularyWithRooWord } from '../type';
import { mapToVocabulary } from '../utilities';

let vocabData: Promise<Array<VocabularyWithRooWord>> | null = null;

function fetchFakeVocabData() {
  if (!vocabData) {
    vocabData = fetch(new URL('../../../assets/vocab.json', import.meta.url)).then(
      async (response) => {
        const rawData = (await response.json()) as Array<RawVocabulary>;
        return rawData.map(mapToVocabulary);
      },
    );
  }
  return vocabData;
}

export { fetchFakeVocabData };
