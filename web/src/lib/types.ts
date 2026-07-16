export type ProductCategory = "tanks" | "support" | "livestock" | "other";

export type Product = {
  id: string;
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  category: ProductCategory;
  imageUrl: string;
  featured: boolean;
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProductInput = {
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  category: ProductCategory;
  imageUrl: string;
  featured?: boolean;
  inStock?: boolean;
};

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  tanks: "Fish tanks",
  support: "Tank support",
  livestock: "Livestock",
  other: "Other",
};
