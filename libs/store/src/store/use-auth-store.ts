import { create } from 'zustand';
import { toast } from 'sonner';
import { persist, createJSONStorage, devtools } from 'zustand/middleware';
import { createSafeStorage, loggerMiddleware } from '../shared';
import { isDevelopment } from '@evovocab/shared-utils';

interface AuthState {
  accessToken: string | null;
  setAccessToken: (accessToken: string) => void;
  clearAccessToken: () => void;
}

const useAuthStore = create<AuthState>()(
  devtools(
    loggerMiddleware(
      persist(
        (set) => ({
          accessToken: null,
          setAccessToken: (accessToken) => set({ accessToken }),
          clearAccessToken: () => set({ accessToken: null }),
        }),
        {
          name: 'auth-storage',
          partialize: (state) => ({
            accessToken: state.accessToken,
          }),
          storage: createJSONStorage(() =>
            createSafeStorage('local', () => {
              toast.error(`Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau`);
            }),
          ),
        },
      ),
      'AuthStore',
    ),
    {
      name: 'AuthStore',
      enabled: isDevelopment(import.meta.env),
    },
  ),
);

export { useAuthStore };
