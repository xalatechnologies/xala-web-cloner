import { Fragment } from 'react';

interface ServiceDetailHeadingProps {
  title: string;
}

/**
 * Norwegian service titles carry soft hyphens for compound breaks. On narrow
 * screens each segment is block-level so lines break only at those boundaries;
 * from `sm` up they flow inline beside the icon like normal copy.
 */
export function ServiceDetailHeading({ title }: ServiceDetailHeadingProps) {
  const tokens = title.split(/(\s+)/);

  return (
    <h1 className="w-full page-heading service-detail-heading sm:w-auto">
      {tokens.map((token, tokenIndex) => {
        if (/^\s+$/.test(token)) {
          return <Fragment key={tokenIndex}>{token}</Fragment>;
        }

        const segments = token.split('\u00AD');

        return (
          <Fragment key={tokenIndex}>
            {segments.map((segment, segmentIndex) => (
              <Fragment key={segmentIndex}>
                {segmentIndex > 0 ? (
                  <span className="hidden sm:inline" aria-hidden>
                    {'\u00AD'}
                  </span>
                ) : null}
                <span className="block sm:inline">{segment}</span>
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </h1>
  );
}