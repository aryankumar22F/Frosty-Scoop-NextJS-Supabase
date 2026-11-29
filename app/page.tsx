"use client";

import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store-provider";

export default function HomePage() {
  const { products, productsLoading, previewMode, productsError } = useStore();
  const featured = products.filter((product) => product.featured).slice(0, 4);

  return (
    <>
      <div className="announcement">A little sweetness for your everyday</div>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow">A parlour for happy moments</span>
          <h1 id="hero-title">A little scoop<br />of <em>happy.</em></h1>
          <p className="hero-description">
            Meet your new favourite corner of the day. From first lick to last
            spoonful, there&apos;s always room for a little joy.
          </p>
          <div className="hero-actions">
            <Link className="button-primary" href="/menu">
              Explore the menu <span aria-hidden="true">↗</span>
            </Link>
            <Link className="text-arrow" href="/contact">Come say hello <span aria-hidden="true">→</span></Link>
          </div>
          <div className="hero-note">
            <span className="hero-note-mark" aria-hidden="true">✳</span>
            <span>Made for slow afternoons and little celebrations</span>
          </div>
        </div>
        <div
          className="hero-image"
          role="img"
          aria-label="A colourful scoop of ice cream"
          style={{ backgroundImage: 'url("/images/pexels-1625235.jpg")' }}
        >
          <span className="hero-image-label">A little joy, one scoop at a time</span>
        </div>
        <span className="hero-stamp" aria-hidden="true">scoop<br />smile<br />repeat</span>
      </section>

      <section className="section">
        <div className="section-wrap">
          <div className="section-heading-row">
            <div>
              <span className="section-kicker">A few lovely scoops</span>
              <h2 className="section-heading">Meet the <em>line-up.</em></h2>
              <p className="section-intro">
                Classic comfort, playful twists, and something new to fall for.
              </p>
            </div>
            <Link className="text-arrow" href="/menu">See the full menu <span aria-hidden="true">→</span></Link>
          </div>
          {productsError && <p className="error-message" role="alert">{productsError}</p>}
          {previewMode && (
            <p className="preview-notice">
              Preview menu — these sample flavours and prices are for design
              review. Add your real menu in Supabase before accepting orders.
            </p>
          )}
          {featured.length > 0 ? (
            <div className="product-grid">
              {featured.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : productsLoading ? (
            <p className="loading-state">Finding today&apos;s flavours…</p>
          ) : !productsError ? (
            <div className="empty-state">
              <h2>Our menu is being made</h2>
              <p>There aren&apos;t any flavours on the menu just yet. Check back soon.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="story-section">
        <div
          className="story-image"
          role="img"
          aria-label="Freshly served ice cream"
          style={{ backgroundImage: 'url("/images/pexels-1352278.jpg")' }}
        />
        <div className="story-copy">
          <span className="section-kicker">The Frosty Scoop feeling</span>
          <h2 className="section-heading">Make room for<br /><em>the good stuff.</em></h2>
          <p>
            Some days call for a cone on the walk home. Others need a sundae
            with all the extras. Whatever the moment, we&apos;re here to make it
            a little sweeter.
          </p>
          <Link className="button-primary" href="/menu">
            Find your flavour <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section-wrap">
          <div className="section-heading-row">
            <div>
              <span className="section-kicker">A little something for everyone</span>
              <h2 className="section-heading">Choose your <em>mood.</em></h2>
            </div>
          </div>
          <div className="values-row">
            <div className="value-item">
              <span className="value-icon" aria-hidden="true">✳</span>
              <h3>The classics</h3>
              <p>Comforting scoops for the old favourites kind of day.</p>
            </div>
            <div className="value-item">
              <span className="value-icon" aria-hidden="true">♡</span>
              <h3>Something extra</h3>
              <p>Sundaes and shakes for when one scoop just won&apos;t do.</p>
            </div>
            <div className="value-item">
              <span className="value-icon" aria-hidden="true">☼</span>
              <h3>Little surprises</h3>
              <p>Special flavours that make every visit a new discovery.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-panel">
        <h2>Good things are better<br />with sprinkles.</h2>
        <Link className="button-dark" href="/menu">
          Order something lovely <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </>
  );
}
