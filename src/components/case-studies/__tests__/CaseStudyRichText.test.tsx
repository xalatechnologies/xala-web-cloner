import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { CaseStudyRichInline } from "@/components/case-studies/CaseStudyRichText";

let mockLanguage = "no";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: mockLanguage, changeLanguage: vi.fn() },
  }),
}));

describe("CaseStudyRichInline", () => {
  it("drops protocol-relative hrefs to plain text", () => {
    mockLanguage = "no";
    render(
      <MemoryRouter>
        <CaseStudyRichInline text={'Bad [evil](//evil.com) and [slash](/\\evil.com).'} />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText(/Bad evil and slash/)).toBeInTheDocument();
  });

  it("does not label a /blogg/... link on a Norwegian page", () => {
    mockLanguage = "no";
    render(
      <MemoryRouter>
        <CaseStudyRichInline text="Se [artikkelen](/blogg/eksempel-artikkel)." />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "artikkelen" });
    expect(link.className).not.toContain("inline-flex");
  });

  it("labels a /blogg/... link (in Norwegian) on an English page, in the accessible name", () => {
    mockLanguage = "en";
    render(
      <MemoryRouter>
        <CaseStudyRichInline text="See [the article](/blogg/eksempel-artikkel)." />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "the article (in Norwegian)" });
    expect(link).toHaveAttribute("href", "/blogg/eksempel-artikkel");
    expect(link.className).toContain("inline-flex");
  });
});
