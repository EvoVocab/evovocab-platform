import { config } from '@/config/api-config';
import { StudySessionControllerApiFactory } from '@evovocab/shared-api';

export const sessionStudyApi = StudySessionControllerApiFactory(config);
