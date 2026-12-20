import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_dashboard/dashboard/')({
  beforeLoad: () => {
    return redirect({
      to: '/dashboard/vocab-lookup',
      replace: true,
    });
  },
});
