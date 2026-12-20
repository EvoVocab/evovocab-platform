import { config } from '@/config/api-config';
import { NotebookControllerApiFactory } from '@evovocab/shared-api';

export const notebookApi = NotebookControllerApiFactory(config);
