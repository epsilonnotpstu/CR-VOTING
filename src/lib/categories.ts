// Shared category constants — safe to import from client and server code.

export const CATEGORIES = [
  "CR_MALE",
  "CR_FEMALE",
  "CO_CR_MALE",
  "CO_CR_FEMALE",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS_EN: Record<Category, string> = {
  CR_MALE: "CR (Male)",
  CR_FEMALE: "CR (Female)",
  CO_CR_MALE: "Co-CR (Male)",
  CO_CR_FEMALE: "Co-CR (Female)",
};

export const CATEGORY_LABELS_BN: Record<Category, string> = {
  CR_MALE: "CR (পুরুষ)",
  CR_FEMALE: "CR (মহিলা)",
  CO_CR_MALE: "Co-CR (পুরুষ)",
  CO_CR_FEMALE: "Co-CR (মহিলা)",
};

/** The two main sections of the ballot, each with its two subcategories. */
export const GROUPS: {
  key: "CR" | "CO_CR";
  labelBn: string;
  labelEn: string;
  categories: [Category, Category];
}[] = [
  {
    key: "CR",
    labelBn: "CR নির্বাচন করুন",
    labelEn: "CR",
    categories: ["CR_MALE", "CR_FEMALE"],
  },
  {
    key: "CO_CR",
    labelBn: "Co-CR নির্বাচন করুন",
    labelEn: "Co-CR",
    categories: ["CO_CR_MALE", "CO_CR_FEMALE"],
  },
];

/** Which of CR (male/female) a co-category corresponds to for tie-breaks. */
export const CR_PRIORITY_PAIRS: { cr: Category; coCr: Category }[] = [
  { cr: "CR_MALE", coCr: "CO_CR_MALE" },
  { cr: "CR_FEMALE", coCr: "CO_CR_FEMALE" },
];
