import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PriceTag, hasDiscount } from "@/components/ui/PriceTag";

describe("PriceTag", () => {
  it("shows the regular price struck through next to the offer price", () => {
    const { container } = render(<PriceTag amount={17} compareAt={150} currency="GBP" />);

    const struck = container.querySelector("del");
    expect(struck).toHaveTextContent("£150");
    expect(screen.getByText("Special offer")).toBeInTheDocument();
    expect(container).toHaveTextContent("£17");
  });

  it("shows only the price when there is no regular price", () => {
    const { container } = render(<PriceTag amount={19} currency="GBP" />);

    expect(container.querySelector("del")).toBeNull();
    expect(screen.queryByText("Special offer")).not.toBeInTheDocument();
    expect(container).toHaveTextContent("£19");
  });

  it("ignores a regular price that is not higher than the charged price", () => {
    const { container } = render(<PriceTag amount={150} compareAt={100} currency="GBP" />);
    expect(container.querySelector("del")).toBeNull();
  });

  it("accepts decimal strings from the API", () => {
    expect(hasDiscount("17.00", "150.00")).toBe(true);
    expect(hasDiscount("17.00", null)).toBe(false);
    expect(hasDiscount("17.00", "")).toBe(false);
  });
});
