import { describe, expect, it } from "vitest";
import {
  buildLanternCartKey,
  formatPhp,
  getServingIngredients,
  LANTERN_PRODUCT_BY_ID,
  LANTERN_PRODUCTS,
  LANTERN_STATIONS,
  resolveProductBySectionItem,
} from "@/lib/menu/lantern-lane-catalog";

describe("Lantern Lane canonical catalog reconciliation", () => {
  it("exposes all 45 products (37 mains + 8 standalone add-ons) across 5 stations", () => {
    expect(LANTERN_STATIONS).toHaveLength(5);
    const mains = LANTERN_PRODUCTS.filter((p) => p.kind === "main");
    const addons = LANTERN_PRODUCTS.filter((p) => p.kind === "addon");
    expect(mains).toHaveLength(37);
    expect(addons).toHaveLength(8);
    expect(LANTERN_PRODUCTS).toHaveLength(45);
  });

  it("exposes all 74 base selectable product/serving/flavor combinations", () => {
    const totalOptions = LANTERN_PRODUCTS.reduce((sum, p) => sum + p.options.length, 0);
    expect(totalOptions).toBe(74);
  });

  it("disambiguates Fries Lover — Cheese vs BBQ by canonical ID despite shared photo", () => {
    const cheese = resolveProductBySectionItem("snacks", "Fries Lover — Cheese");
    const bbq = resolveProductBySectionItem("snacks", "Fries Lover — BBQ");
    const sour = resolveProductBySectionItem("snacks", "Fries Lover — Sour Cream");

    expect(cheese?.id).toBe("snack-fries-cheese");
    expect(bbq?.id).toBe("snack-fries-bbq");
    expect(sour?.id).toBe("snack-fries-sour-cream");
    expect(cheese?.id).not.toBe(bbq?.id);
  });

  it("keeps Yang Chao Wings 2 pcs distinct from Chicken Wings 2 pcs w/ Garlic Rice and disables Ala Carte", () => {
    const ycWings = LANTERN_PRODUCT_BY_ID.get("yc-wings-2pcs");
    expect(ycWings).toBeDefined();
    expect(ycWings?.options).toHaveLength(1);
    expect(ycWings?.options[0]?.price).toBe(150);
    expect(ycWings?.hasUnavailableAlaCarte).toBe(true);

    const honeySoy = LANTERN_PRODUCT_BY_ID.get("wings-honey-soy-garlic");
    expect(honeySoy?.options.map((o) => o.price)).toEqual([110, 150, 215]);
  });

  it("exposes both Ala Carte and With Yang Chao prices for the 8 paired toppings and adjusts Ala Carte ingredients", () => {
    const siomai = LANTERN_PRODUCT_BY_ID.get("yc-siomai")!;
    expect(siomai.options).toHaveLength(2);
    expect(siomai.priceMin).toBe(50);
    expect(siomai.priceMax).toBe(110);

    const alaOpt = siomai.options.find((o) => o.isAlaCarte)!;
    const ing = getServingIngredients(siomai, alaOpt);
    expect(ing.note).toMatch(/without Yang Chao/i);
    expect(ing.items.some((x) => /fried rice/i.test(x))).toBe(false);
  });

  it("provides Combo 9 (2 topping choices) and Combo 10 (7 wing flavor choices)", () => {
    const combo9 = LANTERN_PRODUCT_BY_ID.get("yc-combo-9")!;
    expect(combo9.options.map((o) => o.label)).toEqual(["Siomai", "Shanghai"]);
    expect(combo9.priceMin).toBe(135);

    const combo10 = LANTERN_PRODUCT_BY_ID.get("wings-combo-10")!;
    expect(combo10.options).toHaveLength(7);
    expect(combo10.priceMin).toBe(185);
  });

  it("keeps all 8 standalone add-ons distinct (including Bacon Strip ₱55 vs Bacon ₱45) with honest missing ingredient note", () => {
    const baconStrip = resolveProductBySectionItem("burgers", "Bacon Strip", true);
    const bacon = resolveProductBySectionItem("burgers", "Bacon", true);
    expect(baconStrip?.id).toBe("addon-burgers-bacon-strip");
    expect(bacon?.id).toBe("addon-burgers-bacon");
    expect(baconStrip?.priceMin).toBe(55);
    expect(bacon?.priceMin).toBe(45);
    expect(baconStrip?.image).toBeNull();

    const ing = getServingIngredients(baconStrip!);
    expect(ing.items).toEqual([]);
    expect(ing.note).toMatch(/not provided/i);
  });

  it("produces deterministic cart keys and en-PH PHP currency formatting", () => {
    expect(buildLanternCartKey("yc-siomai", "ala-carte", ["b", "a"])).toBe(
      buildLanternCartKey("yc-siomai", "ala-carte", ["a", "b"])
    );
    expect(buildLanternCartKey("yc-siomai", "ala-carte")).not.toBe(
      buildLanternCartKey("yc-siomai", "with-yang-chao")
    );
    expect(formatPhp(1250)).toBe("₱1,250");
  });
});
