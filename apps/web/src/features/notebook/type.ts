import type { Vocabulary } from '@evovocab/shared-api';

export type NotebookEntryStatus = 'NEW' | 'REVIEWING' | 'PAUSED';
export type ProficiencyLevel = 1 | 2 | 3 | 4 | 5;

export interface NotebookEntryItem extends Omit<Vocabulary, 'id'> {
  id: number;
  vocabId: number;
  thumbnailUrl: string | null;
  status: string;
  proficiencyScore: number;
  nextLevelRequiredScore: number;
  currentLevel: number;
  highestLevelReached: number;
  levelCounter: {
    fromLevel: number;
    attemptCount: number;
    maxAttempts: number;
  };
  dueAt: string;
  deletedAt: null;
}

export interface NotebookLevelStat {
  level: number;
  label: string;
  count: number;
}

export interface NotebookStatistics {
  totalWords: number;
  levels: Array<NotebookLevelStat>;
}

export interface VocabBankItem extends Pick<
  Vocabulary,
  'word' | 'partOfSpeech' | 'ipaUs' | 'meaningVi' | 'cefrLevel'
> {
  id: number;
  isSaved: boolean;
}
