import type { Metadata } from "next";
import {
  getStoreDirectionsUrl,
  getStorePhoneHref,
  getStoreWhatsAppHref,
  storeInfo,
} from "@/lib/store-info";

export const metadata: Metadata = { title: "Visit & contact" };

export default function ContactPage() {
  const phoneLink = getStorePhoneHref();
  const whatsappLink = getStoreWhatsAppHref();
  const mapsLink = getStoreDirectionsUrl();

  return (
    <>
      <section className="page-hero">
        <div className="section-wrap">
          <span className="section-kicker">There&apos;s always room for one more</span>
          <h1 className="section-heading">Come on <em>over.</em></h1>
          <p>We&apos;d love to see you. Find our details below and come by for a scoop.</p>
        </div>
      </section>
      <section className="section-wrap contact-layout">
        <div>
          <span className="section-kicker">The important details</span>
          <h2 className="section-heading">Let&apos;s make<br /><em>it a date.</em></h2>
          <div className="contact-info">
            <div>
              <h2>Find us</h2>
              <p>{storeInfo.address || "Store address has not been added yet."}</p>
            </div>
            {storeInfo.hours && (
              <div>
                <h2>Opening hours</h2>
                <p>{storeInfo.hours}</p>
              </div>
            )}
            <div>
              <h2>Say hello</h2>
              <p>{storeInfo.phone || "Phone number has not been added yet."}</p>
            </div>
          </div>
          <div className="contact-actions">
            {phoneLink && <a className="button-primary" href={phoneLink}>Call the parlour</a>}
            {whatsappLink && (
              <a className="button-outline" href={whatsappLink} target="_blank" rel="noreferrer">
                Message on WhatsApp
              </a>
            )}
          </div>
        </div>
        {mapsLink ? (
          <a
            className="contact-map-placeholder"
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${storeInfo.address} in Google Maps`}
          >
            Get directions in Google Maps ↗
          </a>
        ) : (
          <div className="contact-map-placeholder">
            Directions are unavailable until a store address is configured.
          </div>
        )}
      </section>
    </>
  );
}
