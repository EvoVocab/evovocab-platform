import type { PauseStudySessionRequest } from '@evovocab/shared-api';
import { sessionStudyApi } from '../api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

function usePauseStudySession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['study-session', 'pause'],
    mutationFn: async (data: PauseStudySessionRequest) => {
      const response = await sessionStudyApi.pauseStudySession(data);
      return response.data;
    },
    onSuccess: () => {
      void Promise.all([queryClient.invalidateQueries({ queryKey: ['study-sessions'] })]);
    },
  });
}

export { usePauseStudySession };
