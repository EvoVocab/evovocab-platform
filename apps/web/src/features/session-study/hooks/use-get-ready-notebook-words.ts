import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { sleep } from '@evovocab/shared-utils';
import type { ReadyNotebookWord } from '../type';
import { MOCK_READY_NOTEBOOK_WORDS } from '../__mock__/session-study-mock';

export interface ReadyWordFilter {
  keyword: string;
}

export interface ReadyNotebookWordsPage {
  items: Array<ReadyNotebookWord>;
  page: number;
  hasNext: boolean;
  total: number;
}

interface UseGetReadyNotebookWordsProps {
  filter: ReadyWordFilter;
  pageSize?: number;
  enabled?: boolean;
  useFakeApi?: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

async function fetchFakeReadyNotebookWords({
  filter,
  pageParam,
  pageSize,
}: {
  filter: ReadyWordFilter;
  pageParam: number;
  pageSize: number;
}): Promise<ReadyNotebookWordsPage> {
  await sleep(300);

  const keyword = filter.keyword.trim().toLowerCase();
  const filtered = MOCK_READY_NOTEBOOK_WORDS.filter((item) => {
    if (!item.isReady) return false;
    if (
      keyword &&
      !item.word.toLowerCase().includes(keyword) &&
      !item.meaningVi.toLowerCase().includes(keyword)
    ) {
      return false;
    }
    return true;
  });

  const start = pageParam * pageSize;
  const end = start + pageSize;

  return {
    items: filtered.slice(start, end),
    page: pageParam,
    hasNext: end < filtered.length,
    total: filtered.length,
  };
}

export function useGetReadyNotebookWords({
  filter,
  pageSize = DEFAULT_PAGE_SIZE,
  enabled = true,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseGetReadyNotebookWordsProps) {
  return useInfiniteQuery({
    queryKey: ['session-study', 'ready-words', filter, pageSize, useFakeApi ? 'fake' : 'api'],
    initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => {
      if (useFakeApi) {
        return fetchFakeReadyNotebookWords({ filter, pageParam, pageSize });
      }

      void signal;
      throw new Error('Chưa tích hợp API thật cho danh sách từ sẵn sàng');
    },
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
