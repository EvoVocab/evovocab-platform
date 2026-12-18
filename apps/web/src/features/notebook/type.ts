import type {
  NotebookEntryResponse,
  NotebookStatisticsResponse,
  NotebookVocabBankResponse,
} from '@evovocab/shared-api';

export type NotebookEntryStatus = 'NEW' | 'REVIEWING' | 'PAUSED';
export type ProficiencyLevel = 1 | 2 | 3 | 4 | 5;

export type NotebookEntryItem = NotebookEntryResponse;
export interface NotebookLevelStat {
  level: number;
  label: string;
  count: number;
}

export type NotebookStatistics = NotebookStatisticsResponse;

export type VocabBankItem = NotebookVocabBankResponse;
