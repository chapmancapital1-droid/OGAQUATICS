import { site } from "@/lib/site";

export const metadata = {
  title: "About",
  description: "About OG Aquatics and the live Facebook community.",
};

export default function AboutPage() {
  const embedSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    site.facebookGroup,
  )}&tabs=timeline&width=500&height=520&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;

  // Groups often block Page plugin — also try group plugin URL
  const groupEmbed = `https://www.facebook.com/plugins/group.php?href=${encodeURIComponent(
    site.facebookGroup,
  )}&width=500&show_social_context=true&show_metadata=true`;

  return (
    <section className="section">
      <div className="shell about-layout">
        <div>
          <p className="eyebrow">The house of living glass</p>
          <h1>About {site.name}</h1>
          <p className="lede">{site.blurb}</p>
          <p className="lede">
            We design and stock aquariums people actually want to look at —
            then back them with filtration, lighting, and care products that keep
            the water honest. Whether you need a centerpiece tank or support gear
            for the system you already love, the inventory lab and the shop stay
            in sync.
          </p>
          <p className="lede">
            The community lives on Facebook. The porthole on this page opens that
            world without leaving the site — scroll posts, feel the energy, then
            call or text when you&apos;re ready.
          </p>
          <div className="hero-actions">
            <a
              className="btn btn-primary"
              href={site.facebookGroup}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Facebook group ↗
            </a>
            <a className="btn btn-outline" href={`tel:${site.phoneE164}`}>
              Call {site.phone}
            </a>
          </div>
        </div>

        <div className="porthole" aria-label="Live Facebook window">
          <div className="porthole-top">
            <span className="live-pill">
              <i /> Live community window
            </span>
            <span>Facebook · OG Aquatics</span>
          </div>

          {/* Prefer group plugin; fall back visually with cover + page plugin */}
          <iframe
            title="OG Aquatics Facebook group"
            className="fb-frame"
            src={groupEmbed}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          />

          <div className="fb-fallback" style={{ marginTop: "0.85rem" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/facebook-cover.jpg"
              alt="OG Aquatics Facebook community cover"
            />
            <div className="fb-fallback-body">
              <strong>Can&apos;t load the embed?</strong>
              <p className="lede" style={{ margin: "0.4rem 0 0.9rem" }}>
                Facebook sometimes blocks iframes. Use the button below — the
                group is always live there.
              </p>
              <a
                className="btn btn-primary"
                href={site.facebookGroup}
                target="_blank"
                rel="noopener noreferrer"
              >
                Join the conversation ↗
              </a>
              {/* Hidden secondary embed attempt for page-style URLs */}
              <iframe
                title="Facebook fallback plugin"
                src={embedSrc}
                style={{
                  width: "100%",
                  height: 1,
                  opacity: 0,
                  pointerEvents: "none",
                  position: "absolute",
                }}
                tabIndex={-1}
                aria-hidden
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
