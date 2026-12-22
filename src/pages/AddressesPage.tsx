import { AccountLayout } from '@/components/account/AccountLayout';
import { DEMO_ADDRESSES } from '@/data/demo-account';
import { usePageTitle } from '@/hooks/use-page-title';
import { findCountry } from '@/lib/checkout-schema';
import { useAccountStore } from '@/stores/account-store';

export default function AddressesPage() {
  usePageTitle('Demo addresses');
  const current = useAccountStore((state) => state.defaultAddress);
  const choose = useAccountStore((state) => state.setDefaultAddress);
  return (
    <AccountLayout title="Saved addresses">
      <p className="max-w-prose text-soft">These sample addresses are part of the demo. You cannot add your own, so no real address is ever saved here. With the demo account on, checkout can fill them in.</p>
      <fieldset className="mt-8">
        <legend className="mb-4 text-sm font-semibold">Default address for checkout</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {DEMO_ADDRESSES.map((item) => (
            <label key={item.id} className="flex cursor-pointer gap-4 rounded-tile border border-control/60 bg-surface p-5 transition-colors hover:border-ink has-checked:border-ink has-checked:ring-1 has-checked:ring-ink">
              <input
                type="radio"
                name="default-address"
                checked={item.id === current}
                onChange={() => {
                  choose(item.id);
                }}
                className="mt-0.5 size-5 shrink-0 accent-ink"
              />
              <span className="leading-relaxed">
                <span className="block font-semibold">{item.label}</span>
                <span className="block text-soft">{item.address}</span>
                <span className="block text-soft">
                  {item.city}, {`${item.region} ${item.postalCode}`.trim()}
                </span>
                <span className="block text-soft">{findCountry(item.country)?.name}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </AccountLayout>
  );
}
