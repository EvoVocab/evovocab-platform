import { faker } from '@faker-js/faker';
import type {
  NotebookEntryItem,
  NotebookLevelStat,
  NotebookStatistics,
  NotebookEntryStatus,
  ProficiencyLevel,
  VocabBankItem,
} from '../type';
import { fetchFakeVocabData } from '@/features/vocab/hooks/use-fake-vocab-data';

// Cố định seed để dữ liệu không bị nhảy lung tung mỗi lần Vite HMR reload
faker.seed(2026);

const MAX_ATTEMPTS_BY_LEVEL: Record<1 | 2 | 3 | 4, number> = {
  1: 3,
  2: 5,
  3: 7,
  4: 10,
};

async function createMockNotebookEntry(index: number): Promise<NotebookEntryItem> {
  const status = faker.helpers.weightedArrayElement<NotebookEntryStatus>([
    { weight: 3, value: 'NEW' },
    { weight: 5, value: 'REVIEWING' },
    { weight: 2, value: 'PAUSED' },
  ]);

  const isNew = status === 'NEW';
  const currentLevel: ProficiencyLevel = isNew
    ? 1
    : (faker.number.int({ min: 1, max: 5 }) as ProficiencyLevel);

  const highestLevelReached: ProficiencyLevel = isNew
    ? 1
    : (faker.number.int({ min: currentLevel, max: 5 }) as ProficiencyLevel);

  const proficiencyScore = isNew ? 0 : faker.number.int({ min: 1, max: 100 });
  const fromLevel = Math.min(currentLevel, 4) as 1 | 2 | 3 | 4;
  const maxAttempts = MAX_ATTEMPTS_BY_LEVEL[fromLevel];
  const attemptCount = isNew ? 0 : faker.number.int({ min: 0, max: maxAttempts - 1 });
  const vocabData = await fetchFakeVocabData();

  return {
    id: faker.number.int({ min: 1, max: 1000000 }),
    vocabId: faker.number.int({ min: 1, max: 1000000 }),
    word: vocabData[index].word ?? '',
    partOfSpeech: vocabData[index].partOfSpeech ?? '',
    ipaUk: vocabData[index].ipaUk ?? '',
    ipaUs: vocabData[index].ipaUk ?? '',
    cefrLevel: vocabData[index].cefrLevel ?? 'A1',
    meaningVi: vocabData[index].meaningVi ?? '',
    definitionEn: vocabData[index].definitionEn ?? '',
    exampleEn: vocabData[index].exampleEn ?? '',
    exampleVi: vocabData[index].exampleVi ?? '',
    thumbnailUrl: null,
    status,
    proficiencyScore,
    nextLevelRequiredScore: currentLevel * 20,
    currentLevel,
    highestLevelReached,
    levelCounter: {
      fromLevel,
      attemptCount,
      maxAttempts,
    },
    dueAt: isNew ? new Date().toISOString() : faker.date.soon({ days: 5 }).toISOString(),
    deletedAt: null,
  };
}

function createMockStatistics(entries: Array<NotebookEntryItem>): NotebookStatistics {
  const activeEntries = entries.filter((item) => item.deletedAt === null);
  const allLevels: Array<ProficiencyLevel> = [1, 2, 3, 4, 5];

  const levels: Array<NotebookLevelStat> = allLevels.map((lvl) => ({
    level: lvl,
    label: `Cấp ${lvl}`,
    count: activeEntries.filter((item) => item.currentLevel === lvl).length,
  }));

  return {
    totalWords: activeEntries.length,
    levels,
  };
}

const STATUS_BADGE_CLASS: Record<NotebookEntryStatus, string> = {
  NEW: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
  REVIEWING: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  PAUSED: 'border-zinc-500/30 bg-zinc-500/10 text-zinc-400',
};

const STATUS_LABEL = {
  NEW: 'Mới',
  REVIEWING: 'Hoạt động',
  PAUSED: 'Không hoạt động',
} satisfies Record<NotebookEntryStatus, string>;

const MOCK_NOTEBOOK_ENTRIES: Promise<Array<NotebookEntryItem>> = Promise.all(
  Array.from({ length: 30 }, (_, index) => createMockNotebookEntry(index)),
);

const MOCK_NOTEBOOK_STATISTICS: Promise<NotebookStatistics> =
  MOCK_NOTEBOOK_ENTRIES.then(createMockStatistics);

const MOCK_VOCAB_BANK_ALL: Promise<Array<NotebookEntryItem>> = Promise.all(
  Array.from({ length: 50 }, (_, index) => createMockNotebookEntry(index)),
);

const MOCK_VOCAB_BANK: Promise<Array<VocabBankItem>> = MOCK_VOCAB_BANK_ALL.then((entries) => [
  ...entries.slice(0, 5).map((entry) => ({
    id: entry.id,
    word: entry.word,
    partOfSpeech: entry.partOfSpeech,
    ipaUs: entry.ipaUs,
    meaningVi: entry.meaningVi,
    cefrLevel: entry.cefrLevel,
    isSaved: true,
  })),
  ...entries.slice(5, 10).map((entry) => ({
    id: entry.id,
    word: entry.word,
    partOfSpeech: entry.partOfSpeech,
    ipaUs: entry.ipaUs,
    meaningVi: entry.meaningVi,
    cefrLevel: entry.cefrLevel,
    isSaved: false,
  })),
]);

export {
  STATUS_BADGE_CLASS,
  STATUS_LABEL,
  MOCK_NOTEBOOK_ENTRIES,
  MOCK_NOTEBOOK_STATISTICS,
  MOCK_VOCAB_BANK,
};
