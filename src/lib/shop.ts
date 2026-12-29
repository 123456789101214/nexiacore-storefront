import type { Shop } from "@/types/storefront";

/** The API sends deliveryFee, but types/storefront.ts is locked and does not list it. */
export const getDeliveryFee = (shop?: Shop) =>
  (shop as (Shop & { deliveryFee?: number }) | undefined)?.deliveryFee || 0;

/** What this shop really charges, for pages that describe delivery. */
export const describeDelivery = (shop?: Shop) => {
  const fee = getDeliveryFee(shop);
  return fee > 0 ? `Delivery fee: Rs. ${fee.toFixed(2)}` : "No delivery fee";
};

/** True for a shop that is registered for VAT. Its prices already include the tax. */
export const pricesIncludeVat = (shop?: Shop) =>
  (shop as (Shop & { pricesIncludeVat?: boolean }) | undefined)?.pricesIncludeVat === true;
