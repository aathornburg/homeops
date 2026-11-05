import { CircleAlert, RotateCw, X } from 'lucide-react';
import { Button } from '../../shared/ui/button';

type TaskEditorOptionsStateProps = {
  hasError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
  onCancel: () => void;
  onClose: () => void;
};

export function TaskEditorOptionsState({
  hasError,
  isRetrying,
  onRetry,
  onCancel,
  onClose,
}: TaskEditorOptionsStateProps) {
  return (
    <section
      aria-labelledby="edit-task-heading"
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-(--color-surface) text-left text-(--color-text-secondary)"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-(--color-border-default) px-6 py-2">
        <span className="text-xs text-(--color-text-muted)">Task details</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close task details"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-(--color-text-secondary) hover:bg-(--color-surface-hover) hover:text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)"
        >
          <X size={20} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>

      <header className="shrink-0 border-b border-(--color-border-default) bg-(--color-selected) px-6 py-5">
        <h2 id="edit-task-heading" className="m-0! font-(family-name:--sans)! text-2xl! leading-snug! font-bold! tracking-[-0.01em] text-(--color-text-primary)">
          Edit task
        </h2>
        <p className="mb-0 mt-2 text-sm leading-relaxed">Keep the details clear for whoever takes this on.</p>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6">
        {hasError ? (
          <div className="py-4">
            <div role="alert">
              <CircleAlert size={28} strokeWidth={1.7} className="mb-4 text-(--color-status-warning)" aria-hidden="true" />
              <h3 className="m-0! font-(family-name:--sans)! text-xl! leading-snug! font-bold! text-(--color-text-primary)">
                Couldn't load editing options
              </h3>
              <p className="mb-0! mt-3! text-sm leading-relaxed">
                We need the household members and projects before you can edit this task. Try again in a moment.
              </p>
            </div>
            <p role="status" className="mt-4! mb-0! min-h-5 text-sm text-(--color-text-secondary)">
              {isRetrying ? 'Trying to load your options again…' : ''}
            </p>
          </div>
        ) : (
          <>
            <p role="status" className="mt-0! mb-6! text-sm leading-relaxed">
              Loading household members and projects…
            </p>
            <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">
              <OptionFieldSkeleton />
              <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                <OptionFieldSkeleton />
                <OptionFieldSkeleton />
                <OptionFieldSkeleton />
                <OptionFieldSkeleton />
              </div>
              <div className="border-t border-(--color-border-default) pt-6">
                <div className="mb-3 h-3 w-32 rounded bg-(--color-surface-hover)" />
                <div className="h-28 rounded-lg border border-(--color-border-default) bg-(--color-surface-muted)" />
              </div>
            </div>
          </>
        )}
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-(--color-border-default) bg-(--color-surface) px-6 py-4">
        <Button type="button" variant="secondary" onClick={onCancel} className="min-h-11 text-sm!">
          Cancel
        </Button>
        {hasError && (
          <Button type="button" onClick={onRetry} disabled={isRetrying} aria-busy={isRetrying} className="min-h-11 text-sm!">
            <span className="inline-flex items-center gap-2">
              <RotateCw size={16} aria-hidden="true" className={isRetrying ? 'motion-safe:animate-spin' : ''} />
              {isRetrying ? 'Trying again…' : 'Try again'}
            </span>
          </Button>
        )}
      </footer>
    </section>
  );
}

function OptionFieldSkeleton() {
  return (
    <div className="min-w-0">
      <div className="mb-2 h-3 w-20 rounded bg-(--color-surface-hover)" />
      <div className="h-11 rounded-lg border border-(--color-border-default) bg-(--color-surface-muted)" />
    </div>
  );
}
