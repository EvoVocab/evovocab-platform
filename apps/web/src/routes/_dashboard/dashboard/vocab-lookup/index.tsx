import VocabLookup from '@/page/vocab/vocab-lookup.lazy';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_dashboard/dashboard/vocab-lookup/')({
  component: VocabLookup,
});
