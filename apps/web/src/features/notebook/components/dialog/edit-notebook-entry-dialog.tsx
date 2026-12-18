import * as React from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Switch,
} from '@evovocab/ui';
import { STATUS_LABEL } from '../../__mock__/notebook-mock';
import type { NotebookEntryItem } from '../../type';

export type ToggleableNotebookStatus = typeof STATUS_LABEL.REVIEWING;

type PendingAction = 'status' | null;

interface EditNotebookEntryDialogProps {
  entry: NotebookEntryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleStatus: (
    id: NotebookEntryItem['id'],
    nextStatus: ToggleableNotebookStatus,
  ) => Promise<void> | void;
}

function EditNotebookEntryDialog({
  entry,
  open,
  onOpenChange,
  onToggleStatus,
}: EditNotebookEntryDialogProps) {
  const [pendingAction, setPendingAction] = React.useState<PendingAction>(null);

  React.useEffect(() => {
    if (!open) {
      setPendingAction(null);
    }
  }, [open]);

  if (!entry) return null;
  const isNewStatus = entry.status === STATUS_LABEL.NEW;
  const isReviewing = entry.status === STATUS_LABEL.REVIEWING;
  const isBusy = pendingAction !== null;

  const statusLabel = STATUS_LABEL.NEW;
  const reviewingLabel = STATUS_LABEL.REVIEWING;
  const pausedLabel = STATUS_LABEL.PAUSED;

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (isBusy && !nextOpen) return;
    onOpenChange(nextOpen);
  };

  const handleToggleStatus = async (checked: boolean) => {
    if (isNewStatus || isBusy) return;
    setPendingAction('status');
    try {
      await onToggleStatus(entry.id, checked ? STATUS_LABEL.REVIEWING : STATUS_LABEL.PAUSED);
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] overflow-y-auto sm:w-full sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>Chỉnh sửa từ vựng: {entry.word}</DialogTitle>
          <DialogDescription>Cập nhật trạng thái ôn tập.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="border-border space-y-2 rounded-lg border p-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-medium">Trạng thái ôn tập</div>
                <div className="text-muted-foreground text-xs">
                  Hiện tại: <strong>{statusLabel}</strong>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span
                  className={
                    !isReviewing && !isNewStatus ? 'font-semibold' : 'text-muted-foreground'
                  }
                >
                  {pausedLabel}
                </span>
                <Switch
                  aria-label={`Chuyển trạng thái ôn tập giữa ${reviewingLabel} và ${pausedLabel}`}
                  checked={isReviewing}
                  disabled={isNewStatus || isBusy}
                  onCheckedChange={(checked) => {
                    void handleToggleStatus(checked);
                  }}
                />
                <span className={isReviewing ? 'font-semibold' : 'text-muted-foreground'}>
                  {reviewingLabel}
                </span>
                {pendingAction === 'status' && (
                  <Loader2 className="text-muted-foreground size-3.5 animate-spin" />
                )}
              </div>
            </div>

            {isNewStatus && (
              <p className="text-muted-foreground text-xs">
                Từ ở trạng thái &ldquo;{STATUS_LABEL.NEW}&rdquo; sẽ tự động chuyển sang &ldquo;
                {reviewingLabel}&rdquo; sau lần ôn tập đầu tiên.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { EditNotebookEntryDialog };
