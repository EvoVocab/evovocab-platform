import {
  Badge,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  cn,
} from '@evovocab/ui';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { StudySessionItem } from '../../type';
import { SESSION_STATUS_BADGE, formatDateTime } from '../../utilities';
import { QUESTION_TYPE_LABEL, SESSION_STATUS_LABEL } from '../../__mock__/session-study-mock';

interface StudySessionDetailSheetProps {
  session: StudySessionItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StudySessionDetailSheet({
  session,
  open,
  onOpenChange,
}: StudySessionDetailSheetProps) {
  if (!session) return null;

  const sortedAttempts = [...session.attempts].sort((a, b) =>
    (a.answeredAt ?? '').localeCompare(b.answeredAt ?? ''),
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="flex w-full max-w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl lg:max-w-2xl"
        side="right"
      >
        <SheetHeader className="border-border shrink-0 border-b px-4 py-4 pr-12 text-left sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <SheetTitle className="text-xl">Chi tiết phiên ôn tập</SheetTitle>
            <Badge className={cn('border', SESSION_STATUS_BADGE[session.status])} variant="outline">
              {SESSION_STATUS_LABEL[session.status]}
            </Badge>
          </div>
          <SheetDescription>
            Thống kê thông tin chung và lịch sử từng lượt trả lời của phiên học.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
          <div className="border-border grid grid-cols-1 gap-3 rounded-lg border p-3.5 sm:grid-cols-3">
            <div>
              <div className="text-muted-foreground text-xs">Thời điểm tạo</div>
              <div className="mt-0.5 text-xs font-medium sm:text-sm">
                {formatDateTime(session.createdAt)}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Tổng số lượt trả lời</div>
              <div className="mt-0.5 text-sm font-semibold">{session.actualWordCount} lượt</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Thời điểm hoàn thành</div>
              <div className="mt-0.5 text-xs font-medium sm:text-sm">
                {formatDateTime(session.completedAt)}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-foreground text-sm font-semibold">
              Danh sách lượt trả lời ({sortedAttempts.length})
            </h4>

            <div className="space-y-3">
              {sortedAttempts.map((item) => (
                <div key={item.id} className="border-border space-y-2.5 rounded-lg border p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold">{item.word}</span>
                      <Badge variant="outline">Lượt {item.attemptNumber}</Badge>
                      <Badge variant="secondary">{QUESTION_TYPE_LABEL[item.questionType]}</Badge>
                    </div>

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
                  </div>

                  <p className="text-muted-foreground text-xs sm:text-sm">
                    Đề bài: <span className="text-foreground">{item.prompt}</span>
                  </p>

                  {item.distractors && item.distractors.length > 0 && (
                    <div className="text-muted-foreground text-xs">
                      Đáp án gây nhiễu:{' '}
                      <span className="text-foreground/80">{item.distractors.join(' • ')}</span>
                    </div>
                  )}

                  <div className="bg-muted/40 grid grid-cols-1 gap-2 rounded-md p-2.5 text-xs sm:grid-cols-2">
                    <div>
                      <span className="text-muted-foreground">Bạn đã chọn/nhập: </span>
                      <strong className={cn(item.isCorrect ? 'text-emerald-400' : 'text-red-400')}>
                        {item.userAnswer ?? '—'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Đáp án chính xác: </span>
                      <strong className="text-foreground">{item.correctAnswer}</strong>
                    </div>
                  </div>

                  <div className="text-muted-foreground text-right text-[11px]">
                    Trả lời lúc: {formatDateTime(item.answeredAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
