import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LinkButton, Eyebrow } from "../components/ui";

describe("Luma UI", () => {
  it("renders a primary link button", () => {
    render(<LinkButton href="/download">Get Luma</LinkButton>);
    expect(screen.getByRole("link", { name: "Get Luma" })).toHaveAttribute("href", "/download");
  });

  it("marks external links accessibly", () => {
    render(<LinkButton href="https://example.com" external>Visit docs</LinkButton>);
    const link = screen.getByRole("link", { name: /visit docs/i });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders an eyebrow", () => {
    render(<Eyebrow>Technology</Eyebrow>);
    expect(screen.getByText("Technology")).toBeInTheDocument();
  });
});
