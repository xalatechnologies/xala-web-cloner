import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { CaseStudyRichInline } from "@/components/case-studies/CaseStudyRichText";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: "no", changeLanguage: vi.fn() },
  }),
}));

describe("CaseStudyRichInline", () => {
  it("drops protocol-relative hrefs to plain text", () => {
    render(
      <MemoryRouter>
        <CaseStudyRichInline text={'Bad [evil](//evil.com) and [slash](/\\evil.com).'} />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText(/Bad evil and slash/)).toBeInTheDocument();
  });
});
