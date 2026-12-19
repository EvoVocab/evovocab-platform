import { useMutation, useQueryClient } from '@tanstack/react-query';
import { NotebookControllerApiFactory } from '@evovocab/shared-api';
import { config } from '@/config/api-config';
import type { VocabBankItem } from '../type';

const notebookApi = NotebookControllerApiFactory(config);

function useAddNotebookVocabBank() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['add-notebook-vocab-bank'],
    mutationFn: async (id: VocabBankItem['id']) => {
      if (id === undefined) {
        throw new Error('Vocab bank ID is not provided');
      }

      const response = await notebookApi.createEntry({
        vocabularyId: id,
      });

      return response.data;
    },
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notebook', 'vocab-bank'] }),
        queryClient.invalidateQueries({ queryKey: ['notebook', 'entries'] }),
        queryClient.invalidateQueries({ queryKey: ['notebook', 'statistics'] }),
      ]);
    },
  });
}

export { useAddNotebookVocabBank };
