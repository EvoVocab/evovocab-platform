import type { RawVocabulary, VocabularyWithRooWord } from '../type';
import { mapToVocabulary } from '../utilities';

let vocabData: Promise<Array<VocabularyWithRooWord>> | null = null;
const DEFAULT_USE_FAKE_API = import.meta.env.VITE_USE_FAKE_API === true; // Dùng biến môi trường để quyết xem có nên dùng fake data hay không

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

export { fetchFakeVocabData, DEFAULT_USE_FAKE_API };
