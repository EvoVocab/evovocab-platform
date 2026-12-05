import { useQuery } from '@tanstack/react-query';
import { VocabularyControllerApiFactory } from '@evovocab/shared-api';
import { config } from '@/config/api-config';
import type { Vocabulary } from '../type';
import { mapApiVocabulary } from '../utilities';
import { fetchFakeVocabData, DEFAULT_USE_FAKE_API } from './use-fake-vocab-data';

interface UseSearchVocabsProps {
  query?: string;
  limit?: number;
  useFakeApi?: boolean;
}

async function fetchFakeSearchVocabs(
  normalizedQuery: string,
  limit?: number,
): Promise<Array<Vocabulary>> {
  if (!normalizedQuery) return [];

  const data = await fetchFakeVocabData();
  const matched = data.filter(
    (item) =>
      item.word.toLowerCase().includes(normalizedQuery) ||
      item.meaningVi.toLowerCase().includes(normalizedQuery),
  );

  return limit ? matched.slice(0, limit) : matched;
}

async function fetchRealSearchVocabs(
  normalizedQuery: string,
  limit?: number,
): Promise<Array<Vocabulary>> {
  const response = await VocabularyControllerApiFactory(config).search(normalizedQuery, limit);
  return (response.data.data ?? []).map(mapApiVocabulary);
}

export function useSearchVocabs({
  query,
  limit,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseSearchVocabsProps) {
  const normalizedQuery = query?.trim().toLowerCase() ?? '';

  return useQuery<Array<Vocabulary>>({
    queryKey: ['search-vocabs', useFakeApi ? 'fake' : 'api', normalizedQuery, limit],
    queryFn: () => {
      if (!normalizedQuery) return [];

      return useFakeApi
        ? fetchFakeSearchVocabs(normalizedQuery, limit)
        : fetchRealSearchVocabs(normalizedQuery, limit);
    },
    enabled: normalizedQuery.length > 0,
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
