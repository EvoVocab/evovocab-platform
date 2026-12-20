import { useMutation } from '@tanstack/react-query';
import { AuthControllerApiFactory, type LoginRequest } from '@evovocab/shared-api';
import type { UseFormReturn } from 'react-hook-form';
import { config } from '@/config/api-config';
import type { LoginFormValues } from '../schemas/login.schema';

function useLogin(form?: UseFormReturn<LoginFormValues>) {
  const login = useMutation({
    mutationKey: ['login'],
    meta: {
      form,
    },
    mutationFn: async (data: LoginRequest) => {
      const response = await AuthControllerApiFactory(config).login(data);
      return response.data;
    },
  });

  return login;
}

export { useLogin };
