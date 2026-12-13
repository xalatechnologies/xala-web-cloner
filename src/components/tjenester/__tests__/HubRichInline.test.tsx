import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { HubRichInline } from "@/components/tjenester/HubRichInline";

let mockLanguage = "no";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: mockLanguage, changeLanguage: vi.fn() },
  }),
}));

function renderInline(text: string) {
  return render(
    <MemoryRouter>
      <p>
        <HubRichInline text={text} />
      </p>
    </MemoryRouter>,
  );
}

describe("HubRichInline", () => {
  it("renders internal links without underline classes", () => {
    mockLanguage = "no";
    renderInline("See [casen](/caser/altinn) for more.");
    const link = screen.getByRole("link", { name: "casen" });
    expect(link).toHaveAttribute("href", "/caser/altinn");
    expect(link.className).toBe("");
  });

  it("renders external https links with target and rel", () => {
    mockLanguage = "no";
    renderInline("Live at [digilist.no](https://digilist.no).");
    const link = screen.getByRole("link", { name: "digilist.no" });
    expect(link).toHaveAttribute("href", "https://digilist.no");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("drops protocol-relative hrefs to plain text", () => {
    mockLanguage = "no";
    renderInline("Bad [evil](//evil.com) and [slash](/\\evil.com).");
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText(/Bad evil and slash/)).toBeInTheDocument();
  });

  it("turns a [label](/blogg/...) feature into an anchor", () => {
    mockLanguage = "no";
    renderInline("Parallellkjøring, [testet automatisk](/blogg/testautomatisering-for-fagsystemer).");
    const link = screen.getByRole("link", { name: "testet automatisk" });
    expect(link).toHaveAttribute("href", "/blogg/testautomatisering-for-fagsystemer");
  });

  it("renders a plain feature with no markdown link as plain text", () => {
    mockLanguage = "no";
    renderInline("Datamigrasjon med avstemming");
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("Datamigrasjon med avstemming")).toBeInTheDocument();
  });

  it("does not label a /blogg/... link on a Norwegian page", () => {
    mockLanguage = "no";
    renderInline("[testet automatisk](/blogg/testautomatisering-for-fagsystemer)");
    const link = screen.getByRole("link", { name: "testet automatisk" });
    expect(link.className).toBe("");
  });

  it("labels a /blogg/... link (in Norwegian) on an English page, in the accessible name", () => {
    mockLanguage = "en";
    renderInline("[tested automatically](/blogg/testautomatisering-for-fagsystemer)");
    const link = screen.getByRole("link", { name: "tested automatically (in Norwegian)" });
    expect(link).toHaveAttribute("href", "/blogg/testautomatisering-for-fagsystemer");
    expect(link.className).toContain("inline-flex");
  });

  it("does not label an English internal link that is not the blog", () => {
    mockLanguage = "en";
    renderInline("See [casen](/caser/altinn) for more.");
    const link = screen.getByRole("link", { name: "casen" });
    expect(link.className).toBe("");
  });
});
