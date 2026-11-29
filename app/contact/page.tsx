import type { Metadata } from "next";
import { storeInfo } from "@/lib/store-info";

export const metadata: Metadata = { title: "Visit & contact" };

function phoneHref(phone: string) {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

function whatsappHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}

export default function ContactPage() {
  const phoneLink = phoneHref(storeInfo.phone);
  const whatsappLink = whatsappHref(storeInfo.whatsapp || storeInfo.phone);
  const mapsLink = storeInfo.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(storeInfo.address)}`
    : "";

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
            <div>
              <h2>Opening hours</h2>
              <p>{storeInfo.hours || "Opening hours have not been added yet."}</p>
            </div>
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
          {(!phoneLink || !whatsappLink || !mapsLink) && (
            <p className="form-help">
              Add your real store address, phone, WhatsApp number, and hours to
              the environment settings to show those contact options.
            </p>
          )}
        </div>
        {mapsLink ? (
          <a
            className="contact-map-placeholder"
            href={mapsLink}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${storeInfo.address} in Google Maps`}
          >
            Open directions in Google Maps ↗
          </a>
        ) : (
          <div className="contact-map-placeholder">
            Add your store address<br />to enable directions
          </div>
        )}
      </section>
    </>
  );
}
