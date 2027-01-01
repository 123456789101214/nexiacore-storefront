"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { Lock, Banknote, Truck, Store, AlertTriangle } from "lucide-react";
import { readSavedCart, useCart } from "@/store/useCartStore";
import { useCheckoutMutation } from "@/hooks/useCheckout";
import { orderKeys } from "@/hooks/useOrderTracking";
import { useCustomerSession } from "@/hooks/useCustomerAuth";
import { storefrontKeys, useShop } from "@/hooks/useStorefront";
import { CartLineItem } from "@/components/storefront/CartLineItem";
import { getDeliveryFee, pricesIncludeVat, rupees } from "@/lib/shop";
import type { CheckoutErrorInfo, CheckoutPayload, DeliveryMethodInput, ShippingDetails } from "@/types/checkout";

type FormDetails = Required<ShippingDetails>;

const newRequestId = () => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // randomUUID needs HTTPS, so use this when testing over a local network address
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

/**
 * The ID of the order that is being sent. It is kept in the browser until the server answers,
 * so an order sent again after a lost reply, or after a page reload, is saved only once.
 */
function useOrderRequestId(shopSlug: string) {
  const current = useRef<string | null>(null); // used when the browser blocks storage
  const key = `nexiacore-order-request-${shopSlug}`;

  return {
    get: () => {
      try {
        current.current ??= localStorage.getItem(key);
      } catch {
        // storage is blocked: the ID still works until the page is reloaded
      }
      current.current ??= newRequestId();
      try {
        localStorage.setItem(key, current.current);
      } catch {
        // same as above
      }
      return current.current;
    },
    clear: () => {
      current.current = null;
      try {
        localStorage.removeItem(key);
      } catch {
        // nothing was saved
      }
    },
  };
}

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const shopSlug = params.shopSlug as string;

  // 💡 Pull shop data to retrieve dynamic delivery fee
  const { data: shop } = useShop(shopSlug);

  const { items, clearCart, updateQuantity, updatePrices, removeItem } = useCart(shopSlug);
  const { data: session } = useCustomerSession(shopSlug);
  const checkoutMutation = useCheckoutMutation(shopSlug);
  const queryClient = useQueryClient();
  const orderRequestId = useOrderRequestId(shopSlug);

  const [mounted, setMounted] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodInput>("delivery");
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [earlierOrderId, setEarlierOrderId] = useState<string | null>(null);

  const [shippingDetails, setShippingDetails] = useState<FormDetails>({
    email: "",
    phone: "",
    fullName: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    district: "",
    postalCode: "",
    instructions: "",
  });

  useEffect(() => {
    setMounted(true);
    // Read the saved cart: right after a reload, "items" is still empty for a moment
    if (readSavedCart(shopSlug).length === 0 && !isSuccess) {
      router.push(`/${shopSlug}/products`);
    }
  }, [items.length, router, shopSlug, isSuccess]);

  // A signed-in shopper should not have to type the email again
  useEffect(() => {
    if (session?.email) setShippingDetails((prev) => (prev.email ? prev : { ...prev, email: session.email }));
  }, [session?.email]);

  const clearItemError = (productSlug: string) =>
    setItemErrors(({ [productSlug]: _fixed, ...others }) => others);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setShippingDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setItemErrors({});
    setGeneralError(null);
    setEarlierOrderId(null);

    const { fullName, phone, email } = shippingDetails;
    const payload: CheckoutPayload = {
      items: items.map(i => ({ productSlug: i.productSlug, quantity: i.quantity })),
      deliveryMethod,
      paymentMethod: "cod",
      // Only what this order needs: no address for a pickup
      shippingDetails: deliveryMethod === "delivery" ? shippingDetails : { fullName, phone, email },
      expectedTotal: total,
      requestId: orderRequestId.get(),
    };

    checkoutMutation.mutate(payload, {
      onSuccess: (data) => {
        orderRequestId.clear();
        setIsSuccess(true);
        if (deliveryMethod === "delivery") {
          queryClient.setQueryData(orderKeys.placedDetails(shopSlug, data.orderId), payload.shippingDetails);
        }
        clearCart();
        router.push(`/${shopSlug}/orders/${data.orderId}/track`);
      },
      onError: (error) => {
        const info = error.info as CheckoutErrorInfo | undefined;
        const markItems = (message: string) =>
          setItemErrors(Object.fromEntries((info?.affectedItems ?? []).map((slug) => [slug, message])));

        if (info?.code === "INSUFFICIENT_STOCK") {
          markItems("The store does not have this many. Please reduce the quantity or remove it.");
          setGeneralError("Some items do not have enough stock. Please check the items marked in red.");
        } else if (info?.code === "ITEMS_UNAVAILABLE") {
          markItems("This item is no longer sold. Please remove it.");
          setGeneralError(info.message);
        } else if (info?.code === "PRICE_CHANGED") {
          updatePrices(info.prices ?? []);
          queryClient.invalidateQueries({ queryKey: storefrontKeys.shop(shopSlug) }); // the delivery fee may be new
          setGeneralError(info.message);
        } else if (info?.code === "ALREADY_ORDERED") {
          orderRequestId.clear(); // from here, placing an order means a second one
          setEarlierOrderId(info.orderId ?? null);
          setGeneralError(`${info.message} Press Place Order only if you want a second order.`);
        } else if (error.status === 0) {
          setGeneralError("We could not reach the store. Please check your internet connection and try again. Your order will not be placed twice.");
        } else {
          setGeneralError(error.message || "We could not place your order. Please try again.");
        }
      }
    });
  };

  const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  
  // Apply fee ONLY if method is delivery
  const deliveryFee = deliveryMethod === "delivery" ? getDeliveryFee(shop) : 0;
  const total = subtotal + deliveryFee;

  if (!mounted || (items.length === 0 && !isSuccess)) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full flex-1">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between border-b pb-6">
        <div>
          <div className="text-sm text-gray-500 mb-2">
            <Link href={`/${shopSlug}`} className="hover:text-blue-600">Home</Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900 font-medium">Checkout</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Checkout</h1>
          <p className="mt-2 text-gray-600">Fill in your details and place your order</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-gray-500">
          <Lock className="h-4 w-4" /> Secure checkout
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* LEFT COLUMN: Forms */}
        <div className="flex-1 space-y-10">
          <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-10">
            
            {/* Contact Information */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Contact information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">Full name <span className="text-red-600">*</span></label>
                  <input id="fullName" type="text" name="fullName" autoComplete="name" required maxLength={100} value={shippingDetails.fullName} onChange={handleInputChange} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors" />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email address (optional)</label>
                  <input type="email" id="email" name="email" value={shippingDetails.email} onChange={handleInputChange} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors" />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Phone number <span className="text-red-600">*</span></label>
                  <input type="tel" id="phone" name="phone" required value={shippingDetails.phone} onChange={handleInputChange} placeholder="+94 77 123 4567" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-colors" />
                </div>
              </div>
            </section>

            {/* Delivery Toggle */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Delivery or pickup</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`relative flex cursor-pointer rounded-lg border p-4 shadow-sm transition-colors ${deliveryMethod === "delivery" ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600" : "border-gray-200 bg-white hover:border-gray-300"}`}>
                  <input type="radio" name="deliveryMethod" value="delivery" checked={deliveryMethod === "delivery"} onChange={() => setDeliveryMethod("delivery")} className="sr-only" />
                  <div className="flex items-center gap-3">
                    <div className={`flex h-5 w-5 items-center justify-center rounded-full border ${deliveryMethod === "delivery" ? "border-blue-600 border-[6px]" : "border-gray-300"}`} />
                    <Truck className={`h-5 w-5 ${deliveryMethod === "delivery" ? "text-blue-600" : "text-gray-500"}`} />
                    <span className={`font-medium ${deliveryMethod === "delivery" ? "text-blue-900" : "text-gray-900"}`}>Deliver to my address</span>
                  </div>
                </label>

                <label className={`relative flex cursor-pointer rounded-lg border p-4 shadow-sm transition-colors ${deliveryMethod === "pickup" ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600" : "border-gray-200 bg-white hover:border-gray-300"}`}>
                  <input type="radio" name="deliveryMethod" value="pickup" checked={deliveryMethod === "pickup"} onChange={() => setDeliveryMethod("pickup")} className="sr-only" />
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-5 w-5 items-center justify-center rounded-full border ${deliveryMethod === "pickup" ? "border-blue-600 border-[6px]" : "border-gray-300"}`} />
                      <Store className={`h-5 w-5 ${deliveryMethod === "pickup" ? "text-blue-600" : "text-gray-500"}`} />
                      <span className={`font-medium ${deliveryMethod === "pickup" ? "text-blue-900" : "text-gray-900"}`}>Pickup from store</span>
                    </div>
                  </div>
                </label>
              </div>
            </section>

            {/* Delivery Address Form */}
            {deliveryMethod === "delivery" && (
              <section className="animate-in fade-in slide-in-from-top-4 duration-300">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Delivery address</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="addressLine1" className="block text-sm font-medium text-gray-700 mb-1">Address line 1 <span className="text-red-600">*</span></label>
                      <input type="text" id="addressLine1" name="addressLine1" required value={shippingDetails.addressLine1} onChange={handleInputChange} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" />
                    </div>
                    <div>
                      <label htmlFor="addressLine2" className="block text-sm font-medium text-gray-700 mb-1">Address line 2 (optional)</label>
                      <input type="text" id="addressLine2" name="addressLine2" value={shippingDetails.addressLine2} onChange={handleInputChange} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">City <span className="text-red-600">*</span></label>
                      <input type="text" id="city" name="city" required value={shippingDetails.city} onChange={handleInputChange} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" />
                    </div>
                    <div>
                      <label htmlFor="district" className="block text-sm font-medium text-gray-700 mb-1">District <span className="text-red-600">*</span></label>
                      <input type="text" id="district" name="district" required value={shippingDetails.district} onChange={handleInputChange} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" />
                    </div>
                    <div>
                      <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">Postal code <span className="text-red-600">*</span></label>
                      <input type="text" id="postalCode" name="postalCode" required value={shippingDetails.postalCode} onChange={handleInputChange} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-1">Delivery instructions (optional)</label>
                    <textarea id="instructions" name="instructions" rows={2} placeholder="E.g. Leave at the front door" value={shippingDetails.instructions} onChange={handleInputChange} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none resize-none" />
                  </div>
                </div>
              </section>
            )}

            {/* Payment Method */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Payment method</h2>
              <div className="space-y-3">
                <div className="relative flex rounded-lg border border-blue-600 bg-blue-50/50 p-4 shadow-sm ring-1 ring-blue-600">
                  <div className="flex items-start gap-3 w-full">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-blue-600 border-[6px]" />
                    <div>
                      <span className="font-semibold text-blue-900">
                        {deliveryMethod === "pickup" ? "Cash at the store" : "Cash on delivery"}
                      </span>
                      <p className="mt-1 text-sm text-blue-800">
                        {deliveryMethod === "pickup" ? "Pay in cash when you collect your order." : "Pay in cash when your order is delivered."}
                      </p>
                    </div>
                    <Banknote className="ml-auto h-6 w-6 text-gray-400" />
                  </div>
                </div>
              </div>
            </section>
            
          </form>
        </div>

        {/* RIGHT COLUMN: Order Summary (Sticky) */}
        <div className="w-full lg:w-[420px] shrink-0">
          <div className="sticky top-28 rounded-2xl bg-gray-50 p-6 border border-gray-100 shadow-sm">
            
            {generalError && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4">
                <div className="flex gap-3 text-red-800">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  <div className="text-sm font-medium">
                    <p>{generalError}</p>
                    {earlierOrderId && (
                      <Link href={`/${shopSlug}/orders/${earlierOrderId}/track`} className="mt-2 inline-block font-bold underline">
                        See order {earlierOrderId}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Order summary <span className="text-gray-500 font-normal">({items.length})</span></h2>
            </div>
            
            <div className="max-h-[40vh] overflow-y-auto pr-2 mb-6">
              {items.map((item) => (
                <CartLineItem 
                  key={item.productSlug} 
                  item={item}
                  readonly={false}
                  onUpdateQuantity={(slug, quantity) => { clearItemError(slug); updateQuantity(slug, quantity); }}
                  onRemove={(slug) => { clearItemError(slug); removeItem(slug); }}
                  errorMessage={itemErrors[item.productSlug]}
                />
              ))}
            </div>

            <div className="space-y-4 border-t border-gray-200 pt-6">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">{rupees(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Delivery {deliveryMethod === "pickup" && "(Pickup)"}</span>
                <span className="font-medium text-gray-900">
                  {deliveryMethod === "pickup" || deliveryFee === 0 ? "Free" : rupees(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>{rupees(total)}</span>
              </div>
              {pricesIncludeVat(shop) && (
                <p className="text-xs text-gray-600">Prices include VAT where it applies.</p>
              )}
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={checkoutMutation.isPending || Object.keys(itemErrors).length > 0}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {checkoutMutation.isPending ? "Processing..." : (
                <>
                  <Lock className="h-4 w-4" /> Place Order
                </>
              )}
            </button>
            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-gray-500">
              <Lock className="h-3 w-3" />
              <span>How we use your details: <Link href={`/${shopSlug}/privacy`} target="_blank" className="text-blue-600 hover:underline">Privacy Notice</Link></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}