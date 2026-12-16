import VocabDetail from '@/page/vocab/vocab-detail.lazy';
import { createFileRoute, useParams } from '@tanstack/react-router';

function Page() {
  const { id } = useParams({ from: '/_dashboard/dashboard/vocab-lookup/$id/' });
  return <VocabDetail vocabId={Number(id)} />;
}

export const Route = createFileRoute('/_dashboard/dashboard/vocab-lookup/$id/')({
  component: Page,
});
