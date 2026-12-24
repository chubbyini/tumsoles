import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { THEME_TOKENS } from "@/lib/theme";

describe("Tumssoles theme & test harness smoke check", () => {
  it("exposes the warm minimalist Lagos luxury THEME_TOKENS", () => {
    expect(THEME_TOKENS).toEqual({
      canvas: "#FAF7F2",
      surface: "#F3ECE2",
      border: "#E5DDD2",
      espresso: "#1F1915",
      cocoa: "#6B5B50",
      leather: "#8C5A3C",
      whatsapp: "#1E6B47",
    });
  });

  it("supports React Testing Library and jest-dom matchers in jsdom", () => {
    render(
      React.createElement(
        "div",
        { style: { backgroundColor: THEME_TOKENS.canvas, color: THEME_TOKENS.espresso } },
        "Tumssoles"
      )
    );

    const badge = screen.getByText("Tumssoles");
    expect(badge).toBeInTheDocument();
  });
});
