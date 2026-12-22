import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEMO_ADDRESSES } from '@/data/demo-account';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { safeStorage } from './safe-storage';

interface AccountState {
  signedIn: boolean;
  /** The demo address that checkout suggests first. */
  defaultAddress: string;
  signIn: () => void;
  signOut: () => void;
  setDefaultAddress: (id: string) => void;
}

const firstAddress = DEMO_ADDRESSES[0]?.id ?? '';
const knownAddress = (id: unknown): string => DEMO_ADDRESSES.find((address) => address.id === id)?.id ?? firstAddress;

/** A switch between "guest" and one fixed demo identity. This is not authentication: there is no password, no server and nothing to protect. */
export const useAccountStore = create<AccountState>()(
  persist(
    (set) => ({
      signedIn: false,
      defaultAddress: firstAddress,
      signIn: () => {
        set({ signedIn: true });
      },
      signOut: () => {
        set({ signedIn: false });
      },
      setDefaultAddress: (id) => {
        set({ defaultAddress: knownAddress(id) });
      },
    }),
    {
      name: STORAGE_KEYS.account,
      version: 1,
      storage: safeStorage(),
      partialize: ({ signedIn, defaultAddress }) => ({ signedIn, defaultAddress }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Record<string, unknown>;
        return { ...current, signedIn: saved.signedIn === true, defaultAddress: knownAddress(saved.defaultAddress) };
      },
    },
  ),
);
