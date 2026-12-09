"use client";
import { createContext, useContext, useEffect, useReducer } from "react";
import type { CartItem } from "./types";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

type CartAction =
  | { type: "ADD_ITEM"; item: CartItem }
  | { type: "REMOVE_ITEM"; productId: string; size: string }
  | { type: "UPDATE_QUANTITY"; productId: string; size: string; quantity: number }
  | { type: "CLEAR_CART" }
  | { type: "OPEN_CART" }
  | { type: "CLOSE_CART" }
  | { type: "TOGGLE_CART" }
  | { type: "LOAD_CART"; items: CartItem[] };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find(
        (i) => i.productId === action.item.productId && i.size === action.item.size
      );
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.productId === action.item.productId && i.size === action.item.size
              ? { ...i, quantity: i.quantity + action.item.quantity }
              : i
          ),
        };
      }
      return { ...state, items: [...state.items, action.item] };
    }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter(
          (i) => !(i.productId === action.productId && i.size === action.size)
        ),
      };
    case "UPDATE_QUANTITY":
      return {
        ...state,
        items: state.items
          .map((i) =>
            i.productId === action.productId && i.size === action.size
              ? { ...i, quantity: action.quantity }
              : i
          )
          .filter((i) => i.quantity > 0),
      };
    case "CLEAR_CART":
      return { ...state, items: [] };
    case "OPEN_CART":
      return { ...state, isOpen: true };
    case "CLOSE_CART":
      return { ...state, isOpen: false };
    case "TOGGLE_CART":
      return { ...state, isOpen: !state.isOpen };
    case "LOAD_CART":
      return { ...state, items: action.items };
    default:
      return state;
  }
}

const CartContext = createContext<{
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  totalItems: number;
  totalPrice: number;
  canSeePrices: boolean;
} | null>(null);

export function CartProvider({ children, canSeePrices }: { children: React.ReactNode; canSeePrices: boolean }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], isOpen: false });

  // The saved cart contains prices, so it is only loaded for signed-in users and is
  // wiped from this device as soon as the visitor is signed out (logout, revoked, expired).
  useEffect(() => {
    if (!canSeePrices) {
      localStorage.removeItem("jovies-cart");
      dispatch({ type: "CLEAR_CART" });
      return;
    }
    try {
      const saved = localStorage.getItem("jovies-cart");
      if (saved) dispatch({ type: "LOAD_CART", items: JSON.parse(saved) });
    } catch {}
  }, [canSeePrices]);

  useEffect(() => {
    if (canSeePrices) localStorage.setItem("jovies-cart", JSON.stringify(state.items));
  }, [state.items, canSeePrices]);

  useEffect(() => {
    document.body.style.overflow = state.isOpen ? "hidden" : "";
  }, [state.isOpen]);

  const totalItems = state.items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = state.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ state, dispatch, totalItems, totalPrice, canSeePrices }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
