import type { ErrorResponseDto } from '@evovocab/shared-api';
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { AxiosError, HttpStatusCode, isAxiosError } from 'axios';
import { toast } from 'sonner';

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, _query) => {
      if (isAxiosError<ErrorResponseDto>(error)) {
        const responseData = error.response?.data;
        const statusCode = error.response?.status;

        if (error.code === AxiosError.ERR_NETWORK || error.code === AxiosError.ECONNREFUSED) {
          toast.error('Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng của bạn.');
          return;
        }

        if (error.code === AxiosError.ETIMEDOUT) {
          toast.error('Kết nối quá hạn. Máy chủ phản hồi quá chậm.');
          return;
        }

        if (statusCode === HttpStatusCode.InternalServerError) {
          toast.error(responseData?.detail || 'Đã xảy ra lỗi. Vui lòng thử lại sau.');
        }
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (isAxiosError<ErrorResponseDto>(error)) {
        const responseData = error.response?.data;
        const statusCode = error.response?.status;

        if (error.code === AxiosError.ERR_NETWORK) {
          toast.error('Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng của bạn.');
          return;
        }

        if (error.code === AxiosError.ETIMEDOUT) {
          toast.error('Kết nối quá hạn. Máy chủ phản hồi quá chậm.');
          return;
        }

        if (statusCode === HttpStatusCode.InternalServerError) {
          toast.error(responseData?.detail || 'Đã xảy ra lỗi. Vui lòng thử lại sau.');
        }

        if (statusCode === HttpStatusCode.UnprocessableEntity) {
          const errors = responseData?.errors;

          if (!errors) {
            return;
          }

          const form = mutation.meta?.form;

          if (form) {
            Object.entries(errors).forEach(([field, messages]) => {
              const message = Array.isArray(messages) ? messages.join(', ') : messages;
              if (!message) return;

              form.setError(field, {
                type: 'server',
                message,
              });
            });
          }

          return;
        }
      }
    },
  }),
});

export { queryClient };
