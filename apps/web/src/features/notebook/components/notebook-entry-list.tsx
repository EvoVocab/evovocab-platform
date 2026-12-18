import * as React from 'react';
import { useMemo } from 'react';
import {
  AlertCircle,
  BookOpen,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Card, CardContent, cn, useInfiniteScroll } from '@evovocab/ui';
import { useGetNotebookEntries, type Filter } from '../hooks/use-get-notebook-entries';
import type { NotebookEntryItem, NotebookEntryStatus } from '../type';
import { STATUS_BADGE_CLASS, STATUS_LABEL } from '../__mock__/notebook-mock';

interface NoteBookEntryListProps {
  filter: Filter;
  pageSize?: number;
  onResetFilter: () => void;
  onAdd: () => void;
  onSelect: (entry: NotebookEntryItem) => void;
  onEdit: (entry: NotebookEntryItem) => void;
  onDelete: (entry: NotebookEntryItem) => void;
}

function NoteBookEntryList({
  filter,
  pageSize,
  onResetFilter,
  onAdd,
  onSelect,
  onEdit,
  onDelete,
}: NoteBookEntryListProps) {
  const [scrollContainer, setScrollContainer] = React.useState<HTMLDivElement | null>(null);

  const {
    data,
    isPending,
    isError,
    error,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    isPlaceholderData,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useGetNotebookEntries({ filter, pageSize });

  const sentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetching,
    isPlaceholderData,
    fetchNextPage: () => {
      void fetchNextPage();
    },
    root: scrollContainer,
  });

  const entries = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);
  const totalCount = data?.pages[0]?.total ?? 0;

  const hasActiveFilter =
    filter.keyword.trim().length > 0 ||
    filter.statuses.length > 0 ||
    filter.currentLevels.length > 0 ||
    filter.cefrLevels.length > 0;

  if (isPending || (isPlaceholderData && entries.length === 0)) {
    return (
      <div className="text-muted-foreground flex items-center justify-center py-14 text-sm">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Đang tải danh sách từ vựng...
      </div>
    );
  }

  if (isError && !isFetchNextPageError && entries.length === 0) {
    return (
      <div className="border-destructive/40 bg-card flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center">
        <AlertCircle className="text-destructive mb-3 size-10" />
        <p className="text-foreground text-base font-medium">Không tải được danh sách từ vựng</p>
        <p className="text-muted-foreground mt-1 mb-4 max-w-md text-sm">
          {error instanceof Error ? error.message : 'Vui lòng thử lại sau.'}
        </p>
        <Button
          variant="outline"
          onClick={() => {
            void refetch();
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Thử lại
        </Button>
      </div>
    );
  }

  if (entries.length === 0) {
    if (hasActiveFilter) {
      return (
        <div className="border-border bg-card flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center">
          <Search className="text-muted-foreground mb-3 size-10" />
          <p className="text-foreground text-base font-medium">
            Không tìm thấy từ vựng phù hợp với điều kiện tìm kiếm
          </p>
          <Button className="mt-4" variant="outline" onClick={onResetFilter}>
            <RotateCcw className="mr-1.5 size-4" />
            Đặt lại bộ lọc
          </Button>
        </div>
      );
    }

    return (
      <div className="border-border bg-card flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center">
        <BookOpen className="text-muted-foreground mb-3 size-10" />
        <p className="text-foreground text-base font-medium">Sổ tay hiện không có từ nào</p>
        <p className="text-muted-foreground mt-1 mb-4 max-w-md text-sm">
          Hãy thêm từ vựng từ kho để hệ thống tự động tạo ví dụ cá nhân hóa cho bạn.
        </p>
        <Button variant="secondary" onClick={onAdd}>
          <Plus className="mr-1.5 size-4" />
          Thêm từ vựng ngay
        </Button>
      </div>
    );
  }

  return (
    <div ref={setScrollContainer} className="space-y-4">
      {isError && !isFetchNextPageError && (
        <div className="border-destructive/40 bg-destructive/5 text-destructive flex items-center justify-between gap-3 rounded-lg border px-4 py-2 text-sm">
          <span>Không thể làm mới dữ liệu. Đang hiển thị danh sách đã lưu.</span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              void refetch();
            }}
          >
            Thử lại
          </Button>
        </div>
      )}

      <div
        className={cn(
          'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
          isPlaceholderData && 'opacity-60 transition-opacity',
        )}
      >
        {entries.map((entry) => (
          <Card
            key={entry.id}
            className="hover:border-primary/50 cursor-pointer transition-colors"
            onClick={() => {
              onSelect(entry);
            }}
          >
            <CardContent className="flex h-full flex-col justify-between gap-3 p-4">
              <div className="flex items-start gap-3">
                {entry.thumbnailUrl && (
                  <img
                    alt={entry.word}
                    className="border-border size-12 shrink-0 rounded-md border object-cover"
                    src={entry.thumbnailUrl}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-base font-semibold">{entry.word}</span>
                    <Badge className="shrink-0" variant="outline">
                      {entry.cefrLevel}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">
                    {entry.meaningVi}
                  </p>
                </div>
              </div>

              <div className="border-border flex items-center justify-between border-t pt-3">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      'border font-medium',
                      STATUS_BADGE_CLASS[entry.status as NotebookEntryStatus],
                    )}
                  >
                    {STATUS_LABEL[entry.status as NotebookEntryStatus]}
                  </Badge>
                  <span className="text-muted-foreground text-xs font-medium">
                    Cấp {entry.currentLevel}/5
                  </span>
                </div>

                <div
                  className="flex items-center gap-1"
                  onClick={(event) => {
                    event.stopPropagation();
                  }}
                >
                  <Button
                    aria-label={`Chỉnh sửa ${entry.word}`}
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => {
                      onEdit(entry);
                    }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    aria-label={`Xóa ${entry.word}`}
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => {
                      onDelete(entry);
                    }}
                  >
                    <Trash2 className="text-destructive size-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chỉ giữ sentinel khi còn trang tiếp theo và chưa lỗi */}
      {hasNextPage && !isFetchNextPageError && (
        <div ref={sentinelRef} aria-hidden="true" className="h-4" />
      )}

      {isFetchingNextPage && (
        <div className="text-muted-foreground flex items-center justify-center py-4 text-xs">
          <Loader2 className="mr-2 size-4 animate-spin" />
          Đang tải thêm từ vựng ({entries.length}/{totalCount})...
        </div>
      )}

      {isFetchNextPageError && (
        <div className="flex items-center justify-center py-4">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              void fetchNextPage();
            }}
          >
            <RotateCcw className="mr-1.5 size-4" />
            Tải thêm thất bại — Thử lại
          </Button>
        </div>
      )}

      {!hasNextPage && !isFetchingNextPage && (
        <p className="text-muted-foreground py-4 text-center text-xs">
          Đã hiển thị toàn bộ {entries.length} từ vựng.
        </p>
      )}
    </div>
  );
}

export { NoteBookEntryList };
