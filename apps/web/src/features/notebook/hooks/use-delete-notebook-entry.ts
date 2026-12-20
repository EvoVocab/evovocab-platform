import type { NotebookEntryItem } from '../type';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notebookApi } from '../api';

function useDeleteNotebookEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['delete-notebook-entry'],
    mutationFn: async (id: NotebookEntryItem['id']) => {
      if (id === undefined) {
        throw new Error('Notebook entry ID is not provided');
      }

      const response = await notebookApi.deleteEntry(id);

      return response.data;
    },
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notebook', 'entries'] }),
        queryClient.invalidateQueries({ queryKey: ['notebook', 'statistics'] }),
        queryClient.invalidateQueries({ queryKey: ['notebook', 'ready-words'] }),
      ]);
    },
  });
}

export { useDeleteNotebookEntry };
