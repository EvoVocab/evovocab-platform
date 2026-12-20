import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@evovocab/ui';

interface DeleteNotebookEntryAlertDialogProps {
  open: boolean;
  word: string;
  isLoading?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

function DeleteNotebookEntryAlertDialog({
  open,
  word,
  isLoading,
  onOpenChange,
  onConfirm,
}: DeleteNotebookEntryAlertDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xóa từ vựng khỏi sổ tay</AlertDialogTitle>
          <AlertDialogDescription>
            Bạn có chắc muốn xóa từ <strong className="text-foreground">{word}</strong>? Từ vựng sẽ
            được xóa khỏi sổ tay.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Hủy</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={isLoading}
            onClick={onConfirm}
          >
            Xác nhận
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export { DeleteNotebookEntryAlertDialog };
