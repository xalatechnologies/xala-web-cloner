import { useCallback, useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from '@/lib/localized-router';
import { ChevronDown } from 'lucide-react';
import { NAV_FOCUS } from '@/components/nav/nav-focus';

export type NavMoreMenuItem = {
  id: string;
  href: string;
  name: string;
  label: ReactNode;
  isActive: boolean;
};

type NavMoreMenuProps = {
  isEnglish: boolean;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  items: NavMoreMenuItem[];
};

const PANEL_ID = 'nav-more-panel';

export function NavMoreMenu({ isEnglish, isOpen, onOpen, onClose, items }: NavMoreMenuProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const closeAndFocus = useCallback(() => {
    onClose();
    requestAnimationFrame(() => buttonRef.current?.focus());
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeAndFocus();
      }
    };

    const onPointerDown = (event: MouseEvent) => {
      const panel = panelRef.current;
      const target = event.target as Node;
      if (panel?.contains(target) || buttonRef.current?.contains(target)) return;
      closeAndFocus();
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [isOpen, closeAndFocus]);

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (isOpen) closeAndFocus();
      else onOpen();
    }
  };

  const label = isEnglish ? 'More' : 'Mer';

  if (items.length === 0) return null;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        id="nav-more-button"
        data-nav-more-button
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        aria-label={label}
        onClick={() => (isOpen ? closeAndFocus() : onOpen())}
        onKeyDown={onButtonKeyDown}
        className={`group relative inline-flex min-h-11 min-w-9 min-[1536px]:min-w-11 items-center justify-center gap-0.5 whitespace-nowrap px-1 min-[1536px]:px-2.5 min-[1440px]:px-3 py-2.5 text-[11px] min-[1440px]:text-[13px] font-semibold uppercase tracking-[0.08em] min-[1440px]:tracking-[0.12em] rounded-md text-muted-foreground hover:text-foreground ${NAV_FOCUS}`}
      >
        <span className="hidden min-[1536px]:inline">{label}</span>
        <ChevronDown aria-hidden className={`h-3.5 w-3.5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          id={PANEL_ID}
          className="absolute left-1/2 top-full z-50 mt-2 min-w-[11rem] -translate-x-1/2 rounded-lg border border-border/70 bg-background/95 p-1.5 shadow-lg backdrop-blur-xl"
        >
          {items.map((item) => (
            <Link
              key={item.id}
              to={item.href}
              aria-current={item.isActive ? 'page' : undefined}
              data-nav-desktop-link={item.href}
              onClick={onClose}
              className={`flex min-h-11 items-center rounded-md px-3 py-2 text-[11px] min-[1440px]:text-[13px] font-semibold uppercase tracking-[0.08em] min-[1440px]:tracking-[0.12em] ${NAV_FOCUS} ${
                item.isActive ? 'text-foreground bg-accent/50' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}