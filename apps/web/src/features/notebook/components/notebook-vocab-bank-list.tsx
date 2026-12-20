import * as React from 'react';
import { AlertCircle, BookOpen, Check, Loader2, RotateCcw, Search } from 'lucide-react';
import { Badge, Button, useInfiniteScroll } from '@evovocab/ui';
import { useGetNotebookVocabBanks, type Filter } from '../hooks/use-get-notebook-vocab-banks';
import type { VocabBankItem } from '../type';

interface NotebookVocabBankListProps {
  filter: Filter;
  pageSize?: number;
  onResetFilter: () => void;
  onSave?: (id: VocabBankItem['id']) => Promise<void>;
}

function NotebookVocabBankList({
  filter,
  pageSize,
  onResetFilter,
  onSave,
}: NotebookVocabBankListProps) {
  const [scrollContainer, setScrollContainer] = React.useState<HTMLDivElement | null>(null);
  const [savingIds, setSavingIds] = React.useState<Set<VocabBankItem['id']>>(() => new Set());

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
  } = useGetNotebookVocabBanks({ filter, pageSize });

  const sentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetching,
    isPlaceholderData,
    fetchNextPage: () => {
      void fetchNextPage();
    },
    root: scrollContainer,
  });

  const vocabBank = React.useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);
  const totalCount = data?.pages[0]?.total ?? 0;

  const hasActiveFilter = filter.keyword.trim().length > 0 || filter.cefrLevels.length > 0;

  const handleSave = async (id: VocabBankItem['id']) => {
    if (!onSave) return;

    setSavingIds((previous) => {
      const next = new Set(previous);
      next.add(id);
      return next;
    });

    try {
      await onSave(id);
    } finally {
      setSavingIds((previous) => {
        const next = new Set(previous);
        next.delete(id);
        return next;
      });
    }
  };

  const renderContent = () => {
    if (isPending || (isPlaceholderData && vocabBank.length === 0)) {
      return (
        <div className="text-muted-foreground flex items-center justify-center py-12 text-sm">
          <Loader2 className="mr-2 size-4 animate-spin" />
          Đang tải danh sách từ vựng...
        </div>
      );
    }

    if (isError && !isFetchNextPageError && vocabBank.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <AlertCircle className="text-destructive mb-2 size-8" />
          <p className="text-foreground text-sm font-medium">
            Không tải được danh sách từ vựng trong kho
          </p>
          <p className="text-muted-foreground mt-1 mb-4 text-xs">
            {error instanceof Error ? error.message : 'Vui lòng thử lại sau.'}
          </p>
          <Button
            size="sm"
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

    if (vocabBank.length === 0) {
      if (hasActiveFilter) {
        return (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Search className="text-muted-foreground mb-2 size-8" />
            <p className="text-muted-foreground text-sm">Không tìm thấy từ vựng bạn muốn thêm</p>
            <Button className="mt-4" size="sm" variant="outline" onClick={onResetFilter}>
              <RotateCcw className="mr-1.5 size-4" />
              Đặt lại bộ lọc
            </Button>
          </div>
        );
      }

      return (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <BookOpen className="text-muted-foreground mb-2 size-8" />
          <p className="text-muted-foreground text-sm">Hiện chưa có từ vựng nào trong kho</p>
        </div>
      );
    }

    return (
      <>
        {isError && !isFetchNextPageError && (
          <div className="border-destructive/40 bg-destructive/5 text-destructive flex items-center justify-between gap-3 border-b px-4 py-2 text-xs">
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
          className={
            isPlaceholderData
              ? 'divide-border divide-y opacity-60 transition-opacity'
              : 'divide-border divide-y'
          }
        >
          {vocabBank.map((item) => {
            const isSavingItem = savingIds.has(item.id);

            return (
              <div
                key={item.id}
                className="flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-base font-semibold">{item.word}</span>
                    {item.partOfSpeech && (
                      <span className="text-muted-foreground text-xs italic">
                        ({item.partOfSpeech})
                      </span>
                    )}
                    {item.ipaUs && (
                      <span className="text-muted-foreground font-mono text-xs">{item.ipaUs}</span>
                    )}
                    <Badge variant="outline">{item.cefrLevel}</Badge>
                  </div>
                  <p className="text-muted-foreground mt-1 line-clamp-2 text-sm sm:truncate">
                    {item.meaningVi}
                  </p>
                </div>

                <Button
                  className="w-full shrink-0 sm:w-auto"
                  disabled={item.isSaved || isSavingItem}
                  size="sm"
                  variant={item.isSaved ? 'secondary' : 'default'}
                  onClick={() => {
                    void handleSave(item.id);
                  }}
                >
                  {isSavingItem ? (
                    <>
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                      Đang lưu
                    </>
                  ) : item.isSaved ? (
                    <>
                      <Check className="mr-1.5 size-3.5" />
                      Đã lưu
                    </>
                  ) : (
                    'Lưu từ'
                  )}
                </Button>
              </div>
            );
          })}
        </div>

        {/* Chỉ giữ sentinel khi còn trang tiếp theo và chưa lỗi */}
        {hasNextPage && !isFetchNextPageError && (
          <div ref={sentinelRef} aria-hidden="true" className="h-4" />
        )}

        {isFetchingNextPage && (
          <div className="text-muted-foreground flex items-center justify-center py-4 text-xs">
            <Loader2 className="mr-2 size-4 animate-spin" />
            Đang tải thêm từ vựng
            {totalCount > 0 ? ` (${vocabBank.length}/${totalCount})` : ''}...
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
          <p className="text-muted-foreground py-3 text-center text-xs">
            Đã hiển thị toàn bộ {vocabBank.length} từ vựng.
          </p>
        )}
      </>
    );
  };

  return (
    <div
      ref={setScrollContainer}
      className="border-border min-h-0 flex-1 overflow-y-auto rounded-lg border"
    >
      {renderContent()}
    </div>
  );
}

export { NotebookVocabBankList };
