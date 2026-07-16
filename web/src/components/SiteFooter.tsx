import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <strong className="footer-brand">{site.name}</strong>
          <p>{site.blurb}</p>
        </div>
        <div>
          <strong>Explore</strong>
          <Link href="/shop">Shop</Link>
          <Link href="/about">About + Facebook</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/admin">Owner dashboard</Link>
        </div>
        <div>
          <strong>Talk to us</strong>
          <a href={`tel:${site.phoneE164}`}>{site.phone}</a>
          <a href={site.facebookGroup} target="_blank" rel="noopener noreferrer">
            Facebook group ↗
          </a>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} {site.name}. Built for living water.</span>
        <span className="pulse-dot" aria-hidden />
      </div>
    </footer>
  );
}
