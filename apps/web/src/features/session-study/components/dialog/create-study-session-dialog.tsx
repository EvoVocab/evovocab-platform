import * as React from 'react';
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  cn,
} from '@evovocab/ui';
import { normalizeSearchKeyword } from '@evovocab/shared-utils';
import { Play, Search, X } from 'lucide-react';
import type { ReadyNotebookWord } from '../../type';
import {
  useGetReadyNotebookWords,
  type Filter,
} from '../../../notebook/hooks/use-get-ready-notebook-words';
import type { NotebookEntryStatus } from '@/features/notebook/type';
import { STATUS_BADGE_CLASS, STATUS_LABEL } from '@/features/notebook/__mock__/notebook-mock';

const TARGET_WORDS_PER_SESSION = 10;

const INITIAL_WORD_FILTER: Filter = {
  keyword: '',
};

interface CreateStudySessionDialogProps {
  open: boolean;
  isLoading: boolean;
  onOpenChange: (open: boolean) => void;
  onStartSession: (selectedIds: Array<string>) => void;
}

export function CreateStudySessionDialog({
  open,
  isLoading,
  onOpenChange,
  onStartSession,
}: CreateStudySessionDialogProps) {
  const [selectedIds, setSelectedIds] = React.useState<Array<string>>([]);
  const [draftKeyword, setDraftKeyword] = React.useState('');
  const [appliedFilter, setAppliedFilter] = React.useState<Filter>(INITIAL_WORD_FILTER);

  React.useEffect(() => {
    if (open) {
      setSelectedIds([]);
      setDraftKeyword('');
      setAppliedFilter(INITIAL_WORD_FILTER);
    }
  }, [open]);

  const { data, isPending, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useGetReadyNotebookWords({
      filter: appliedFilter,
      enabled: open,
    });

  const availableWords = React.useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );
  const dueWords = React.useMemo(
    () => availableWords.filter((w) => (w.status as NotebookEntryStatus) === 'REVIEWING'),
    [availableWords],
  );
  const newWords = React.useMemo(
    () => availableWords.filter((w) => (w.status as NotebookEntryStatus) === 'NEW'),
    [availableWords],
  );

  const isTargetReached = selectedIds.length >= TARGET_WORDS_PER_SESSION;
  const canStart = selectedIds.length === TARGET_WORDS_PER_SESSION;

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setAppliedFilter({ keyword: normalizeSearchKeyword(draftKeyword) });
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds((previous) => previous.filter((item) => item !== id));
    } else if (!isTargetReached) {
      setSelectedIds((previous) => [...previous, id]);
    }
  };

  const renderWordSection = (title: string, items: Array<ReadyNotebookWord>) => (
    <div className="space-y-2">
      <h4 className="text-foreground text-sm font-semibold">
        {title} ({items.length})
      </h4>

      {items.length === 0 ? (
        <p className="border-border text-muted-foreground rounded-lg border border-dashed py-4 text-center text-xs">
          Không có từ vựng sẵn sàng trong nhóm này
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {items.map((item) => {
            const checked = selectedIds.includes(item.id ?? '');
            const disabled = !checked && isTargetReached;
            const status = item.status as NotebookEntryStatus;

            return (
              <label
                key={item.id}
                className={cn(
                  'border-border flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 transition-colors',
                  checked && 'border-primary bg-primary/5',
                  disabled && 'cursor-not-allowed opacity-50',
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Checkbox
                    checked={checked}
                    disabled={disabled}
                    onCheckedChange={() => {
                      toggleSelect(item.id ?? '');
                    }}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{item.word}</div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant="outline">Cấp {item.currentLevel}</Badge>
                  <Badge
                    className={cn('border font-medium', STATUS_BADGE_CLASS[status])}
                    variant="outline"
                  >
                    {STATUS_LABEL[status]}
                  </Badge>
                </div>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );

  const handleOpenChange = (nextOpen: boolean) => {
    if (isLoading && !nextOpen) return;
    onOpenChange(nextOpen);
  };

  return (
    <Dialog disablePointerDismissal open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-none flex-col gap-4 overflow-hidden p-4 sm:w-full sm:max-w-2xl sm:p-6 lg:max-w-4xl">
        <DialogHeader className="shrink-0 text-left">
          <DialogTitle>Tạo phiên ôn tập</DialogTitle>
          <DialogDescription>
            Chọn đủ <strong>{TARGET_WORDS_PER_SESSION} từ</strong> từ danh sách từ đến hạn và từ mới
            sẵn sàng trong sổ tay để bắt đầu.
          </DialogDescription>
        </DialogHeader>

        <form className="flex shrink-0 items-center gap-2" onSubmit={handleSearchSubmit}>
          <InputGroup className="min-w-0 flex-1">
            <InputGroupInput
              aria-label="Tìm từ vựng sẵn sàng"
              className="text-sm"
              maxLength={100}
              placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."
              value={draftKeyword}
              onChange={(event) => {
                setDraftKeyword(event.target.value);
              }}
            />
            <InputGroupAddon align="inline-start">
              <Search className="size-4" />
            </InputGroupAddon>
            {draftKeyword && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  aria-label="Xóa từ khóa"
                  size="icon-xs"
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setDraftKeyword('');
                    setAppliedFilter(INITIAL_WORD_FILTER);
                  }}
                >
                  <X className="size-3.5" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          <Button type="submit" variant="secondary">
            Tìm
          </Button>
        </form>

        <div className="border-border bg-muted/30 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5">
          <div className="text-sm">
            Đã chọn:{' '}
            <strong className={cn(canStart ? 'text-emerald-400' : 'text-primary')}>
              {selectedIds.length} / {TARGET_WORDS_PER_SESSION}
            </strong>{' '}
            từ mục tiêu
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
          {isPending ? (
            <div className="text-muted-foreground flex items-center justify-center py-10 text-sm">
              Đang tải danh sách từ sẵn sàng...
            </div>
          ) : (
            <>
              {renderWordSection('1. Từ đến hạn ôn', dueWords)}
              {renderWordSection('2. Từ mới trong sổ tay', newWords)}

              {hasNextPage && (
                <div className="flex justify-center pt-1">
                  <Button
                    disabled={isFetchingNextPage}
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() => {
                      void fetchNextPage();
                    }}
                  >
                    {isFetchingNextPage ? 'Đang tải thêm...' : 'Tải thêm từ vựng'}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter className="shrink-0 flex-col-reverse gap-2 sm:flex-row">
          <Button
            className="w-full sm:w-auto"
            disabled={isLoading}
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Hủy
          </Button>
          <Button
            className="w-full sm:w-auto"
            disabled={!canStart || isLoading}
            type="button"
            onClick={() => {
              onStartSession(selectedIds);
            }}
          >
            <Play className="mr-1.5 size-4" />
            Bắt đầu ôn tập ({selectedIds.length}/{TARGET_WORDS_PER_SESSION})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
