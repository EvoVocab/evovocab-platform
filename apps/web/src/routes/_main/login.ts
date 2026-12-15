import Login from '@/page/login/login.lazy';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_main/login')({
  component: Login,
});
