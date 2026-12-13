import { Fragment } from 'react';
import { compoundPieces, compoundTitle } from '@/components/tjenester/compoundTitle';

/**
 * Visible compound title. The hyphen sits inside the nowrap piece so a wrap
 * falls immediately after it.
 */
export function CompoundText({ title, language = 'no' }: { title: string; language?: string }) {
  const pieces = compoundPieces(compoundTitle(title, language));
  return pieces.map((piece, index) => {
    if (piece.space) return <Fragment key={index}>{piece.text}</Fragment>;
    if (!piece.hyphen) return <Fragment key={index}>{piece.text}</Fragment>;
    return (
      <span key={index} className="whitespace-nowrap">
        {piece.text}-
      </span>
    );
  });
}
