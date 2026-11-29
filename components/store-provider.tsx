"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Product } from "@/lib/catalog";

type CartLine = { productId: string; quantity: number };
type StoreContextValue = {
  products: Product[];
  productsLoading: boolean;
  previewMode: boolean;
  currency: string;
  currencyConfigured: boolean;
  productsError: string;
  cart: CartLine[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_STORAGE_KEY = "frosty-scoop-cart";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [currency, setCurrency] = useState("USD");
  const [currencyConfigured, setCurrencyConfigured] = useState(false);
  const [productsError, setProductsError] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const availableProductIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    let restoredCart: CartLine[] = [];
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed: unknown = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          restoredCart = parsed.filter(
            (line): line is CartLine =>
              typeof line?.productId === "string" &&
              Number.isInteger(line?.quantity) &&
              line.quantity > 0,
          );
        }
      }
    } catch (error) {
      console.error("Could not restore the saved cart.", error);
    }
    const timer = window.setTimeout(() => {
      const currentProductIds = availableProductIds.current;
      setCart(
        currentProductIds
          ? restoredCart.filter((line) => currentProductIds.has(line.productId))
          : restoredCart,
      );
      setCartHydrated(true);
    }, 0);

    fetch("/api/products")
      .then(async (response) => {
        const result = (await response.json()) as {
          products: Product[];
          preview: boolean;
          currency: string;
          currencyConfigured: boolean;
          error?: string;
        };
        if (!response.ok) throw new Error(result.error ?? "Could not load the menu.");
        return result;
      })
      .then((data) => {
        setProducts(data.products);
        setProductsLoading(false);
        setPreviewMode(data.preview);
        setCurrency(data.currency);
        setCurrencyConfigured(data.currencyConfigured);
        availableProductIds.current = new Set(data.products.map((product) => product.id));
        setCart((current) =>
          current.filter((line) => availableProductIds.current?.has(line.productId)),
        );
      })
      .catch((error: unknown) => {
        console.error("Could not load products.", error);
        setProductsError(
          error instanceof Error ? error.message : "The menu could not be loaded. Please try again.",
        );
        setProductsLoading(false);
      });

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save the cart.", error);
    }
  }, [cart, cartHydrated]);

  const addToCart = useCallback((productId: string) => {
    setCart((current) => {
      const line = current.find((item) => item.productId === productId);
      if (line) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(item.quantity + 1, 25) }
            : item,
        );
      }
      return [...current, { productId, quantity: 1 }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(quantity, 25) }
              : item,
          ),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((current) => current.filter((item) => item.productId !== productId));
  }, []);
  const clearCart = useCallback(() => setCart([]), []);

  const value = useMemo(() => {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartSubtotal = cart.reduce((total, item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return total + (product?.price ?? 0) * item.quantity;
    }, 0);

    return {
      products,
      productsLoading,
      previewMode,
      currency,
      currencyConfigured,
      productsError,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    };
  }, [
    products,
    productsLoading,
    previewMode,
    currency,
    currencyConfigured,
    productsError,
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider.");
  return value;
}
