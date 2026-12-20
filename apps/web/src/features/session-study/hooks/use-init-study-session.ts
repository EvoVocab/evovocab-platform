import type { InitStudySessionRequest } from '@evovocab/shared-api';
import { sessionStudyApi } from '../api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

function useInitStudySession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['study-session', 'init'],
    mutationFn: async (data: InitStudySessionRequest) => {
      const response = await sessionStudyApi.initStudySession(data);
      return response.data;
    },
    onSuccess: () => {
      void Promise.all([queryClient.invalidateQueries({ queryKey: ['study-sessions'] })]);
    },
  });
}

export { useInitStudySession };
