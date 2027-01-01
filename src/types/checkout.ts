export interface ShippingDetails {
  fullName: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  district?: string;
  postalCode?: string;
  instructions?: string;
  email?: string;
  phone: string;
}

export interface CheckoutItemInput {
  productSlug: string;
  quantity: number;
}

export type PaymentMethodInput = 'cod';
export type DeliveryMethodInput = 'delivery' | 'pickup';

export interface CheckoutPayload {
  items: CheckoutItemInput[];
  deliveryMethod: DeliveryMethodInput;
  paymentMethod: PaymentMethodInput;
  shippingDetails: ShippingDetails;
  /** The total the shopper saw. The server refuses the order if it has changed. */
  expectedTotal: number;
  /** Stays the same when the order is sent again after a lost reply, so the server saves it once. */
  requestId: string;
}

export interface CheckoutSuccessData {
  orderId: string;
}

export interface CheckoutErrorInfo {
  message: string;
  code?: 'INSUFFICIENT_STOCK' | 'ITEMS_UNAVAILABLE' | 'PRICE_CHANGED' | 'ALREADY_ORDERED';
  affectedItems?: string[];
  /** The order that an earlier try already placed. */
  orderId?: string;
  prices?: { productSlug: string; price: number }[];
}

export type OrderStatus = 'completed' | 'voided' | 'pending_payment' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type DeliveryStatus = 'pending' | 'processing' | 'out_for_delivery' | 'delivered';

export interface OrderItemView {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  subTotal: number;
}

export interface OrderView {
  billNumber: string;
  items: OrderItemView[];
  totalAmount: number;
  status: OrderStatus;
  deliveryMethod: DeliveryMethodInput | null;
  deliveryStatus: DeliveryStatus | null;
  paymentMethod: string;
  shippingDetails?: ShippingDetails | null;
  createdAt: string;
}

export interface RequestOtpPayload {
  identifier: string;
}

export interface VerifyOtpPayload {
  identifier: string;
  otp: string;
}

export interface StoreCustomerSession {
  name: string;
  email: string;
  phone: string | null;
}