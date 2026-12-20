import type { CancelStudySessionRequest } from '@evovocab/shared-api';
import { sessionStudyApi } from '../api';
import { useMutation } from '@tanstack/react-query';

function useCancelStudySession() {
  return useMutation({
    mutationKey: ['study-session', 'cancel'],
    mutationFn: async (data: CancelStudySessionRequest) => {
      const response = await sessionStudyApi.cancelStudySession(data);
      return response.data;
    },
  });
}

export { useCancelStudySession };
