import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import no from './locales/no.json';
import en from './locales/en.json';
import { localeFromPath } from '@/lib/locale-path';

/**
 * Norwegian at the unprefixed URLs, English under /en.
 *
 * The URL is the only source of truth: language is read from the path before
 * first render and kept in step on navigation by LocaleSync. No detector and no
 * localStorage, so every address shows the same language to every visitor and
 * to Google, which is what hreflang needs. Arabic stays out of supportedLngs.
 */
i18n.use(initReactI18next).init({
  lng: typeof window === 'undefined' ? 'no' : localeFromPath(window.location.pathname),
  fallbackLng: 'no',
  supportedLngs: ['no', 'en'],
  resources: {
    no: { translation: no },
    en: { translation: en },
  },
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
