import { useQuery } from '@tanstack/react-query';
import { VocabularyControllerApiFactory } from '@evovocab/shared-api';
import { config } from '@/config/api-config';
import type { Vocabulary } from '../type';
import { mapApiVocabulary } from '../utilities';
import { fetchFakeVocabData, DEFAULT_USE_FAKE_API } from './use-fake-vocab-data';

interface UseGetVocabProps {
  id?: number;
  useFakeApi?: boolean;
}

async function fetchFakeVocab(id: number): Promise<Vocabulary | undefined> {
  const data = await fetchFakeVocabData();
  return data.find((item) => item.id === id);
}

// Implement hàm lấy data thật
async function fetchRealVocab(id: number): Promise<Vocabulary | undefined> {
  const response = await VocabularyControllerApiFactory(config).findById(id);
  return response.data.data ? mapApiVocabulary(response.data.data) : undefined;
}

export function useGetVocab({ id, useFakeApi = DEFAULT_USE_FAKE_API }: UseGetVocabProps) {
  return useQuery<Vocabulary | undefined>({
    queryKey: ['vocab', useFakeApi ? 'fake' : 'api', id],
    queryFn: () => {
      if (!id || id <= 0) return undefined;

      return useFakeApi ? fetchFakeVocab(id) : fetchRealVocab(id);
    },
    enabled: Boolean(id && id > 0),
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
