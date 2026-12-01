import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { CardRow, PlayingCard } from "../src/components/PlayingCard";
import { Seat } from "../src/components/Seat";
import { CARD_HEIGHT, CARD_WIDTH, cardSizeFor } from "../src/cardSize";
import { SIZES } from "../src/sizes";

/**
 * One size, two spellings: `PlayingCard` sizes itself with a Tailwind class
 * (`w-16`), while `CardSlot` and the fan arithmetic use a number
 * (`CARD_WIDTH.md` = 64). Nothing in the compiler connects the two, so this
 * file pins the mapping: a `w-N` / `h-N` / `gap-N` class is `N * 4` px at the
 * 16px root this package assumes everywhere.
 */

const pxOf = (className: string | null | undefined, prefix: string): number => {
  const m = new RegExp(`\\b${prefix}-(\\d+)\\b`).exec(className ?? "");
  expect(m, `no ${prefix}-N class in "${className}"`).not.toBeNull();
  return Number(m![1]) * 4;
};

describe("the artwork's size classes match the size table", () => {
  it.each(SIZES.map((s) => [s] as const))("size %s", (size) => {
    const { container } = render(<PlayingCard card="As" size={size} />);
    const el = container.firstElementChild;
    expect(pxOf(el?.className, "w")).toBe(CARD_WIDTH[size]);
    expect(pxOf(el?.className, "h")).toBe(CARD_HEIGHT[size]);
  });
});

describe("cardSizeFor's defaults match the components' classes", () => {
  it("CardRow's default gap is the 8px the defaults assume", () => {
    const { container } = render(
      <CardRow>
        <PlayingCard card="As" />
      </CardRow>,
    );
    expect(pxOf(container.firstElementChild?.className, "gap")).toBe(8);
  });

  it("Seat's frame still carries the p-2 the padding default assumes", () => {
    const { container } = render(<Seat label="Seat 0" />);
    expect(
      container.querySelector(".p-2"),
      "Seat's frame no longer carries p-2 — update cardSizeFor's padding default",
    ).not.toBeNull();
  });

  it("the defaults are exactly gap 8 / padding 8 / chrome 44", () => {
    for (const box of [
      { width: 160, height: 176 },
      { width: 80, height: 88 },
      { width: 240, height: 112 },
    ]) {
      for (const count of [1, 2, 5, 13]) {
        expect(cardSizeFor(box, count)).toBe(cardSizeFor(box, count, { gap: 8, padding: 8, chrome: 44 }));
      }
    }
  });
});
