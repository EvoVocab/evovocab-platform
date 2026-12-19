export type SessionStatus = 'IN_PROGRESS' | 'COMPLETED';

export type QuestionType =
  'FILL_BLANK_TO_WORD' | 'MEANING_TO_WORD' | 'AUDIO_TO_WORD' | 'AUDIO_TO_MEANING';

export interface ReadyNotebookWord {
  id: string;
  word: string;
  meaningVi: string;
  currentLevel: number;
  status: string;
  proficiencyScore: number;
  createdAt: string;
  isReady: boolean;
}

export interface SessionAnswerAttempt {
  id: string;
  sessionWordId: string;
  word: string;
  attemptNumber: number;
  questionType: QuestionType;
  prompt: string;
  isAudioPrompt?: boolean;
  distractors?: Array<string>;
  hintPattern?: string;
  userAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean | null;
  accuracyRate?: number;
  answeredAt: string | null;
  scoreBefore: number;
  scoreAfter: number;
}

export interface StudySessionItem {
  sessionId: string;
  completedAt: string | null;
  status: SessionStatus;
  targetWordCount: number;
  actualWordCount: number;
  completedWordCount: number;
  currentQueueIndex: number;
  attempts: Array<SessionAnswerAttempt>;
  createdAt: string;
  updatedAt: string;
  pausedAt: string | null;
}
