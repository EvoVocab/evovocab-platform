import type { SubmitAnswerRequest } from '@evovocab/shared-api';
import { sessionStudyApi } from '../api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

function useSubmitAnswerQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['study-session', 'submit-answer'],
    mutationFn: async (data: SubmitAnswerRequest) => {
      const response = await sessionStudyApi.submitAnswer(data);
      return response.data;
    },
    onSuccess: () => {
      void Promise.all([queryClient.invalidateQueries({ queryKey: ['study-session', 'detail'] })]);
    },
  });
}

export { useSubmitAnswerQuestion };
