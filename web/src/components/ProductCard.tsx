import Link from "next/link";
import { formatPrice } from "@/lib/money";
import type { Product } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="specimen-card">
      <div className="specimen-glass">
        <div className="specimen-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.imageUrl} alt={product.name} />
          <span className="specimen-tag">{CATEGORY_LABELS[product.category]}</span>
          {!product.inStock && <span className="specimen-oos">Reserved</span>}
        </div>
        <div className="specimen-body">
          <p className="specimen-sku">{product.sku}</p>
          <h3>{product.name}</h3>
          <p className="specimen-desc">{product.description}</p>
          <div className="specimen-meta">
            <strong>{formatPrice(product.priceCents)}</strong>
            <Link href={`/shop/${product.id}`} className="text-link">
              View specimen →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
