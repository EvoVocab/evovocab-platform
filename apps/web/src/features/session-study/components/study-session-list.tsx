import * as React from 'react';
import { Badge, Button, Card, CardContent, Progress, cn } from '@evovocab/ui';
import { Calendar, Clock, Eye, Layers, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { SessionStatus, StudySessionItem } from '../type';
import { useGetStudySessions, type Filter } from '../hooks/use-get-study-sessions';
import { SESSION_STATUS_BADGE, formatDateTime } from '../utilities';
import { SESSION_STATUS_LABEL } from '../__mock__/session-study-mock';

interface StudySessionListProps {
  filter: Filter;
  onResetFilter: () => void;
  onCreate: () => void;
  onContinue: (session: StudySessionItem) => void;
  onSelect: (session: StudySessionItem) => void;
}

export function StudySessionList({
  filter,
  onResetFilter,
  onCreate,
  onContinue,
  onSelect,
}: StudySessionListProps) {
  const { data, isPending, isError, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useGetStudySessions({ filter });

  const sessions = React.useMemo<Array<StudySessionItem>>(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const total = data?.pages[0]?.total ?? 0;

  if (isPending) {
    return (
      <Card>
        <CardContent className="text-muted-foreground flex items-center justify-center py-14 text-sm">
          Đang tải danh sách phiên ôn tập...
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <p className="text-foreground text-base font-medium">
            Không thể tải danh sách phiên ôn tập
          </p>
          <p className="text-muted-foreground mt-1 mb-4 text-sm">
            Vui lòng thử đặt lại bộ lọc hoặc tải lại trang.
          </p>
          <Button variant="outline" onClick={onResetFilter}>
            <RotateCcw className="mr-1.5 size-4" />
            Đặt lại bộ lọc
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className={cn(
        'space-y-3 transition-opacity',
        isFetching && !isFetchingNextPage && 'opacity-70',
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          Tổng số phiên tìm được: <strong className="text-foreground">{total}</strong> phiên
        </p>
      </div>

      {sessions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <Layers className="text-muted-foreground mb-3 size-10" />
            <p className="text-foreground text-base font-medium">
              Không tìm thấy phiên ôn tập phù hợp
            </p>
            <p className="text-muted-foreground mt-1 mb-4 max-w-md text-sm">
              Thử thay đổi bộ lọc ngày/trạng thái hoặc bắt đầu một phiên ôn tập mới ngay bây giờ.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button variant="outline" onClick={onResetFilter}>
                <RotateCcw className="mr-1.5 size-4" />
                Đặt lại bộ lọc
              </Button>
              <Button onClick={onCreate}>
                <Sparkles className="mr-1.5 size-4" />
                Tạo phiên ôn tập
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const status: SessionStatus = (session.status as SessionStatus) ?? 'COMPLETED';

            const isInProgress = status === 'IN_PROGRESS';
            const progressPercent = Math.min(
              100,
              Math.round(
                ((session.completedWordCount ?? 0) / Math.max(1, session.targetWordCount ?? 1)) *
                  100,
              ),
            );

            return (
              <Card key={session.sessionId} className="hover:border-border/80 transition-colors">
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        className={cn('border font-medium', SESSION_STATUS_BADGE[status])}
                        variant="outline"
                      >
                        {SESSION_STATUS_LABEL[status]}
                      </Badge>
                      <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                        <Calendar className="size-3.5 shrink-0" />
                        Tạo lúc: {formatDateTime(session.createdAt ?? '')}
                      </span>
                    </div>

                    <div className="max-w-md space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Tiến độ hoàn thành chuỗi ôn</span>
                        <span className="font-medium">
                          {session.completedWordCount} / {session.targetWordCount} từ (
                          {progressPercent}%)
                        </span>
                      </div>
                      <Progress value={progressPercent} />
                    </div>

                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <Clock className="size-3.5 shrink-0" />
                      {isInProgress ? (
                        <span>
                          Tạm dừng lần cuối:{' '}
                          <strong className="text-foreground font-medium">
                            {formatDateTime(session.pausedAt ?? '')}
                          </strong>
                        </span>
                      ) : (
                        <span>
                          Hoàn thành lúc:{' '}
                          <strong className="text-foreground font-medium">
                            {formatDateTime(session.completedAt ?? '')}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end">
                    {isInProgress ? (
                      <Button
                        className="w-full gap-1.5 sm:w-auto"
                        onClick={() => {
                          onContinue(session);
                        }}
                      >
                        <Play className="size-4" />
                        <span>Tiếp tục</span>
                      </Button>
                    ) : (
                      <Button
                        className="w-full gap-1.5 sm:w-auto"
                        variant="outline"
                        onClick={() => {
                          onSelect(session);
                        }}
                      >
                        <Eye className="size-4" />
                        <span>Xem chi tiết</span>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {hasNextPage && (
        <div className="flex justify-center pt-2">
          <Button
            disabled={isFetchingNextPage}
            variant="outline"
            onClick={() => {
              void fetchNextPage();
            }}
          >
            {isFetchingNextPage ? 'Đang tải thêm...' : 'Tải thêm phiên ôn tập'}
          </Button>
        </div>
      )}
    </div>
  );
}
