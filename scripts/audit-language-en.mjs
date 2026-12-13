/**
 * Finds Norwegian leaking onto the English site, and links that drop an English
 * visitor back into Norwegian.
 *
 * It crawls: starting at /en it follows every internal /en link it finds, so
 * coverage grows with the site instead of with a hand-kept route list. For each
 * page it reads what a visitor and a crawler read — visible text, aria-labels,
 * alt text, <title>, meta description, <html lang> — and flags
 *   - Norwegian words or æ/ø/å outside the allowed list,
 *   - internal links that leave /en (except the Norwegian-only /blogg),
 *   - a wrong <html lang>.
 * The blog is Norwegian-only, so its teasers are excused but must be labelled.
 *
 *   node scripts/audit-language-en.mjs http://localhost:8081
 */
import { chromium } from 'playwright';

const ORIGIN = process.argv[2] ?? 'http://localhost:8080';
const MAX_PAGES = Number(process.argv[3] ?? 80);

const NORWEGIAN_MARKERS = [
  'og', 'ikke', 'som', 'med', 'til', 'fra', 'hvordan', 'hva', 'vi', 'våre', 'vårt', 'din', 'dine',
  'kontakt oss', 'les mer', 'tjenester', 'bygger', 'løsninger', 'offentlig', 'sektor',
  'saksbehandling', 'tilskudd', 'søknad', 'norsk', 'norge', 'også', 'eller', 'hos', 'for å',
  'er en', 'har en', 'kan du', 'laster', 'åpne', 'lukk', 'hopp til', 'innhold', 'bytt',
];
const NORWEGIAN_CHARS = /[æøåÆØÅ]/;

/** Names that legitimately contain Norwegian words or letters. */
const ALLOWED = [
  'Bevillingsportal', 'Tilskuddsportal', 'Redusert foreldrebetaling', 'Arkitekturprinsipper',
  'Digiskjema', 'Digilist', 'Noark', 'ID-porten', 'Digdir', 'Altinn', 'Brønnøysund',
  'Billingstad', 'Olav Brunborgs vei', 'Norwegian', 'Norway', 'Nordre Follo', 'Norsk Helsenett',
  'Furst Forum', 'Norsk helsenett', 'Konsentra', 'Asker', 'Oslo', 'Skatteetaten', 'Kartverket', 'kommune',
  'Brreg', 'NAV', 'UNOCHA', 'Nasjonal',
];

const wordsOf = (text) => text.toLowerCase().match(/[a-zæøå][a-zæøå'-]*/g) ?? [];
const stripAllowed = (text) => ALLOWED.reduce((t, a) => t.split(a).join(' '), text);

function norwegianIn(text) {
  const cleaned = stripAllowed(text);
  const hits = new Set();
  if (NORWEGIAN_CHARS.test(cleaned)) {
    for (const w of wordsOf(cleaned)) if (NORWEGIAN_CHARS.test(w)) hits.add(w);
  }
  const lower = ` ${cleaned.toLowerCase()} `;
  for (const m of NORWEGIAN_MARKERS) if (lower.includes(` ${m} `)) hits.add(m);
  return [...hits];
}

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-GB' });
  const page = await context.newPage();
  const queue = ['/en'];
  const seen = new Set();
  const findings = [];

  while (queue.length && seen.size < MAX_PAGES) {
    const route = queue.shift();
    if (seen.has(route)) continue;
    seen.add(route);
    await page.goto(`${ORIGIN}${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const data = await page.evaluate(() => {
      // Blog teasers are Norwegian by design; labelled, they are excused.
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll('[data-lang-exempt], script, style, noscript').forEach((n) => n.remove());
      const attrs = [...document.querySelectorAll('[aria-label],[alt],[title],[placeholder]')]
        .filter((n) => !n.closest('[data-lang-exempt]'))
        .flatMap((n) => ['aria-label', 'alt', 'title', 'placeholder'].map((a) => n.getAttribute(a)))
        .filter(Boolean);
      return {
        text: clone.innerText,
        attrs,
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content ?? '',
        lang: document.documentElement.lang,
        links: [...document.querySelectorAll('a[href]:not([data-lang-exempt] a)')].map((a) => a.getAttribute('href')),
      };
    });

    const issues = [];
    if (data.lang !== 'en') issues.push(`<html lang="${data.lang}">`);
    for (const [where, text] of [['text', data.text], ['attrs', data.attrs.join(' \n ')], ['title', data.title], ['description', data.description]]) {
      const hits = norwegianIn(text);
      if (hits.length) issues.push(`${where}: ${hits.slice(0, 12).join(', ')}`);
    }
    for (const href of new Set(data.links)) {
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const path = href.split(/[?#]/)[0];
      if (path === '/en' || path.startsWith('/en/')) {
        if (!seen.has(path) && !queue.includes(path)) queue.push(path);
      } else if (!/^\/(blogg|assets|logos|images|videos|fonts)(\/|$)|\.\w{2,4}$/.test(path)) {
        issues.push(`link leaves English: ${href}`);
      }
    }
    if (issues.length) findings.push({ route, issues });
  }

  await browser.close();
  console.log(`Crawled ${seen.size} English page(s).`);
  for (const f of findings) {
    console.log(`\n${f.route}`);
    for (const i of f.issues) console.log(`  - ${i}`);
  }
  console.log(findings.length ? `\n${findings.length} page(s) with problems.` : '\nNo Norwegian found on the English site.');
  process.exit(findings.length ? 1 : 0);
})();
