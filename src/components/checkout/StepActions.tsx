import { Button } from '@/components/common/Button';

export function StepActions({ submitLabel, onBack }: { submitLabel: string; onBack?: () => void }) {
  return (
    <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
      {onBack ? (
        <Button variant="ghost" size="lg" onClick={onBack}>
          Back
        </Button>
      ) : (
        <span />
      )}
      <Button type="submit" size="lg">
        {submitLabel}
      </Button>
    </div>
  );
}
