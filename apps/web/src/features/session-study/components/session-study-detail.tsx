import * as React from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
  cn,
} from '@evovocab/ui';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Play,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { SessionAnswerAttempt } from '@/features/session-study/type';
import { useGetStudySessionDetail } from '@/features/session-study/hooks/use-get-study-session-detail';
import {
  QUESTION_TYPE_LABEL,
  SESSION_STATUS_LABEL,
} from '@/features/session-study/__mock__/session-study-mock';
import { SESSION_STATUS_BADGE, formatDateTime } from '@/features/session-study/utilities';

type AttemptFilter = 'ALL' | 'CORRECT' | 'WRONG' | 'RETRY';

function formatDuration(startIso: string | null, endIso: string | null): string {
  if (!startIso || !endIso) return '—';
  const diffSeconds = Math.max(
    0,
    Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 1000),
  );
  const minutes = Math.floor(diffSeconds / 60);
  const seconds = diffSeconds % 60;
  if (minutes === 0) return `${seconds} giây`;
  return `${minutes} phút ${seconds} giây`;
}

function sortAttemptsByTime(attempts: Array<SessionAnswerAttempt>): Array<SessionAnswerAttempt> {
  return [...attempts].sort((a, b) => {
    if (!a.answeredAt && !b.answeredAt) return 0;
    if (!a.answeredAt) return 1;
    if (!b.answeredAt) return -1;
    return a.answeredAt.localeCompare(b.answeredAt);
  });
}

interface SessionStudyDetailProps {
  sessionId: string;
}

function SessionStudyDetail({ sessionId }: SessionStudyDetailProps) {
  const navigate = useNavigate();
  const { data: session, isPending, isError } = useGetStudySessionDetail({ sessionId });

  const [attemptFilter, setAttemptFilter] = React.useState<AttemptFilter>('ALL');

  const handleBackToList = () => {
    void navigate({ to: '/dashboard/session-study' });
  };

  const handleContinueSession = () => {
    void navigate({
      to: '/dashboard/session-study/$id',
      params: { id: sessionId },
    });
  };

  const sortedAttempts = React.useMemo(
    () => (session ? sortAttemptsByTime(session.attempts) : []),
    [session],
  );

  const summary = React.useMemo(() => {
    const answered = sortedAttempts.filter((item) => item.isCorrect !== null);
    const correctCount = answered.filter((item) => item.isCorrect === true).length;
    const wrongCount = answered.filter((item) => item.isCorrect === false).length;
    const retryCount = sortedAttempts.filter((item) => item.attemptNumber === 2).length;
    const accuracyPercent =
      answered.length > 0 ? Math.round((correctCount / answered.length) * 100) : 0;

    return {
      totalAttempts: sortedAttempts.length,
      answeredCount: answered.length,
      correctCount,
      wrongCount,
      retryCount,
      accuracyPercent,
    };
  }, [sortedAttempts]);

  const filteredAttempts = React.useMemo(() => {
    switch (attemptFilter) {
      case 'CORRECT':
        return sortedAttempts.filter((item) => item.isCorrect === true);
      case 'WRONG':
        return sortedAttempts.filter((item) => item.isCorrect === false);
      case 'RETRY':
        return sortedAttempts.filter((item) => item.attemptNumber === 2);
      case 'ALL':
        return sortedAttempts;
    }
  }, [sortedAttempts, attemptFilter]);

  if (isPending) {
    return (
      <Card className="col-span-full">
        <CardContent className="text-muted-foreground flex items-center justify-center py-16 text-sm">
          Đang tải kết quả phiên ôn tập...
        </CardContent>
      </Card>
    );
  }

  if (isError || !session) {
    return (
      <Card className="col-span-full">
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

  const isInProgress = session.status === 'IN_PROGRESS';

  const filterTabs: Array<{ value: AttemptFilter; label: string; count: number }> = [
    { value: 'ALL', label: 'Tất cả', count: summary.totalAttempts },
    { value: 'CORRECT', label: 'Đúng', count: summary.correctCount },
    { value: 'WRONG', label: 'Sai', count: summary.wrongCount },
    { value: 'RETRY', label: 'Lượt 2', count: summary.retryCount },
  ];

  return (
    <>
      <section className="col-span-full space-y-3">
        <div>
          <Button size="sm" type="button" variant="ghost" onClick={handleBackToList}>
            <ArrowLeft className="mr-1.5 size-4" />
            Quay lại danh sách
          </Button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-foreground text-2xl font-semibold tracking-tight">
                Chi tiết phiên ôn tập
              </h1>
              <Badge
                className={cn('border font-medium', SESSION_STATUS_BADGE[session.status])}
                variant="outline"
              >
                {SESSION_STATUS_LABEL[session.status]}
              </Badge>
            </div>
            <p className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 shrink-0" />
                Tạo lúc: {formatDateTime(session.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 shrink-0" />
                {isInProgress
                  ? `Tạm dừng: ${formatDateTime(session.pausedAt)}`
                  : `Hoàn thành: ${formatDateTime(session.completedAt)}`}
              </span>
            </p>
          </div>

          {isInProgress && (
            <Button className="shrink-0 gap-1.5" onClick={handleContinueSession}>
              <Play className="size-4" />
              <span>Tiếp tục ôn tập</span>
            </Button>
          )}
        </div>
      </section>

      <section
        aria-label="Thống kê phiên ôn tập"
        className="col-span-full grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground flex items-center gap-1.5 text-sm font-medium">
              <Target className="size-4" />
              Tỷ lệ chính xác
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-foreground text-3xl font-bold tracking-tight">
              {summary.accuracyPercent}%
            </div>
            <Progress value={summary.accuracyPercent} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground flex items-center gap-1.5 text-sm font-medium">
              <CheckCircle2 className="size-4" />
              Đúng / Sai
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="flex items-baseline gap-2 text-3xl font-bold tracking-tight">
              <span className="text-emerald-400">{summary.correctCount}</span>
              <span className="text-muted-foreground text-lg font-normal">/</span>
              <span className="text-red-400">{summary.wrongCount}</span>
            </div>
            <p className="text-muted-foreground text-xs">
              Trên {summary.answeredCount} lượt đã trả lời
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground flex items-center gap-1.5 text-sm font-medium">
              <Trophy className="size-4" />
              Tiến độ hoàn thành
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-foreground text-3xl font-bold tracking-tight">
              {session.completedWordCount}/{session.targetWordCount}
            </div>
            <p className="text-muted-foreground text-xs">
              Thực tế {session.actualWordCount} lượt ({summary.retryCount} lượt hỏi lại)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground flex items-center gap-1.5 text-sm font-medium">
              <Clock className="size-4" />
              Thời lượng
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              {isInProgress ? 'Đang làm' : formatDuration(session.createdAt, session.completedAt)}
            </div>
            <p className="text-muted-foreground text-xs">
              Cập nhật: {formatDateTime(session.updatedAt)}
            </p>
          </CardContent>
        </Card>
      </section>

      <section aria-label="Danh sách lượt trả lời" className="col-span-full space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-foreground text-base font-semibold">
            Lịch sử trả lời ({filteredAttempts.length})
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            {filterTabs.map((tab) => (
              <Button
                key={tab.value}
                size="sm"
                type="button"
                variant={attemptFilter === tab.value ? 'default' : 'outline'}
                onClick={() => {
                  setAttemptFilter(tab.value);
                }}
              >
                {tab.label} ({tab.count})
              </Button>
            ))}
          </div>
        </div>

        {filteredAttempts.length === 0 ? (
          <Card>
            <CardContent className="text-muted-foreground py-12 text-center text-sm">
              Không có lượt trả lời nào khớp bộ lọc đã chọn.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredAttempts.map((item, index) => {
              const scoreDelta = item.scoreAfter - item.scoreBefore;

              return (
                <Card key={item.id}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-muted-foreground text-xs font-medium">
                          #{index + 1}
                        </span>
                        <span className="text-base font-semibold">{item.word}</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            item.attemptNumber === 2 &&
                              'border-amber-500/30 bg-amber-500/10 text-amber-400',
                          )}
                        >
                          Lượt {item.attemptNumber}
                        </Badge>
                        <Badge variant="secondary">{QUESTION_TYPE_LABEL[item.questionType]}</Badge>
                      </div>

                      {item.isCorrect === null ? (
                        <Badge
                          className="border-zinc-500/30 bg-zinc-500/10 text-zinc-400"
                          variant="outline"
                        >
                          Chưa trả lời
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className={cn(
                            'border',
                            item.isCorrect
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                              : 'border-destructive/30 bg-destructive/10 text-red-400',
                          )}
                        >
                          {item.isCorrect ? (
                            <CheckCircle2 className="mr-1 size-3" />
                          ) : (
                            <XCircle className="mr-1 size-3" />
                          )}
                          {item.isCorrect ? 'Đúng' : 'Sai'}
                          {typeof item.accuracyRate === 'number' && ` (${item.accuracyRate}%)`}
                        </Badge>
                      )}
                    </div>

                    <p className="text-muted-foreground text-sm">
                      Đề bài: <span className="text-foreground">{item.prompt}</span>
                    </p>

                    {item.distractors && item.distractors.length > 0 && (
                      <div className="text-muted-foreground text-xs">
                        Đáp án gây nhiễu:{' '}
                        <span className="text-foreground/80">{item.distractors.join(' • ')}</span>
                      </div>
                    )}

                    <div className="bg-muted/40 grid grid-cols-1 gap-2 rounded-md p-3 text-xs sm:grid-cols-2 sm:text-sm">
                      <div>
                        <span className="text-muted-foreground">Bạn đã chọn/nhập: </span>
                        <strong
                          className={cn(
                            item.isCorrect === null
                              ? 'text-muted-foreground'
                              : item.isCorrect
                                ? 'text-emerald-400'
                                : 'text-red-400',
                          )}
                        >
                          {item.userAnswer ?? '—'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Đáp án chính xác: </span>
                        <strong className="text-foreground">{item.correctAnswer}</strong>
                      </div>
                    </div>

                    <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span>
                        Điểm P: {item.scoreBefore} →{' '}
                        <strong className="text-foreground">{item.scoreAfter}</strong>
                        {scoreDelta !== 0 && (
                          <span
                            className={cn(
                              'ml-1 font-medium',
                              scoreDelta > 0 ? 'text-emerald-400' : 'text-red-400',
                            )}
                          >
                            ({scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta})
                          </span>
                        )}
                      </span>
                      <span>Trả lời lúc: {formatDateTime(item.answeredAt)}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

export default SessionStudyDetail;
