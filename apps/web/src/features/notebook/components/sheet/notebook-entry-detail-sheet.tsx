import {
  Button,
  Badge,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Progress,
  cn,
} from '@evovocab/ui';
import type { NotebookEntryItem, NotebookEntryStatus } from '../../type';
import { STATUS_BADGE_CLASS, STATUS_LABEL } from '../../__mock__/notebook-mock';
import { speakText } from '@/features/vocab/utilities';
import { CalendarClock, Trophy, Volume2 } from 'lucide-react';
import { formatDueAt } from '../../utilities';

function NotebookEntryDetailSheet({
  entry,
  open,
  onOpenChange,
}: {
  entry: NotebookEntryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!entry) return null;

  const scorePercent = Math.min(
    100,
    Math.round(
      ((entry.proficiencyScore ?? 0) / Math.max(1, entry.nextLevelRequiredScore ?? 0)) * 100,
    ),
  );
  const attemptPercent = Math.min(
    100,
    Math.round(
      (entry.levelCounter?.attemptCount /
        Math.max(1, (entry.levelCounter?.maxAttempts as number) ?? 0)) *
        100,
    ),
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="flex w-full max-w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl lg:max-w-2xl"
        side="right"
      >
        <SheetHeader className="border-border shrink-0 border-b px-4 py-4 pr-12 text-left sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <SheetTitle className="text-xl sm:text-2xl">{entry.word}</SheetTitle>
            <Badge variant="outline">{entry.cefrLevel}</Badge>
            <Badge
              className={cn('border', STATUS_BADGE_CLASS[entry.status as NotebookEntryStatus])}
              variant="outline"
            >
              {STATUS_LABEL[entry.status as NotebookEntryStatus]}
            </Badge>
          </div>
          <SheetDescription className="italic">Từ loại: {entry.partOfSpeech}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            <div className="border-border flex items-center justify-between gap-2 rounded-lg border p-3">
              <div className="min-w-0">
                <div className="text-muted-foreground text-xs">Anh - Anh (UK)</div>
                <div className="truncate font-mono text-sm">{entry.ipaUk}</div>
              </div>
              <Button
                aria-label="Phát âm UK"
                className="shrink-0"
                size="icon-sm"
                type="button"
                variant="ghost"
                onClick={() => {
                  entry.word && speakText(entry.word, 'en-GB');
                }}
              >
                <Volume2 className="size-4" />
              </Button>
            </div>

            <div className="border-border flex items-center justify-between gap-2 rounded-lg border p-3">
              <div className="min-w-0">
                <div className="text-muted-foreground text-xs">Anh - Mỹ (US)</div>
                <div className="truncate font-mono text-sm">{entry.ipaUs}</div>
              </div>
              <Button
                aria-label="Phát âm US"
                className="shrink-0"
                size="icon-sm"
                type="button"
                variant="ghost"
                onClick={() => {
                  entry.word && speakText(entry.word, 'en-US');
                }}
              >
                <Volume2 className="size-4" />
              </Button>
            </div>
          </div>

          {/* Nghĩa & Định nghĩa */}
          <div className="space-y-3">
            <div>
              <h4 className="text-muted-foreground text-xs font-medium uppercase">
                Nghĩa tiếng Việt
              </h4>
              <p className="text-foreground mt-1 text-base font-medium">{entry.meaningVi}</p>
            </div>

            <div>
              <h4 className="text-muted-foreground text-xs font-medium uppercase">
                Định nghĩa tiếng Anh
              </h4>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                {entry.definitionEn}
              </p>
            </div>
          </div>

          {/* Câu ví dụ gốc kèm loa */}
          <div className="border-border bg-muted/30 space-y-1.5 rounded-lg border p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm leading-relaxed font-medium">{entry.exampleEn}</p>
              <Button
                aria-label="Phát âm câu ví dụ"
                className="shrink-0"
                size="icon-sm"
                type="button"
                variant="ghost"
                onClick={() => {
                  entry.exampleEn && speakText(entry.exampleEn, 'en-US');
                }}
              >
                <Volume2 className="size-4" />
              </Button>
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed">{entry.exampleVi}</p>
          </div>

          {/* Thông tin tiến độ học tập trong sổ tay */}
          <div className="border-border space-y-4 rounded-lg border p-3.5 sm:p-4">
            <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
              <div className="bg-muted/40 rounded-md p-2.5">
                <div className="text-muted-foreground text-xs">Cấp hiện tại</div>
                <div className="mt-0.5 text-sm font-semibold">Cấp {entry.currentLevel}/5</div>
              </div>
              <div className="bg-muted/40 rounded-md p-2.5">
                <div className="text-muted-foreground flex items-center justify-center gap-1 text-xs">
                  <Trophy className="size-3 shrink-0" /> Cao nhất
                </div>
                <div className="mt-0.5 text-sm font-semibold">
                  Cấp {entry.highestLevelReached}/5
                </div>
              </div>
              <div className="bg-muted/40 rounded-md p-2.5">
                <div className="text-muted-foreground flex items-center justify-center gap-1 text-xs">
                  <CalendarClock className="size-3 shrink-0" /> Đến hạn
                </div>
                <div className="mt-0.5 text-xs font-semibold sm:text-sm">
                  {formatDueAt(entry.dueAt)}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Điểm thông thạo</span>
                <span className="font-medium">
                  {entry.proficiencyScore} / {entry.nextLevelRequiredScore} điểm
                </span>
              </div>
              <Progress value={scorePercent} />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Số lần đúng ở cấp hiện tại</span>
                <span className="font-medium">
                  {entry.levelCounter?.attemptCount ?? 0} / {entry.levelCounter?.maxAttempts ?? 0}{' '}
                  lần
                </span>
              </div>
              <Progress value={attemptPercent} />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export { NotebookEntryDetailSheet };
