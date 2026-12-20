import { useQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import type { NotebookStatistics } from '../type';

import { MOCK_NOTEBOOK_STATISTICS } from '../__mock__/notebook-mock';
import { notebookApi } from '../api';

interface UseGetVocabProps {
  useFakeApi?: boolean;
}

async function fetchFakeNotebookStatistics(): Promise<NotebookStatistics | undefined> {
  return MOCK_NOTEBOOK_STATISTICS;
}

async function fetchRealNotebookStatistics(): Promise<NotebookStatistics | undefined> {
  const response = await notebookApi.getStatistics();

  return response.data.data;
}

export function useGetNotebookStatistics({ useFakeApi = DEFAULT_USE_FAKE_API }: UseGetVocabProps) {
  return useQuery<NotebookStatistics | undefined>({
    queryKey: ['notebook', 'statistics', useFakeApi ? 'fake' : 'api'],
    queryFn: () => {
      if (useFakeApi) {
        return fetchFakeNotebookStatistics();
      }
      return fetchRealNotebookStatistics();
    },
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
    refetchOnMount: 'always',
  });
}
