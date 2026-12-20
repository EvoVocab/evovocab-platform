import SessionStudy from '@/page/session-study/session-study';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_dashboard/dashboard/session-study/')({
  component: SessionStudy,
});
