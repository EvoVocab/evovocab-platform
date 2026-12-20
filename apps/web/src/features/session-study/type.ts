import type {
  ReadyNotebookEntryResponse,
  SessionAnswerAttemptResponse,
  StudySessionResponse,
} from '@evovocab/shared-api';

export type SessionStatus = 'IN_PROGRESS' | 'COMPLETED';

export type QuestionType =
  'FILL_BLANK_TO_WORD' | 'MEANING_TO_WORD' | 'AUDIO_TO_WORD' | 'AUDIO_TO_MEANING';

export type ReadyNotebookWord = ReadyNotebookEntryResponse;

export type SessionAnswerAttempt = SessionAnswerAttemptResponse;

export type StudySessionItem = StudySessionResponse;
