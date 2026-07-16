import { ProductCard } from "@/components/ProductCard";
import { listProducts } from "@/lib/products";
import type { ProductCategory } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { ShopFilters } from "./ShopFilters";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop",
  description: "Fish tanks and tank support products from OG Aquatics.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const sp = await searchParams;
  const products = await listProducts();
  const cat = (sp.cat || "all") as ProductCategory | "all";
  const filtered =
    cat === "all" ? products : products.filter((p) => p.category === cat);

  return (
    <section className="section">
      <div className="shell">
        <p className="eyebrow">Catalog</p>
        <h1>Shop tanks & support gear</h1>
        <p className="lede">
          Browse live inventory. Every specimen has a photo, item number, and
          price set from the owner dashboard.
        </p>

        <ShopFilters
          active={cat}
          counts={{
            all: products.length,
            tanks: products.filter((p) => p.category === "tanks").length,
            support: products.filter((p) => p.category === "support").length,
            livestock: products.filter((p) => p.category === "livestock").length,
            other: products.filter((p) => p.category === "other").length,
          }}
        />

        <div className="specimen-grid">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        {!filtered.length && (
          <p className="lede" style={{ marginTop: "1.5rem" }}>
            No products in {cat === "all" ? "the shop" : CATEGORY_LABELS[cat]}{" "}
            yet.
          </p>
        )}
      </div>
    </section>
  );
}
