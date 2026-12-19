import { createFileRoute, useParams } from '@tanstack/react-router';
import SessionStudyDetail from '@/features/session-study/components/session-study-detail';

function RouteComponent() {
  const { id } = useParams({ from: '/_dashboard/dashboard/session-study/$id/result' });
  return <SessionStudyDetail sessionId={id} />;
}

export const Route = createFileRoute('/_dashboard/dashboard/session-study/$id/result')({
  component: RouteComponent,
});
