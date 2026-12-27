import { Link } from '@tanstack/react-router';
import { ArrowLeft, ChevronRight, Circle, Folder, FolderCheck, Lock, Plus } from 'lucide-react';
import { Button } from '../../shared/ui/button';
import type { TaskPresentationModel } from '../tasks/types';

type ProjectTaskRow = {
  id: string;
  title: string;
  note?: string;
  timing?: string;
};

type ProjectDetailsPageProps = {
  title: string;
  readyTasks: readonly TaskPresentationModel[];
  waitingTasks: readonly TaskPresentationModel[];
  featuredTaskId?: string;
  allTasksComplete?: boolean;
  onRename?: () => void;
  onAddTask?: () => void;
  onOpenTask?: (id: string) => void;
};

export function ProjectDetailsPage({
  title, readyTasks, waitingTasks, featuredTaskId, allTasksComplete = false,
  onRename, onAddTask, onOpenTask,
}: ProjectDetailsPageProps) {
  const hasOpenTasks = readyTasks.length + waitingTasks.length > 0;
  const isComplete = allTasksComplete && !hasOpenTasks;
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

          {!hasOpenTasks && (
            <p className="rounded-xl border border-(--color-border-default) bg-(--color-background-panel) p-5 text-(--color-text-secondary)">
              {isComplete ? 'There’s nothing left on the list.' : 'Add a task to give this project a starting point.'}
            </p>
          )}
          {readyTasks.length > 0 && (
            <ProjectTaskGroup heading="Ready to start" tasks={readyTasks} featuredTaskId={featuredTaskId} onOpenTask={onOpenTask} />
          )}
          {waitingTasks.length > 0 && (
            <ProjectTaskGroup heading="Waiting on another task" tasks={waitingTasks} waiting onOpenTask={onOpenTask} />
          )}
        </section>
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
                <button type="button" className={`${rowClass} hover:bg-(--color-surface-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)`} onClick={() => onOpenTask(task.taskId)}>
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
