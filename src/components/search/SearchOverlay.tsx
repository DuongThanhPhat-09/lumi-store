import { Dialog } from '@/components/common/Dialog';
import { useUiStore } from '@/stores/ui-store';
import { SearchPanel } from './SearchPanel';

export default function SearchOverlay() {
  const isOpen = useUiStore((state) => state.overlay === 'search');
  const close = useUiStore((state) => state.close);
  return (
    <Dialog open={isOpen} onClose={close} title="Search" placement="top" bare className="max-h-[min(100%,46rem)]">
      <SearchPanel onClose={close} />
    </Dialog>
  );
}
