import { DashboardLayout } from '@/components/layouts';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { useAuthStore } from '@evovocab/store';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_dashboard')({
  beforeLoad: () => {
    const { accessToken } = useAuthStore.getState();

    if (!accessToken && !DEFAULT_USE_FAKE_API) {
      return redirect({
        to: '/',
        replace: true,
      });
    }

    return;
  },
  component: () => (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  ),
});
