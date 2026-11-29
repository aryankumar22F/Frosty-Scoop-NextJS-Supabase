import Link from "next/link";
import {
  getStoreDirectionsUrl,
  getStorePhoneHref,
  getStoreWhatsAppHref,
  storeInfo,
} from "@/lib/store-info";

export function SiteFooter() {
  const directionsUrl = getStoreDirectionsUrl();
  const phoneHref = getStorePhoneHref();
  const whatsappHref = getStoreWhatsAppHref();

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
        <div className="footer-links">
          <span className="footer-label">Visit us</span>
          <p className="footer-store-detail">
            {storeInfo.address || "Store address has not been added yet."}
          </p>
          {storeInfo.hours && <p className="footer-store-detail">{storeInfo.hours}</p>}
          {directionsUrl && (
            <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
          )}
          {phoneHref && <a href={phoneHref}>Call the parlour</a>}
          {whatsappHref && (
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© Frosty Scoop</span>
        <span>A little joy, one scoop at a time.</span>
      </div>
    </footer>
  );
}
