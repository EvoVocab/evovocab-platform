import type { PauseStudySessionRequest } from '@evovocab/shared-api';
import { sessionStudyApi } from '../api';
import { useMutation } from '@tanstack/react-query';

function usePauseStudySession() {
  return useMutation({
    mutationKey: ['study-session', 'pause'],
    mutationFn: async (data: PauseStudySessionRequest) => {
      const response = await sessionStudyApi.pauseStudySession(data);
      return response.data;
    },
  });
}

export { usePauseStudySession };
