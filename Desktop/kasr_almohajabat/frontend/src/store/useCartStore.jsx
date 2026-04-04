import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const buildCartKey = (item) =>
  `${item.id}-${item.selectedSize || 'no-size'}-${item.selectedColor || 'no-color'}-${item.selectedImage || 'no-image'}`;

export const useCartStore = create(
  persist(
    (set, get) => ({
      cart: [],

      addToCart: (item) =>
        set((state) => {
          const cartKey = buildCartKey(item);
          const existing = state.cart.find((p) => p.cartKey === cartKey);

          if (existing) {
            return {
              cart: state.cart.map((p) =>
                p.cartKey === cartKey
                  ? { ...p, qty: p.qty + (item.qty || 1) }
                  : p
              ),
            };
          }

          return {
            cart: [
              ...state.cart,
              {
                ...item,
                qty: item.qty || 1,
                cartKey,
              },
            ],
          };
        }),

      removeFromCart: (cartKey) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.cartKey !== cartKey),
        })),

      updateQty: (cartKey, qty) =>
        set((state) => ({
          cart: state.cart.map((item) =>
            item.cartKey === cartKey
              ? { ...item, qty: Math.max(1, qty) }
              : item
          ),
        })),

      clearCart: () => set({ cart: [] }),

      totalPrice: () =>
        get().cart.reduce((total, item) => total + Number(item.price) * item.qty, 0),
    }),
    { name: 'cart-storage' }
  )
);

export default useCartStore;