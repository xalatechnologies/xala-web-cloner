import { CompoundText } from '@/components/tjenester/CompoundText';

interface ServiceDetailHeadingProps {
  /** Display copy — may contain U+00AD soft hyphens. */
  title: string;
  /** Plain title for assistive tech (no soft hyphens). */
  plainTitle: string;
}

/**
 * Service detail H1.
 *
 * The title is one text run. Splitting each soft-hyphen chunk into its own
 * inline-block made the line break at the element boundary, and the U+00AD
 * between the boxes measured 0px wide, so no hyphen was painted. In one run,
 * hyphens:manual (see .manual-hyphen) paints the hyphen at the break.
 */
export function ServiceDetailHeading({ title, plainTitle }: ServiceDetailHeadingProps) {
  return (
    <h1
      className="manual-hyphen min-w-0 w-full max-w-full page-heading service-detail-heading lg:w-auto"
      aria-label={plainTitle}
    >
      <CompoundText title={title} language="no" />
    </h1>
  );
}
