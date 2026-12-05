import * as React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { VocabSearchInput } from './vocab-search-input';
import { useSearchVocabs } from '../hooks/use-search-vocabs';
import type { Vocabulary } from '@evovocab/shared-api';

export const VocabSearchBox = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [query, setQuery] = React.useState('');
  const { data: fakeData, isLoading: isFakeDataLoading } = useSearchVocabs({ query });

  const handleSelectWord = (item: Vocabulary) => {
    queryClient.setQueryData(['vocab-detail', String(item.id)], item);

    void navigate({
      to: '/vocab/$id',
      params: { id: String(item.id) },
    });
  };

  const handleLookupChange = (newQuery: string) => {
    setQuery(newQuery);
  };

  const querySuggestions = React.useMemo(() => {
    if (!query || !fakeData) return [];
    return fakeData.filter((item) => item.word?.toLowerCase().includes(query.toLowerCase()));
  }, [query, fakeData]);

  return (
    <VocabSearchInput
      isLoading={isFakeDataLoading}
      suggestions={querySuggestions}
      onLookupChange={handleLookupChange}
      onSelectWord={handleSelectWord}
    />
  );
};
