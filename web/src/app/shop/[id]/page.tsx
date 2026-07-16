import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products";
import { formatPrice } from "@/lib/money";
import { CATEGORY_LABELS } from "@/lib/types";
import { site } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const sms = `sms:${site.phoneE164}?&body=${encodeURIComponent(
    `Hi OG Aquatics — I'm interested in ${product.name} (${product.sku}) at ${formatPrice(product.priceCents)}.`,
  )}`;

  return (
    <section className="shell detail-layout">
      <div className="detail-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.imageUrl} alt={product.name} />
      </div>
      <div>
        <p className="eyebrow">{CATEGORY_LABELS[product.category]}</p>
        <h1>{product.name}</h1>
        <p className="specimen-sku" style={{ marginBottom: "0.75rem" }}>
          {product.sku}
        </p>
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "2rem",
            color: "var(--gold)",
            margin: "0 0 1rem",
          }}
        >
          {formatPrice(product.priceCents)}
        </p>
        <p className="lede">{product.description}</p>
        <p className="lede">
          Status:{" "}
          <strong>{product.inStock ? "Available" : "Reserved / sold"}</strong>
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href={sms}>
            Text about this item
          </a>
          <a className="btn btn-outline" href={`tel:${site.phoneE164}`}>
            Call {site.phone}
          </a>
          <Link href="/shop" className="btn btn-ghost">
            ← Back to shop
          </Link>
        </div>
      </div>
    </section>
  );
}
