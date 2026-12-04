import { useQuery } from '@tanstack/react-query';
import type { Vocabulary } from '../type';
import { fetchFakeVocabData, DEFAULT_USE_FAKE_API } from './use-fake-vocab-data';

interface UseRelatedVocabsProps {
  currentVocab?: Vocabulary;
  limit?: number;
  useFakeApi?: boolean;
}

async function fetchFakeRelatedVocabs(
  currentVocab: Vocabulary,
  limit: number,
): Promise<Array<Vocabulary>> {
  if (!currentVocab.rootWord) return [];

  const data = await fetchFakeVocabData();

  console.log('Fetched fake related vocabs:', data);
  return data
    .filter((item) => item.id !== currentVocab.id && item.rootWord === currentVocab.rootWord)
    .slice(0, limit);
}

async function fetchRealRelatedVocabs(vocabId: number, limit: number): Promise<Array<Vocabulary>> {
  return Promise.resolve([]);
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
        : fetchRealRelatedVocabs(currentVocab.id, limit);
    },
    enabled: Boolean(currentVocab?.id),
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
