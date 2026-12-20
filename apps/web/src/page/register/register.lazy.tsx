import * as React from 'react';
import { RegisterForm } from '@/features/auth/components/register-form';
import type { UseFormReturn } from 'react-hook-form';
import type { RegisterFormValues } from '@/features/auth/schemas/register.schema';
import { toast } from 'sonner';
import type { ErrorResponse } from '@evovocab/shared-api';
import { HttpStatusCode, isAxiosError } from 'axios';
import { useRegister } from '@/features/auth/hooks/use-register';
import { useRouter } from '@tanstack/react-router';
function Register() {
  const [form, setForm] = React.useState<UseFormReturn<RegisterFormValues> | undefined>();
  const { mutateAsync: registerAsync, isPending } = useRegister(form);
  const router = useRouter();

  return (
    <div className="col-span-4 flex flex-col items-center gap-8 py-8 sm:col-start-2 lg:col-span-6 lg:col-start-4 lg:pt-24 lg:pb-12">
      <RegisterForm
        // Tính năng đang phát triển
        // onGoogleLogin={() => {
        //   console.log('Google login clicked');
        // }}
        isSubmitting={isPending}
        onSubmitForm={async (form, data) => {
          // console.log('Form submitted with data:', data);
          setForm(form);
          await registerAsync(data, {
            onSuccess: (response) => {
              const { message } = response;

              toast.success(message);

              void router.navigate({
                to: '/login',
              });
            },
            onError: (error) => {
              if (isAxiosError<ErrorResponse>(error)) {
                const responseData = error.response?.data;
                const statusCode = error.response?.status;
                if (statusCode === HttpStatusCode.Conflict) {
                  const message = responseData?.detail;
                  if (!message) return;

                  form.setError('email', {
                    type: 'server',
                    message,
                  });
                }
              }
            },
          });
        }}
      />
    </div>
  );
}

export default Register;
