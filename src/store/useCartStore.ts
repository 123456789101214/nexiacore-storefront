import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productSlug: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  unit: string;
}

// The server refuses more than this: onlineOrderService.js
export const MAX_QUANTITY = 50;

const EMPTY_CART: CartItem[] = [];
const limit = (quantity: number) => Math.min(Math.max(quantity, 1), MAX_QUANTITY);

interface CartStore {
  carts: Record<string, CartItem[]>;
  setCart: (shopSlug: string, change: (items: CartItem[]) => CartItem[]) => void;
}

// One cart per store, so items from one shop never reach another shop's checkout
const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      carts: {},
      setCart: (shopSlug, change) =>
        set((state) => ({
          carts: { ...state.carts, [shopSlug]: change(state.carts[shopSlug] ?? EMPTY_CART) },
        })),
    }),
    {
      name: 'nexiacore-carts',
      onRehydrateStorage: () => () => {
        try {
          // The old shared cart does not say which shop its items came from
          localStorage.removeItem('nexiacore-cart');
        } catch {
          // storage is blocked: nothing to clean up
        }
      },
    }
  )
);

/** The saved cart, read directly. While a page loads, useCart is still empty for a moment. */
export const readSavedCart = (shopSlug: string) => useCartStore.getState().carts[shopSlug] ?? EMPTY_CART;

export function useCart(shopSlug: string) {
  const items = useCartStore((state) => state.carts[shopSlug] ?? EMPTY_CART);
  const setCart = useCartStore((state) => state.setCart);

  return {
    items,
    addItem: (item: CartItem) =>
      setCart(shopSlug, (cart) =>
        cart.some((i) => i.productSlug === item.productSlug)
          ? cart.map((i) =>
              i.productSlug === item.productSlug
                ? { ...item, quantity: limit(i.quantity + item.quantity) }
                : i
            )
          : [...cart, { ...item, quantity: limit(item.quantity) }]
      ),
    removeItem: (productSlug: string) =>
      setCart(shopSlug, (cart) => cart.filter((i) => i.productSlug !== productSlug)),
    updateQuantity: (productSlug: string, quantity: number) =>
      setCart(shopSlug, (cart) =>
        cart.map((i) => (i.productSlug === productSlug ? { ...i, quantity: limit(quantity) } : i))
      ),
    updatePrices: (prices: { productSlug: string; price: number }[]) => {
      const newPrice = new Map(prices.map((p) => [p.productSlug, p.price]));
      setCart(shopSlug, (cart) =>
        cart.map((i) => ({ ...i, price: newPrice.get(i.productSlug) ?? i.price }))
      );
    },
    clearCart: () => setCart(shopSlug, () => EMPTY_CART),
  };
}
