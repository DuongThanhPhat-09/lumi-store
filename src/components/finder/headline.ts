import type { FinderResult } from '@/lib/finder';
import { pluralize } from '@/lib/format';

/** Sums up a result in one line, for the heading and for the announcement. */
export function headline(result: FinderResult): string {
  switch (result.status) {
    case 'matched':
      return `${pluralize(result.recommendations.length, 'suggestion')} for you`;
    case 'closest':
      return 'Nothing fits that budget, but these come closest';
    case 'no-match':
      return 'Nothing in stock matches that right now';
    case 'conflict':
      return 'Those wishes rule each other out';
    case 'not-understood':
      return 'We could not work that one out';
  }
}
