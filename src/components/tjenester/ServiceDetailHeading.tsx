import { Fragment, type ReactNode } from 'react';

interface ServiceDetailHeadingProps {
  /** Display copy — may contain U+00AD soft hyphens. */
  title: string;
  /** Plain title for assistive tech (no soft hyphens). */
  plainTitle: string;
}

const SHY = '\u00AD';

/**
 * Service detail H1: words stay inline; each soft-hyphen chunk is one
 * unbreakable inline box so lines break only at spaces and shy points.
 */
export function ServiceDetailHeading({ title, plainTitle }: ServiceDetailHeadingProps) {
  const nodes: ReactNode[] = [];

  title.split(/(\s+)/).forEach((token, tokenIndex) => {
    if (/^\s+$/.test(token)) {
      nodes.push(<Fragment key={`ws-${tokenIndex}`}>{token}</Fragment>);
      return;
    }

    token.split(SHY).forEach((segment, segmentIndex) => {
      nodes.push(
        <Fragment key={`${tokenIndex}-${segmentIndex}`}>
          {segmentIndex > 0 ? SHY : null}
          <span className="inline-block max-w-full">{segment}</span>
        </Fragment>,
      );
    });
  });

  return (
    <h1
      className="min-w-0 w-full max-w-full page-heading service-detail-heading lg:w-auto"
      aria-label={plainTitle}
    >
      {nodes}
    </h1>
  );
}