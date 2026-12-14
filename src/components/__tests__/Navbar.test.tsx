import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { vi, describe, it, expect } from 'vitest';
import Navbar from '../Navbar';
import menuData from '@/data/menu.json';
import { NAV_OVERFLOW_HREFS } from '@/hooks/use-desktop-nav-overflow';

// useMenuItems is deliberately NOT mocked: it reads src/data/menu.json
// synchronously, so exercising the real hook makes these tests a guard on the
// menu data itself (see the "Blogg" case) rather than on a fixture that can
// drift away from what ships.
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: 'no', changeLanguage: vi.fn() },
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));

const HOME = '/';
const CONTACT = '/kontakt';
const inlineItems = menuData.no.filter((item) => item.href !== HOME && item.href !== CONTACT);
const contactItem = menuData.no.find((item) => item.href === CONTACT)!;

let location: { pathname: string; search: string } | null = null;

/** Where the router ended up, as a path a reader could paste into the bar. */
function currentLocation() {
  return location ? `${location.pathname}${location.search}` : null;
}

function LocationProbe() {
  location = useLocation();
  return null;
}

function renderNavbar(path = HOME) {
  location = null;
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
      <LocationProbe />
    </MemoryRouter>
  );
}

describe('Navbar', () => {
  it('renders every menu entry except home and contact in the bar or the Mer menu', () => {
    renderNavbar();

    const overflowCandidates = new Set<string>(NAV_OVERFLOW_HREFS);

    expect(inlineItems.length).toBeGreaterThan(0);
    for (const item of inlineItems) {
      const inline = screen.queryByRole('link', { name: item.name });
      if (inline) {
        expect(inline).toHaveAttribute('href', item.href);
        continue;
      }
      if (!overflowCandidates.has(item.href)) {
        throw new Error(`Expected inline nav link for ${item.name}`);
      }

      const mer = screen.getByRole('button', { name: 'Mer' });
      fireEvent.click(mer);
      expect(screen.getByRole('menuitem', { name: item.name })).toHaveAttribute('href', item.href);
      fireEvent.click(mer);
    }
  });

  it('keeps the blog reachable from the navigation', () => {
    renderNavbar();

    // The blog shipped without a nav entry once already; this pins it.
    expect(screen.getByRole('link', { name: 'Blogg' })).toHaveAttribute('href', '/blogg');
  });

  it('renders contact as the call-to-action rather than an inline link', () => {
    renderNavbar();

    const cta = screen.getByRole('link', { name: new RegExp(contactItem.name) });
    expect(cta).toHaveAttribute('href', CONTACT);
    // Home is not an inline link either — it lives on the logo and in the drawer.
    expect(screen.queryByRole('link', { name: 'Hjem' })).not.toBeInTheDocument();
  });

  it('wires the menu button to the drawer with aria-expanded and aria-controls', () => {
    renderNavbar();

    const menu = screen.getByLabelText('Åpne meny');
    expect(menu).toHaveAttribute('aria-expanded', 'false');
    expect(menu).toHaveAttribute('aria-controls', 'nav-mobile-drawer');
  });

  it('opens the mobile drawer and closes it again', () => {
    renderNavbar();

    expect(screen.queryByRole('link', { name: 'Hjem' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Åpne meny'));

    // "Hjem" only exists inside the drawer, so it is an unambiguous marker
    // that the drawer mounted.
    expect(screen.getByRole('link', { name: 'Hjem' })).toHaveAttribute('href', HOME);
    expect(within(screen.getByRole('dialog')).getByRole('button', { name: 'Lukk meny' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Søk på nettstedet i menyen' })).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole('dialog')).getByLabelText('Lukk meny'));

    expect(screen.queryByRole('link', { name: 'Hjem' })).not.toBeInTheDocument();
  });

  it('closes the drawer on Escape and returns focus to the menu button', async () => {
    renderNavbar();

    const menu = screen.getByLabelText('Åpne meny');
    menu.focus();
    fireEvent.click(menu);

    expect(screen.getByRole('dialog', { name: 'Mobilmeny' })).toBeInTheDocument();
    expect(menu).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Mobilmeny' })).not.toBeInTheDocument();
    });
    expect(menu).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => {
      expect(menu).toHaveFocus();
    });
  });

  function expectNoNavSearch() {
    expect(screen.queryByRole('search')).not.toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Søk på nettstedet')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/search the site/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Åpne meny'));

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  }

  describe('nav search locale gating', () => {
    describe('English paths', () => {
      it.each(['/en', '/en/tjenester'] as const)(
        'renders no nav search on %s',
        (path) => {
          renderNavbar(path);
          expectNoNavSearch();
        }
      );
    });

    describe('Norwegian paths', () => {
      it.each(['/', '/endringer'] as const)('keeps search in the menu only on %s', (path) => {
        renderNavbar(path);

        // The header itself has no search: the icon link and the field were removed.
        expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
        expect(screen.queryByLabelText('Søk på nettstedet')).not.toBeInTheDocument();

        fireEvent.click(screen.getByLabelText('Åpne meny'));
        expect(screen.getByRole('searchbox', { name: 'Søk på nettstedet i menyen' })).toBeInTheDocument();
      });
    });
  });

  it('offers a search box that hands the query to the search results page', () => {
    renderNavbar();
    fireEvent.click(screen.getByLabelText('Åpne meny'));

    // The front page shipped with no search box at all: search lived on /blogg
    // and /caser, so a reader who landed anywhere else had nowhere to type.
    const box = screen.getByRole('searchbox');
    // The name says the site, not the articles: /blogg answers with the site's
    // own pages too, so promising less than that sends readers away. It also
    // names the location, so it cannot share a name with #blogg-sok on /blogg.
    // The search lives in the mobile menu only; the header has no search field.
    expect(box).toHaveAccessibleName('Søk på nettstedet i menyen');

    fireEvent.change(box, { target: { value: '  tilskuddsportal  ' } });
    fireEvent.submit(box.closest('form')!);

    expect(currentLocation()).toBe('/blogg?q=tilskuddsportal');
  });

  it('sends an empty search to the results page rather than nowhere', () => {
    renderNavbar();
    fireEvent.click(screen.getByLabelText('Åpne meny'));

    fireEvent.submit(screen.getByRole('searchbox').closest('form')!);

    expect(currentLocation()).toBe('/blogg');
  });

  it('offers no language picker, because the site is Norwegian only', () => {
    renderNavbar();

    // The picker switched language client-side on one URL, so Google only ever
    // had a Norwegian page to index and the English and Arabic copy earned no
    // search traffic while costing 66 KB in every bundle. Removing it is the
    // decision; this is what stops a future change quietly reintroducing a
    // switcher without the prefixed URLs and hreflang that would make it work.
    for (const name of ['Norsk', 'English', 'العربية']) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    }
    expect(screen.queryByRole('group', { name: /språk|language/i })).not.toBeInTheDocument();
  });

  it('names the theme and menu buttons in Norwegian through i18n', () => {
    renderNavbar();

    expect(screen.getByLabelText('Bytt tema')).toBeInTheDocument();
    expect(screen.getByLabelText('Åpne meny')).toBeInTheDocument();
    expect(screen.queryByLabelText('Toggle theme')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Open menu')).not.toBeInTheDocument();
  });

  it('exposes the logo as a link home', () => {
    renderNavbar('/tjenester');

    expect(screen.getAllByAltText('Xala Technologies')[0]).toBeInTheDocument();
  });

  it('shows a single logo when the mobile menu is open', () => {
    renderNavbar();

    fireEvent.click(screen.getByLabelText('Åpne meny'));

    // The header paints above the drawer. A second logo in the drawer stacks
    // on the header mark; the open menu must leave exactly one.
    expect(document.querySelectorAll('img[alt="Xala Technologies"]')).toHaveLength(1);
  });
});
