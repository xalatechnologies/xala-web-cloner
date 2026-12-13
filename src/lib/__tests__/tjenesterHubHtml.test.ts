import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import no from "@/i18n/locales/no.json";
import { tjenesterHubBodyHtml, tjenesterHubBodyHtmlFor, tjenesterHubLede } from "@/lib/tjenesterHubHtml";
import { escapeHtml } from "@/lib/escapeHtml";

describe("tjenesterHubBodyHtml", () => {
  it("reads labels from no.json so static HTML cannot drift from the SPA", () => {
    const html = tjenesterHubBodyHtml();

    expect(html).toContain(`<h2 id="tjenester-neste">`);
    expect(html).toContain(no.servicesPage.next.process.title);
    expect(html).toContain(no.servicesPage.next.cases.blurb);
  });

  it("renders hub body prose and exposes the no.json lede for verify-dist", () => {
    const html = tjenesterHubBodyHtml();

    expect(() => tjenesterHubBodyHtml()).not.toThrow();
    expect(html).not.toMatch(/<h1/);
    expect(tjenesterHubLede()).toBe(no.servicesPage.description);
  });

  it("includes the shared hub sections and FAQ copy", () => {
    const html = tjenesterHubBodyHtml();

    expect(html).toContain("Portaler vi har bygget");
    expect(html).toContain("tjenester-oversikt");
    expect(html).toContain("Vanlige spørsmål");
    expect(html).toContain(escapeHtml("Hva gjør Xala?"));
    expect(html).toContain('href="/produkter/bevillingsportal"');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
  });

  it("is composed into staticRouteHtml for /tjenester", () => {
    const prerender = readFileSync(resolve(__dirname, "../../../scripts/prerender-blog.ts"), "utf8");
    expect(prerender).toMatch(
      /route\.path === "\/tjenester"[\s\S]*staticRouteHtml\([\s\S]*tjenesterHubBodyHtml\(\)/,
    );
    expect(prerender).toContain('keywords: route.path === "/tjenester" ? copy.keywords : undefined');
  });

  it("uses Book en demo / Book a demo as the CTA label, not the path", () => {
    expect(tjenesterHubBodyHtml()).toContain('<a href="/kontakt">Book en demo</a>');
    expect(tjenesterHubBodyHtml()).not.toContain('>/kontakt<');
    expect(tjenesterHubBodyHtmlFor("en")).toContain('<a href="/en/kontakt">Book a demo</a>');
  });
});
