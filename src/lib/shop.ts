import type { Shop } from "@/types/storefront";

/** Rs. 1,395.00, the same on every phone and computer */
export const rupees = (amount: number) =>
  `Rs. ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const day: Intl.DateTimeFormatOptions = { timeZone: "Asia/Colombo", day: "numeric", month: "short", year: "numeric" };

/** 31 Dec 2026, in Sri Lanka time */
export const showDate = (date: string) => new Date(date).toLocaleString("en-GB", day);

/** 31 Dec 2026, 2:05 pm, in Sri Lanka time */
export const showDateTime = (date: string) =>
  new Date(date).toLocaleString("en-GB", { ...day, hour: "numeric", minute: "2-digit", hour12: true });

/** The API sends deliveryFee, but types/storefront.ts is locked and does not list it. */
export const getDeliveryFee = (shop?: Shop) =>
  (shop as (Shop & { deliveryFee?: number }) | undefined)?.deliveryFee || 0;

/** What this shop really charges, for pages that describe delivery. */
export const describeDelivery = (shop?: Shop) => {
  const fee = getDeliveryFee(shop);
  return fee > 0 ? `Delivery fee: ${rupees(fee)}` : "No delivery fee";
};

/** True for a shop that is registered for VAT. Its prices already include the tax. */
export const pricesIncludeVat = (shop?: Shop) =>
  (shop as (Shop & { pricesIncludeVat?: boolean }) | undefined)?.pricesIncludeVat === true;
