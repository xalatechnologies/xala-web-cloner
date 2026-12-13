import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { localeFromPath } from '@/lib/locale-path';

/**
 * Keeps i18n in step with the URL. The first load needs no help (config.ts
 * reads the path before first render); this covers in-app navigation between
 * /en and the Norwegian URLs. A layout effect, not a plain effect, so the
 * language changes before the browser paints and no frame shows new URL with
 * old-language text. Resources are bundled, so the change is synchronous.
 */
const LocaleSync = () => {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const locale = localeFromPath(pathname);

  useLayoutEffect(() => {
    if (i18n.language !== locale) void i18n.changeLanguage(locale);
  }, [i18n, locale]);

  return null;
};

export default LocaleSync;
