import type { CancelStudySessionRequest } from '@evovocab/shared-api';
import { sessionStudyApi } from '../api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

function useCancelStudySession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['study-session', 'cancel'],
    mutationFn: async (data: CancelStudySessionRequest) => {
      const response = await sessionStudyApi.cancelStudySession(data);
      return response.data;
    },
    onSuccess: () => {
      void Promise.all([queryClient.invalidateQueries({ queryKey: ['study-sessions'] })]);
    },
  });
}

export { useCancelStudySession };
