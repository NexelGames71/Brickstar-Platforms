import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button, LinkButton, Badge, EmptyState } from "../components/ui";

describe("UI Components", () => {
  it("renders Button with accessible defaults", () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole("button", { name: /click me/i });
    expect(btn).toBeInTheDocument();
  });

  it("renders LinkButton with external link accessibility note", () => {
    render(
      <LinkButton href="https://example.com" external>
        External Link
      </LinkButton>
    );
    const link = screen.getByRole("link", { name: /external link/i });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText("(opens in a new tab)")).toBeInTheDocument();
  });

  it("renders Badge component", () => {
    render(<Badge variant="accent">In Development</Badge>);
    expect(screen.getByText("In Development")).toBeInTheDocument();
  });

  it("renders EmptyState with status role and clear message", () => {
    render(
      <EmptyState
        title="No items found"
        description="Check back later."
      />
    );
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("No items found")).toBeInTheDocument();
    expect(screen.getByText("Check back later.")).toBeInTheDocument();
  });
});
