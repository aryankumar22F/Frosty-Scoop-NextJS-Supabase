function getStoreValue(value: string | undefined) {
  return value?.trim() ?? "";
}

export const storeInfo = {
  phone: getStoreValue(process.env.NEXT_PUBLIC_STORE_PHONE),
  whatsapp: getStoreValue(process.env.NEXT_PUBLIC_STORE_WHATSAPP),
  address: getStoreValue(process.env.NEXT_PUBLIC_STORE_ADDRESS),
  hours: getStoreValue(process.env.NEXT_PUBLIC_STORE_HOURS),
};

export function getStoreDirectionsUrl(address = storeInfo.address) {
  const destination = getStoreValue(address);
  return destination
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
    : "";
}

export function getStorePhoneHref(phone = storeInfo.phone) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";

  const countryPrefix = phone.trim().startsWith("+") ? "+" : "";
  return `tel:${countryPrefix}${digits}`;
}

export function getStoreWhatsAppHref(phone = storeInfo.whatsapp) {
  const digits = phone.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}
