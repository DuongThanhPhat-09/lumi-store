import { Link } from 'react-router';
import { useAccountStore } from '@/stores/account-store';

/** Offers the fixed demo identity to people who switched the demo account on. */
export function SavedDetails({ children }: { children: React.ReactNode }) {
  const signedIn = useAccountStore((state) => state.signedIn);
  return (
    <div className="mb-6 rounded-tile bg-tile p-4 text-[0.9375rem] text-soft">
      {signedIn ? (
        children
      ) : (
        <p>
          You are checking out as a guest. The{' '}
          <Link to="/account" className="font-semibold text-ink underline underline-offset-4">
            demo account
          </Link>{' '}
          can fill in sample details for you.
        </p>
      )}
    </div>
  );
}
