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
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

function DeleteNotebookEntryAlertDialog({
  open,
  word,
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
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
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
