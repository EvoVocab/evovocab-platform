import { useQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/features/vocab/hooks/use-fake-vocab-data';
import type { NotebookStatistics } from '../type';

import { MOCK_NOTEBOOK_STATISTICS } from '../__mock__/notebook-mock';

interface UseGetVocabProps {
  useFakeApi?: boolean;
}

async function fetchFakeNotebookStatistics(): Promise<NotebookStatistics | undefined> {
  return MOCK_NOTEBOOK_STATISTICS;
}

export function useGetNotebookStatistics({ useFakeApi = DEFAULT_USE_FAKE_API }: UseGetVocabProps) {
  return useQuery<NotebookStatistics | undefined>({
    queryKey: ['notebook', 'statistics', useFakeApi ? 'fake' : 'api'],
    queryFn: () => {
      return useFakeApi ? fetchFakeNotebookStatistics() : undefined;
    },
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
