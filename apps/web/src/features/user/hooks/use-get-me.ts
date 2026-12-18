import { useQuery } from '@tanstack/react-query';
import { DEFAULT_USE_FAKE_API } from '@/utilities';
import { userApi } from '../api';

interface UseGetMeProps {
  useFakeApi?: boolean;
}

function useGetMe({ useFakeApi = DEFAULT_USE_FAKE_API }: UseGetMeProps) {
  const me = useQuery({
    queryKey: ['me'],
    enabled: !useFakeApi,
    queryFn: async () => {
      const response = await userApi.getMe();
      return response.data.data;
    },
  });

  return me;
}

export { useGetMe };
