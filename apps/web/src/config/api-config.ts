import { Configuration } from '@evovocab/shared-api';
import { useAuthStore } from '@evovocab/store';

export const config = new Configuration({
  basePath: import.meta.env.VITE_API_BASE_URL,
  accessToken: () => useAuthStore.getState().accessToken ?? '',
});
