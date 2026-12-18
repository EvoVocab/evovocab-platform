import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/features/vocab/hooks/use-fake-vocab-data';
import type { VocabBankItem } from '../type';
import { MOCK_VOCAB_BANK } from '../__mock__/notebook-mock';
import type { CefrLevel } from '@/features/vocab/type';
import { sleep } from '@evovocab/shared-utils';

export interface Filter {
  keyword: string;
  cefrLevels: Array<CefrLevel>;
}

export interface NotebookVocabBanksPage {
  items: Array<VocabBankItem>;
  page: number;
  hasNext: boolean;
  total: number;
}

interface UseGetNotebookVocabBanksProps {
  filter: Filter;
  pageSize?: number;
  enabled?: boolean;
  useFakeApi?: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

async function fetchFakeNotebookVocabBanks({
  filter,
  pageParam,
  pageSize,
}: {
  filter: Filter;
  pageParam: number;
  pageSize: number;
}): Promise<NotebookVocabBanksPage> {
  await sleep(300);

  const keyword = filter.keyword.trim().toLowerCase();
  const filtered = (await MOCK_VOCAB_BANK).filter((item) => {
    if (keyword && !item.word?.toLowerCase().includes(keyword)) return false;
    if (
      filter.cefrLevels.length > 0 &&
      !filter.cefrLevels.includes((item.cefrLevel as CefrLevel) ?? 'A1')
    )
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

export function useGetNotebookVocabBanks({
  filter,
  pageSize = DEFAULT_PAGE_SIZE,
  enabled = true,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseGetNotebookVocabBanksProps) {
  return useInfiniteQuery({
    queryKey: ['notebook', 'vocab', filter, pageSize, useFakeApi ? 'fake' : 'api'],
    initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => {
      if (useFakeApi) {
        return fetchFakeNotebookVocabBanks({ filter, pageParam, pageSize });
      }

      void signal;
      throw new Error('Chưa tích hợp API thật cho kho từ vựng');
    },
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
