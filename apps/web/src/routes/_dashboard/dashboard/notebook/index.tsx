import Notebook from '@/page/notebook/notebook';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_dashboard/dashboard/notebook/')({
  component: Notebook,
});
