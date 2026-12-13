/**
 * The no-JS /tjenester hub body.
 *
 * Same textual content the SPA renders from no.json and tjenester-hub-content.
 * The prerender composes this inside staticRouteHtml (H1, lede, Hovedmeny, styles).
 */
import {
  compoundTitleHtml,
  OPEN_ID,
  OVERVIEW_LINK_CLASS,
  OVERVIEW_LIST_CLASS,
  OVERVIEW_TITLE_CLASS,
  TITLE_ID,
} from "@/components/tjenester/compoundTitle";
import { TJENESTER_HUB_NEXT_STEPS, tjenesterHub } from "@/data/tjenester-hub-content";
import { tjenesterOverview } from "@/data/tjenester-overview";
import no from "@/i18n/locales/no.json";
import en from "@/i18n/locales/en.json";
import { withLocale } from "@/lib/locale-path";
import { escapeHtml, richInlineHtml } from "@/lib/richInlineHtml";

function definitionListHtml(items: { question: string; answer: string }[]): string {
  const rows = items
    .map(
      (item) =>
        `<dt><strong>${escapeHtml(item.question)}</strong></dt><dd>${richInlineHtml(item.answer)}</dd>`,
    )
    .join("\n");
  return `<dl>${rows}</dl>`;
}

function sectionsHtml(lang: HubLang): string {
  return tjenesterHub(lang).sections
    .map((section) => {
      const paragraphs = (section.paragraphs ?? [])
        .map((paragraph) => `<p>${richInlineHtml(paragraph)}</p>`)
        .join("\n");
      const list = section.definitionList ? definitionListHtml(section.definitionList) : "";
      return `<h2>${escapeHtml(section.heading)}</h2>\n${paragraphs}${list}`;
    })
    .join("\n");
}

const NEXT_STEP_KEYS: Record<string, "process" | "cases" | "tech"> = {
  "/slik-vi-jobber": "process",
  "/caser": "cases",
  "/teknologi": "tech",
};

function nextStepsHtml(lang: HubLang): string {
  const { cta } = tjenesterHub(lang);
  const labels = lang === "en" ? en : no;
  const cards = TJENESTER_HUB_NEXT_STEPS
    .map((step) => {
      const key = NEXT_STEP_KEYS[step.to];
      const title = labels.servicesPage.next[key]?.title ?? step.fallbackTitle;
      const blurb = labels.servicesPage.next[key]?.blurb ?? step.fallbackBlurb;
      return `<li><a href="${escapeHtml(step.to)}"><span>${escapeHtml(title)}</span></a><p>${escapeHtml(blurb)}</p></li>`;
    })
    .join("\n");
  return `<section aria-labelledby="tjenester-neste">
<h2 id="tjenester-neste">${escapeHtml(cta.title)}</h2>
<p><a href="${escapeHtml(cta.contactPath)}">${escapeHtml(cta.bookLabel)}</a></p>
<ul>${cards}</ul>
</section>`;
}

type HubLang = "no" | "en";

/** The six services and the sectors they were delivered to, ahead of the hub prose. */
function overviewHtml(lang: HubLang): string {
  const o = tjenesterOverview(lang);
  const services = o.services
    .map((s) => {
      const titleId = TITLE_ID(s.slug);
      const openId = OPEN_ID(s.slug);
      return `<li class="min-w-0"><a href="/tjenester/${escapeHtml(s.slug)}" aria-labelledby="${titleId} ${openId}" class="${OVERVIEW_LINK_CLASS}"><h3 id="${titleId}" aria-label="${escapeHtml(s.title)}" class="${OVERVIEW_TITLE_CLASS}">${compoundTitleHtml(s.title, lang)}</h3><p>${escapeHtml(s.description)}</p><span id="${openId}">${escapeHtml(o.open)}</span></a></li>`;
    })
    .join("\n");
  const sectors = o.sectors
    .map(([sector, names]) => `<dt>${escapeHtml(sector)}</dt><dd>${escapeHtml(names)}</dd>`)
    .join("\n");
  return `<section aria-labelledby="tjenester-oversikt" class="container mx-auto px-4 pb-16 pt-12 md:pb-24 md:pt-16">
<p class="eyebrow mb-4">${escapeHtml(o.eyebrow)}</p>
<h2 id="tjenester-oversikt" class="section-heading max-w-4xl text-balance">${escapeHtml(o.heading)}</h2>
<p class="section-lead mt-5 max-w-reading">${escapeHtml(o.lead)}</p>
<ul class="${OVERVIEW_LIST_CLASS}">${services}</ul>
<h3 class="subsection-heading">${escapeHtml(o.clientsHeading)}</h3>
<p>${escapeHtml(o.clientsLead)}</p>
<dl>${sectors}</dl>
<a href="/caser">${escapeHtml(o.clientsAll)}</a>
</section>`;
}

/** Overview markup for one language, with /en prefixes when needed. */
export function tjenesterOverviewSectionHtml(lang: HubLang): string {
  const html = overviewHtml(lang);
  return lang === "en"
    ? html.replace(/href="(\/[^"]*)"/g, (_m, p: string) => `href="${withLocale(p, "en")}"`)
    : html;
}

/** Hub prose below the static shell header, nav and lede, in either language. */
export function tjenesterHubBodyHtmlFor(lang: HubLang): string {
  const html = `${overviewHtml(lang)}
${sectionsHtml(lang)}
${nextStepsHtml(lang)}`;
  // Internal links stay inside the language the reader is in.
  return lang === "en" ? html.replace(/href="(\/[^"]*)"/g, (_m, p: string) => `href="${withLocale(p, "en")}"`) : html;
}

/** Norwegian hub prose below the static shell header, nav and lede. */
export function tjenesterHubBodyHtml(): string {
  return tjenesterHubBodyHtmlFor("no");
}

/** Lede under the H1 — what verify-dist compares to the React page. */
export function tjenesterHubLede(): string {
  return no.servicesPage.description;
}
