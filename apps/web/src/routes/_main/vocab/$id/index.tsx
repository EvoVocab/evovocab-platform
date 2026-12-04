import { VocabDetail } from '@/page/vocab/vocab-detail.lazy';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_main/vocab/$id/')({
  component: VocabDetail,
});
