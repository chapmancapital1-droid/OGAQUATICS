"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { site } from "@/lib/site";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/og-aquatics-logo.jpg" alt="" width={56} height={56} />
          <span>
            <strong>{site.name}</strong>
            <small>Depth commerce · living glass</small>
          </span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav ${open ? "open" : ""}`} aria-label="Primary">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <a className="nav-phone" href={`tel:${site.phoneE164}`}>
            {site.phone}
          </a>
          <Link href="/admin" className="btn btn-ghost" onClick={() => setOpen(false)}>
            Dashboard
          </Link>
          <Link href="/shop" className="btn btn-primary" onClick={() => setOpen(false)}>
            Browse tanks
          </Link>
        </nav>
      </div>
    </header>
  );
}
