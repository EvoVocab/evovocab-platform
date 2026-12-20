import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import type { NotebookEntryItem, NotebookEntryStatus, ProficiencyLevel } from '../type';
import type { CefrLevel } from '@/features/vocab/type';
import { MOCK_NOTEBOOK_ENTRIES } from '../__mock__/notebook-mock';
import { sleep } from '@evovocab/shared-utils';
import { notebookApi } from '../api';

export interface Filter {
  keyword: string;
  statuses: Array<NotebookEntryStatus>;
  currentLevels: Array<ProficiencyLevel>;
  cefrLevels: Array<CefrLevel>;
}

export interface NotebookEntriesPage {
  items: Array<NotebookEntryItem>;
  page: number;
  hasNext: boolean;
  total: number;
}

interface UseGetNotebookEntriesProps {
  filter: Filter;
  pageSize?: number;
  useFakeApi?: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

async function fetchFakeNotebookEntries({
  filter,
  pageParam,
  pageSize,
}: {
  filter: Filter;
  pageParam: number;
  pageSize: number;
}): Promise<NotebookEntriesPage> {
  await sleep(300);

  const keyword = filter.keyword.trim().toLowerCase();
  const filtered = (await MOCK_NOTEBOOK_ENTRIES).filter((item) => {
    if (keyword && !item.word?.toLowerCase().includes(keyword)) return false;
    if (filter.statuses.length > 0 && !filter.statuses.includes(item.status as NotebookEntryStatus))
      return false;
    if (
      filter.currentLevels.length > 0 &&
      !filter.currentLevels.includes(item.currentLevel as ProficiencyLevel)
    )
      return false;
    if (filter.cefrLevels.length > 0 && !filter.cefrLevels.includes(item.cefrLevel as CefrLevel))
      return false;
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

async function fetchRealNotebookEntries({
  filter,
  pageParam,
  pageSize,
}: {
  filter: Filter;
  pageParam: number;
  pageSize: number;
}): Promise<NotebookEntriesPage> {
  const response = await notebookApi.getEntries(
    pageParam,
    pageSize,
    filter.keyword === '' ? undefined : filter.keyword,
    filter.currentLevels.length > 0 ? filter.currentLevels : undefined,
    filter.statuses.length > 0 ? filter.statuses : undefined,
    filter.cefrLevels.length > 0 ? filter.cefrLevels : undefined,
  );

  return {
    items: response.data.data?.items ?? [],
    page: pageParam,
    hasNext: response.data.data?.hasNext ?? false,
    total: response.data.data?.total ?? 0,
  };
}

export function useGetNotebookEntries({
  filter,
  pageSize = DEFAULT_PAGE_SIZE,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseGetNotebookEntriesProps) {
  return useInfiniteQuery({
    queryKey: ['notebook', 'entries', filter, pageSize, useFakeApi ? 'fake' : 'api'],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      if (useFakeApi) {
        return fetchFakeNotebookEntries({ filter, pageParam, pageSize });
      }

      return fetchRealNotebookEntries({ filter, pageParam, pageSize });
    },
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
    refetchOnMount: 'always',
  });
}
