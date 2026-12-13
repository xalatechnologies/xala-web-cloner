import { createRequire } from 'node:module';
import { PDFDocument } from 'pdf-lib';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs';

const require = createRequire(import.meta.url);
GlobalWorkerOptions.workerSrc = require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs');

/** Leaf page count (matches pdfinfo and Chromium output). */
export async function pdfPageCount(pdf: Buffer | Uint8Array): Promise<number> {
  const doc = await PDFDocument.load(pdf);
  return doc.getPageCount();
}

export async function pdfPageTexts(pdf: Buffer | Uint8Array): Promise<string[]> {
  const data = pdf instanceof Buffer ? new Uint8Array(pdf) : pdf;
  const task = getDocument({ data, useSystemFonts: true });
  const doc = await task.promise;
  const pages: string[] = [];

  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ('str' in item && typeof item.str === 'string' ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    pages.push(text);
  }

  return pages;
}

function isCompanyOnlyLine(text: string, orgName: string): boolean {
  if (!text.includes(orgName)) return false;
  // Only flag a near-empty trailing sheet, not a full contact block on the same page.
  return text.length < 160;
}

/** Pages with almost no text, or only the legal identity line. */
export function blankOrCompanyOnlyPages(
  pages: string[],
  orgName: string,
): { index: number; text: string }[] {
  const blanks: { index: number; text: string }[] = [];

  for (let i = 0; i < pages.length; i += 1) {
    const text = pages[i];
    if (text.length < 24) {
      blanks.push({ index: i + 1, text });
      continue;
    }
    if (isCompanyOnlyLine(text, orgName)) {
      blanks.push({ index: i + 1, text });
    }
  }

  return blanks;
}

export async function analyzePdfPages(pdf: Buffer | Uint8Array, orgName: string) {
  const pageCount = await pdfPageCount(pdf);
  const texts = await pdfPageTexts(pdf);
  const blanks = blankOrCompanyOnlyPages(texts, orgName);
  return { pageCount, texts, blanks };
}