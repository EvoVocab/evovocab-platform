import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { sleep } from '@evovocab/shared-utils';
import type { ReadyNotebookWord } from '../../session-study/type';
import { MOCK_READY_NOTEBOOK_WORDS } from '../../session-study/__mock__/session-study-mock';
import { notebookApi } from '@/features/notebook/api';

export interface Filter {
  keyword: string;
}

export interface ReadyNotebookWordsPage {
  items: Array<ReadyNotebookWord>;
  page: number;
  hasNext: boolean;
  total: number;
}

interface UseGetReadyNotebookWordsProps {
  filter: Filter;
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
  filter: Filter;
  pageParam: number;
  pageSize: number;
}): Promise<ReadyNotebookWordsPage> {
  await sleep(300);

  const keyword = filter.keyword.trim().toLowerCase();
  const filtered = MOCK_READY_NOTEBOOK_WORDS.filter((item) => {
    if (!item.isReady) return false;
    if (
      keyword &&
      item.word &&
      !item.word.toLowerCase().includes(keyword) &&
      item.meaningVi &&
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

async function fetchRealReadyNotebookWords({
  filter,
  pageParam,
  pageSize,
}: {
  filter: Filter;
  pageParam: number;
  pageSize: number;
}): Promise<ReadyNotebookWordsPage> {
  const response = await notebookApi.getReadyEntries(
    pageParam,
    pageSize,
    filter.keyword === '' ? undefined : filter.keyword,
  );

  return {
    items: response.data.data?.items ?? [],
    page: pageParam,
    hasNext: response.data.data?.hasNext ?? false,
    total: response.data.data?.total ?? 0,
  };
}

export function useGetReadyNotebookWords({
  filter,
  pageSize = DEFAULT_PAGE_SIZE,
  enabled = true,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseGetReadyNotebookWordsProps) {
  return useInfiniteQuery({
    queryKey: ['notebook', 'ready-words', filter, pageSize, useFakeApi ? 'fake' : 'api'],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      if (useFakeApi) {
        return fetchFakeReadyNotebookWords({ filter, pageParam, pageSize });
      }

      return fetchRealReadyNotebookWords({ filter, pageParam, pageSize });
    },
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
