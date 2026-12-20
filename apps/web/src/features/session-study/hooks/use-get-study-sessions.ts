import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { sleep } from '@evovocab/shared-utils';
import type { SessionStatus, StudySessionItem } from '../type';
import { MOCK_STUDY_SESSIONS } from '../__mock__/session-study-mock';
import { sessionStudyApi } from '../api';

export interface Filter {
  statuses: Array<SessionStatus>;
  fromDate: string;
  toDate: string;
}

export interface StudySessionsPage {
  items: Array<StudySessionItem>;
  page: number;
  hasNext: boolean;
  total: number;
}

interface UseGetStudySessionsProps {
  filter: Filter;
  pageSize?: number;
  useFakeApi?: boolean;
}

const DEFAULT_PAGE_SIZE = 6;

async function fetchFakeStudySessions({
  filter,
  pageParam,
  pageSize,
}: {
  filter: Filter;
  pageParam: number;
  pageSize: number;
}): Promise<StudySessionsPage> {
  await sleep(300);

  const filtered = MOCK_STUDY_SESSIONS.filter((item) => {
    if (filter.statuses.length > 0 && !filter.statuses.includes(item.status as SessionStatus))
      return false;

    const createdTime = new Date(item.createdAt ?? '').getTime();
    if (filter.fromDate) {
      const startOfDay = new Date(`${filter.fromDate}T00:00:00`).getTime();
      if (createdTime < startOfDay) return false;
    }
    if (filter.toDate) {
      const endOfDay = new Date(`${filter.toDate}T23:59:59.999`).getTime();
      if (createdTime > endOfDay) return false;
    }
    return true;
  }).sort((a, b) => new Date(b.createdAt ?? '').getTime() - new Date(a.createdAt ?? '').getTime());

  const start = pageParam * pageSize;
  const end = start + pageSize;

  return {
    items: filtered.slice(start, end),
    page: pageParam,
    hasNext: end < filtered.length,
    total: filtered.length,
  };
}

async function fetchRealStudySessions({
  filter,
  pageParam,
  pageSize,
}: {
  filter: Filter;
  pageParam: number;
  pageSize: number;
}): Promise<StudySessionsPage> {
  const response = await sessionStudyApi.getStudySessions(
    pageParam,
    pageSize,
    filter.statuses.length > 0 ? filter.statuses : undefined,
    filter.fromDate === '' ? undefined : filter.fromDate,
    filter.toDate === '' ? undefined : filter.toDate,
  );

  return {
    items: response.data.data?.items ?? [],
    page: pageParam,
    hasNext: response.data.data?.hasNext ?? false,
    total: response.data.data?.total ?? 0,
  };
}

export function useGetStudySessions({
  filter,
  pageSize = DEFAULT_PAGE_SIZE,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseGetStudySessionsProps) {
  return useInfiniteQuery({
    queryKey: ['study-sessions', filter, pageSize, useFakeApi ? 'fake' : 'api'],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      if (useFakeApi) {
        return fetchFakeStudySessions({ filter, pageParam, pageSize });
      }

      return fetchRealStudySessions({ filter, pageParam, pageSize });
    },
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
    refetchOnMount: 'always',
  });
}
