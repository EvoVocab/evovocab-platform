import { config } from '@/config/api-config';
import { VocabularyControllerApiFactory } from '@evovocab/shared-api';

export const vocabApi = VocabularyControllerApiFactory(config);
