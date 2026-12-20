import type { NotebookEntryItem } from '../type';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notebookApi } from '../api';

function useUpdateNotebookEntryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['update-notebook-entry-status'],
    mutationFn: async (id: NotebookEntryItem['id']) => {
      if (id === undefined) {
        throw new Error('Notebook entry ID is not provided');
      }

      const response = await notebookApi.updateEntryStatus(id);

      return response.data;
    },
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notebook', 'entries'] }),
        queryClient.invalidateQueries({ queryKey: ['notebook', 'ready-words'] }),
      ]);
    },
  });
}

export { useUpdateNotebookEntryStatus };
