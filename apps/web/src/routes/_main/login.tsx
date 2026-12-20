import { createFileRoute } from '@tanstack/react-router';
import Login from '@/page/login/login.lazy';

export const Route = createFileRoute('/_main/login')({
  component: Login,
});
