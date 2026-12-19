import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@evovocab/ui';

interface LeaveSessionAlertDialogProps {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
}

export function LeaveSessionAlertDialog({ open, onStay, onLeave }: LeaveSessionAlertDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onStay();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Bạn muốn rời khỏi phiên ôn tập?</AlertDialogTitle>
          <AlertDialogDescription>
            Phiên ôn tập vẫn đang diễn ra. Nếu rời trang lúc này, câu trả lời đang chọn chưa gửi sẽ
            không được lưu lại.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onStay}>Ở lại ôn tập</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={onLeave}
          >
            Rời trang
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
