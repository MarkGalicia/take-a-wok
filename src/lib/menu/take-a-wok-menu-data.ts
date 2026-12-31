// Strongly-typed TAKE A WOK menu catalog (ported 1:1 from approved Stride 3D menu preview)
// Every dish, topping, flavor, combo, badge, and add-on transcribed verbatim from all 4 TAW menu sheets.

export interface TawPairing {
  name: string;
  price: number;
  image: string;
}

export interface TawInsideStep {
  label: string;
  head: string[];
  cap: string[];
}

export interface TawBackCardRow {
  label: string;
  value: string;
}

export interface TawBackCard {
  subtitle: string;
  rows: TawBackCardRow[];
  comboTitle: string;
  comboNote: string;
  footerNote: string;
}

export interface TawDrillItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  alaCarte?: number;
  wingPack?: boolean;
  badge?: string;
  description: string;
  ingredients: string[];
  image: string;
}

export interface TawMenuItem {
  name: string;
  price?: number;
  alaCarte?: number | null;
  withYangChao?: number;
  badge?: string;
  description?: string;
  flavors?: string[];
  image?: string;
}

export interface TawMenuSection {
  title: string;
  dualPricing?: boolean;
  wingFlavors?: boolean;
  compact?: boolean;
  items: TawMenuItem[];
}

export interface TawCategory {
  id: string;
  num: string;
  name: string;
  shortLabel: string;
  shortLines: string[];
  tagline: string;
  startingPrice: number;
  accent: string;
  accentSoft: string;
  glowRgb: string;
  image: string;
  bgImage: string;
  particleMode: "fire" | "crimson" | "amber" | "gold" | "bubbles";
  specChips: string[];
  ingredients: string[];
  pairings: TawPairing[];
  signatureItem: {
    name: string;
    price: number;
    note: string;
  };
  feastPick: {
    name: string;
    price: number;
  };
  insideSteps: TawInsideStep[];
  backCard: TawBackCard;
  drillItems: TawDrillItem[];
  sections: TawMenuSection[];
}

export const TAW_CATEGORIES: TawCategory[] = [
  {
    id: "yang-chao",
    num: "01",
    name: "YANG CHAO",
    shortLabel: "Yang Chao",
    shortLines: ["YANG", "CHAO"],
    tagline: "Special Fried Rice with Toppings",
    startingPrice: 65,
    accent: "#D99B38",
    accentSoft: "rgba(217, 155, 56, 0.34)",
    glowRgb: "217, 155, 56",
    image: "/menu-assets/menu-yang-chao.webp",
    bgImage: "/menu-assets/backgrounds/bg-yang-chao.webp",
    particleMode: "fire",
    specChips: ["420°C Wok Hei", "9 Toppings", "Ala Carte or Bowl"],
    ingredients: [
      "Wok-Tossed Jasmine Rice",
      "Golden Scrambled Egg",
      "Sweet Carrots & Scallions",
      "Savory Sesame Soy Glaze",
      "Choice of 9 Signature Toppings",
    ],
    pairings: [
      {
        name: "Combo 9 (3pcs Siomai/Shanghai)",
        price: 135,
        image: "/menu-assets/dishes/yc-combo-9.webp",
      },
      { name: "Garlic Rice Add-On", price: 30, image: "/menu-assets/dishes/yc-only.webp" },
      {
        name: "Gulaman Slush",
        price: 30,
        image: "/menu-assets/dishes/drink-gulaman-slush.webp",
      },
    ],
    signatureItem: {
      name: "Siomai w/ Yang Chao",
      price: 110,
      note: "Best Seller",
    },
    feastPick: {
      name: "Siomai Yang Chao",
      price: 110,
    },
    insideSteps: [
      {
        label: "Visualization",
        head: ["WOK-FIRED", "YANG CHAO"],
        cap: [
          "Special fried rice flash-tossed over high heat for smoky wok-hei aroma and golden grain separation.",
        ],
      },
      {
        label: "Details & Ingredients",
        head: ["DETAILS &", "INGREDIENTS"],
        cap: [
          "9 toppings served Ala Carte (₱50–₱85) or With Yang Chao (₱110–₱150), plus Combo 9 at ₱135.",
        ],
      },
      {
        label: "3D Spin",
        head: ["360° WOK", "SHOWCASE"],
        cap: [
          "Inspect every angle of our signature Yang Chao lineup, then jump straight into all 12 bowls below.",
        ],
      },
    ],
    backCard: {
      subtitle: "SPECIAL FRIED RICE · TOPPINGS",
      rows: [
        { label: "Siomai ★", value: "₱50 / ₱110" },
        { label: "Shanghai", value: "₱50 / ₱110" },
        { label: "Sausage / Burger Patty", value: "₱70 / ₱130" },
        { label: "Crispy Porkchop NEW!", value: "₱85 / ₱145" },
        { label: "Beef Tapa", value: "₱85 / ₱145" },
        { label: "Wings 2 pcs (w/ YC)", value: "₱150" },
        { label: "Fish Fingers 4 pcs", value: "₱55 / ₱115" },
        { label: "Pork Sisig", value: "₱65 / ₱125" },
      ],
      comboTitle: "COMBO 9 ★ · ₱135",
      comboNote: "Yang Chao & Fried Noodles w/ 3pcs Siomai/Shanghai",
      footerNote: "ALA CARTE / WITH YANG CHAO · ADD-ONS FROM ₱25",
    },
    drillItems: [
      {
        id: "yc-siomai",
        name: "SIOMAI",
        subtitle: "Ala Carte ₱50 · With Yang Chao ₱110",
        price: 110,
        alaCarte: 50,
        badge: "Best Seller",
        description:
          "Steaming golden Yang Chao fried rice topped with juicy steamed pork siomai, calamansi & chili garlic oil.",
        ingredients: [
          "Steamed Pork Siomai",
          "Wok-Hei Yang Chao Rice",
          "Golden Egg & Scallions",
          "Fresh Calamansi",
          "Chili Garlic Oil",
        ],
        image: "/menu-assets/dishes/yc-siomai.webp",
      },
      {
        id: "yc-shanghai",
        name: "SHANGHAI",
        subtitle: "Ala Carte ₱50 · With Yang Chao ₱110",
        price: 110,
        alaCarte: 50,
        description:
          "Crispy golden fried lumpiang shanghai spring rolls served over aromatic Yang Chao fried rice.",
        ingredients: [
          "Crispy Lumpiang Shanghai",
          "Seasoned Ground Pork",
          "Wok-Hei Yang Chao Rice",
          "Sweet Chili Dip",
          "Spring Onions",
        ],
        image: "/menu-assets/dishes/yc-shanghai.webp",
      },
      {
        id: "yc-porkchop",
        name: "CRISPY PORKCHOP",
        subtitle: "Ala Carte ₱85 · With Yang Chao ₱145",
        price: 145,
        alaCarte: 85,
        badge: "New!",
        description:
          "Thick crunchy golden breaded porkchop sliced hot over wok-hei Yang Chao fried rice.",
        ingredients: [
          "Golden Breaded Porkchop",
          "Spiced Panko Crust",
          "Wok-Hei Yang Chao Rice",
          "Savory Soy Dip",
          "Fresh Scallions",
        ],
        image: "/menu-assets/dishes/yc-porkchop.webp",
      },
      {
        id: "yc-beef-tapa",
        name: "BEEF TAPA",
        subtitle: "Ala Carte ₱85 · With Yang Chao ₱145",
        price: 145,
        alaCarte: 85,
        description:
          "Caramelized garlicky tender Filipino beef tapa strips paired with steaming Yang Chao fried rice.",
        ingredients: [
          "Marinated Beef Tapa",
          "Roasted Garlic & Soy",
          "Wok-Hei Yang Chao Rice",
          "Caramelized Glaze",
          "Scallion Garnish",
        ],
        image: "/menu-assets/dishes/yc-beef-tapa.webp",
      },
      {
        id: "yc-pork-sisig",
        name: "PORK SISIG",
        subtitle: "Ala Carte ₱65 · With Yang Chao ₱125",
        price: 125,
        alaCarte: 65,
        description:
          "Savory crispy chopped pork sisig with red chili, red onions & fresh calamansi over Yang Chao.",
        ingredients: [
          "Crispy Chopped Pork Sisig",
          "Diced Red Onions",
          "Siling Labuyo Chili",
          "Fresh Calamansi",
          "Wok-Hei Yang Chao Rice",
        ],
        image: "/menu-assets/dishes/yc-pork-sisig.webp",
      },
      {
        id: "yc-sausage",
        name: "SAUSAGE",
        subtitle: "Ala Carte ₱70 · With Yang Chao ₱130",
        price: 130,
        alaCarte: 70,
        description:
          "Flame-grilled caramelized savory sliced sausages layered over golden Yang Chao fried rice.",
        ingredients: [
          "Flame-Seared Savory Sausage",
          "Smoky Caramelized Glaze",
          "Wok-Hei Yang Chao Rice",
          "Golden Egg & Carrots",
          "Scallions",
        ],
        image: "/menu-assets/dishes/yc-sausage.webp",
      },
      {
        id: "yc-burger-patty",
        name: "BURGER PATTY",
        subtitle: "Ala Carte ₱70 · With Yang Chao ₱130",
        price: 130,
        alaCarte: 70,
        description:
          "Thick flame-seared juicy beef burger patty glazed in savory gravy & toasted garlic over Yang Chao.",
        ingredients: [
          "Flame-Seared Beef Patty",
          "Savory House Gravy",
          "Toasted Garlic Bits",
          "Wok-Hei Yang Chao Rice",
          "Scallions",
        ],
        image: "/menu-assets/dishes/yc-burger-patty.webp",
      },
      {
        id: "yc-wings-2pcs",
        name: "WINGS 2 PCS",
        subtitle: "With Yang Chao · ₱150",
        price: 150,
        description:
          "Two crispy glazed fried chicken wings served over golden wok-hei Yang Chao fried rice.",
        ingredients: [
          "2pcs Double-Crisped Wings",
          "Signature TAW Glaze",
          "Wok-Hei Yang Chao Rice",
          "Toasted Sesame",
          "Scallions",
        ],
        image: "/menu-assets/dishes/yc-wings-2pcs.webp",
      },
      {
        id: "yc-fish-fingers",
        name: "FISH FINGERS 4 PCS",
        subtitle: "Ala Carte ₱55 · With Yang Chao ₱115",
        price: 115,
        alaCarte: 55,
        description:
          "Four crunchy panko-breaded golden fish fingers with creamy garlic dip over Yang Chao.",
        ingredients: [
          "4pcs Golden Fish Fingers",
          "Crispy Panko Breadcrumbs",
          "Creamy Garlic Dip",
          "Wok-Hei Yang Chao Rice",
          "Fresh Lemon",
        ],
        image: "/menu-assets/dishes/yc-fish-fingers.webp",
      },
      {
        id: "yc-combo-9",
        name: "COMBO 9",
        subtitle: "Yang Chao + Noodles + 3pcs Siomai/Shanghai · ₱135",
        price: 135,
        badge: "Best Seller",
        description:
          "Signature combo pairing Yang Chao fried rice, stir-fried noodles, and 3pcs Siomai or Shanghai.",
        ingredients: [
          "Wok-Hei Yang Chao Rice",
          "Savory Stir-Fried Noodles",
          "3pcs Siomai or Shanghai",
          "Calamansi & Chili Oil",
          "Fresh Scallions",
        ],
        image: "/menu-assets/dishes/yc-combo-9.webp",
      },
      {
        id: "yc-stir-fried-noodles",
        name: "STIR-FRIED NOODLES",
        subtitle: "Wok-Tossed Noodles · ₱80",
        price: 80,
        description:
          "Glossy dark-soy wok-tossed egg noodles with crisp shredded carrots, cabbage, and fresh scallions.",
        ingredients: [
          "Wok-Tossed Egg Noodles",
          "Dark Soy Sesame Sauce",
          "Crisp Carrots & Cabbage",
          "Aromatic Garlic Oil",
          "Fresh Scallions",
        ],
        image: "/menu-assets/dishes/yc-stir-fried-noodles.webp",
      },
      {
        id: "yc-only",
        name: "YANG CHAO ONLY",
        subtitle: "Special Fried Rice Bowl · ₱65",
        price: 65,
        description:
          "Pure steaming wok-hei Yang Chao special fried rice with golden scrambled egg, carrots & scallions.",
        ingredients: [
          "Steamed Jasmine Rice",
          "Golden Scrambled Egg",
          "Diced Sweet Carrots",
          "Toasted Garlic & Sesame",
          "Fresh Scallions",
        ],
        image: "/menu-assets/dishes/yc-only.webp",
      },
    ],
    sections: [
      {
        title: "Toppings (Ala Carte / With Yang Chao)",
        dualPricing: true,
        items: [
          {
            name: "Siomai",
            alaCarte: 50,
            withYangChao: 110,
            badge: "Best Seller",
            image: "/menu-assets/dishes/yc-siomai.webp",
          },
          {
            name: "Shanghai",
            alaCarte: 50,
            withYangChao: 110,
            image: "/menu-assets/dishes/yc-shanghai.webp",
          },
          {
            name: "Sausage",
            alaCarte: 70,
            withYangChao: 130,
            image: "/menu-assets/dishes/yc-sausage.webp",
          },
          {
            name: "Burger Patty",
            alaCarte: 70,
            withYangChao: 130,
            image: "/menu-assets/dishes/yc-burger-patty.webp",
          },
          {
            name: "Crispy Porkchop",
            alaCarte: 85,
            withYangChao: 145,
            badge: "New!",
            image: "/menu-assets/dishes/yc-porkchop.webp",
          },
          {
            name: "Wings 2 pcs",
            alaCarte: null,
            withYangChao: 150,
            image: "/menu-assets/dishes/yc-wings-2pcs.webp",
          },
          {
            name: "Beef Tapa",
            alaCarte: 85,
            withYangChao: 145,
            image: "/menu-assets/dishes/yc-beef-tapa.webp",
          },
          {
            name: "Fish Fingers 4 pcs",
            alaCarte: 55,
            withYangChao: 115,
            image: "/menu-assets/dishes/yc-fish-fingers.webp",
          },
          {
            name: "Pork Sisig",
            alaCarte: 65,
            withYangChao: 125,
            image: "/menu-assets/dishes/yc-pork-sisig.webp",
          },
        ],
      },
      {
        title: "Combos & Signatures",
        items: [
          {
            name: "Combo 9",
            price: 135,
            badge: "Best Seller",
            description: "Yang Chao and Fried Noodles w/ 3pcs toppings (Siomai / Shanghai)",
            flavors: ["Siomai", "Shanghai"],
            image: "/menu-assets/dishes/yc-combo-9.webp",
          },
          {
            name: "Stir-Fried Noodles",
            price: 80,
            description: "Savory wok-tossed noodles with crisp vegetables & scallions.",
            image: "/menu-assets/dishes/yc-stir-fried-noodles.webp",
          },
          {
            name: "Yang Chao Only",
            price: 65,
            description: "Signature golden wok-hei fried rice bowl.",
            image: "/menu-assets/dishes/yc-only.webp",
          },
        ],
      },
      {
        title: "Add Ons",
        compact: true,
        items: [
          { name: "Plain Rice", price: 25 },
          { name: "Garlic Rice", price: 30 },
          { name: "Fried Noodles", price: 40 },
        ],
      },
    ],
  },
  {
    id: "burgers",
    num: "02",
    name: "TAW BURGERS",
    shortLabel: "Burgers",
    shortLines: ["TAW", "BURGERS"],
    tagline: "Flame-Seared Burgers & Combos",
    startingPrice: 95,
    accent: "#CF4230",
    accentSoft: "rgba(207, 66, 48, 0.34)",
    glowRgb: "212, 82, 62",
    image: "/menu-assets/menu-burgers.webp",
    bgImage: "/menu-assets/backgrounds/bg-burgers.webp",
    particleMode: "crimson",
    specChips: ["Flame-Seared Beef", "Toasted Sesame Bun", "House Spread"],
    ingredients: [
      "Char-Seared Juicy Beef Patty",
      "Toasted Sesame Brioche Bun",
      "Sweet Caramelized Onions",
      "Crisp Lettuce & Vine Tomato",
      "Special TAW Burger Spread",
    ],
    pairings: [
      {
        name: "Combo 5 (Burger w/ Fries)",
        price: 145,
        image: "/menu-assets/dishes/burger-combo-5.webp",
      },
      {
        name: "Add Crispy Bacon Strip",
        price: 55,
        image: "/menu-assets/dishes/burger-cheesy-bacon.webp",
      },
      {
        name: "Add Side Fries",
        price: 30,
        image: "/menu-assets/dishes/snack-fries-cheese-bbq.webp",
      },
    ],
    signatureItem: {
      name: "Cheese Burger",
      price: 140,
      note: "Best Seller",
    },
    feastPick: {
      name: "Cheese Burger",
      price: 140,
    },
    insideSteps: [
      {
        label: "Visualization",
        head: ["SEARED", "TO ORDER"],
        cap: [
          "Char-seared juicy beef stacked with vine tomato, crisp lettuce, caramelized onion & house spread.",
        ],
      },
      {
        label: "Details & Ingredients",
        head: ["DETAILS &", "INGREDIENTS"],
        cap: [
          "8 handcrafted burgers & combos from ₱95 to ₱180, with cheddar, bacon & fries add-ons.",
        ],
      },
      {
        label: "3D Spin",
        head: ["360° GRILL", "SHOWCASE"],
        cap: [
          "Spin through the smoky burger craft before choosing your favorite burger or Combo 5 below.",
        ],
      },
    ],
    backCard: {
      subtitle: "FLAME-SEARED BURGERS · ADD-ONS",
      rows: [
        { label: "Beef Burger ★", value: "₱115" },
        { label: "Cheese Burger ★", value: "₱140" },
        { label: "Smoked BBQ Burger", value: "₱115" },
        { label: "Overload Cheese", value: "₱155" },
        { label: "Double Beef", value: "₱160" },
        { label: "Cheesy Bacon Burger", value: "₱180" },
        { label: "Sausage Sandwich", value: "₱95" },
      ],
      comboTitle: "COMBO 5 ★ · ₱145",
      comboNote: "Signature Beef Burger paired with crispy golden fries",
      footerNote: "ADD-ONS: CHEDDAR ₱25 · BACON ₱45/₱55 · FRIES ₱30 · SRIRACHA ₱15",
    },
    drillItems: [
      {
        id: "burger-beef",
        name: "BEEF BURGER",
        subtitle: "TAW Classic · ₱115",
        price: 115,
        badge: "Best Seller",
        description:
          "Flame-seared beef patty with tomato, crisp lettuce, caramelized onion, and special burger spread.",
        ingredients: [
          "Flame-Seared Beef Patty",
          "Vine-Ripened Tomato",
          "Crisp Green Lettuce",
          "Caramelized Onions",
          "Special Burger Spread",
        ],
        image: "/menu-assets/dishes/burger-beef.webp",
      },
      {
        id: "burger-cheese",
        name: "CHEESE BURGER",
        subtitle: "Melted Cheddar · ₱140",
        price: 140,
        badge: "Best Seller",
        description:
          "Signature TAW beef burger crowned with thick melted sliced cheddar cheese on top.",
        ingredients: [
          "Flame-Seared Beef Patty",
          "Melted Sliced Cheddar",
          "Caramelized Onions",
          "Tomato & Crisp Lettuce",
          "Special Burger Spread",
        ],
        image: "/menu-assets/dishes/burger-cheese.webp",
      },
      {
        id: "burger-smoked-bbq",
        name: "SMOKED BBQ BURGER",
        subtitle: "Hickory Glaze · ₱115",
        price: 115,
        description:
          "Flame-seared burger with crisp lettuce, tomato, caramelized onion, and rich special BBQ sauce.",
        ingredients: [
          "Flame-Seared Beef Patty",
          "Special Smoked BBQ Sauce",
          "Caramelized Onions",
          "Crisp Lettuce & Tomato",
          "Toasted Sesame Bun",
        ],
        image: "/menu-assets/dishes/burger-smoked-bbq.webp",
      },
      {
        id: "burger-overload-cheese",
        name: "OVERLOAD CHEESE",
        subtitle: "Double Cheese Waterfall · ₱155",
        price: 155,
        description:
          "Our signature cheeseburger drenched with additional velvety molten cheese spread.",
        ingredients: [
          "Flame-Seared Beef Patty",
          "Sliced Cheddar Cheese",
          "Extra Molten Cheese Spread",
          "Caramelized Onions",
          "Toasted Sesame Bun",
        ],
        image: "/menu-assets/dishes/burger-overload-cheese.webp",
      },
      {
        id: "burger-double-beef",
        name: "DOUBLE BEEF",
        subtitle: "Twin Seared Patties · ₱160",
        price: 160,
        description:
          "Two thick flame-seared juicy beef patties stacked with lettuce, tomato, onion & special spread.",
        ingredients: [
          "2× Flame-Seared Beef Patties",
          "Caramelized Onions",
          "Fresh Tomato & Lettuce",
          "Special Burger Spread",
          "Toasted Sesame Bun",
        ],
        image: "/menu-assets/dishes/burger-double-beef.webp",
      },
      {
        id: "burger-cheesy-bacon",
        name: "CHEESY BACON BURGER",
        subtitle: "Cheddar + Crispy Bacon · ₱180",
        price: 180,
        description:
          "Seared beef patty loaded with melted golden cheddar and smoky crispy bacon strips.",
        ingredients: [
          "Flame-Seared Beef Patty",
          "Smoky Crispy Bacon",
          "Melted Golden Cheddar",
          "Caramelized Onions",
          "Special Burger Spread",
        ],
        image: "/menu-assets/dishes/burger-cheesy-bacon.webp",
      },
      {
        id: "burger-sausage-sandwich",
        name: "SAUSAGE SANDWICH",
        subtitle: "Grilled Brioche Roll · ₱95",
        price: 95,
        description:
          "Flame-grilled caramelized savory sausage in a toasted buttered roll with caramelized onions.",
        ingredients: [
          "Flame-Grilled Savory Sausage",
          "Toasted Buttered Roll",
          "Caramelized Onions",
          "Crisp Lettuce",
          "Special TAW Spread",
        ],
        image: "/menu-assets/dishes/burger-sausage-sandwich.webp",
      },
      {
        id: "burger-combo-5",
        name: "COMBO 5",
        subtitle: "Beef Burger w/ Fries · ₱145",
        price: 145,
        badge: "Best Seller",
        description:
          "Our signature TAW Beef Burger served alongside a generous heap of crispy golden fries.",
        ingredients: [
          "TAW Classic Beef Burger",
          "Crispy Golden Fries",
          "Tomato & Crisp Lettuce",
          "Caramelized Onions",
          "Special Burger Spread",
        ],
        image: "/menu-assets/dishes/burger-combo-5.webp",
      },
    ],
    sections: [
      {
        title: "Signature Burgers",
        items: [
          {
            name: "Beef Burger",
            price: 115,
            badge: "Best Seller",
            description: "Tomato, lettuce, caramelized onion, and special burger spread.",
            image: "/menu-assets/dishes/burger-beef.webp",
          },
          {
            name: "Cheese Burger",
            price: 140,
            badge: "Best Seller",
            description: "Beef burger with additional sliced cheddar cheese on top.",
            image: "/menu-assets/dishes/burger-cheese.webp",
          },
          {
            name: "Smoked BBQ Burger",
            price: 115,
            description: "Burger with lettuce, tomato, caramelized onion, and special BBQ sauce.",
            image: "/menu-assets/dishes/burger-smoked-bbq.webp",
          },
          {
            name: "Overload Cheese",
            price: 155,
            description: "Cheese burger with additional rich cheese spread.",
            image: "/menu-assets/dishes/burger-overload-cheese.webp",
          },
          {
            name: "Double Beef",
            price: 160,
            description: "Double flame-seared juicy beef patties.",
            image: "/menu-assets/dishes/burger-double-beef.webp",
          },
          {
            name: "Cheesy Bacon Burger",
            price: 180,
            description: "Seared beef, melted cheddar, and smoky crispy bacon.",
            image: "/menu-assets/dishes/burger-cheesy-bacon.webp",
          },
          {
            name: "Sausage Sandwich",
            price: 95,
            description: "Savory grilled sausage sandwich on toasted brioche.",
            image: "/menu-assets/dishes/burger-sausage-sandwich.webp",
          },
        ],
      },
      {
        title: "Burger Combo",
        items: [
          {
            name: "Combo 5",
            price: 145,
            badge: "Best Seller",
            description: "Beef burger served with crispy golden fries.",
            image: "/menu-assets/dishes/burger-combo-5.webp",
          },
        ],
      },
      {
        title: "Add Ons",
        compact: true,
        items: [
          { name: "Sliced Cheddar Cheese", price: 25 },
          { name: "Bacon Strip", price: 55 },
          { name: "Sriracha Hot Sauce", price: 15 },
          { name: "Bacon", price: 45 },
          { name: "Fries", price: 30 },
        ],
      },
    ],
  },
  {
    id: "wings",
    num: "03",
    name: "CHICKEN WINGS",
    shortLabel: "Wings",
    shortLines: ["CHICKEN", "WINGS"],
    tagline: "Crispy Glazed Wings · 7 Flavors",
    startingPrice: 110,
    accent: "#E06D22",
    accentSoft: "rgba(224, 109, 34, 0.34)",
    glowRgb: "234, 126, 56",
    image: "/menu-assets/menu-wings.webp",
    bgImage: "/menu-assets/backgrounds/bg-wings.webp",
    particleMode: "amber",
    specChips: ["7 Artisan Glazes", "Double-Crisped", "2 · 4 · 6 pcs"],
    ingredients: [
      "Double-Crisped Chicken Wings",
      "7 Signature TAW Glazes",
      "Roasted Garlic & Sesame",
      "Fresh Scallion Garnish",
      "2pcs w/ Rice, 4pcs, or 6pcs",
    ],
    pairings: [
      {
        name: "Combo 10 (YC + Noodles + 2pcs)",
        price: 185,
        image: "/menu-assets/dishes/wings-combo-10.webp",
      },
      {
        name: "Cheesy Bacon Fries",
        price: 135,
        image: "/menu-assets/dishes/snack-cheesy-bacon-fries.webp",
      },
      {
        name: "Strawberry Fruity Soda",
        price: 55,
        image: "/menu-assets/dishes/drink-strawberry-soda.webp",
      },
    ],
    signatureItem: {
      name: "Wings 6 pcs (Honey Soy Garlic)",
      price: 215,
      note: "7 Flavors",
    },
    feastPick: {
      name: "Wings 4 pcs",
      price: 150,
    },
    insideSteps: [
      {
        label: "Visualization",
        head: ["CRISPY", "7 GLAZES"],
        cap: [
          "Double-fried golden chicken wings tossed hot in 7 glossy sweet, garlicky & fiery glazes.",
        ],
      },
      {
        label: "Details & Ingredients",
        head: ["DETAILS &", "INGREDIENTS"],
        cap: [
          "2pcs w/ Garlic Rice ₱110 · 4pcs ₱150 · 6pcs ₱215 · Combo 10 Feast ₱185 across all 7 flavors.",
        ],
      },
      {
        label: "3D Spin",
        head: ["360° GLAZE", "SHOWCASE"],
        cap: [
          "Spin through the glossy wing showcase, then pick your pack size & flavor right below.",
        ],
      },
    ],
    backCard: {
      subtitle: "CRISPY CHICKEN WINGS · 7 FLAVORS",
      rows: [
        { label: "Wings 6 pcs", value: "₱215" },
        { label: "Wings 4 pcs", value: "₱150" },
        { label: "Wings 2 pcs w/ Garlic Rice", value: "₱110" },
        { label: "Combo 10 (YC + Noodles + 2pcs)", value: "₱185" },
      ],
      comboTitle: "7 SIGNATURE FLAVORS",
      comboNote:
        "Honey Soy Garlic · Honey Sriracha · White Garlic · Sriracha Mayo · Korean Cheese · Korean BBQ · Honey Mustard",
      footerNote: "TOSSED FRESH TO ORDER · SERVED STEAMING",
    },
    drillItems: [
      {
        id: "wings-honey-soy-garlic",
        name: "HONEY SOY GARLIC",
        subtitle: "2pcs w/ Rice ₱110 · 4pcs ₱150 · 6pcs ₱215",
        price: 150,
        wingPack: true,
        badge: "Best Seller",
        description:
          "Caramelized dark amber honey-soy garlic glaze finished with toasted sesame seeds & scallions.",
        ingredients: [
          "Double-Crisped Wings",
          "Dark Soy-Honey Glaze",
          "Caramelized Garlic",
          "Toasted Sesame Seeds",
          "Fresh Scallions",
        ],
        image: "/menu-assets/dishes/wings-honey-soy-garlic.webp",
      },
      {
        id: "wings-honey-sriracha",
        name: "HONEY SRIRACHA",
        subtitle: "2pcs w/ Rice ₱110 · 4pcs ₱150 · 6pcs ₱215",
        price: 150,
        wingPack: true,
        description:
          "Sweet-heat fiery glossy crimson honey sriracha glaze with crushed chili flecks.",
        ingredients: [
          "Double-Crisped Wings",
          "Fiery Sriracha Chili",
          "Golden Wild Honey",
          "Crushed Red Chili",
          "Toasted Sesame",
        ],
        image: "/menu-assets/dishes/wings-honey-sriracha.webp",
      },
      {
        id: "wings-white-garlic",
        name: "WHITE GARLIC",
        subtitle: "2pcs w/ Rice ₱110 · 4pcs ₱150 · 6pcs ₱215",
        price: 150,
        wingPack: true,
        description:
          "Rich velvety creamy white garlic parmesan herb sauce poured generously over crunchy wings.",
        ingredients: [
          "Double-Crisped Wings",
          "Creamy Garlic Sauce",
          "Grated Parmesan",
          "Parsley & Herb Butter",
          "Cracked Black Pepper",
        ],
        image: "/menu-assets/dishes/wings-white-garlic.webp",
      },
      {
        id: "wings-sriracha-mayo",
        name: "SRIRACHA MAYO",
        subtitle: "2pcs w/ Rice ₱110 · 4pcs ₱150 · 6pcs ₱215",
        price: 150,
        wingPack: true,
        description:
          "Bold creamy spicy sriracha mayo ribbons drizzled over hot double-fried wings & chives.",
        ingredients: [
          "Double-Crisped Wings",
          "Spicy Sriracha Mayo",
          "Roasted Chili Oil",
          "Fresh Chopped Chives",
          "Toasted Sesame",
        ],
        image: "/menu-assets/dishes/wings-sriracha-mayo.webp",
      },
      {
        id: "wings-korean-cheese",
        name: "KOREAN CHEESE",
        subtitle: "2pcs w/ Rice ₱110 · 4pcs ₱150 · 6pcs ₱215",
        price: 150,
        wingPack: true,
        description:
          "Crispy golden wings dusted in savory Korean cheddar snow with warm melted cheese drizzle.",
        ingredients: [
          "Double-Crisped Wings",
          "Korean Cheddar Snow",
          "Warm Melted Cheese",
          "Sweet-Savory Seasoning",
          "Fresh Parsley",
        ],
        image: "/menu-assets/dishes/wings-korean-cheese.webp",
      },
      {
        id: "wings-korean-bbq",
        name: "KOREAN BBQ",
        subtitle: "2pcs w/ Rice ₱110 · 4pcs ₱150 · 6pcs ₱215",
        price: 150,
        wingPack: true,
        description:
          "Smoky sweet-savory caramelized Korean BBQ glaze topped with sesame & fresh scallions.",
        ingredients: [
          "Double-Crisped Wings",
          "Smoky Korean BBQ Glaze",
          "Gochujang & Pear Soy",
          "Toasted Sesame",
          "Fresh Scallions",
        ],
        image: "/menu-assets/dishes/wings-korean-bbq.webp",
      },
      {
        id: "wings-honey-mustard",
        name: "HONEY MUSTARD",
        subtitle: "2pcs w/ Rice ₱110 · 4pcs ₱150 · 6pcs ₱215",
        price: 150,
        wingPack: true,
        description:
          "Tangy-sweet glossy golden honey mustard glaze over crackling crisp fried wings.",
        ingredients: [
          "Double-Crisped Wings",
          "Golden Honey Mustard",
          "Tangy Dijon Spice",
          "Herb Butter Glaze",
          "Chopped Parsley",
        ],
        image: "/menu-assets/dishes/wings-honey-mustard.webp",
      },
      {
        id: "wings-combo-10",
        name: "COMBO 10",
        subtitle: "Yang Chao + Noodles + 2pcs Wings · ₱185",
        price: 185,
        badge: "Combo",
        description:
          "Complete feast plate: golden Yang Chao fried rice, stir-fried noodles & 2pcs flavored wings.",
        ingredients: [
          "Wok-Hei Yang Chao Rice",
          "Stir-Fried Egg Noodles",
          "2pcs Flavored Wings",
          "Choice of 7 Glazes",
          "Fresh Scallions",
        ],
        image: "/menu-assets/dishes/wings-combo-10.webp",
      },
    ],
    sections: [
      {
        title: "7 Signature Wing Flavors (Choose 2pcs w/ Garlic Rice · 4pcs · 6pcs)",
        wingFlavors: true,
        items: [
          {
            name: "Honey Soy Garlic",
            badge: "Best Seller",
            description: "Sweet amber soy-garlic glaze with sesame.",
            image: "/menu-assets/dishes/wings-honey-soy-garlic.webp",
          },
          {
            name: "Honey Sriracha",
            description: "Sweet & fiery chili sriracha glaze.",
            image: "/menu-assets/dishes/wings-honey-sriracha.webp",
          },
          {
            name: "White Garlic",
            description: "Creamy parmesan garlic herb drizzle.",
            image: "/menu-assets/dishes/wings-white-garlic.webp",
          },
          {
            name: "Sriracha Mayo",
            description: "Creamy spicy sriracha mayo & chives.",
            image: "/menu-assets/dishes/wings-sriracha-mayo.webp",
          },
          {
            name: "Korean Cheese",
            description: "Savory Korean cheddar cheese dust & drizzle.",
            image: "/menu-assets/dishes/wings-korean-cheese.webp",
          },
          {
            name: "Korean BBQ",
            description: "Smoky caramelized Korean BBQ glaze.",
            image: "/menu-assets/dishes/wings-korean-bbq.webp",
          },
          {
            name: "Honey Mustard",
            description: "Tangy-sweet golden honey mustard glaze.",
            image: "/menu-assets/dishes/wings-honey-mustard.webp",
          },
        ],
      },
      {
        title: "Wings Feast Combo",
        items: [
          {
            name: "Combo 10",
            price: 185,
            badge: "Combo",
            description: "Yang Chao and Fried Noodles w/ 2pcs signature flavored wings.",
            flavors: [
              "Honey Soy Garlic",
              "Honey Sriracha",
              "White Garlic",
              "Sriracha Mayo",
              "Korean Cheese",
              "Korean BBQ",
              "Honey Mustard",
            ],
            image: "/menu-assets/dishes/wings-combo-10.webp",
          },
        ],
      },
    ],
  },
  {
    id: "snacks",
    num: "04",
    name: "CRISPY SNACKS",
    shortLabel: "Snacks",
    shortLines: ["CRISPY", "SNACKS"],
    tagline: "Loaded Fries & Golden Crunch",
    startingPrice: 65,
    accent: "#DFAA2C",
    accentSoft: "rgba(223, 170, 44, 0.34)",
    glowRgb: "224, 178, 72",
    image: "/menu-assets/menu-snacks.webp",
    bgImage: "/menu-assets/backgrounds/bg-snacks.webp",
    particleMode: "gold",
    specChips: ["Molten Cheddar", "3 Fries Flavors", "Crisp to Order"],
    ingredients: [
      "Golden Cut Potato Fries",
      "Velvety Molten Cheddar",
      "Smoky Crispy Bacon Bits",
      "Breaded Golden Fish Fingers",
      "Cheese, Sour Cream or BBQ Dust",
    ],
    pairings: [
      {
        name: "Fish and Fries",
        price: 85,
        image: "/menu-assets/dishes/snack-fish-and-fries.webp",
      },
      {
        name: "Fries Lover — Sour Cream",
        price: 65,
        image: "/menu-assets/dishes/snack-fries-sour-cream.webp",
      },
      {
        name: "Blueberry Fruity Soda",
        price: 55,
        image: "/menu-assets/dishes/drink-blueberry-soda.webp",
      },
    ],
    signatureItem: {
      name: "Cheesy Bacon Fries",
      price: 135,
      note: "Loaded",
    },
    feastPick: {
      name: "Cheesy Bacon Fries",
      price: 135,
    },
    insideSteps: [
      {
        label: "Visualization",
        head: ["GOLDEN", "CRUNCH"],
        cap: [
          "Loaded cheesy bacon fries, crispy fish & fries, and freshly dusted Fries Lover baskets.",
        ],
      },
      {
        label: "Details & Ingredients",
        head: ["DETAILS &", "INGREDIENTS"],
        cap: [
          "Cheesy Bacon Fries ₱135 · Fish & Fries ₱85 · Fries Lover (Cheese, Sour Cream, BBQ) ₱65.",
        ],
      },
      {
        label: "3D Spin",
        head: ["360° CRUNCH", "SHOWCASE"],
        cap: [
          "Spin through our crispy late-night sides, then add your favorite basket right below.",
        ],
      },
    ],
    backCard: {
      subtitle: "TAW SNACKS · LOADED & CRISPY",
      rows: [
        { label: "Cheesy Bacon Fries ★", value: "₱135" },
        { label: "Fish and Fries", value: "₱85" },
        { label: "Fries Lover (Cheese)", value: "₱65" },
        { label: "Fries Lover (Sour Cream)", value: "₱65" },
        { label: "Fries Lover (BBQ)", value: "₱65" },
      ],
      comboTitle: "FRIES LOVER FLAVORS",
      comboNote: "Cheese · Sour Cream · BBQ — tossed fresh & hot",
      footerNote: "PERFECT SIDE FOR BURGERS, WINGS & YANG CHAO",
    },
    drillItems: [
      {
        id: "snack-cheesy-bacon-fries",
        name: "CHEESY BACON FRIES",
        subtitle: "Loaded Cheddar & Bacon · ₱135",
        price: 135,
        badge: "Best Seller",
        description:
          "Crispy golden fries smothered in velvety molten cheddar sauce, smoky bacon bits & parsley.",
        ingredients: [
          "Golden Crispy Fries",
          "Molten Cheddar Sauce",
          "Smoky Crispy Bacon",
          "Garlic Mayo Drizzle",
          "Chopped Parsley",
        ],
        image: "/menu-assets/dishes/snack-cheesy-bacon-fries.webp",
      },
      {
        id: "snack-fish-and-fries",
        name: "FISH AND FRIES",
        subtitle: "Crunchy Basket · ₱85",
        price: 85,
        description:
          "Golden breaded crispy fish fingers served beside seasoned fries, lemon & creamy dip.",
        ingredients: [
          "Panko-Breaded Fish Fingers",
          "Seasoned Golden Fries",
          "Creamy Tartar Garlic Dip",
          "Fresh Lemon Wedge",
          "Sea Salt",
        ],
        image: "/menu-assets/dishes/snack-fish-and-fries.webp",
      },
      {
        id: "snack-fries-cheese",
        name: "FRIES LOVER — CHEESE",
        subtitle: "Cheddar Dusted · ₱65",
        price: 65,
        description:
          "Generous basket of hot golden fries coated generously in bold cheddar cheese seasoning.",
        ingredients: [
          "Crispy Golden Fries",
          "Bold Cheddar Seasoning",
          "Light Sea Salt",
          "Served Piping Hot",
        ],
        image: "/menu-assets/dishes/snack-fries-cheese-bbq.webp",
      },
      {
        id: "snack-fries-sour-cream",
        name: "FRIES LOVER — SOUR CREAM",
        subtitle: "Sour Cream & Chives · ₱65",
        price: 65,
        description:
          "Hot crispy fries dusted in tangy creamy sour cream & onion seasoning with fresh chives.",
        ingredients: [
          "Crispy Golden Fries",
          "Tangy Sour Cream Powder",
          "Sweet Onion Spice",
          "Fresh Chives",
        ],
        image: "/menu-assets/dishes/snack-fries-sour-cream.webp",
      },
      {
        id: "snack-fries-bbq",
        name: "FRIES LOVER — BBQ",
        subtitle: "Smoky BBQ Spice · ₱65",
        price: 65,
        description: "Crunchy golden fries tossed hot in bold smoky-sweet barbecue seasoning.",
        ingredients: [
          "Crispy Golden Fries",
          "Smoky-Sweet BBQ Rub",
          "Paprika & Garlic Spice",
          "Served Piping Hot",
        ],
        image: "/menu-assets/dishes/snack-fries-cheese-bbq.webp",
      },
    ],
    sections: [
      {
        title: "Snacks & Fries",
        items: [
          {
            name: "Cheesy Bacon Fries",
            price: 135,
            badge: "Best Seller",
            description: "Crispy golden fries smothered in molten cheddar sauce and smoky bacon.",
            image: "/menu-assets/dishes/snack-cheesy-bacon-fries.webp",
          },
          {
            name: "Fish and Fries",
            price: 85,
            description: "Crispy breaded golden fish fingers paired with seasoned fries.",
            image: "/menu-assets/dishes/snack-fish-and-fries.webp",
          },
          {
            name: "Fries Lover — Cheese",
            price: 65,
            description: "Hot crispy fries dusted in bold cheddar cheese seasoning.",
            image: "/menu-assets/dishes/snack-fries-cheese-bbq.webp",
          },
          {
            name: "Fries Lover — Sour Cream",
            price: 65,
            description: "Hot crispy fries tossed in tangy sour cream & onion seasoning.",
            image: "/menu-assets/dishes/snack-fries-sour-cream.webp",
          },
          {
            name: "Fries Lover — BBQ",
            price: 65,
            description: "Hot crispy fries dusted in smoky-sweet barbecue seasoning.",
            image: "/menu-assets/dishes/snack-fries-cheese-bbq.webp",
          },
        ],
      },
    ],
  },
  {
    id: "drinks",
    num: "05",
    name: "REFRESHERS",
    shortLabel: "Drinks",
    shortLines: ["FRESH", "DRINKS"],
    tagline: "Fruity Sodas & Gulaman Slush",
    startingPrice: 30,
    accent: "#2BA89C",
    accentSoft: "rgba(43, 168, 156, 0.34)",
    glowRgb: "64, 196, 184",
    image: "/menu-assets/menu-drinks.webp",
    bgImage: "/menu-assets/backgrounds/bg-drinks.webp",
    particleMode: "bubbles",
    specChips: ["Ice-Cold Fizz", "3 Fruit Flavors", "From ₱30"],
    ingredients: [
      "Crystal Crushed & Cubed Ice",
      "Sparkling Fruit Fizz",
      "Strawberry, Blueberry & Green Apple",
      "Amber Brown Sugar Gulaman",
      "Chewy Sweet Jelly Pearls",
    ],
    pairings: [
      {
        name: "Gulaman Slush",
        price: 30,
        image: "/menu-assets/dishes/drink-gulaman-slush.webp",
      },
      {
        name: "Green Apple Fruity Soda",
        price: 55,
        image: "/menu-assets/dishes/drink-green-apple-soda.webp",
      },
      {
        name: "Cheesy Bacon Fries",
        price: 135,
        image: "/menu-assets/dishes/snack-cheesy-bacon-fries.webp",
      },
    ],
    signatureItem: {
      name: "Fruity Soda (Strawberry)",
      price: 55,
      note: "3 Flavors",
    },
    feastPick: {
      name: "Fruity Soda",
      price: 55,
    },
    insideSteps: [
      {
        label: "Visualization",
        head: ["ICE-COLD", "SPARKLE"],
        cap: [
          "Crisp effervescent fruity sodas & chilled brown-sugar gulaman slush poured over crystal ice.",
        ],
      },
      {
        label: "Details & Ingredients",
        head: ["DETAILS &", "INGREDIENTS"],
        cap: [
          "Fruity Soda ₱55 (Strawberry, Blueberry, Green Apple) and classic Gulaman Slush at only ₱30.",
        ],
      },
      {
        label: "3D Spin",
        head: ["360° CHILLED", "SHOWCASE"],
        cap: [
          "Watch the ice-cold sparkle spin into the full menu and pair a cooler with any wok meal.",
        ],
      },
    ],
    backCard: {
      subtitle: "TAW REFRESHERS · CHILLED DRINKS",
      rows: [
        { label: "Fruity Soda — Strawberry", value: "₱55" },
        { label: "Fruity Soda — Blueberry", value: "₱55" },
        { label: "Fruity Soda — Green Apple", value: "₱55" },
        { label: "Gulaman Slush ★", value: "₱30" },
      ],
      comboTitle: "3 SPARKLING SODA FLAVORS",
      comboNote: "Strawberry · Blueberry · Green Apple — served ice-cold",
      footerNote: "PAIR WITH ANY COMBO FOR THE ULTIMATE TAW MEAL",
    },
    drillItems: [
      {
        id: "drink-strawberry-soda",
        name: "STRAWBERRY SODA",
        subtitle: "Fruity Sparkling Soda · ₱55",
        price: 55,
        badge: "Popular",
        description:
          "Ice-cold sparkling ruby strawberry fruity soda packed with sweet berry fizz & crystal ice.",
        ingredients: [
          "Ruby Strawberry Syrup",
          "Crisp Sparkling Soda",
          "Crystal Ice Cubes",
          "Fresh Citrus Twist",
        ],
        image: "/menu-assets/dishes/drink-strawberry-soda.webp",
      },
      {
        id: "drink-blueberry-soda",
        name: "BLUEBERRY SODA",
        subtitle: "Fruity Sparkling Soda · ₱55",
        price: 55,
        description: "Crisp effervescent sapphire blueberry soda chilled over crystal ice.",
        ingredients: [
          "Sweet Blueberry Syrup",
          "Crisp Sparkling Soda",
          "Crystal Ice Cubes",
          "Cool Berry Fizz",
        ],
        image: "/menu-assets/dishes/drink-blueberry-soda.webp",
      },
      {
        id: "drink-green-apple-soda",
        name: "GREEN APPLE SODA",
        subtitle: "Fruity Sparkling Soda · ₱55",
        price: 55,
        description: "Bright tangy-crisp emerald green apple sparkling refresher over ice.",
        ingredients: [
          "Tangy Green Apple Syrup",
          "Crisp Sparkling Soda",
          "Crystal Ice Cubes",
          "Zesty Orchard Finish",
        ],
        image: "/menu-assets/dishes/drink-green-apple-soda.webp",
      },
      {
        id: "drink-gulaman-slush",
        name: "GULAMAN SLUSH",
        subtitle: "Classic Brown Sugar Pearl · ₱30",
        price: 30,
        badge: "Classic",
        description: "Chilled sweet amber brown-sugar crushed-ice gulaman slush with chewy pearls.",
        ingredients: [
          "Caramelized Brown Sugar",
          "Crushed Ice Slush",
          "Chewy Gulaman Jelly",
          "Sweet Vanilla Hint",
        ],
        image: "/menu-assets/dishes/drink-gulaman-slush.webp",
      },
    ],
    sections: [
      {
        title: "Refreshers & Coolers",
        items: [
          {
            name: "Fruity Soda — Strawberry",
            price: 55,
            badge: "Popular",
            description: "Ice-cold sparkling ruby strawberry soda.",
            image: "/menu-assets/dishes/drink-strawberry-soda.webp",
          },
          {
            name: "Fruity Soda — Blueberry",
            price: 55,
            description: "Crisp sparkling sapphire blueberry soda.",
            image: "/menu-assets/dishes/drink-blueberry-soda.webp",
          },
          {
            name: "Fruity Soda — Green Apple",
            price: 55,
            description: "Tangy-crisp sparkling green apple soda.",
            image: "/menu-assets/dishes/drink-green-apple-soda.webp",
          },
          {
            name: "Gulaman Slush",
            price: 30,
            badge: "Classic",
            description: "Chilled sweet brown-sugar gulaman pearl slush.",
            image: "/menu-assets/dishes/drink-gulaman-slush.webp",
          },
        ],
      },
    ],
  },
];

export const FEAST_DISCOUNT_PHP = 25;
