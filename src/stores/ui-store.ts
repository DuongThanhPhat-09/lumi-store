import { create } from 'zustand';
import type { ResponsiveImage } from '@/lib/images';

export type Overlay = 'cart' | 'menu' | 'search' | 'finder' | 'quick-add' | null;

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; to: string };
  /** Shows the exact variant the message is about. */
  image?: ResponsiveImage;
}

export interface QuickAddRequest {
  productId: string;
  /** Moving from the wishlist also removes the product from it. */
  fromWishlist?: boolean;
}

interface UiState {
  overlay: Overlay;
  toast: Toast | null;
  /** Kept after closing so the panel still has content while it animates out. */
  quickAdd: QuickAddRequest | null;
  open: (overlay: Exclude<Overlay, null | 'quick-add'>) => void;
  openQuickAdd: (request: QuickAddRequest) => void;
  close: () => void;
  notify: (message: string, options?: Pick<Toast, 'action' | 'image'>) => void;
  dismissToast: () => void;
}

let toastId = 0;

export const useUiStore = create<UiState>()((set) => ({
  overlay: null,
  toast: null,
  quickAdd: null,
  open: (overlay) => {
    set({ overlay, toast: null });
  },
  openQuickAdd: (quickAdd) => {
    set({ overlay: 'quick-add', quickAdd, toast: null });
  },
  close: () => {
    set({ overlay: null });
  },
  notify: (message, options) => {
    toastId += 1;
    set({ toast: { id: toastId, message, ...options } });
  },
  dismissToast: () => {
    set({ toast: null });
  },
}));
