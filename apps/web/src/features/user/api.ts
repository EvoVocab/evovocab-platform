import { config } from '@/config/api-config';
import { UserControllerApiFactory } from '@evovocab/shared-api';

export const userApi = UserControllerApiFactory(config);
