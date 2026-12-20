import * as React from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  MultiSelectFilter,
  InputGroupAddon,
  InputGroupInput,
  InputGroup,
  InputGroupButton,
} from '@evovocab/ui';
import { ResponsiveBar } from '@nivo/bar';
import { Plus, Search, RotateCcw, X } from 'lucide-react';
import type { CefrLevel } from '@/features/vocab/type';
import type { NotebookEntryItem, ProficiencyLevel, VocabBankItem } from '@/features/notebook/type';
import { AddNotebookEntry } from '@/features/notebook/components/dialog/add-notebook-entry-dialog';
import { useGetNotebookStatistics } from '@/features/notebook/hooks/use-get-notebook-statistics';
import { DeleteNotebookEntryAlertDialog } from '@/features/notebook/components/alert-dialog/delete-notebook-entry-alert-dialog';
import { normalizeSearchKeyword } from '@evovocab/shared-utils';
import { EditNotebookEntryDialog } from '@/features/notebook/components/dialog/edit-notebook-entry-dialog';
import { NoteBookEntryList } from '@/features/notebook/components/notebook-entry-list';
import { NotebookEntryDetailSheet } from '@/features/notebook/components/sheet/notebook-entry-detail-sheet';
import { STATUS_LABEL } from '@/features/notebook/__mock__/notebook-mock';
import type { Filter } from '@/features/notebook/hooks/use-get-notebook-entries';
import { useAddNotebookVocabBank } from '@/features/notebook/hooks/use-add-notebook-vocab-bank';
import { toast } from 'sonner';
import type { ErrorResponse } from '@evovocab/shared-api';
import { isAxiosError } from 'axios';
import { useDeleteNotebookEntry } from '@/features/notebook/hooks/use-delete-notebook-entry';
import { useUpdateNotebookEntryStatus } from '@/features/notebook/hooks/use-update-notebook-entry-status';

const CEFR_OPTIONS: Array<CefrLevel> = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LEVEL_OPTIONS: Array<ProficiencyLevel> = [1, 2, 3, 4, 5];

const INITIAL_FILTERS: Filter = {
  keyword: '',
  cefrLevels: [],
  statuses: [],
  currentLevels: [],
};

function Notebook() {
  const { data: stats, isPending: isStatsPending } = useGetNotebookStatistics({});
  const chartData = stats?.levels ?? [];
  const { mutateAsync: addNotebookVocabBank, isPending: isAddLoading } = useAddNotebookVocabBank();
  const { mutateAsync: deleteNotebookEntry, isPending: isDeleteLoading } = useDeleteNotebookEntry();
  const { mutateAsync: editNotebookEntry } = useUpdateNotebookEntryStatus();

  const [draftFilters, setDraftFilters] = React.useState<Filter>(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = React.useState<Filter>(INITIAL_FILTERS);

  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [selectedEntry, setSelectedEntryId] = React.useState<NotebookEntryItem | null>(null);
  const [editingEntry, setEditingEntryId] = React.useState<NotebookEntryItem | null>(null);
  const [deletingEntry, setDeletingEntry] = React.useState<NotebookEntryItem | null>(null);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setAppliedFilters({
      ...draftFilters,
      keyword: normalizeSearchKeyword(draftFilters.keyword),
    });
  };

  const handleResetFilters = () => {
    setDraftFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
  };

  const handleSaveWordFromBank = async (id: VocabBankItem['id']) => {
    await addNotebookVocabBank(id, {
      onSuccess: (response) => {
        toast.info(response.message);
      },
      onError: (error) => {
        if (isAxiosError<ErrorResponse>(error)) {
          const responseData = error.response?.data;
          const statusCode = error.response?.status;

          toast.error(responseData?.detail || `Đã xảy ra lỗi (Mã lỗi: ${statusCode})`);
        }
      },
    });
  };

  const handleToggleStatus = (id: NotebookEntryItem['id']) => {
    void editNotebookEntry(id, {
      onSuccess: (response) => {
        toast.success(response.message);
      },
      onError: (error) => {
        if (isAxiosError<ErrorResponse>(error)) {
          const responseData = error.response?.data;

          toast.error(responseData?.detail);
        }
      },
    });
  };

  const handleDelete = () => {
    if (!deletingEntry) return;

    void deleteNotebookEntry(deletingEntry.id, {
      onSuccess: (response) => {
        setDeletingEntry(null);
        toast.success(response.message);
      },
      onError: (error) => {
        if (isAxiosError<ErrorResponse>(error)) {
          const responseData = error.response?.data;

          toast.error(responseData?.detail);
        }
      },
    });
  };

  return (
    <>
      <section className="col-span-full flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">Sổ tay từ vựng</h1>
          <p className="text-muted-foreground text-sm">
            Theo dõi mức độ thông thạo, quản lý trạng thái và cá nhân hóa từ vựng của bạn.
          </p>
        </div>

        <Button
          className="shrink-0 gap-2"
          onClick={() => {
            setIsAddModalOpen(true);
          }}
        >
          <Plus className="size-4" />
          <span>Thêm từ vựng</span>
        </Button>
      </section>

      <Card className="col-span-full lg:col-span-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium">
            Tổng số từ trong sổ tay
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col justify-between gap-4">
          <div className="text-foreground text-4xl font-bold tracking-tight">
            {stats ? stats.totalWords : 0}
          </div>
          <p className="text-muted-foreground text-xs">
            Tổng hợp trên tất cả 5 cấp độ thông thạo hiện có.
          </p>
        </CardContent>
      </Card>

      <Card className="col-span-full lg:col-span-8">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Phân bố theo cấp độ thông thạo</CardTitle>
        </CardHeader>
        <CardContent className="h-48">
          {isStatsPending ? (
            <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
              Đang tải biểu đồ...
            </div>
          ) : chartData.length === 0 ? (
            <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
              Chưa có dữ liệu thống kê
            </div>
          ) : (
            <ResponsiveBar
              enableGridY
              enableLabel
              borderRadius={6}
              colors={['#6366f1']}
              // @ts-expect-error tạm bỏ qua do type levels đang lệch với dữ liệu runtime
              data={chartData}
              indexBy="label"
              indexScale={{ type: 'band', round: true }}
              keys={['count']}
              labelSkipHeight={14}
              labelTextColor="#ffffff"
              margin={{ top: 12, right: 16, bottom: 32, left: 36 }}
              padding={0.42}
              valueScale={{ type: 'linear' }}
              axisBottom={{
                tickPadding: 8,
                tickSize: 0,
              }}
              axisLeft={{
                tickPadding: 8,
                tickSize: 0,
                tickValues: 4,
              }}
              theme={{
                text: { fill: 'currentColor' },
                axis: {
                  ticks: {
                    text: { fill: 'currentColor', fontSize: 12, opacity: 0.75 },
                  },
                },
                grid: {
                  line: { stroke: 'rgba(148, 163, 184, 0.15)' },
                },
              }}
              tooltip={({ data, color }) => (
                <div className="bg-popover text-popover-foreground border-border pointer-events-none flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs whitespace-nowrap shadow-lg">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-muted-foreground">{data.label}:</span>
                  <span className="font-semibold">{data.count} từ</span>
                </div>
              )}
            />
          )}
        </CardContent>
      </Card>

      <Card className="col-span-full">
        <CardContent className="p-3 sm:p-4">
          <form className="flex flex-col gap-2.5 sm:gap-3" onSubmit={handleSearchSubmit}>
            <div className="contents sm:flex sm:items-center sm:gap-2">
              <div className="order-1 flex min-w-0 flex-1 gap-2">
                <InputGroup className="min-w-0 flex-1">
                  <InputGroupInput
                    aria-label="Tìm từ tiếng Anh"
                    className="text-sm"
                    maxLength={100}
                    placeholder="Nhập từ tiếng Anh cần tìm..."
                    value={draftFilters.keyword}
                    onChange={(event) => {
                      setDraftFilters((previous) => ({ ...previous, keyword: event.target.value }));
                    }}
                  />
                  <InputGroupAddon align="inline-start">
                    <Search className="size-4" />
                  </InputGroupAddon>
                  {draftFilters.keyword && (
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        aria-label="Xóa từ khóa"
                        size="icon-xs"
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setDraftFilters((previous) => ({ ...previous, keyword: '' }));
                        }}
                      >
                        <X className="size-3.5" />
                      </InputGroupButton>
                    </InputGroupAddon>
                  )}
                </InputGroup>
              </div>

              <div className="order-3 grid grid-cols-2 gap-2 sm:order-2 sm:flex sm:shrink-0">
                <Button
                  className="w-full sm:w-auto"
                  type="button"
                  variant="outline"
                  onClick={handleResetFilters}
                >
                  <RotateCcw className="mr-1.5 size-4" />
                  Đặt lại
                </Button>
                <Button className="w-full sm:w-auto" type="submit">
                  Tìm kiếm
                </Button>
              </div>
            </div>

            <div className="order-2 grid grid-cols-2 gap-2 sm:order-3 lg:grid-cols-4">
              <MultiSelectFilter
                label="Cấp độ CEFR"
                mobileLabel="CEFR"
                options={CEFR_OPTIONS.map((c) => ({ value: c, label: c }))}
                selected={draftFilters.cefrLevels}
                onChange={(cefrLevels) => {
                  setDraftFilters((previous) => ({ ...previous, cefrLevels }));
                }}
              />
              <MultiSelectFilter
                label="Trạng thái"
                options={Object.entries(STATUS_LABEL).map(([s, l]) => ({ value: s, label: l }))}
                selected={draftFilters.statuses}
                onChange={(statuses) => {
                  setDraftFilters((previous) => ({
                    ...previous,
                    statuses: statuses as Filter['statuses'],
                  }));
                }}
              />
              <MultiSelectFilter
                label="Cấp độ thông thạo"
                mobileLabel="Cấp độ"
                options={LEVEL_OPTIONS.map((l) => ({ value: l, label: `Cấp ${l}` }))}
                selected={draftFilters.currentLevels}
                onChange={(currentLevels) => {
                  setDraftFilters((previous) => ({ ...previous, currentLevels }));
                }}
              />
            </div>
          </form>
        </CardContent>
      </Card>

      <section aria-label="Danh sách từ vựng" className="col-span-full">
        <NoteBookEntryList
          filter={appliedFilters}
          onResetFilter={handleResetFilters}
          onAdd={() => {
            setIsAddModalOpen(true);
          }}
          onDelete={(entry) => {
            setDeletingEntry(entry);
          }}
          onEdit={(entry) => {
            setEditingEntryId(entry);
          }}
          onSelect={(entry) => {
            setSelectedEntryId(entry);
          }}
        />
      </section>

      <AddNotebookEntry
        isSaving={isAddLoading}
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onSave={handleSaveWordFromBank}
      />

      <NotebookEntryDetailSheet
        entry={selectedEntry}
        open={selectedEntry !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedEntryId(null);
        }}
      />

      <EditNotebookEntryDialog
        entry={editingEntry}
        open={editingEntry !== null}
        onToggleStatus={handleToggleStatus}
        onOpenChange={(open) => {
          if (!open) setEditingEntryId(null);
        }}
      />

      <DeleteNotebookEntryAlertDialog
        isLoading={isDeleteLoading}
        open={deletingEntry !== null}
        word={deletingEntry?.word || ''}
        onConfirm={handleDelete}
        onOpenChange={(open) => {
          if (!open) setDeletingEntry(null);
        }}
      />
    </>
  );
}

export default Notebook;
