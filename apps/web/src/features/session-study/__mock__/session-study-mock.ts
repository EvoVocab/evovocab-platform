import { faker } from '@faker-js/faker';
import type {
  QuestionType,
  ReadyNotebookWord,
  SessionAnswerAttempt,
  SessionStatus,
  StudySessionItem,
} from '../type';
import { MOCK_NOTEBOOK_ENTRIES } from '@/features/notebook/__mock__/notebook-mock';
import type { VocabularyWithRooWord } from '@/features/vocab/type';
import { fetchFakeVocabData } from '@/features/vocab/__mock__/vocab-mock';

faker.seed(202612);

export const SESSION_STATUS_LABEL: Record<SessionStatus, string> = {
  IN_PROGRESS: 'Đang ôn tập',
  COMPLETED: 'Đã hoàn thành',
};

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  FILL_BLANK_TO_WORD: 'Điền từ vào chỗ trống',
  MEANING_TO_WORD: 'Nghĩa sang từ',
  AUDIO_TO_WORD: 'Nghe sang từ',
  AUDIO_TO_MEANING: 'Nghe sang nghĩa',
};

const QUESTION_TYPE_SEQUENCE: Array<QuestionType> = [
  'FILL_BLANK_TO_WORD',
  'MEANING_TO_WORD',
  'AUDIO_TO_WORD',
  'AUDIO_TO_MEANING',
];

const EXAMPLE_SENTENCES: Record<string, string> = {
  resilient: 'The local community remained resilient after the storm.',
  articulate: 'She gave an articulate explanation of the new architecture.',
  scrutinize: 'Auditors always scrutinize the financial records before approval.',
  mitigate: 'Adding retry logic helps mitigate temporary network failures.',
  coherent: 'He presented a coherent argument during the final review.',
  pragmatic: 'We took a pragmatic approach to deliver the MVP on time.',
  allocate: 'The team decided to allocate more budget to automated testing.',
  ambiguous: 'The requirement was too ambiguous to implement without clarification.',
  benchmark: 'That latency score serves as our benchmark for future releases.',
  catalyst: 'The hackathon acted as a catalyst for several student startups.',
  consensus: 'After a long discussion, the team reached a consensus.',
  discrepancy: 'QA noticed a discrepancy between the staging and production data.',
  feasible: 'Finishing the entire migration in one sprint is not feasible.',
  hierarchy: 'The menu follows a clear hierarchy so users can navigate easily.',
  incentive: 'Early-bird discounts provide a strong incentive to register soon.',
  leverage: 'You can leverage existing UI components to speed up development.',
};

const FALLBACK_TEMPLATES = [
  (word: string) => `The team discussed the term ${word} during the meeting.`,
  (word: string) => `The article clearly explains how to use ${word} in context.`,
  (word: string) => `Students reviewed ${word} carefully before taking the quiz.`,
  (word: string) => `She noted ${word} in her vocabulary notebook after class.`,
  (word: string) => `Understanding ${word} is helpful for reading technical docs.`,
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildExampleSentence(word: string, index: number): string {
  const cleanWord = word.trim();
  if (!cleanWord) return '';

  const mapped = EXAMPLE_SENTENCES[cleanWord.toLowerCase()];
  if (mapped) return mapped;

  const template = FALLBACK_TEMPLATES[index % FALLBACK_TEMPLATES.length];
  return template ? template(cleanWord) : '';
}

function maskWordInSentence(sentence: string, word: string): string {
  const cleanWord = word.trim();
  if (!sentence || !cleanWord) return sentence;

  const regex = new RegExp(`\\b${escapeRegExp(cleanWord)}\\b`, 'gi');
  return sentence.replace(regex, '_____');
}

export function buildHintPattern(word: string, level: number): string {
  const chars = word.split('');
  const revealRatio = level <= 2 ? 0.5 : 0.3;
  return chars
    .map((ch, index) => {
      if (ch === ' ') return ' ';
      const shouldReveal = (index + level) % Math.max(2, Math.round(1 / revealRatio)) === 0;
      return shouldReveal ? ch : '_';
    })
    .join(' ');
}

function buildDistractors(
  vocabPool: Array<VocabularyWithRooWord>,
  target: ReadyNotebookWord,
  field: 'word' | 'meaningVi',
  count = 3,
): Array<string> {
  if (vocabPool.length === 0) return [];

  const targetWord = target.word?.trim().toLowerCase() ?? '';
  const targetValue = target[field]?.trim().toLowerCase() ?? '';
  const result: Array<string> = [];
  const seen = new Set<string>([targetValue]);

  const tryAddCandidate = (candidate: VocabularyWithRooWord | undefined) => {
    if (!candidate) return;
    const candidateWord = (candidate.word ?? '').trim().toLowerCase();
    if (candidateWord === targetWord) return;

    const value = (candidate[field] ?? '').trim();
    const key = value.toLowerCase();
    if (!value || seen.has(key)) return;

    seen.add(key);
    result.push(value);
  };

  const maxRandomTries = Math.min(vocabPool.length * 3, 60);
  for (let index = 0; index < maxRandomTries && result.length < count; index++) {
    const randomIndex = faker.number.int({ min: 0, max: vocabPool.length - 1 });
    tryAddCandidate(vocabPool[randomIndex]);
  }

  if (result.length < count) {
    for (const candidate of vocabPool) {
      tryAddCandidate(candidate);
      if (result.length >= count) break;
    }
  }

  return result;
}

function buildQuestionPayload(
  item: ReadyNotebookWord,
  questionType: QuestionType,
  index: number,
  vocabPool: Array<VocabularyWithRooWord>,
  vocabByWord: Map<string, VocabularyWithRooWord>,
): Pick<
  SessionAnswerAttempt,
  'questionType' | 'prompt' | 'isAudioPrompt' | 'distractors' | 'correctAnswer'
> {
  switch (questionType) {
    case 'FILL_BLANK_TO_WORD': {
      const rawExample = item.word
        ? (vocabByWord.get(item.word.trim().toLowerCase())?.exampleEn?.trim() ?? '')
        : '';
      const maskedFromVocab =
        rawExample && item.word ? maskWordInSentence(rawExample, item.word) : '';
      const prompt =
        maskedFromVocab && maskedFromVocab !== rawExample
          ? maskedFromVocab
          : maskWordInSentence(buildExampleSentence(item.word ?? '', index), item.word ?? '');

      return {
        questionType,
        prompt,
        distractors: buildDistractors(vocabPool, item, 'word'),
        correctAnswer: item.word,
      };
    }
    case 'MEANING_TO_WORD':
      return {
        questionType,
        prompt: `Chọn từ tiếng Anh có nghĩa: "${item.meaningVi}"`,
        distractors: buildDistractors(vocabPool, item, 'word'),
        correctAnswer: item.word,
      };
    case 'AUDIO_TO_WORD':
      return {
        questionType,
        prompt: 'Nghe phát âm và chọn từ vựng tương ứng',
        isAudioPrompt: true,
        distractors: buildDistractors(vocabPool, item, 'word'),
        correctAnswer: item.word,
      };
    case 'AUDIO_TO_MEANING':
      return {
        questionType,
        prompt: 'Nghe phát âm và chọn nghĩa tiếng Việt tương ứng',
        isAudioPrompt: true,
        distractors: buildDistractors(vocabPool, item, 'meaningVi'),
        correctAnswer: item.meaningVi,
      };
  }
}

const [notebookEntries, vocabPool] = await Promise.all([
  MOCK_NOTEBOOK_ENTRIES,
  fetchFakeVocabData(),
]);

const vocabByWord = new Map<string, VocabularyWithRooWord>();
for (const vocab of vocabPool) {
  const key = (vocab.word ?? '').trim().toLowerCase();
  if (key && !vocabByWord.has(key)) {
    vocabByWord.set(key, vocab);
  }
}

export const MOCK_READY_NOTEBOOK_WORDS: Array<ReadyNotebookWord> = notebookEntries
  .map((item, index) => ({
    id: item.id ?? '',
    word: item.word ?? '',
    meaningVi: item.meaningVi ?? '',
    ipaUs: item.ipaUs ?? '',
    currentLevel: item.currentLevel ?? 1,
    status: item.status ?? 'NEW',
    proficiencyScore: item.proficiencyScore ?? 0,
    createdAt: new Date(Date.now() - (30 - index) * 3600 * 1000 * 6).toISOString(),
    isReady: true,
  }))
  .sort((a, b) => {
    if (a.proficiencyScore !== b.proficiencyScore) return a.proficiencyScore - b.proficiencyScore;
    if (a.createdAt !== b.createdAt) return a.createdAt.localeCompare(b.createdAt);
    return a.id.localeCompare(b.id);
  });

function createCompletedSessionAttempts(
  baseTime: Date,
  readyWords: Array<ReadyNotebookWord>,
  pool: Array<VocabularyWithRooWord>,
  byWord: Map<string, VocabularyWithRooWord>,
): Array<SessionAnswerAttempt> {
  const selected = readyWords.slice(0, 10);
  const attempts: Array<SessionAnswerAttempt> = [];

  selected.forEach((item, index) => {
    const answeredAt = new Date(baseTime.getTime() + (index + 1) * 35 * 1000).toISOString();
    const isFailedFirstAttempt = index === 2;
    const questionType: QuestionType = isFailedFirstAttempt
      ? 'MEANING_TO_WORD'
      : (QUESTION_TYPE_SEQUENCE[index % QUESTION_TYPE_SEQUENCE.length] ?? 'FILL_BLANK_TO_WORD');

    const payload = buildQuestionPayload(item, questionType, index, pool, byWord);
    const scoreBefore = item.proficiencyScore;

    if (isFailedFirstAttempt) {
      attempts.push({
        id: faker.string.uuid(),
        sessionWordId: faker.string.uuid(),
        word: item.word,
        attemptNumber: 1,
        ...payload,
        userAnswer: payload.distractors?.[0] ?? 'Đáp án không chính xác',
        isCorrect: false,
        accuracyRate: 0,
        answeredAt,
        scoreBefore,
        scoreAfter: Math.max(0, scoreBefore ?? 0) - 5,
      });
      return;
    }

    const scoreDelta = questionType === 'FILL_BLANK_TO_WORD' ? 8 : 6;
    attempts.push({
      id: faker.string.uuid(),
      sessionWordId: faker.string.uuid(),
      word: item.word,
      attemptNumber: 1,
      ...payload,
      userAnswer: payload.correctAnswer,
      isCorrect: true,
      accuracyRate: 1,
      answeredAt,
      scoreBefore,
      scoreAfter: Math.min(100, (scoreBefore ?? 0) + scoreDelta),
    });
  });

  const retryItem = selected[2];
  if (retryItem) {
    const retryPayload = buildQuestionPayload(retryItem, 'MEANING_TO_WORD', 2, pool, byWord);
    const scoreAfterFirst = Math.max(0, (retryItem.proficiencyScore ?? 0) - 5);

    attempts.push({
      id: faker.string.uuid(),
      sessionWordId: faker.string.uuid(),
      word: retryItem.word,
      attemptNumber: 2,
      ...retryPayload,
      distractors: [...(retryPayload.distractors ?? [])].reverse(),
      userAnswer: retryPayload.correctAnswer,
      isCorrect: true,
      accuracyRate: 1,
      answeredAt: new Date(baseTime.getTime() + 11 * 35 * 1000).toISOString(),
      scoreBefore: scoreAfterFirst,
      scoreAfter: scoreAfterFirst,
    });
  }

  return attempts;
}

function createInProgressSession(
  readyWords: Array<ReadyNotebookWord>,
  pool: Array<VocabularyWithRooWord>,
  byWord: Map<string, VocabularyWithRooWord>,
): StudySessionItem {
  const createdAt = new Date(Date.now() - 1000 * 60 * 45);
  const pausedAt = new Date(Date.now() - 1000 * 60 * 38);
  const selected = readyWords.slice(0, 10);

  const attempts: Array<SessionAnswerAttempt> = selected.map((item, index) => {
    const isAnswered = index < 4;
    const questionType =
      QUESTION_TYPE_SEQUENCE[index % QUESTION_TYPE_SEQUENCE.length] ?? 'FILL_BLANK_TO_WORD';
    const payload = buildQuestionPayload(item, questionType, index, pool, byWord);

    return {
      id: faker.string.uuid(),
      sessionWordId: faker.string.uuid(),
      word: item.word,
      attemptNumber: 1,
      ...payload,
      ...(isAnswered
        ? {
            userAnswer: payload.correctAnswer,
            isCorrect: true,
            accuracyRate: 1,
            answeredAt: new Date(createdAt.getTime() + (index + 1) * 40 * 1000).toISOString(),
            scoreAfter: Math.min(100, (item.proficiencyScore ?? 0) + 6),
          }
        : {}),
      scoreBefore: item.proficiencyScore,
      scoreAfter: isAnswered
        ? Math.min(100, (item.proficiencyScore ?? 0) + 6)
        : item.proficiencyScore,
    };
  });

  return {
    sessionId: faker.string.uuid(),
    createdAt: createdAt.toISOString(),
    updatedAt: pausedAt.toISOString(),
    pausedAt: pausedAt.toISOString(),
    status: 'IN_PROGRESS',
    targetWordCount: 10,
    actualWordCount: 10,
    completedWordCount: 4,
    currentQueueIndex: 4,
    attempts,
  };
}

export const MOCK_STUDY_SESSIONS: Array<StudySessionItem> = [
  createInProgressSession(MOCK_READY_NOTEBOOK_WORDS, vocabPool, vocabByWord),
  ...Array.from({ length: 13 }, (_, index): StudySessionItem => {
    const createdDate = new Date(Date.now() - (index + 1) * 24 * 3600 * 1000);
    const completedDate = new Date(createdDate.getTime() + 7 * 60 * 1000);
    const attempts = createCompletedSessionAttempts(
      createdDate,
      MOCK_READY_NOTEBOOK_WORDS,
      vocabPool,
      vocabByWord,
    );

    return {
      sessionId: faker.string.uuid(),
      createdAt: createdDate.toISOString(),
      updatedAt: completedDate.toISOString(),
      completedAt: completedDate.toISOString(),
      status: 'COMPLETED',
      targetWordCount: 10,
      actualWordCount: attempts.length,
      completedWordCount: 10,
      currentQueueIndex: attempts.length,
      attempts,
    };
  }),
];
