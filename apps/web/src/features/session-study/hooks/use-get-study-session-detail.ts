import { useQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { sleep } from '@evovocab/shared-utils';
import type { StudySessionItem } from '../type';
import { MOCK_STUDY_SESSIONS } from '../__mock__/session-study-mock';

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

export function useGetStudySessionDetail({
  sessionId,
  useFakeApi = DEFAULT_USE_FAKE_API,
}: UseGetStudySessionDetailProps) {
  return useQuery<StudySessionItem | undefined>({
    queryKey: ['session-study', 'detail', sessionId, useFakeApi ? 'fake' : 'api'],
    queryFn: ({ signal }) => {
      if (useFakeApi) {
        return fetchFakeStudySessionDetail(sessionId);
      }

      void signal;
      throw new Error('Chưa tích hợp API thật cho chi tiết phiên ôn tập');
    },
    enabled: Boolean(sessionId),
    staleTime: useFakeApi ? Infinity : 5 * 60 * 1000,
  });
}
