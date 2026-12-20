import { useQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { sleep } from '@evovocab/shared-utils';
import type { StudySessionItem } from '../type';
import { MOCK_STUDY_SESSIONS } from '../__mock__/session-study-mock';
import { sessionStudyApi } from '../api';

interface UseGetStudySessionDetailProps {
  sessionId: string;
  useFakeApi?: boolean;
}

async function fetchFakeStudySessionDetail(
  sessionId: string,
): Promise<StudySessionItem | undefined> {
  await sleep(200);
  return MOCK_STUDY_SESSIONS.find((session) => session.sessionId === sessionId);
}

async function fetchRealStudySessionDetail(
  sessionId: string,
): Promise<StudySessionItem | undefined> {
  const response = await sessionStudyApi.getStudySessionAttempts(sessionId);

  return response.data.data ?? undefined;
}

export function useGetStudySessionDetail({
  sessionId,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseGetStudySessionDetailProps) {
  return useQuery<StudySessionItem | undefined>({
    queryKey: ['study-session', 'detail', sessionId, useFakeApi ? 'fake' : 'api'],
    queryFn: () => {
      if (useFakeApi) {
        return fetchFakeStudySessionDetail(sessionId);
      }

      return fetchRealStudySessionDetail(sessionId);
    },
    enabled: Boolean(sessionId),
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
    refetchOnMount: 'always',
  });
}
