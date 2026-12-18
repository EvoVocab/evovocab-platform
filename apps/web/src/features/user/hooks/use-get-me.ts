import { useQuery } from '@tanstack/react-query';
import { Configuration, UserControllerApiFactory } from '@evovocab/shared-api';
import { config } from '@/config/api-config';
import { useAuthStore } from '@evovocab/store';
import { DEFAULT_USE_FAKE_API } from '@/utilities';

interface UseGetMeProps {
  useFakeApi?: boolean;
}

function useGetMe({ useFakeApi = DEFAULT_USE_FAKE_API }: UseGetMeProps) {
  const accessToken = useAuthStore((state) => state.accessToken);

  const me = useQuery({
    queryKey: ['me'],
    enabled: Boolean(accessToken) && !useFakeApi,
    queryFn: async () => {
      if (!accessToken) {
        throw new Error('Access token is not available');
      }

      const response = await UserControllerApiFactory(
        new Configuration({
          ...config,
          accessToken,
        }),
      ).getMe();
      return response.data.data;
    },
  });

  return me;
}

export { useGetMe };
