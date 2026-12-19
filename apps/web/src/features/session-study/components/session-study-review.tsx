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
import type { SessionAnswerAttempt, SessionStatus } from '@/features/session-study/type';
import { useGetStudySessionDetail } from '@/features/session-study/hooks/use-get-study-session-detail';
import { CancelSessionAlertDialog } from '@/features/session-study/components/alert-dialog/cancel-session-alert-dialog';
import { LeaveSessionAlertDialog } from '@/features/session-study/components/alert-dialog/leave-session-alert-dialog';
import { QUESTION_TYPE_LABEL } from '../__mock__/session-study-mock';
import { speakText } from '@/features/vocab/utilities';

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

  const [currentAttemptIndex, setCurrentAttemptIndex] = React.useState<number | null>(null);
  const [checkedAttempt, setCheckedAttempt] = React.useState<SessionAnswerAttempt | null>(null);
  const [isCheckingAnswer, setIsCheckingAnswer] = React.useState(false);

  React.useEffect(() => {
    setCurrentAttemptIndex(null);
    setCheckedAttempt(null);
    setIsCheckingAnswer(false);
    setSelectedChoice('');
    setTypedAnswer('');
  }, [sessionId]);

  const defaultAttemptIndex = React.useMemo(() => {
    const index = session?.attempts.findIndex((attempt) => attempt.userAnswer === null) ?? -1;
    return index >= 0 ? index : 0;
  }, [session]);

  const resolvedAttemptIndex = currentAttemptIndex ?? defaultAttemptIndex;
  const activeAttempt = checkedAttempt ?? session?.attempts[resolvedAttemptIndex] ?? null;

  const shuffledOptions = React.useMemo(() => {
    if (!activeAttempt?.distractors) return [];
    return Array.from(new Set([activeAttempt.correctAnswer, ...activeAttempt.distractors])).sort(
      (a, b) => a.localeCompare(b),
    );
  }, [activeAttempt]);

  const handleBackToList = () => {
    void navigate({ to: '/dashboard/session-study' });
  };

  const handleCheckAnswer = (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeAttempt || isCheckingAnswer || checkedAttempt) return;

    const answer = activeAttempt.distractors ? selectedChoice : typedAnswer.trim();
    if (!answer) return;

    setIsCheckingAnswer(true);
    try {
      // TODO: Gửi request kiểm tra đáp án lên backend
      // const result = await checkAnswerMutation.mutateAsync({
      //   sessionId,
      //   attemptId: activeAttempt.id,
      //   userAnswer: answer,
      // });
      // setCheckedAttempt(result);
    } finally {
      setIsCheckingAnswer(false);
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;

    const nextIndex = resolvedAttemptIndex + 1;

    setSelectedChoice('');
    setTypedAnswer('');
    setCheckedAttempt(null);

    if (nextIndex < session.attempts.length) {
      setCurrentAttemptIndex(nextIndex);
    } else {
      setIsFinishedDialogOpen(true);
    }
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
                        disabled={Boolean(checkedAttempt) || isCheckingAnswer}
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
                    isCheckingAnswer ||
                    (activeAttempt.distractors ? !selectedChoice : typedAnswer.trim().length === 0)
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
      </AlertDialog>
    </div>
  );
}

export default SessionStudyReview;
