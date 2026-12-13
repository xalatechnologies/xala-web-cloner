import { createRequire } from 'node:module';
import { PDFDocument } from 'pdf-lib';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  COMPANY_CONTACT,
  COMPANY_ORG_NUMBER,
  ORGANIZATION,
} from '../../src/lib/companyIdentity';

const require = createRequire(import.meta.url);
GlobalWorkerOptions.workerSrc = require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs');

const COMPANY_STRIP_PARTS = [
  ORGANIZATION,
  COMPANY_ORG_NUMBER,
  COMPANY_ORG_NUMBER.replace(/\s/g, ''),
  COMPANY_CONTACT.email,
  COMPANY_CONTACT.phone.replace(/\s/g, ''),
  ...COMPANY_CONTACT.phone.split(/\s+/),
  COMPANY_CONTACT.address,
  'Organisasjonsnummer',
  'Company number',
] as const;

/** Text with the legal identity line removed — used to catch sparse trailing sheets. */
export function stripCompanyBoilerplate(text: string): string {
  let rest = text;
  for (const part of COMPANY_STRIP_PARTS) {
    if (!part) continue;
    rest = rest.split(part).join(' ');
  }
  return rest.replace(/\s+/g, ' ').trim();
}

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

const MIN_SUBSTANTIVE_CHARS = 150;
const ERROR_PAGE_HINT = /404|Siden finnes ikke|Page not found/i;

function isSparseOrBlankPage(text: string): boolean {
  if (text.length < 24) return true;
  const remainder = stripCompanyBoilerplate(text);
  if (remainder.length >= MIN_SUBSTANTIVE_CHARS) return false;
  if (ERROR_PAGE_HINT.test(text) && remainder.length >= 100) return false;
  return true;
}

/** Pages with no real content, or only a CTA plus the company line. */
export function blankOrCompanyOnlyPages(pages: string[]): { index: number; text: string }[] {
  const blanks: { index: number; text: string }[] = [];

  for (let i = 0; i < pages.length; i += 1) {
    const text = pages[i];
    if (isSparseOrBlankPage(text)) {
      blanks.push({ index: i + 1, text });
    }
  }

  return blanks;
}

export async function analyzePdfPages(pdf: Buffer | Uint8Array) {
  const pageCount = await pdfPageCount(pdf);
  const texts = await pdfPageTexts(pdf);
  const blanks = blankOrCompanyOnlyPages(texts);
  return { pageCount, texts, blanks };
}
