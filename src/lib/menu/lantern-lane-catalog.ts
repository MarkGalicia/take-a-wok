import {
  TAW_CATEGORIES,
  type TawCategory,
  type TawDrillItem,
  type TawMenuItem,
} from "@/lib/menu/take-a-wok-menu-data";

export interface LanternOption {
  id: string;
  label: string;
  price: number;
  detailLabel: string;
  isAlaCarte?: boolean;
}

export interface LanternProduct {
  id: string;
  categoryId: string;
  categoryIdx: number;
  categoryName: string;
  categoryShortLabel: string;
  kind: "main" | "addon";
  name: string;
  badge?: string;
  description: string;
  ingredients: string[];
  image: string | null;
  options: LanternOption[];
  optionPrompt?: string;
  hasUnavailableAlaCarte?: boolean;
  priceMin: number;
  priceMax: number;
}

export interface LanternHotspot {
  x: number;
  y: number;
  w: number;
  h: number;
  base: number;
}

export interface LanternCounterPage {
  id: string;
  categoryIdx: number;
  categoryId: string;
  categoryName: string;
  pageIdx: number;
  sceneImage: string | null;
  sceneSide: 0 | 1;
  points: LanternHotspot[];
  products: LanternProduct[];
  startOffset: number;
}

export interface LanternStation {
  categoryIdx: number;
  categoryId: string;
  name: string;
  shortLabel: string;
  tagline: string;
  heroImage: string;
  mains: LanternProduct[];
  addons: LanternProduct[];
  pages: LanternCounterPage[];
}

export function formatPhp(amount: number): string {
  return `₱${amount.toLocaleString("en-PH")}`;
}

export function formatProductPriceLabel(product: LanternProduct): string {
  if (product.priceMin !== product.priceMax) {
    return `From ${formatPhp(product.priceMin)}`;
  }
  return formatPhp(product.priceMin);
}

export function slugifyPart(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Deterministic cart key composed of stable product ID + normalized option ID + sorted modifier IDs.
 * Identical configurations merge cleanly; different servings/flavors/modifiers stay distinct.
 */
export function buildLanternCartKey(
  productId: string,
  optionId: string,
  modifierIds: string[] = []
): string {
  const mods = [...modifierIds].sort().join(",");
  return `ll::${productId}::${optionId}${mods ? `::${mods}` : ""}`;
}

/**
 * Returns verified ingredient list adjusted honestly for Ala Carte servings
 * (does not claim rice/egg-scallion base is included when ordering Ala Carte).
 */
export function getServingIngredients(
  product: LanternProduct,
  option?: LanternOption
): { items: string[]; note: string | null } {
  if (product.kind === "addon" || product.ingredients.length === 0) {
    return { items: [], note: "Ingredient details not provided in catalog." };
  }
  if (option?.isAlaCarte) {
    const filtered = product.ingredients.filter(
      (ing) => !/yang chao|fried rice|rice|egg & scallions/i.test(ing)
    );
    return {
      items: filtered.length > 0 ? filtered : product.ingredients,
      note: `${product.name} served Ala Carte (without Yang Chao fried rice).`,
    };
  }
  return { items: product.ingredients, note: null };
}

const WING_FLAVOR_NAMES = [
  "Honey Soy Garlic",
  "Honey Sriracha",
  "White Garlic",
  "Sriracha Mayo",
  "Korean Cheese",
  "Korean BBQ",
  "Honey Mustard",
] as const;

// Photographic sheet mapping from prototype/scene.js (5 paired WebPs = 10 counter angles)
const SCENE_SHEET_LAYOUT: Array<Array<{ image: string; side: 0 | 1; points: LanternHotspot[] }>> = [
  // 0: Yang Chao (12 mains across 3 pages of 4)
  [
    {
      image: "rice",
      side: 0,
      points: [
        { x: 16, y: 64, w: 24, h: 33, base: 80 },
        { x: 40, y: 62, w: 22, h: 31, base: 76 },
        { x: 63, y: 60, w: 21, h: 29, base: 74 },
        { x: 85, y: 57, w: 21, h: 28, base: 70 },
      ],
    },
    {
      image: "rice",
      side: 1,
      points: [
        { x: 15, y: 48, w: 22, h: 35, base: 66 },
        { x: 38, y: 56, w: 22, h: 37, base: 75 },
        { x: 62, y: 56, w: 22, h: 37, base: 75 },
        { x: 84, y: 49, w: 21, h: 34, base: 66 },
      ],
    },
    {
      image: "final",
      side: 0,
      points: [
        { x: 18, y: 65, w: 25, h: 35, base: 81 },
        { x: 42, y: 56, w: 23, h: 33, base: 72 },
        { x: 64, y: 51, w: 21, h: 30, base: 65 },
        { x: 85, y: 45, w: 20, h: 26, base: 57 },
      ],
    },
  ],
  // 1: Burgers (8 mains across 2 pages of 4)
  [
    {
      image: "burgers",
      side: 0,
      points: [
        { x: 20.6, y: 60, w: 30, h: 42, base: 78 },
        { x: 43.7, y: 53, w: 25, h: 35, base: 68 },
        { x: 63.5, y: 48, w: 22, h: 30, base: 61 },
        { x: 81.6, y: 43, w: 20, h: 26, base: 55 },
      ],
    },
    {
      image: "burgers",
      side: 1,
      points: [
        { x: 15.5, y: 54, w: 22, h: 36, base: 70 },
        { x: 38.4, y: 56, w: 22, h: 32, base: 69 },
        { x: 60, y: 54, w: 21, h: 29, base: 66 },
        { x: 83, y: 49, w: 23, h: 30, base: 61 },
      ],
    },
  ],
  // 2: Wings (8 mains across 2 pages of 4)
  [
    {
      image: "wings",
      side: 0,
      points: [
        { x: 17.3, y: 65, w: 28, h: 31, base: 80 },
        { x: 42.4, y: 57, w: 24, h: 26, base: 70 },
        { x: 64.6, y: 50, w: 23, h: 23, base: 61 },
        { x: 85.5, y: 45, w: 20, h: 23, base: 55 },
      ],
    },
    {
      image: "wings",
      side: 1,
      points: [
        { x: 15.5, y: 59, w: 25, h: 31, base: 73 },
        { x: 38.5, y: 54, w: 22, h: 27, base: 67 },
        { x: 61, y: 51, w: 23, h: 27, base: 63 },
        { x: 84, y: 49, w: 23, h: 27, base: 61 },
      ],
    },
  ],
  // 3: Snacks (5 mains across 2 pages: 3 then 2)
  [
    {
      image: "sides",
      side: 0,
      points: [
        { x: 21, y: 52, w: 26, h: 37, base: 71 },
        { x: 50, y: 59, w: 27, h: 39, base: 79 },
        { x: 78, y: 51, w: 25, h: 41, base: 72 },
      ],
    },
    {
      image: "sides",
      side: 1,
      points: [
        { x: 30.2, y: 56, w: 32, h: 40, base: 74 },
        { x: 68.4, y: 55, w: 32, h: 39, base: 74 },
      ],
    },
  ],
  // 4: Drinks (4 mains in 1 page)
  [
    {
      image: "final",
      side: 1,
      points: [
        { x: 18, y: 49, w: 17, h: 57, base: 76 },
        { x: 39.5, y: 50, w: 17, h: 55, base: 76 },
        { x: 60.6, y: 50, w: 17, h: 55, base: 76 },
        { x: 82, y: 50, w: 17, h: 55, base: 76 },
      ],
    },
  ],
];

// Explicit canonical section-name -> drill-item ID lookup for items whose drill display label differs
const CANONICAL_NAME_OVERRIDES: Record<string, string> = {
  "yang-chao::siomai": "yc-siomai",
  "yang-chao::shanghai": "yc-shanghai",
  "yang-chao::sausage": "yc-sausage",
  "yang-chao::burger patty": "yc-burger-patty",
  "yang-chao::crispy porkchop": "yc-porkchop",
  "yang-chao::wings 2 pcs": "yc-wings-2pcs",
  "yang-chao::beef tapa": "yc-beef-tapa",
  "yang-chao::fish fingers 4 pcs": "yc-fish-fingers",
  "yang-chao::pork sisig": "yc-pork-sisig",
  "yang-chao::combo 9": "yc-combo-9",
  "yang-chao::stir-fried noodles": "yc-stir-fried-noodles",
  "yang-chao::yang chao only": "yc-only",
  "snacks::fries lover — cheese": "snack-fries-cheese",
  "snacks::fries lover — sour cream": "snack-fries-sour-cream",
  "snacks::fries lover — bbq": "snack-fries-bbq",
  "drinks::fruity soda — strawberry": "drink-strawberry-soda",
  "drinks::fruity soda — blueberry": "drink-blueberry-soda",
  "drinks::fruity soda — green apple": "drink-green-apple-soda",
  "drinks::gulaman slush": "drink-gulaman-slush",
};

function findMatchingSectionItem(cat: TawCategory, drill: TawDrillItem): TawMenuItem | undefined {
  const drillNorm = drill.name.toLowerCase().trim();
  for (const sec of cat.sections) {
    if (sec.compact) continue;
    for (const item of sec.items) {
      const key = `${cat.id}::${item.name.toLowerCase().trim()}`;
      if (CANONICAL_NAME_OVERRIDES[key] === drill.id) return item;
      if (item.name.toLowerCase().trim() === drillNorm) return item;
    }
  }
  return undefined;
}

function buildMainOptions(
  cat: TawCategory,
  drill: TawDrillItem,
  secItem?: TawMenuItem
): {
  options: LanternOption[];
  optionPrompt?: string;
  hasUnavailableAlaCarte?: boolean;
} {
  // Yang Chao Wings 2 pcs: With Yang Chao only (no Ala Carte)
  if (drill.id === "yc-wings-2pcs") {
    return {
      options: [
        {
          id: "with-yang-chao",
          label: `With Yang Chao · ${formatPhp(drill.price)}`,
          detailLabel: "With Yang Chao",
          price: drill.price,
        },
      ],
      optionPrompt: "Serving",
      hasUnavailableAlaCarte: true,
    };
  }

  // Paired Yang Chao toppings (Ala Carte + With Yang Chao)
  if (typeof drill.alaCarte === "number") {
    return {
      options: [
        {
          id: "with-yang-chao",
          label: `With Yang Chao · ${formatPhp(drill.price)}`,
          detailLabel: "With Yang Chao",
          price: drill.price,
        },
        {
          id: "ala-carte",
          label: `Ala Carte · ${formatPhp(drill.alaCarte)}`,
          detailLabel: "Ala Carte",
          price: drill.alaCarte,
          isAlaCarte: true,
        },
      ],
      optionPrompt: "Serving",
    };
  }

  // Combo 9: requires Siomai or Shanghai
  if (drill.id === "yc-combo-9") {
    const choices = secItem?.flavors?.length ? secItem.flavors : ["Siomai", "Shanghai"];
    return {
      options: choices.map((ch) => ({
        id: slugifyPart(ch),
        label: ch,
        detailLabel: `${ch} Topping`,
        price: drill.price,
      })),
      optionPrompt: "Choose 3 pcs topping",
    };
  }

  // Combo 10: requires one of the 7 verified wing flavors
  if (drill.id === "wings-combo-10") {
    const choices = secItem?.flavors?.length ? secItem.flavors : [...WING_FLAVOR_NAMES];
    return {
      options: choices.map((fl) => ({
        id: slugifyPart(fl),
        label: fl,
        detailLabel: `${fl} Wings`,
        price: drill.price,
      })),
      optionPrompt: "Choose wing flavor",
    };
  }

  // 7 signature Chicken Wings flavors: 3 verified pack options
  if (drill.wingPack) {
    return {
      options: [
        {
          id: "2pcs-garlic-rice",
          label: "2 pcs w/ Garlic Rice · ₱110",
          detailLabel: "2 pcs w/ Garlic Rice",
          price: 110,
        },
        {
          id: "4pcs",
          label: "4 pcs · ₱150",
          detailLabel: "4 pcs",
          price: 150,
        },
        {
          id: "6pcs",
          label: "6 pcs · ₱215",
          detailLabel: "6 pcs",
          price: 215,
        },
      ],
      optionPrompt: "Choose pack size",
    };
  }

  // Standard single-price item (Burgers, Snacks, Drinks, Noodles, Yang Chao Only)
  return {
    options: [
      {
        id: "regular",
        label: formatPhp(drill.price),
        detailLabel: cat.shortLabel,
        price: drill.price,
      },
    ],
  };
}

function buildLanternCatalog(): {
  stations: LanternStation[];
  allProducts: LanternProduct[];
  byId: Map<string, LanternProduct>;
} {
  const stations: LanternStation[] = [];
  const allProducts: LanternProduct[] = [];
  const byId = new Map<string, LanternProduct>();

  TAW_CATEGORIES.forEach((cat, catIdx) => {
    // 1. Main dishes from drillItems, reconciled with section canonical names
    const mains: LanternProduct[] = cat.drillItems.map((drill) => {
      const secItem = findMatchingSectionItem(cat, drill);
      const canonicalName = secItem?.name ?? drill.name;
      const { options, optionPrompt, hasUnavailableAlaCarte } = buildMainOptions(
        cat,
        drill,
        secItem
      );
      const prices = options.map((o) => o.price);
      const product: LanternProduct = {
        id: drill.id,
        categoryId: cat.id,
        categoryIdx: catIdx,
        categoryName: cat.name,
        categoryShortLabel: cat.shortLabel,
        kind: "main",
        name: canonicalName,
        badge: drill.badge ?? secItem?.badge,
        description: drill.description || secItem?.description || drill.subtitle,
        ingredients: drill.ingredients ?? [],
        image: drill.image || secItem?.image || null,
        options,
        optionPrompt,
        hasUnavailableAlaCarte,
        priceMin: Math.min(...prices),
        priceMax: Math.max(...prices),
      };
      allProducts.push(product);
      byId.set(product.id, product);
      return product;
    });

    // 2. Standalone add-ons from compact sections (exact canonical names & prices, no fabricated photos/ingredients)
    const addons: LanternProduct[] = [];
    for (const sec of cat.sections) {
      if (!sec.compact) continue;
      for (const item of sec.items) {
        if (typeof item.price !== "number") continue;
        const addonId = `addon-${cat.id}-${slugifyPart(item.name)}`;
        const product: LanternProduct = {
          id: addonId,
          categoryId: cat.id,
          categoryIdx: catIdx,
          categoryName: cat.name,
          categoryShortLabel: cat.shortLabel,
          kind: "addon",
          name: item.name,
          description: `${cat.shortLabel} standalone add-on.`,
          ingredients: [],
          image: null,
          options: [
            {
              id: "addon",
              label: formatPhp(item.price),
              detailLabel: `${cat.shortLabel} Add-On`,
              price: item.price,
            },
          ],
          priceMin: item.price,
          priceMax: item.price,
        };
        addons.push(product);
        allProducts.push(product);
        byId.set(product.id, product);
      }
    }

    // 3. Build counter pages dynamically from mains + sheet layout (supports future catalog additions)
    const layoutPages = SCENE_SHEET_LAYOUT[catIdx] ?? [];
    const pages: LanternCounterPage[] = [];
    let offset = 0;

    layoutPages.forEach((lp, pIdx) => {
      const slice = mains.slice(offset, offset + lp.points.length);
      if (slice.length === 0) return;
      pages.push({
        id: `${cat.id}-page-${pIdx}`,
        categoryIdx: catIdx,
        categoryId: cat.id,
        categoryName: cat.shortLabel,
        pageIdx: pIdx,
        sceneImage: lp.image,
        sceneSide: lp.side,
        points: lp.points.slice(0, slice.length),
        products: slice,
        startOffset: offset,
      });
      offset += slice.length;
    });

    // Overflow pages if future mains exceed the illustrated sheet slots
    while (offset < mains.length) {
      const slice = mains.slice(offset, offset + 4);
      pages.push({
        id: `${cat.id}-page-${pages.length}`,
        categoryIdx: catIdx,
        categoryId: cat.id,
        categoryName: cat.shortLabel,
        pageIdx: pages.length,
        sceneImage: null,
        sceneSide: 0,
        points: [],
        products: slice,
        startOffset: offset,
      });
      offset += slice.length;
    }

    stations.push({
      categoryIdx: catIdx,
      categoryId: cat.id,
      name: cat.name,
      shortLabel: cat.shortLabel,
      tagline: cat.tagline,
      heroImage: cat.image,
      mains,
      addons,
      pages,
    });
  });

  return { stations, allProducts, byId };
}

const CATALOG_INSTANCE = buildLanternCatalog();

export const LANTERN_STATIONS = CATALOG_INSTANCE.stations;
export const LANTERN_PRODUCTS = CATALOG_INSTANCE.allProducts;
export const LANTERN_PRODUCT_BY_ID = CATALOG_INSTANCE.byId;

/**
 * Deterministic resolver from a Full Menu section row (categoryId + itemName + isAddon)
 * to its exact canonical LanternProduct — NEVER matches by image alone or falls back to index 0.
 */
export function resolveProductBySectionItem(
  categoryId: string,
  itemName: string,
  isAddon = false
): LanternProduct | null {
  const norm = itemName.toLowerCase().trim();
  if (isAddon) {
    const addonId = `addon-${categoryId}-${slugifyPart(itemName)}`;
    return LANTERN_PRODUCT_BY_ID.get(addonId) ?? null;
  }

  const overrideId = CANONICAL_NAME_OVERRIDES[`${categoryId}::${norm}`];
  if (overrideId) {
    return LANTERN_PRODUCT_BY_ID.get(overrideId) ?? null;
  }

  const exact = LANTERN_PRODUCTS.find(
    (p) => p.categoryId === categoryId && p.kind === "main" && p.name.toLowerCase().trim() === norm
  );
  return exact ?? null;
}
