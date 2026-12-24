import type { Colour, Slipper, StoreSettings } from "@/domain/types";

export const DEMO_STORE_SETTINGS: StoreSettings = {
  brandName: "Tumssoles",
  whatsappNumber: "2348000000000",
  campusTrustLine: "Handcrafted in Lagos • UNILAG Campus & Hostel Delivery",
  whatsappGreeting: "Hello Tumssoles!",
};

export const DEMO_COLOURS: Colour[] = [
  { id: "demo-colour-espresso", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
  {
    id: "demo-colour-saddle-brown",
    name: "Saddle Brown",
    hex: "#8C5A3C",
    sortOrder: 2,
  },
  { id: "demo-colour-cream", name: "Cream", hex: "#EDE3D2", sortOrder: 3 },
  {
    id: "demo-colour-onyx-black",
    name: "Onyx Black",
    hex: "#1F1915",
    sortOrder: 4,
  },
  {
    id: "demo-colour-olive-suede",
    name: "Olive Suede",
    hex: "#5B6148",
    sortOrder: 5,
  },
  { id: "demo-colour-cognac", name: "Cognac", hex: "#A65E38", sortOrder: 6 },
];

const COLOUR_BY_NAME = new Map<string, Colour>(
  DEMO_COLOURS.map((colour) => [colour.name, colour])
);

function pickColours(names: string[]): Colour[] {
  return names
    .map((name) => COLOUR_BY_NAME.get(name))
    .filter((colour): colour is Colour => colour !== undefined);
}

const DEMO_SIZES = ["37", "38", "39", "40", "41", "42", "43", "44", "45", "46"];

function buildDemoImages(slipperId: string, slug: string) {
  return [
    {
      id: `demo-img-${slug}-1`,
      slipperId,
      storagePath: `demo/${slug}-1.svg`,
      url: `/demo/${slug}-1.svg`,
      isCover: true,
      sortOrder: 1,
    },
    {
      id: `demo-img-${slug}-2`,
      slipperId,
      storagePath: `demo/${slug}-2.svg`,
      url: `/demo/${slug}-2.svg`,
      isCover: false,
      sortOrder: 2,
    },
  ];
}

export const DEMO_SLIPPERS: Slipper[] = [
  {
    id: "demo-slipper-lagos-palm",
    name: "Lagos Palm",
    slug: "lagos-palm",
    section: "male",
    description:
      "Handcrafted wide-strap leather palm with a contoured footbed built for everyday Lagos wear and long campus walks.",
    highlights: [
      "Full-grain vegetable-tanned leather upper",
      "Cushioned suede-lined footbed",
      "Grippy lightweight rubber sole",
    ],
    isAvailable: true,
    featured: true,
    sortOrder: 1,
    images: buildDemoImages("demo-slipper-lagos-palm", "lagos-palm"),
    colours: pickColours(["Espresso", "Saddle Brown", "Onyx Black", "Cognac"]),
    sizes: [...DEMO_SIZES],
  },
  {
    id: "demo-slipper-yaba-cross",
    name: "Yaba Cross",
    slug: "yaba-cross",
    section: "female",
    description:
      "Minimalist criss-cross leather slide sculpted for warm days between faculty lectures and evening outings.",
    highlights: [
      "Soft rolled leather cross straps",
      "Breathable padded insole",
      "Low-profile everyday outsole",
    ],
    isAvailable: true,
    featured: true,
    sortOrder: 2,
    images: buildDemoImages("demo-slipper-yaba-cross", "yaba-cross"),
    colours: pickColours(["Cream", "Espresso", "Saddle Brown", "Cognac"]),
    sizes: [...DEMO_SIZES],
  },
  {
    id: "demo-slipper-ikoyi-mule",
    name: "Ikoyi Mule",
    slug: "ikoyi-mule",
    section: "male",
    description:
      "Clean closed-toe suede and full-grain leather mule designed for effortless smart-casual campus dressing.",
    highlights: [
      "Structured hand-stitched upper",
      "Soft interior leather lining",
      "Durable heel-cup sole",
    ],
    isAvailable: true,
    featured: true,
    sortOrder: 3,
    images: buildDemoImages("demo-slipper-ikoyi-mule", "ikoyi-mule"),
    colours: pickColours(["Espresso", "Onyx Black", "Olive Suede", "Cognac"]),
    sizes: [...DEMO_SIZES],
  },
  {
    id: "demo-slipper-unilag-slide",
    name: "UNILAG Slide",
    slug: "unilag-slide",
    section: "unisex",
    description:
      "Lightweight contoured slip-on slide made for hostel runs, library sprints, and easy Couple Set pairing.",
    highlights: [
      "Single-band quick slip-on fit",
      "Water-resistant leather finish",
      "Paired across Male and Female sections",
    ],
    isAvailable: true,
    featured: true,
    sortOrder: 4,
    images: buildDemoImages("demo-slipper-unilag-slide", "unilag-slide"),
    colours: pickColours([
      "Espresso",
      "Saddle Brown",
      "Cream",
      "Onyx Black",
      "Olive Suede",
      "Cognac",
    ]),
    sizes: [...DEMO_SIZES],
  },
  {
    id: "demo-slipper-lekki-strap",
    name: "Lekki Strap",
    slug: "lekki-strap",
    section: "female",
    description:
      "Refined double-strap leather sandal with soft lining and a flexible non-slip outsole for weekend wear.",
    highlights: [
      "Twin tailored leather straps",
      "Cushioned arch support",
      "Flexible non-slip sole",
    ],
    isAvailable: true,
    featured: false,
    sortOrder: 5,
    images: buildDemoImages("demo-slipper-lekki-strap", "lekki-strap"),
    colours: pickColours(["Cream", "Saddle Brown", "Olive Suede", "Cognac"]),
    sizes: [...DEMO_SIZES],
  },
  {
    id: "demo-slipper-akoka-weave",
    name: "Akoka Weave",
    slug: "akoka-weave",
    section: "unisex",
    description:
      "Hand-woven artisanal leather upper on a structured sole, currently resting between small-batch Lagos drops.",
    highlights: [
      "Hand-braided leather vamp",
      "Structured leather welt",
      "Small-batch Lagos craftsmanship",
    ],
    isAvailable: false,
    featured: false,
    sortOrder: 6,
    images: buildDemoImages("demo-slipper-akoka-weave", "akoka-weave"),
    colours: pickColours(["Espresso", "Saddle Brown", "Cream"]),
    sizes: [...DEMO_SIZES],
  },
];
