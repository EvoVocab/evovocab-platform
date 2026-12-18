import { useQuery } from '@tanstack/react-query';
import { type Vocabulary, VocabularyControllerApiFactory } from '@evovocab/shared-api';
import { config } from '@/config/api-config';
import { fetchFakeVocabData } from '../__mock__/vocab-mock';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import type { VocabularyWithRooWord } from '../type';

interface UseRelatedVocabsProps {
  currentVocab?: Vocabulary;
  limit?: number;
  useFakeApi?: boolean;
}

async function fetchFakeRelatedVocabs(
  currentVocab: VocabularyWithRooWord,
  limit: number,
): Promise<Array<Vocabulary>> {
  if (!currentVocab.rootWord) return [];

  const data = await fetchFakeVocabData();

  console.log('Fetched fake related vocabs:', data);
  return data
    .filter((item) => item.id !== currentVocab.id && item.rootWord === currentVocab.rootWord)
    .slice(0, limit);
}

// Lấy từ liên quan
async function fetchRealRelatedVocabs(vocabId: number, limit: number): Promise<Array<Vocabulary>> {
  const response = await VocabularyControllerApiFactory(config).findWordFamily(vocabId);
  return (response.data.data ?? []).slice(0, limit);
}

export function useRelatedVocabs({
  currentVocab,
  limit = 6,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseRelatedVocabsProps) {
  return useQuery<Array<Vocabulary>>({
    queryKey: ['related-vocabs', useFakeApi ? 'fake' : 'api', currentVocab?.id, limit],
    queryFn: () => {
      if (!currentVocab) return [];

      return useFakeApi
        ? fetchFakeRelatedVocabs(currentVocab, limit)
        : fetchRealRelatedVocabs(currentVocab.id ?? 0, limit);
    },
    enabled: Boolean(currentVocab?.id),
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
