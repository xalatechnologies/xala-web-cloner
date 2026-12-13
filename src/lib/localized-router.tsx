/**
 * Drop-in for 'react-router-dom' that keeps visitors in their language.
 *
 * Every other export is passed straight through. Link, NavLink, Navigate and
 * useNavigate are replaced with versions that put internal targets under /en
 * when the current URL is English, so no component has to know about languages.
 */
import { forwardRef } from 'react';
import type { ComponentProps } from 'react';
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  Navigate as RouterNavigate,
  useLocation,
  useNavigate as useRouterNavigate,
} from 'react-router-dom';
import type { To, NavigateOptions } from 'react-router-dom';
import { localeFromPath, withLocale } from '@/lib/locale-path';
import type { SiteLocale } from '@/lib/locale-path';

export * from 'react-router-dom';

export function useLocale(): SiteLocale {
  return localeFromPath(useLocation().pathname);
}

function localize(to: To, locale: SiteLocale): To {
  if (typeof to === 'string') return withLocale(to, locale);
  if (to.pathname) return { ...to, pathname: withLocale(to.pathname, locale) };
  return to;
}

export const Link = forwardRef<HTMLAnchorElement, ComponentProps<typeof RouterLink>>(
  function Link({ to, ...rest }, ref) {
    return <RouterLink ref={ref} to={localize(to, useLocale())} {...rest} />;
  },
);

export const NavLink = forwardRef<HTMLAnchorElement, ComponentProps<typeof RouterNavLink>>(
  function NavLink({ to, ...rest }, ref) {
    return <RouterNavLink ref={ref} to={localize(to, useLocale())} {...rest} />;
  },
);

export function Navigate({ to, ...rest }: ComponentProps<typeof RouterNavigate>) {
  return <RouterNavigate to={localize(to, useLocale())} {...rest} />;
}

export function useNavigate() {
  const navigate = useRouterNavigate();
  const locale = useLocale();
  return (to: To | number, options?: NavigateOptions) =>
    typeof to === 'number' ? navigate(to) : navigate(localize(to, locale), options);
}
