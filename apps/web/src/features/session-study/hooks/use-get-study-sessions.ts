import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { sleep } from '@evovocab/shared-utils';
import type { SessionStatus, StudySessionItem } from '../type';
import { MOCK_STUDY_SESSIONS } from '../__mock__/session-study-mock';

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
    if (filter.statuses.length > 0 && !filter.statuses.includes(item.status)) return false;

    const createdTime = new Date(item.createdAt).getTime();
    if (filter.fromDate) {
      const startOfDay = new Date(`${filter.fromDate}T00:00:00`).getTime();
      if (createdTime < startOfDay) return false;
    }
    if (filter.toDate) {
      const endOfDay = new Date(`${filter.toDate}T23:59:59.999`).getTime();
      if (createdTime > endOfDay) return false;
    }
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const start = pageParam * pageSize;
  const end = start + pageSize;

  return {
    items: filtered.slice(start, end),
    page: pageParam,
    hasNext: end < filtered.length,
    total: filtered.length,
  };
}

export function useGetStudySessions({
  filter,
  pageSize = DEFAULT_PAGE_SIZE,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseGetStudySessionsProps) {
  return useInfiniteQuery({
    queryKey: ['session-study', 'sessions', filter, pageSize, useFakeApi ? 'fake' : 'api'],
    initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => {
      if (useFakeApi) {
        return fetchFakeStudySessions({ filter, pageParam, pageSize });
      }

      void signal;
      throw new Error('Chưa tích hợp API thật cho danh sách phiên ôn tập');
    },
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
