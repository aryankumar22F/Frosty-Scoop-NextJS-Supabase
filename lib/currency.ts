const configuredCurrency = process.env.NEXT_PUBLIC_STORE_CURRENCY?.trim().toUpperCase() ?? "";

function isValidCurrency(currency: string) {
  try {
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(1);
    return true;
  } catch {
    return false;
  }
}

export const storeCurrencyConfigured =
  /^[A-Z]{3}$/.test(configuredCurrency) && isValidCurrency(configuredCurrency);
export const storeCurrency = storeCurrencyConfigured ? configuredCurrency : "USD";

export function formatCurrency(amount: number, currency = storeCurrency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}
