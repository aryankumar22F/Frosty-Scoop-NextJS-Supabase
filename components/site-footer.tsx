import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" href="/">
            <span className="brand-mark" aria-hidden="true">✳</span>
            <span>frosty<span className="brand-serif">scoop</span></span>
          </Link>
          <p>Good days, one scoop at a time.</p>
        </div>
        <div className="footer-links">
          <span className="footer-label">Find your flavour</span>
          <Link href="/menu">The menu</Link>
          <Link href="/contact">Visit & contact</Link>
        </div>
        <div className="footer-links">
          <span className="footer-label">Your account</span>
          <Link href="/login">Log in</Link>
          <Link href="/register">Create account</Link>
          <Link href="/account/orders">Order history</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© Frosty Scoop</span>
        <span>A little joy, one scoop at a time.</span>
      </div>
    </footer>
  );
}
