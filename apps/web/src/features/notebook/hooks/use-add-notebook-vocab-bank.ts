import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { VocabBankItem } from '../type';
import { notebookApi } from '../api';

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
        queryClient.invalidateQueries({ queryKey: ['notebook', 'ready-words'] }),
      ]);
    },
  });
}

export { useAddNotebookVocabBank };
