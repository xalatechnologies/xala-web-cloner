import { compoundTitle } from '@/components/tjenester/compoundTitle';

/**
 * One text run. U+00AD sits in the word, and `.manual-hyphen` on the parent
 * paints it only when the line actually breaks there.
 */
export function CompoundText({ title, language = 'no' }: { title: string; language?: string }) {
  return <>{compoundTitle(title, language)}</>;
}
