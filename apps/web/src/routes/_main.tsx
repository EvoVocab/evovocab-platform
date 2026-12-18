import { MainLayout } from '@/components/layouts';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { useAuthStore } from '@evovocab/store';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_main')({
  beforeLoad: (): ReturnType<typeof redirect> | undefined => {
    const { accessToken } = useAuthStore.getState();

    if (accessToken && !DEFAULT_USE_FAKE_API) {
      return redirect({
        to: '/dashboard',
        replace: true,
      });
    }

    return;
  },
  component: () => (
    <MainLayout>
      <Outlet />
    </MainLayout>
  ),
});
