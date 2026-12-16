import VocabDetail from '@/page/vocab/vocab-detail.lazy';
import { createFileRoute, useParams } from '@tanstack/react-router';

function Page() {
  const { id } = useParams({ from: '/_main/vocab/$id/' });
  return <VocabDetail vocabId={Number(id)} />;
}

export const Route = createFileRoute('/_main/vocab/$id/')({
  component: Page,
});
