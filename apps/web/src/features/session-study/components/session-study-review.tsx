import * as React from 'react';
import { useBlocker, useNavigate } from '@tanstack/react-router';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Progress,
  cn,
} from '@evovocab/ui';
import { ArrowLeft, ArrowRight, Layers, Pause, Trophy, Volume2, XCircle } from 'lucide-react';
import type {
  QuestionType,
  SessionAnswerAttempt,
  SessionStatus,
} from '@/features/session-study/type';
import { useGetStudySessionDetail } from '@/features/session-study/hooks/use-get-study-session-detail';
import { CancelSessionAlertDialog } from '@/features/session-study/components/alert-dialog/cancel-session-alert-dialog';
import { LeaveSessionAlertDialog } from '@/features/session-study/components/alert-dialog/leave-session-alert-dialog';
import { QUESTION_TYPE_LABEL } from '../__mock__/session-study-mock';
import { speakText } from '@/features/vocab/utilities';

type PreviewMode = 'DEFAULT' | 'CORRECT' | 'WRONG' | 'RETRY_2';

const ALL_QUESTION_TYPES = Object.keys(QUESTION_TYPE_LABEL) as Array<QuestionType>;

function buildSimpleHint(word: string): string {
  return word
    .split('')
    .map((char, index) => (char === ' ' ? ' ' : index % 2 === 0 ? char : '_'))
    .join(' ');
}

function createDevelopmentFallbackAttempt(questionType: QuestionType): SessionAnswerAttempt {
  const typeKey = questionType as string;
  const word = 'resilient';

  const base: SessionAnswerAttempt = {
    id: `dev-preview-${questionType}`,
    sessionWordId: `dev-sw-${questionType}`,
    word,
    attemptNumber: 1,
    questionType,
    prompt: `Đề bài mẫu cho dạng ${QUESTION_TYPE_LABEL[questionType]}`,
    userAnswer: null,
    correctAnswer: word,
    isCorrect: null,
    answeredAt: null,
    scoreBefore: 24,
    scoreAfter: 24,
  };

  if (typeKey === 'FILL_BLANK_TO_WORD') {
    return {
      ...base,
      prompt: 'The local community remained _____ after the storm.',
      distractors: ['coherent', 'pragmatic', 'allocate'],
      correctAnswer: word,
    };
  }
  if (typeKey === 'MEANING_TO_WORD') {
    return {
      ...base,
      prompt: 'Chọn từ tiếng Anh có nghĩa: "kiên cường, mau phục hồi"',
      distractors: ['coherent', 'pragmatic', 'allocate'],
      correctAnswer: word,
    };
  }
  if (typeKey === 'FILL_BLANK_TO_IPA') {
    return {
      ...base,
      prompt: `Chọn phiên âm đúng của từ "${word}"`,
      distractors: ['/koʊˈhɪrənt/', '/præɡˈmætɪk/', '/ˈæləkeɪt/'],
      correctAnswer: '/rɪˈzɪliənt/',
    };
  }
  if (typeKey === 'AUDIO_TO_WORD') {
    return {
      ...base,
      prompt: 'Nghe phát âm và chọn từ vựng tương ứng',
      isAudioPrompt: true,
      distractors: ['coherent', 'pragmatic', 'allocate'],
      correctAnswer: word,
    };
  }
  if (typeKey === 'AUDIO_TO_MEANING') {
    return {
      ...base,
      prompt: 'Nghe phát âm và chọn nghĩa tiếng Việt tương ứng',
      isAudioPrompt: true,
      distractors: ['mạch lạc, chặt chẽ', 'thực tế, thực dụng', 'phân bổ, chỉ định'],
      correctAnswer: 'kiên cường, mau phục hồi',
    };
  }

  return {
    ...base,
    distractors: ['coherent', 'pragmatic', 'allocate'],
  };
}

interface SessionStudyReviewProps {
  sessionId: string;
}

function SessionStudyReview({ sessionId }: SessionStudyReviewProps) {
  const navigate = useNavigate();
  const { data: session, isPending, isError } = useGetStudySessionDetail({ sessionId });

  const allowLeaveRef = React.useRef(false);
  const isReviewInProgress = (session?.status as SessionStatus) === 'IN_PROGRESS';

  const blocker = useBlocker({
    shouldBlockFn: () => !allowLeaveRef.current && isReviewInProgress,
    enableBeforeUnload: () => !allowLeaveRef.current && isReviewInProgress,
    withResolver: true,
  });

  const [selectedChoice, setSelectedChoice] = React.useState('');
  const [typedAnswer, setTypedAnswer] = React.useState('');
  const [isCancelDialogOpen, setIsCancelDialogOpen] = React.useState(false);
  const [isFinishedDialogOpen, setIsFinishedDialogOpen] = React.useState(false);

  const [previewQuestionType, setPreviewQuestionType] = React.useState<QuestionType | null>(null);
  const [previewMode, setPreviewMode] = React.useState<PreviewMode>('DEFAULT');
  const [isTypingPreview, setIsTypingPreview] = React.useState(false);

  React.useEffect(() => {
    setPreviewQuestionType(null);
    setPreviewMode('DEFAULT');
    setIsTypingPreview(false);
    setSelectedChoice('');
    setTypedAnswer('');
  }, [sessionId]);

  const sessionQuestionTypes = React.useMemo(() => {
    return new Set(session?.attempts.map((attempt) => attempt.questionType) ?? []);
  }, [session]);

  const defaultAttemptIndex = React.useMemo(() => {
    const index = session?.attempts.findIndex((attempt) => attempt.isCorrect === null) ?? -1;
    return index >= 0 ? index : 0;
  }, [session]);

  const previewSource = React.useMemo<{
    attempt: SessionAnswerAttempt | null;
    fromSessionIndex: number | null;
    isFallback: boolean;
  }>(() => {
    if (!session) {
      return { attempt: null, fromSessionIndex: null, isFallback: false };
    }

    if (!import.meta.env.DEV || previewQuestionType === null) {
      const defaultAttempt = session.attempts[defaultAttemptIndex] ?? null;
      return {
        attempt: defaultAttempt,
        fromSessionIndex: defaultAttempt ? defaultAttemptIndex : null,
        isFallback: false,
      };
    }

    const foundIndex = session.attempts.findIndex(
      (attempt) => attempt.questionType === previewQuestionType,
    );
    if (foundIndex >= 0) {
      return {
        attempt: session.attempts[foundIndex] ?? null,
        fromSessionIndex: foundIndex,
        isFallback: false,
      };
    }

    return {
      attempt: createDevelopmentFallbackAttempt(previewQuestionType),
      fromSessionIndex: null,
      isFallback: true,
    };
  }, [session, previewQuestionType, defaultAttemptIndex]);

  const baseAttempt = React.useMemo<SessionAnswerAttempt | null>(() => {
    if (!previewSource.attempt) return null;
    if (!import.meta.env.DEV || !isTypingPreview) return previewSource.attempt;

    return {
      ...previewSource.attempt,
      distractors: undefined,
      correctAnswer: previewSource.attempt.word,
      hintPattern: previewSource.attempt.hintPattern || buildSimpleHint(previewSource.attempt.word),
    };
  }, [previewSource.attempt, isTypingPreview]);

  const checkedAttempt = React.useMemo<SessionAnswerAttempt | null>(() => {
    if (!import.meta.env.DEV || !baseAttempt) return null;

    if (previewMode === 'CORRECT') {
      return {
        ...baseAttempt,
        isCorrect: true,
        userAnswer: baseAttempt.correctAnswer,
        accuracyRate: baseAttempt.distractors ? undefined : 100,
        scoreAfter: Math.min(100, baseAttempt.scoreBefore + 6),
      };
    }

    if (previewMode === 'WRONG') {
      const wrongAnswer = baseAttempt.distractors
        ? selectedChoice && selectedChoice !== baseAttempt.correctAnswer
          ? selectedChoice
          : (baseAttempt.distractors.find((item) => item !== baseAttempt.correctAnswer) ??
            'wrong_answer')
        : typedAnswer.trim() || 'wrong_answer';

      return {
        ...baseAttempt,
        attemptNumber: 1,
        isCorrect: false,
        userAnswer: wrongAnswer,
        accuracyRate: baseAttempt.distractors ? undefined : 60,
        scoreAfter: Math.max(0, baseAttempt.scoreBefore - 5),
      };
    }

    return null;
  }, [baseAttempt, previewMode, selectedChoice, typedAnswer]);

  const activeAttempt = React.useMemo<SessionAnswerAttempt | null>(() => {
    if (checkedAttempt) return checkedAttempt;
    if (!baseAttempt) return null;

    if (import.meta.env.DEV && previewMode === 'RETRY_2') {
      return { ...baseAttempt, attemptNumber: 2 };
    }

    return baseAttempt;
  }, [baseAttempt, checkedAttempt, previewMode]);

  const shuffledOptions = React.useMemo(() => {
    if (!activeAttempt?.distractors) return [];
    return Array.from(new Set([activeAttempt.correctAnswer, ...activeAttempt.distractors])).sort(
      (a, b) => a.localeCompare(b),
    );
  }, [activeAttempt]);

  const handleSelectPreviewType = (type: QuestionType) => {
    setPreviewQuestionType(type);
    setSelectedChoice('');
    setTypedAnswer('');
  };

  const handleToggleTypingPreview = (enabled: boolean) => {
    setIsTypingPreview(enabled);
    setSelectedChoice('');
    setTypedAnswer('');
  };

  const handleResetPreview = () => {
    setPreviewQuestionType(null);
    setPreviewMode('DEFAULT');
    setIsTypingPreview(false);
    setSelectedChoice('');
    setTypedAnswer('');
  };

  const handleBackToList = () => {
    void navigate({ to: '/dashboard/session-study' });
  };

  const handleCheckAnswer = (event: React.FormEvent) => {
    event.preventDefault();
    if (!import.meta.env.DEV || !activeAttempt) return;

    const answer = activeAttempt.distractors ? selectedChoice : typedAnswer.trim();
    if (!answer) return;

    const isExactMatch =
      answer.toLowerCase().normalize('NFC') ===
      activeAttempt.correctAnswer.toLowerCase().normalize('NFC');
    setPreviewMode(isExactMatch ? 'CORRECT' : 'WRONG');
  };

  const handleNextQuestion = () => {
    /* empty - sẽ chuyển câu tiếp theo hoặc mở modal hoàn thành từ phản hồi API */
  };

  const handlePauseSession = () => {
    /* empty - khi nối API: await pauseSession() -> allowLeaveRef.current = true -> navigate */
  };

  const handleCancelSession = () => {
    /* empty - khi nối API: await cancelSession() -> allowLeaveRef.current = true -> navigate */
  };

  if (isPending) {
    return (
      <Card className="col-span-full mx-auto w-full max-w-3xl">
        <CardContent className="text-muted-foreground flex items-center justify-center py-16 text-sm">
          Đang tải phiên ôn tập...
        </CardContent>
      </Card>
    );
  }

  if (isError || !session) {
    return (
      <Card className="col-span-full mx-auto w-full max-w-3xl">
        <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <Layers className="text-muted-foreground mb-3 size-10" />
          <p className="text-foreground text-base font-medium">Không tìm thấy phiên ôn tập</p>
          <p className="text-muted-foreground mt-1 mb-4 text-sm">
            Phiên này có thể đã bị hủy hoặc đường dẫn không hợp lệ.
          </p>
          <Button variant="outline" onClick={handleBackToList}>
            <ArrowLeft className="mr-1.5 size-4" />
            Quay lại danh sách
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (session.status === 'COMPLETED') {
    return (
      <Card className="col-span-full mx-auto w-full max-w-3xl">
        <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <Trophy className="mb-3 size-10 text-amber-400" />
          <p className="text-foreground text-base font-medium">Phiên ôn tập này đã hoàn thành</p>
          <p className="text-muted-foreground mt-1 mb-4 text-sm">
            Bạn có thể quay lại trang danh sách để xem chi tiết kết quả hoặc tạo phiên mới.
          </p>
          <Button variant="outline" onClick={handleBackToList}>
            <ArrowLeft className="mr-1.5 size-4" />
            Quay lại danh sách
          </Button>
        </CardContent>
      </Card>
    );
  }

  const answeredCount = session.attempts.filter((attempt) => attempt.isCorrect !== null).length;
  const progressValue = Math.min(
    100,
    Math.round((answeredCount / Math.max(1, session.actualWordCount)) * 100),
  );

  return (
    <div className="col-span-full mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <Button size="sm" type="button" variant="ghost" onClick={handleBackToList}>
          <ArrowLeft className="mr-1.5 size-4" />
          Quay lại danh sách
        </Button>
      </div>

      {import.meta.env.DEV && (
        <Card className="border-dashed border-amber-500/40">
          <CardContent className="space-y-3 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-400">
                DEV Preview (tự ẩn khi build)
              </span>
              <Button size="sm" type="button" variant="ghost" onClick={handleResetPreview}>
                Đặt lại
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground mr-1 text-xs font-medium">Dạng câu:</span>
              {ALL_QUESTION_TYPES.map((type) => {
                const inSession = sessionQuestionTypes.has(type);
                return (
                  <Button
                    key={type}
                    size="sm"
                    type="button"
                    variant={activeAttempt?.questionType === type ? 'default' : 'outline'}
                    onClick={() => {
                      handleSelectPreviewType(type);
                    }}
                  >
                    {QUESTION_TYPE_LABEL[type]}
                    {!inSession && ' (mẫu)'}
                  </Button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground mr-1 text-xs font-medium">Trạng thái:</span>
              {(
                [
                  { value: 'DEFAULT', label: 'Chưa trả lời' },
                  { value: 'CORRECT', label: 'Đúng' },
                  { value: 'WRONG', label: 'Sai (báo Lượt 2)' },
                  { value: 'RETRY_2', label: 'Đang ở Lượt 2' },
                ] as const
              ).map((item) => (
                <Button
                  key={item.value}
                  size="sm"
                  type="button"
                  variant={previewMode === item.value ? 'secondary' : 'outline'}
                  onClick={() => {
                    setPreviewMode(item.value);
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground mr-1 text-xs font-medium">Kiểu & Modal:</span>
              <Button
                size="sm"
                type="button"
                variant={!isTypingPreview ? 'secondary' : 'outline'}
                onClick={() => {
                  handleToggleTypingPreview(false);
                }}
              >
                Trắc nghiệm
              </Button>
              <Button
                size="sm"
                type="button"
                variant={isTypingPreview ? 'secondary' : 'outline'}
                onClick={() => {
                  handleToggleTypingPreview(true);
                }}
              >
                Nhập tay (hintPattern)
              </Button>
              <Button
                size="sm"
                type="button"
                variant="outline"
                onClick={() => {
                  setIsFinishedDialogOpen(true);
                }}
              >
                Modal hoàn thành
              </Button>
              <Button
                size="sm"
                type="button"
                variant="outline"
                onClick={() => {
                  setIsCancelDialogOpen(true);
                }}
              >
                Modal hủy phiên
              </Button>
            </div>

            {activeAttempt && (
              <div className="bg-muted/40 text-muted-foreground rounded-md px-2.5 py-1.5 font-mono text-[11px] leading-relaxed">
                type={activeAttempt.questionType} | source=
                {previewSource.isFallback
                  ? 'fallback mẫu'
                  : `session[${previewSource.fromSessionIndex ?? 0}]`}{' '}
                | attempt={activeAttempt.attemptNumber} | audio=
                {String(Boolean(activeAttempt.isAudioPrompt))} | distractors=
                {activeAttempt.distractors?.length ?? 0} | score={activeAttempt.scoreBefore}→
                {activeAttempt.scoreAfter}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span>
                Câu {Math.min(answeredCount + (checkedAttempt ? 0 : 1), session.actualWordCount)} /{' '}
                {session.actualWordCount}
              </span>
              {activeAttempt?.attemptNumber === 2 && (
                <Badge
                  className="border-amber-500/30 bg-amber-500/10 text-amber-400"
                  variant="outline"
                >
                  Lượt 2 • Câu hỏi lại
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" type="button" variant="outline" onClick={handlePauseSession}>
                <Pause className="mr-1.5 size-4" />
                Tạm dừng
              </Button>
              <Button
                size="sm"
                type="button"
                variant="destructive"
                onClick={() => {
                  setIsCancelDialogOpen(true);
                }}
              >
                <XCircle className="mr-1.5 size-4" />
                Hủy
              </Button>
            </div>
          </div>

          <Progress value={progressValue} />
        </CardContent>
      </Card>

      {activeAttempt && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{QUESTION_TYPE_LABEL[activeAttempt.questionType]}</Badge>
              <span className="text-muted-foreground text-xs">
                Điểm trước câu hỏi: {activeAttempt.scoreBefore}
              </span>
            </div>
            <CardTitle className="pt-2 text-lg leading-snug sm:text-xl">
              {activeAttempt.prompt}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {activeAttempt.isAudioPrompt && (
              <Button
                size="sm"
                type="button"
                variant="outline"
                onClick={() => {
                  speakText(activeAttempt.word, 'en-US');
                }}
              >
                <Volume2 className="mr-1.5 size-4" />
                Nghe phát âm từ vựng
              </Button>
            )}

            <form className="space-y-4" onSubmit={handleCheckAnswer}>
              {activeAttempt.distractors ? (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {shuffledOptions.map((option) => {
                    const isPicked = selectedChoice === option;
                    const isRightAnswer =
                      checkedAttempt !== null && option === checkedAttempt.correctAnswer;
                    const isWrongPicked =
                      checkedAttempt !== null &&
                      !checkedAttempt.isCorrect &&
                      option === checkedAttempt.userAnswer;

                    return (
                      <button
                        key={option}
                        disabled={Boolean(checkedAttempt)}
                        type="button"
                        className={cn(
                          'border-border flex items-center justify-between rounded-lg border p-3.5 text-left text-sm font-medium transition-colors',
                          !checkedAttempt && isPicked && 'border-primary bg-primary/10',
                          !checkedAttempt && !isPicked && 'hover:bg-accent/50',
                          isRightAnswer && 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
                          isWrongPicked && 'border-destructive bg-destructive/15 text-red-300',
                        )}
                        onClick={() => {
                          setSelectedChoice(option);
                        }}
                      >
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  {activeAttempt.hintPattern && (
                    <div className="border-border bg-muted/40 rounded-lg border px-4 py-3 text-center font-mono text-lg tracking-widest">
                      {activeAttempt.hintPattern}
                    </div>
                  )}
                  <Input
                    autoFocus
                    disabled={Boolean(checkedAttempt)}
                    placeholder="Nhập đáp án tiếng Anh của bạn..."
                    value={typedAnswer}
                    onChange={(event) => {
                      setTypedAnswer(event.target.value);
                    }}
                  />
                </div>
              )}

              {checkedAttempt ? (
                <div
                  className={cn(
                    'space-y-2 rounded-lg border p-4 text-sm',
                    checkedAttempt.isCorrect
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-destructive/40 bg-destructive/10 text-red-300',
                  )}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>
                      {checkedAttempt.isCorrect ? 'Chính xác!' : 'Chưa chính xác!'}
                      {typeof checkedAttempt.accuracyRate === 'number' &&
                        ` (Tỷ lệ đúng: ${checkedAttempt.accuracyRate}%)`}
                    </span>
                    <span className="text-xs">
                      Điểm P: {checkedAttempt.scoreBefore} → {checkedAttempt.scoreAfter}
                    </span>
                  </div>

                  <p className="text-foreground text-xs sm:text-sm">
                    Đáp án chính xác: <strong>{checkedAttempt.correctAnswer}</strong>
                  </p>
                  <div className="pt-2">
                    <Button className="w-full sm:w-auto" type="button" onClick={handleNextQuestion}>
                      <span>Tiếp tục</span>
                      <ArrowRight className="ml-1.5 size-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  className="w-full sm:w-auto"
                  type="submit"
                  disabled={
                    activeAttempt.distractors ? !selectedChoice : typedAnswer.trim().length === 0
                  }
                >
                  Kiểm tra
                </Button>
              )}
            </form>
          </CardContent>
        </Card>
      )}

      <CancelSessionAlertDialog
        open={isCancelDialogOpen}
        onConfirm={handleCancelSession}
        onOpenChange={setIsCancelDialogOpen}
      />

      <LeaveSessionAlertDialog
        open={blocker.status === 'blocked'}
        onLeave={() => {
          if (blocker.status === 'blocked') blocker.proceed();
        }}
        onStay={() => {
          if (blocker.status === 'blocked') blocker.reset();
        }}
      />

      <AlertDialog open={isFinishedDialogOpen} onOpenChange={setIsFinishedDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trophy className="size-5 text-amber-400" />
              <span>Bạn đã hoàn thành ôn tập</span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              Chúc mừng bạn đã hoàn thành toàn bộ {session.actualWordCount} lượt câu hỏi trong phiên
              ôn tập này.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleBackToList}>Kết thúc</AlertDialogCancel>
            <AlertDialogAction onClick={handleBackToList}>Xem kết quả</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default SessionStudyReview;
