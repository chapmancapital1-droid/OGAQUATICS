import Link from "next/link";
import { LivingReef } from "@/components/LivingReef";
import { ProductCard } from "@/components/ProductCard";
import { listProducts } from "@/lib/products";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await listProducts();
  const featured = products.filter((p) => p.featured).slice(0, 3);
  const showcase = featured.length ? featured : products.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="shell hero-layout">
          <div>
            <p className="eyebrow">Depth commerce · not another template</p>
            <h1>
              Aquariums that sell themselves —
              <br />
              gear that keeps them alive.
            </h1>
            <p className="lede">
              {site.name} is a living storefront for custom fish tanks and the
              support products that power them. Browse specimens, book help, or
              follow the community in a live Facebook window.
            </p>
            <div className="hero-actions">
              <Link href="/shop" className="btn btn-primary">
                Enter the shop →
              </Link>
              <a className="btn btn-outline" href={`tel:${site.phoneE164}`}>
                Call {site.phone}
              </a>
              <Link href="/admin" className="btn btn-ghost">
                Owner dashboard
              </Link>
            </div>
            <div className="hero-proof" aria-label="Highlights">
              <span>
                <i>01</i> Photo → SKU → price
              </span>
              <span>
                <i>02</i> Live inventory lab
              </span>
              <span>
                <i>03</i> Facebook porthole
              </span>
            </div>
          </div>
          <LivingReef />
        </div>
      </section>

      <section className="section band">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">Why this storefront</p>
              <h2>Built like a reef, not a catalog PDF.</h2>
            </div>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <span>01 · Specimen cards</span>
              <h3>Glass-case products</h3>
              <p className="lede">
                Every tank and support item sits in a bioluminescent case with
                SKU, photo, and price — ready for impulse and consultation.
              </p>
            </article>
            <article className="feature-card">
              <span>02 · Inventory lab</span>
              <h3>Backoffice in one screen</h3>
              <p className="lede">
                Snap a picture, number the piece, set the price. It goes live on
                the shop floor without a developer.
              </p>
            </article>
            <article className="feature-card">
              <span>03 · Community window</span>
              <h3>Facebook, framed live</h3>
              <p className="lede">
                The About page embeds the OG Aquatics Facebook group in a
                porthole so visitors feel the community before they call.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">Featured specimens</p>
              <h2>What&apos;s swimming in inventory</h2>
            </div>
            <Link href="/shop" className="text-link">
              Full catalog →
            </Link>
          </div>
          <div className="specimen-grid">
            {showcase.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {!showcase.length && (
            <p className="lede">
              Inventory is empty — open the{" "}
              <Link href="/admin" className="text-link">
                dashboard
              </Link>{" "}
              to add the first tank.
            </p>
          )}
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="cta-band">
            <div>
              <p className="eyebrow">Ready when you are</p>
              <h2 style={{ marginBottom: "0.35rem" }}>
                Custom builds · upgrades · ongoing care
              </h2>
              <p className="lede" style={{ margin: 0 }}>
                Tell us about the tank you want — or the one that needs rescue.
              </p>
            </div>
            <div className="hero-actions" style={{ margin: 0 }}>
              <Link href="/contact" className="btn btn-primary">
                Contact
              </Link>
              <Link href="/about" className="btn btn-ghost">
                About + Facebook
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
