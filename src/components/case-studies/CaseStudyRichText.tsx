import { Fragment, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@/lib/localized-router';
import { InNorwegianLabel } from '@/components/InNorwegianLabel';
import { isAllowedHref, isExternalHref } from '@/lib/markdownLinkHref';
import { isNorwegianBlogHref } from '@/lib/norwegianBlogHref';
import { parseMarkdownLinks } from '@/lib/markdownLinks';

function InlineLinks({ text }: { text: string }) {
  const { i18n } = useTranslation();
  const inEnglish = i18n.language?.toLowerCase().startsWith('en');
  const links = parseMarkdownLinks(text);
  if (!links.length) return <>{text}</>;

  const nodes: ReactNode[] = [];
  let last = 0;
  let index = 0;
  for (const link of links) {
    if (link.start > last) nodes.push(text.slice(last, link.start));
    const label = link.label;
    const href = link.href.trim();
    const key = `${href}-${index++}`;
    if (!isAllowedHref(href)) {
      nodes.push(label);
    } else if (href.startsWith('/') || href.startsWith('#')) {
      const labelled = inEnglish && isNorwegianBlogHref(href);
      nodes.push(
        <Link
          key={key}
          to={href}
          className={`font-medium text-primary underline underline-offset-4 hover:text-primary/90 ${
            labelled ? 'inline-flex flex-wrap items-baseline gap-x-1' : ''
          }`}
        >
          {label}
          {labelled ? <InNorwegianLabel /> : null}
        </Link>
      );
    } else if (isExternalHref(href)) {
      nodes.push(
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline underline-offset-4 hover:text-primary/90"
        >
          {label}
        </a>
      );
    } else {
      nodes.push(
        <a key={key} href={href} className="font-medium text-primary underline underline-offset-4 hover:text-primary/90">
          {label}
        </a>
      );
    }
    last = link.end;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

/** Paragraphs of approved case copy, with markdown links kept clickable. */
export function CaseStudyRichText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const paragraphs = text.split(/\n\n+/).filter(Boolean);
  return (
    <>
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 48)} className={className}>
          <InlineLinks text={paragraph} />
        </p>
      ))}
    </>
  );
}

export function CaseStudyRichInline({ text }: { text: string }) {
  return (
    <Fragment>
      <InlineLinks text={text} />
    </Fragment>
  );
}
