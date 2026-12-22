import { useEffect } from 'react';

export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} | LUMI Store` : 'LUMI Store | Technology, beautifully considered';
  }, [title]);
}
