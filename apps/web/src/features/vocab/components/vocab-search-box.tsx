import * as React from 'react';
import { VocabSearchInput } from './vocab-search-input';
import { useSearchVocabs } from '../hooks/use-search-vocabs';
import type { Vocabulary } from '@evovocab/shared-api';

interface VocabSearchBoxProps {
  handleSelectWord: (item: Vocabulary) => void;
}

export const VocabSearchBox = ({ handleSelectWord }: VocabSearchBoxProps) => {
  const [query, setQuery] = React.useState('');
  const { data: vocabs, isLoading } = useSearchVocabs({ query });

  const handleLookupChange = (newQuery: string) => {
    setQuery(newQuery);
  };

  return (
    <VocabSearchInput
      isLoading={isLoading}
      suggestions={vocabs}
      onLookupChange={handleLookupChange}
      onSelectWord={handleSelectWord}
    />
  );
};
