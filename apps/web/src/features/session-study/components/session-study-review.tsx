import * as React from 'react';
import { useBlocker, useNavigate } from '@tanstack/react-router';
import {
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
import { usePauseStudySession } from '../hooks/use-pause-study-session';
import { useCancelStudySession } from '../hooks/use-cancel-study-session';
import { useSubmitAnswerQuestion } from '../hooks/use-submit-answer-question';
import { DEFAULT_USE_FAKE_API } from '@/utilities';

interface SessionStudyReviewProps {
  sessionId: string;
}

function SessionStudyReview({ sessionId }: SessionStudyReviewProps) {
  const navigate = useNavigate();
  const { data: session, isPending, isError } = useGetStudySessionDetail({ sessionId });

  const allowLeaveRef = React.useRef(false);
  const isLeavingRef = React.useRef(false);
  const isReviewInProgress = (session?.status as SessionStatus) === 'IN_PROGRESS';

  const blocker = useBlocker({
    shouldBlockFn: () => !allowLeaveRef.current && isReviewInProgress,
    enableBeforeUnload: () => !allowLeaveRef.current && isReviewInProgress,
    withResolver: true,
  });

  const [selectedChoice, setSelectedChoice] = React.useState('');
  const [typedAnswer, setTypedAnswer] = React.useState('');
  const [isCancelDialogOpen, setIsCancelDialogOpen] = React.useState(false);

  const [completedAttemptIds, setCompletedAttemptIds] = React.useState<Array<string>>([]);
  const [checkedAttempt, setCheckedAttempt] = React.useState<SessionAnswerAttempt | null>(null);
  const [isCheckingAnswer, setIsCheckingAnswer] = React.useState(false);

  const { mutateAsync: pauseStudySession } = usePauseStudySession();
  const { mutateAsync: cancelStudySession } = useCancelStudySession();
  const { mutateAsync: submitAnswerQuestion } = useSubmitAnswerQuestion();

  React.useEffect(() => {
    allowLeaveRef.current = false;
    isLeavingRef.current = false;
    setCompletedAttemptIds([]);
    setCheckedAttempt(null);
    setIsCheckingAnswer(false);
    setSelectedChoice('');
    setTypedAnswer('');
  }, [sessionId]);

  React.useEffect(() => {
    if (DEFAULT_USE_FAKE_API || !isReviewInProgress) return;

    const targetSessionId = session?.sessionId ?? sessionId;
    if (!targetSessionId) return;

    let hasSentPause = false;

    const handleLeaveSite = () => {
      if (allowLeaveRef.current || hasSentPause) return;
      hasSentPause = true;
      void pauseStudySession({ sessionId: targetSessionId }).catch(() => {
        // Nếu pause thất bại thì không làm gì cả, người dùng vẫn rời khỏi trang
      });
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        hasSentPause = false;
      }
    };

    window.addEventListener('pagehide', handleLeaveSite);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      window.removeEventListener('pagehide', handleLeaveSite);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [isReviewInProgress, pauseStudySession, session?.sessionId, sessionId]);

  const attempts = React.useMemo(() => session?.attempts ?? [], [session]);

  const nextUnansweredAttempt = React.useMemo(
    () =>
      attempts.find(
        (attempt) =>
          attempt.userAnswer == null && !(attempt.id && completedAttemptIds.includes(attempt.id)),
      ) ?? null,
    [attempts, completedAttemptIds],
  );

  const activeAttempt: SessionAnswerAttempt | null = checkedAttempt
    ? { ...nextUnansweredAttempt, ...checkedAttempt }
    : nextUnansweredAttempt;

  const hasOptions = Boolean(activeAttempt?.distractors && activeAttempt.distractors.length > 0);

  const options = hasOptions
    ? Array.from(new Set([activeAttempt?.correctAnswer, ...(activeAttempt?.distractors ?? [])]))
        .filter((option): option is string => Boolean(option))
        .sort((a, b) => a.localeCompare(b))
    : [];

  const handleBackToList = () => {
    void navigate({ to: '/dashboard/session-study' });
  };

  const handleCheckAnswer = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeAttempt || isCheckingAnswer || checkedAttempt) return;

    const answer = hasOptions ? selectedChoice : typedAnswer.trim();
    if (!answer) return;

    setIsCheckingAnswer(true);
    try {
      const result = await submitAnswerQuestion({
        attemptId: activeAttempt.id ?? '',
        userAnswer: answer,
        sessionId: sessionId,
      });
      setCheckedAttempt(result.data ?? null);
    } finally {
      setIsCheckingAnswer(false);
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;

    const finishedId = checkedAttempt?.id ?? activeAttempt?.id;
    const nextCompletedIds = finishedId
      ? Array.from(new Set([...completedAttemptIds, finishedId]))
      : completedAttemptIds;

    setCompletedAttemptIds(nextCompletedIds);
    setSelectedChoice('');
    setTypedAnswer('');
    setCheckedAttempt(null);
  };

  const handlePauseSession = () => {
    if (!session) return;
    void pauseStudySession(
      { sessionId: session.sessionId ?? '' },
      {
        onSuccess: () => {
          allowLeaveRef.current = true;
          void navigate({ to: '/dashboard/session-study' });
        },
      },
    ).catch(() => {
      // Giữ người dùng ở lại trang nếu pause thất bại
    });
  };

  const handleCancelSession = () => {
    if (!session) return;
    void cancelStudySession(
      { sessionId: session.sessionId ?? '' },
      {
        onSuccess: () => {
          allowLeaveRef.current = true;
          void navigate({ to: '/dashboard/session-study' });
        },
      },
    ).catch(() => {
      // Giữ người dùng ở lại trang nếu hủy thất bại
    });
  };

  const handleViewResult = () => {
    allowLeaveRef.current = true;
    void navigate({
      to: '/dashboard/session-study/$id/result',
      params: { id: sessionId },
    });
  };

  const handleLeaveSession = React.useCallback(() => {
    if (blocker.status !== 'blocked' || isLeavingRef.current) return;

    if (DEFAULT_USE_FAKE_API) {
      allowLeaveRef.current = true;
      blocker.proceed?.();
      return;
    }

    const targetSessionId = session?.sessionId ?? sessionId;
    if (!targetSessionId) {
      allowLeaveRef.current = true;
      blocker.proceed?.();
      return;
    }

    isLeavingRef.current = true;
    void pauseStudySession({ sessionId: targetSessionId })
      .then(() => {
        allowLeaveRef.current = true;
        blocker.proceed?.();
      })
      .catch(() => {
        // Pause thất bại thì giữ người dùng ở lại trang
      })
      .finally(() => {
        isLeavingRef.current = false;
      });
  }, [blocker, pauseStudySession, session?.sessionId, sessionId]);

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
            Bạn có thể xem chi tiết kết quả hoặc quay lại trang danh sách để tạo phiên mới.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" onClick={handleBackToList}>
              <ArrowLeft className="mr-1.5 size-4" />
              Quay lại danh sách
            </Button>
            <Button onClick={handleViewResult}>
              <Trophy className="mr-1.5 size-4" />
              Xem kết quả
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const answeredCount = attempts.filter(
    (attempt) =>
      attempt.isCorrect != null || (attempt.id && completedAttemptIds.includes(attempt.id)),
  ).length;

  const progressValue = Math.min(
    100,
    Math.round((answeredCount / Math.max(1, session.actualWordCount ?? 0)) * 100),
  );

  return (
    <div className="col-span-full mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <Button size="sm" type="button" variant="ghost" onClick={handleBackToList}>
          <ArrowLeft className="mr-1.5 size-4" />
          Quay lại danh sách
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span>
                Câu{' '}
                {Math.min(answeredCount + (checkedAttempt ? 0 : 1), session.actualWordCount ?? 0)} /{' '}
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
        <Card key={activeAttempt.id}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">
                {QUESTION_TYPE_LABEL[activeAttempt.questionType as QuestionType]}
              </Badge>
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
                  activeAttempt.word && speakText(activeAttempt.word, 'en-US');
                }}
              >
                <Volume2 className="mr-1.5 size-4" />
                Nghe phát âm từ vựng
              </Button>
            )}

            <form className="space-y-4" onSubmit={handleCheckAnswer}>
              {hasOptions ? (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {options.map((option) => {
                    const isPicked = selectedChoice === option;
                    const isRightAnswer =
                      checkedAttempt !== null && option === checkedAttempt.correctAnswer;
                    const isWrongPicked =
                      checkedAttempt !== null &&
                      !checkedAttempt.isCorrect &&
                      option === checkedAttempt.userAnswer;

                    return (
                      <Button
                        key={option}
                        disabled={Boolean(checkedAttempt) || isCheckingAnswer}
                        type="button"
                        variant="outline"
                        className={cn(
                          'h-auto min-h-12 w-full justify-start p-3.5 text-left text-sm font-medium whitespace-normal transition-colors disabled:opacity-100',
                          !checkedAttempt &&
                            isPicked &&
                            'border-primary bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary dark:border-primary dark:bg-primary/10 dark:hover:bg-primary/15',
                          checkedAttempt && !isRightAnswer && !isWrongPicked && 'opacity-50',
                          isRightAnswer &&
                            'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300',
                          isWrongPicked &&
                            'border-destructive bg-destructive/15 text-destructive dark:border-destructive dark:bg-destructive/15 dark:text-red-300',
                        )}
                        onClick={() => {
                          setSelectedChoice(option);
                        }}
                      >
                        {option}
                      </Button>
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
                    disabled={Boolean(checkedAttempt) || isCheckingAnswer}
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
                        ` (Tỷ lệ đúng: ${checkedAttempt.accuracyRate * 100}%)`}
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
                    isCheckingAnswer ||
                    (hasOptions ? !selectedChoice : typedAnswer.trim().length === 0)
                  }
                >
                  {isCheckingAnswer ? 'Đang kiểm tra...' : 'Kiểm tra'}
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
        onLeave={handleLeaveSession}
        onStay={() => {
          if (blocker.status === 'blocked') blocker.reset();
        }}
      />

      {/* <AlertDialog open={isFinishedDialogOpen} onOpenChange={setIsFinishedDialogOpen}>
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
            <AlertDialogAction
              onClick={() => {
                allowLeaveRef.current = true;
                void navigate({
                  to: '/dashboard/session-study/$id/result',
                  params: { id: sessionId },
                });
              }}
            >
              Xem kết quả
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog> */}
    </div>
  );
}

export default SessionStudyReview;
