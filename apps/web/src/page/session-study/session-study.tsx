import * as React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button, Card, CardContent, Input, MultiSelectFilter } from '@evovocab/ui';
import { Filter as FilterIcon, RotateCcw, Sparkles } from 'lucide-react';
import type { StudySessionItem } from '@/features/session-study/type';
import type { Filter } from '@/features/session-study/hooks/use-get-study-sessions';
import { SESSION_STATUS_LABEL } from '@/features/session-study/__mock__/session-study-mock';
import { StudySessionList } from '@/features/session-study/components/study-session-list';
import { CreateStudySessionDialog } from '@/features/session-study/components/dialog/create-study-session-dialog';
import { useInitStudySession } from '@/features/session-study/hooks/use-init-study-session';

const INITIAL_FILTERS: Filter = {
  statuses: [],
  fromDate: '',
  toDate: '',
};

function SessionStudy() {
  const navigate = useNavigate();

  const [draftFilters, setDraftFilters] = React.useState<Filter>(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = React.useState<Filter>(INITIAL_FILTERS);
  const { mutateAsync: initStudySession, isPending } = useInitStudySession();

  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  const handleFilterSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setAppliedFilters(draftFilters);
  };

  const handleResetFilters = () => {
    setDraftFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
  };

  const handleContinueSession = (session: StudySessionItem) => {
    void navigate({
      to: '/dashboard/session-study/$id',
      params: { id: session.sessionId ?? '' },
    });
  };

  const handleViewSessionDetail = (session: StudySessionItem) => {
    void navigate({
      to: '/dashboard/session-study/$id/result',
      params: { id: session.sessionId ?? '' },
    });
  };

  const handleStartNewSession = (_selectedIds: Array<string>) => {
    void initStudySession(
      { selectedIds: _selectedIds },
      {
        onSuccess: (data) => {
          void navigate({
            to: '/dashboard/session-study/$id',
            params: { id: data.data?.sessionId ?? '' },
          });
        },
      },
    );
  };

  return (
    <>
      <section className="col-span-full flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">Phiên ôn tập</h1>
          <p className="text-muted-foreground text-sm">
            Thực hiện ôn tập từ vựng đến hạn và theo dõi lịch sử kết quả các phiên học của bạn.
          </p>
        </div>

        <Button
          className="shrink-0 gap-2"
          onClick={() => {
            setIsCreateModalOpen(true);
          }}
        >
          <Sparkles className="size-4" />
          <span>Tạo phiên ôn tập</span>
        </Button>
      </section>

      <Card className="col-span-full">
        <CardContent className="p-3 sm:p-4">
          <form
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[220px_1fr_1fr_auto]"
            onSubmit={handleFilterSubmit}
          >
            <div className="space-y-1">
              <span className="text-muted-foreground block text-xs font-medium">Trạng thái</span>
              <div className="w-full *:w-full">
                <MultiSelectFilter
                  label="Trạng thái"
                  selected={draftFilters.statuses}
                  options={Object.entries(SESSION_STATUS_LABEL).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                  onChange={(statuses) => {
                    setDraftFilters((previous) => ({
                      ...previous,
                      statuses: statuses as Filter['statuses'],
                    }));
                  }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-muted-foreground block text-xs font-medium" htmlFor="fromDate">
                Từ ngày
              </label>
              <Input
                id="fromDate"
                type="date"
                value={draftFilters.fromDate}
                onChange={(event) => {
                  setDraftFilters((previous) => ({ ...previous, fromDate: event.target.value }));
                }}
              />
            </div>

            <div className="space-y-1">
              <label className="text-muted-foreground block text-xs font-medium" htmlFor="toDate">
                Đến ngày
              </label>
              <Input
                id="toDate"
                type="date"
                value={draftFilters.toDate}
                onChange={(event) => {
                  setDraftFilters((previous) => ({ ...previous, toDate: event.target.value }));
                }}
              />
            </div>

            <div className="grid grid-cols-2 items-end gap-2 sm:col-span-2 lg:col-span-1 lg:flex">
              <Button
                className="w-full lg:w-auto"
                type="button"
                variant="outline"
                onClick={handleResetFilters}
              >
                <RotateCcw className="mr-1.5 size-4" />
                Đặt lại
              </Button>
              <Button className="w-full lg:w-auto" type="submit">
                <FilterIcon className="mr-1.5 size-4" />
                Lọc
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section aria-label="Danh sách phiên ôn tập" className="col-span-full">
        <StudySessionList
          filter={appliedFilters}
          onContinue={handleContinueSession}
          onResetFilter={handleResetFilters}
          onSelect={handleViewSessionDetail}
          onCreate={() => {
            setIsCreateModalOpen(true);
          }}
        />
      </section>

      <CreateStudySessionDialog
        isLoading={isPending}
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onStartSession={handleStartNewSession}
      />
    </>
  );
}

export default SessionStudy;
