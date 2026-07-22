// src/services/i18n.service.ts
import { axiosClient } from '../api/axiosClient';
import type { TranslationKeys } from '../types/i18n';

export const i18nService = {
  getTranslations: async (locale: string): Promise<TranslationKeys> => {
    const response = await axiosClient.get<TranslationKeys>('/core/i18n', {
      params: { locale },
    });
    return response.data;
  },
};