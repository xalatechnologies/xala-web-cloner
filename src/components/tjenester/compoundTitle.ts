/**
 * Norwegian compound titles.
 *
 * U+00AD is the marker for a compound boundary. Chromium in this project does
 * not paint it: the character stays 0px wide and the line breaks on the next
 * letter. The visible form is therefore a nowrap piece plus a real hyphen,
 * which is what shows up at the break.
 *
 * aria-label and JSON stay on the plain title. This marker never goes there.
 */
const SHY = '\u00AD';

const WORDS: Record<string, string> = {
  Saksbehandlingsplattform: `Saksbehandlings${SHY}plattform`,
  Saksbehandlingssystem: `Saksbehandlings${SHY}system`,
  Saksbehandlingssystemer: `Saksbehandlings${SHY}systemer`,
  'SaaS-applikasjonsutvikling': `SaaS-applikasjons${SHY}utvikling`,
  Systemintegrasjon: `System${SHY}integrasjon`,
  fagsystemer: `fag${SHY}systemer`,
  Tilskuddsportal: `Tilskudds${SHY}portal`,
  Bevillingsportal: `Bevillings${SHY}portal`,
};

/** Insert U+00AD at known compound boundaries. Other languages and words pass through. */
export function compoundTitle(title: string, language: string = 'no'): string {
  if (!/^(no|nb|nn)/i.test(language)) return title;
  const exact = WORDS[title];
  if (exact) return exact;
  return title
    .split(/(\s+)/)
    .map((part) => WORDS[part] ?? part)
    .join('');
}

/** Prerender HTML. Pieces that can break carry a trailing hyphen. */
export function compoundTitleHtml(title: string, language: string): string {
  return compoundPieces(compoundTitle(title, language))
    .map((piece) => {
      if (piece.space) return piece.text;
      if (!piece.hyphen) return escapeHtml(piece.text);
      return `<span class="whitespace-nowrap">${escapeHtml(piece.text)}-</span>`;
    })
    .join('');
}

export interface CompoundPiece {
  text: string;
  space: boolean;
  /** A hyphen is painted after this piece, and the next piece may start a new line. */
  hyphen: boolean;
}

export function compoundPieces(visual: string): CompoundPiece[] {
  const pieces: CompoundPiece[] = [];
  for (const token of visual.split(/(\s+)/)) {
    if (/^\s+$/.test(token)) {
      pieces.push({ text: token, space: true, hyphen: false });
      continue;
    }
    if (!token.includes(SHY)) {
      pieces.push({ text: token, space: false, hyphen: false });
      continue;
    }
    const parts = token.split(SHY);
    parts.forEach((part, index) => {
      pieces.push({ text: part, space: false, hyphen: index < parts.length - 1 });
    });
  }
  return pieces;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const TITLE_ID = (slug: string) => `tjeneste-${slug}-title`;
export const OPEN_ID = (slug: string) => `tjeneste-${slug}-open`;

export const OVERVIEW_LIST_CLASS = 'mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3';
export const OVERVIEW_LINK_CLASS =
  'group flex h-full min-w-0 flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background md:p-8';
export const OVERVIEW_TITLE_CLASS = 'card-heading manual-hyphen min-w-0 flex-1 basis-[14rem]';
