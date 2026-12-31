import { Link } from '@tanstack/react-router';
import { ArrowLeft, ChevronRight, Circle, CircleCheck, Folder, FolderCheck, Lock, Plus } from 'lucide-react';
import { Button } from '../../shared/ui/button';
import type { TaskPresentationModel } from '../tasks/types';

type ProjectDetailsPageProps = {
  title: string;
  readyTasks: readonly TaskPresentationModel[];
  waitingTasks: readonly TaskPresentationModel[];
  completedTasks: readonly TaskPresentationModel[];
  featuredTaskId?: string;
  onRename?: () => void;
  onAddTask?: () => void;
  onOpenTask?: (id: string) => void;
};

export function ProjectDetailsPage({
  title, readyTasks, waitingTasks, completedTasks, featuredTaskId,
  onRename, onAddTask, onOpenTask,
}: ProjectDetailsPageProps) {
  const hasOpenTasks = readyTasks.length + waitingTasks.length > 0;
  const isComplete = completedTasks.length && !hasOpenTasks;
  const ProjectIcon = isComplete ? FolderCheck : Folder;
  const summary = hasOpenTasks
    ? `${readyTasks.length} ready to start · ${waitingTasks.length} waiting`
    : isComplete ? 'All tasks complete' : 'No open tasks';

  return (
    <div className="px-2 py-4 text-left md:px-8 md:py-10">
      <div className="mx-auto w-full min-w-0 max-w-4xl">
        <header className="border-b border-(--color-border-default) pb-6">
          <Link to="/projects" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-(--color-text-secondary) hover:text-(--color-text-primary) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)">
            <ArrowLeft size={18} aria-hidden="true" />
            All projects
          </Link>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3 md:gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-(--color-premium-surface) text-(--color-premium) md:size-16">
                <ProjectIcon className="size-6 md:size-8" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1 className="m-0! text-3xl wrap-anywhere md:text-5xl">{title}</h1>
                <p className="mt-2 text-sm text-(--color-text-secondary) md:text-base">{summary}</p>
              </div>
            </div>
            <Button type="button" variant="secondary" className="min-h-11" disabled={!onRename} onClick={onRename}>Rename</Button>
          </div>
        </header>

        <section className="mt-6 space-y-5 md:mt-8" aria-labelledby="project-open-tasks">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="project-open-tasks" className="m-0! font-(family-name:--sans)! text-xl! font-bold! md:text-2xl!">Open tasks</h2>
            <Button type="button" className="min-h-11" disabled={!onAddTask} onClick={onAddTask}>
              <span className="inline-flex items-center gap-2"><Plus size={18} aria-hidden="true" />Add task</span>
            </Button>
          </div>

          {!hasOpenTasks && completedTasks.length === 0 && (
            <p className="rounded-xl border border-(--color-border-default) bg-(--color-background-panel) p-5 text-(--color-text-secondary)">
              {isComplete ? 'There\'s nothing left on the list.' : 'Add a task to give this project a starting point.'}
            </p>
          )}
          {readyTasks.length > 0 && (
            <ProjectTaskGroup heading="Ready to start" tasks={readyTasks} featuredTaskId={featuredTaskId} onOpenTask={onOpenTask} />
          )}
          {waitingTasks.length > 0 && (
            <ProjectTaskGroup heading="Waiting on another task" tasks={waitingTasks} waiting onOpenTask={onOpenTask} />
          )}
        </section>

        {completedTasks.length > 0 && (
          <details className="group mt-8 border-t border-(--color-border-default)">
            <summary className="cursor-pointer list-none rounded py-4 text-(--color-text-secondary) hover:text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring) [&::-webkit-details-marker]:hidden">
              <h2 className="m-0! flex items-center gap-2 font-(family-name:--sans)! text-base! font-bold! text-inherit!">
                <ChevronRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 transition-transform group-open:rotate-90 motion-reduce:transition-none"
                />
                Completed
                <span className="rounded-full bg-(--color-status-success-surface) px-2 py-0.5 text-sm font-semibold text-(--color-status-success) tabular-nums">
                  {completedTasks.length}
                </span>
              </h2>
            </summary>
            <ul className="m-0 list-none divide-y divide-(--color-border-default) p-0">
              {completedTasks.map(task => (
                <li key={task.taskId} className="py-1">
                  <button
                    type="button"
                    onClick={() => onOpenTask?.(task.taskId)}
                    className="flex min-h-12 w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-3 text-left text-(--color-text-secondary) hover:bg-(--color-surface-hover) hover:text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring) sm:items-center sm:px-4"
                  >
                    <CircleCheck size={19} strokeWidth={1.7} aria-hidden="true" className="mt-0.5 shrink-0 text-(--color-status-success) sm:mt-0" />
                    <span className="min-w-0 flex-1 font-semibold wrap-anywhere">{task.title}</span>
                    <ChevronRight size={18} aria-hidden="true" className="mt-0.5 shrink-0 sm:mt-0" />
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}

function ProjectTaskGroup({ heading, tasks, waiting = false, featuredTaskId, onOpenTask }: {
  heading: string;
  tasks: readonly TaskPresentationModel[];
  waiting?: boolean;
  featuredTaskId?: string;
  onOpenTask?: (id: string) => void;
}) {
  return (
    <section aria-label={heading}>
      <h3 className="mb-2 mt-0! font-(family-name:--sans)! text-base! font-bold!">{heading}</h3>
      <ul className="m-0 list-none divide-y divide-(--color-border-default) p-0">
        {tasks.map((task) => {
          const featured = task.taskId === featuredTaskId;
          const Icon = waiting ? Lock : Circle;
          const rowClass = `flex min-h-15 w-full items-start gap-3 rounded-lg px-3 py-3 text-left sm:items-center sm:px-4 ${
            waiting ? 'bg-(--color-background-panel)' : featured ? 'bg-(--color-selected)' : ''
          }`;
          const row = (
            <>
              <Icon size={19} strokeWidth={1.7} aria-hidden="true" className={`mt-0.5 shrink-0 sm:mt-0 ${waiting ? 'text-(--color-status-warning)' : 'text-(--color-action-primary)'}`} />
              <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <span className="min-w-0 flex-1 font-bold wrap-anywhere text-(--color-text-primary)">{task.title}</span>
                {(task.timing.due?.label || task.timing.scheduled?.label) && (
                  <span className="flex w-full min-w-0 flex-col gap-0.5 text-sm sm:w-auto sm:text-right">
                    {task.timing.due?.label && (
                      <span className="font-semibold text-(--color-text-primary)">{task.timing.due.label}</span>
                    )}
                    {task.timing.scheduled?.label && (
                      <span className="text-(--color-text-secondary)">{task.timing.scheduled.label}</span>
                    )}
                  </span>
                )}
              </span>
              {onOpenTask && <ChevronRight size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-(--color-text-secondary) sm:mt-0" />}
            </>
          );

          return (
            <li key={task.taskId} className="py-1">
              {onOpenTask ? (
                <button
                  type="button"
                  onClick={() => onOpenTask(task.taskId)}
                  className={`${rowClass} hover:bg-(--color-surface-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)`}
                >
                  {row}
                </button>
              ) : <div className={rowClass}>{row}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
