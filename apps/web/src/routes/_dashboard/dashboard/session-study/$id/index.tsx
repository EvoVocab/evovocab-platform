import SessionStudyReview from '@/features/session-study/components/session-study-review';
import { createFileRoute, useParams } from '@tanstack/react-router';

function RouteComponent() {
  const { id } = useParams({ from: '/_dashboard/dashboard/session-study/$id/' });
  return <SessionStudyReview sessionId={id} />;
}

export const Route = createFileRoute('/_dashboard/dashboard/session-study/$id/')({
  component: RouteComponent,
});
