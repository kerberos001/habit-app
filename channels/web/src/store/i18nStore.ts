// src/store/i18nStore.ts
import { create } from 'zustand';
import { i18nService } from '../services/i18n.service';
import type { TranslationKeys } from '../types/i18n';

interface I18nState {
  locale: string;
  translations: TranslationKeys;
  isLoading: boolean;
  error: string | null;
}

interface I18nActions {
  fetchTranslations: (locale: string) => Promise<void>;
  t: (key: string, defaultValue?: string) => string;
}

type I18nStore = I18nState & I18nActions;

export const useI18nStore = create<I18nStore>((set, get) => ({
  locale: 'es',
  translations: {},
  isLoading: false,
  error: null,

  fetchTranslations: async (locale) => {
    set({ isLoading: true, error: null, locale });
    try {
      const translations = await i18nService.getTranslations(locale);
      set({ translations, isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'No se pudieron cargar las traducciones',
      });
    }
  },

  // Helper para buscar traducciones de forma segura
  t: (key, defaultValue) => {
    const { translations } = get();
    return translations[key] || defaultValue || key;
  },
}));