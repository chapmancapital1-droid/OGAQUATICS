"use client";

import Link from "next/link";
import { CATEGORY_LABELS, type ProductCategory } from "@/lib/types";

type Props = {
  active: ProductCategory | "all";
  counts: Record<ProductCategory | "all", number>;
};

export function ShopFilters({ active, counts }: Props) {
  const items: { key: ProductCategory | "all"; label: string }[] = [
    { key: "all", label: "All" },
    ...Object.entries(CATEGORY_LABELS).map(([k, v]) => ({
      key: k as ProductCategory,
      label: v,
    })),
  ];

  return (
    <div className="filter-bar" role="navigation" aria-label="Categories">
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.key === "all" ? "/shop" : `/shop?cat=${item.key}`}
          className={`chip ${active === item.key ? "active" : ""}`}
        >
          {item.label} ({counts[item.key] ?? 0})
        </Link>
      ))}
    </div>
  );
}
