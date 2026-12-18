import * as React from 'react';
import { LoginForm } from '@/features/auth/components/login-form';
import type { UseFormReturn } from 'react-hook-form';
import type { LoginFormValues } from '@/features/auth/schemas/login.schema';
import { useLogin } from '@/features/auth/hooks/use-login';
import { toast } from 'sonner';
import type { ErrorResponse } from '@evovocab/shared-api';
import { HttpStatusCode, isAxiosError } from 'axios';
import { useAuthStore } from '@evovocab/store';
import { useRouter } from '@tanstack/react-router';

function Login() {
  const [form, setForm] = React.useState<UseFormReturn<LoginFormValues> | undefined>();
  const { mutateAsync: loginAsync, isPending } = useLogin(form);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const router = useRouter();

  return (
    <div className="col-span-4 flex flex-col items-center gap-8 py-8 sm:col-start-2 lg:col-span-6 lg:col-start-4 lg:pt-24 lg:pb-12">
      <LoginForm
        // Tính năng đang phát triển
        // onGoogleLogin={() => {
        //   console.log('Google login clicked');
        // }}
        isSubmitting={isPending}
        onSubmitForm={async (form, data) => {
          // console.log('Form submitted with data:', data);
          setForm(form);
          await loginAsync(data, {
            onSuccess: (response) => {
              const { data, message } = response;

              if (data?.accessToken === undefined) {
                toast.error('Đăng nhập thất bại. Vui lòng thử lại sau');
                return;
              }

              setAccessToken(data.accessToken);
              toast.success(message);

              void router.navigate({
                to: '/dashboard',
                replace: true,
              });
            },
            onError: (error) => {
              if (isAxiosError<ErrorResponse>(error)) {
                const responseData = error.response?.data;
                const statusCode = error.response?.status;
                if (statusCode === HttpStatusCode.Unauthorized) {
                  const message = responseData?.detail;
                  if (!message) return;

                  form.setError('email', {
                    type: 'server',
                    message,
                  });

                  form.setValue('password', '');
                }
              }
            },
          });
        }}
      />
    </div>
  );
}

export default Login;
