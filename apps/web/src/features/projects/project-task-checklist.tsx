import { ArrowRight, Check, CornerDownRight, Search } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Button } from '../../shared/ui/button';
import type { TaskModel } from '../tasks/types';
import { notifications } from "@mantine/notifications";
import { useQuery } from '@tanstack/react-query';
import { incompleteTasksQueryOptions } from '../tasks/task-queries';
import { useHousehold } from '../household/household-context';
import type { ProjectTaskPlan } from './project-form-schema';
import { UndoNoticeComponent } from '../../shared/ui/undo-notice';

const inputClassName = 'w-full rounded-lg border border-(--color-border-default) bg-(--color-surface) text-(--color-text-primary) placeholder:text-(--color-text-muted) focus-visible:outline-2 focus-visible:outline-(--color-focus-ring)';

type DependencyEdit = {
  task: TaskModel;
  selectedTaskIds: Set<string>;
  dependencyMapping: Map<string, string[]>;
  parentMapping: Map<string, string[]>;
};

type ProjectTaskChecklistProps = {
  projectActions: ReactNode,
  value: ProjectTaskPlan,
  onChange: (taskPlan: ProjectTaskPlan) => void,
  getLatestTaskPlan: () => ProjectTaskPlan
}

export function ProjectTaskChecklist({
  projectActions,
  value,
  onChange,
  getLatestTaskPlan
}: ProjectTaskChecklistProps) {
  const id = useId();
  const { householdId } = useHousehold();
  const tasksQuery = useQuery(incompleteTasksQueryOptions(householdId));
  const [dependencyEdit, setDependencyEdit] = useState<DependencyEdit | null>(null);
  const editing = dependencyEdit?.task;
  const dependencyHeading = useRef<HTMLHeadingElement>(null);
  const returnFocusId = useRef<string>(null);
  const projectSearch = useRef('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (editing) {
      dependencyHeading.current?.focus();
    } else if (returnFocusId.current) {
      document.getElementById(returnFocusId.current)?.focus();
      returnFocusId.current = null;
    }
  }, [editing]);

  const unassignedTasks = (tasksQuery.data ?? [])
    .filter((task) => task.project === null)
    .sort((a, b) => a.title.localeCompare(b.title));
  const tasksById = unassignedTasks
    .reduce((map, task) => {
      map.set(task.taskId, task);
      return map;
    }, new Map<string, TaskModel>())
  const filteredTasks = unassignedTasks.filter((task) =>
    task.taskId !== editing?.taskId
    && task.title.toLocaleLowerCase().includes(search)
    && (!editing
      || !getAncestors(editing.taskId).includes(task.taskId)
    )
  );

  function setTaskChecked(taskId: string, checked: boolean) {
    if (editing) {
      let tempParentsMap = new Map(dependencyEdit.parentMapping);
      let parents = tempParentsMap.get(taskId) ?? [];
      parents = checked
        ? [...parents, editing.taskId]
        : parents.filter((parentTaskId) => parentTaskId !== editing.taskId);
      tempParentsMap.set(taskId, parents);

      let tempDependencyMap = new Map(dependencyEdit.dependencyMapping);
      let dependencies = tempDependencyMap.get(editing.taskId) ?? [];
      dependencies = checked
        ? [...dependencies, taskId]
        : dependencies.filter((dependencyTaskId) => dependencyTaskId !== taskId);
      tempDependencyMap.set(editing.taskId, dependencies);
      
      setDependencyEdit({
        task: editing,
        selectedTaskIds: new Set([...dependencyEdit.selectedTaskIds, taskId]),
        dependencyMapping: tempDependencyMap,
        parentMapping: tempParentsMap
      });
    } else {
      const selectedTaskIds = checked
        ? [...value.selectedTaskIds, taskId]
        : value.selectedTaskIds.filter((selectedTaskId) => selectedTaskId !== taskId);
      
      let dependencies = new Map(value.dependencies);
      
      if (!checked) {
        const uncheckedTask = filteredTasks.find((task) => task.taskId === taskId)!;
        const parentMapping = convertDependenciesToParents();
        const parentTasks = parentMapping.get(taskId) ?? [];
        const dependentTasks = dependencies.get(taskId) ?? [];

        dependencies.delete(taskId);

        if (parentTasks?.length) {
          parentTasks?.forEach((parentTaskId) => {
            const existingDependencies = dependencies.get(parentTaskId) ?? [];
            dependencies.set(
              parentTaskId,
              existingDependencies.filter((dependentTaskId) => dependentTaskId !== taskId)
            )
          });
        }

        if (parentTasks.length || dependentTasks.length) {
          showUndoNotice(uncheckedTask, dependentTasks, parentTasks);
        }
      }

      onChange({
        selectedTaskIds,
        dependencies
      });
    }
  }

  function showUndoNotice(uncheckedTask: TaskModel, dependentTasks: string[], parentTasks: string[]) {
    const notificationId = crypto.randomUUID();
    
    notifications.show({
      id: notificationId,
      message: (
        <UndoNoticeComponent
          taskTitle={ `${uncheckedTask?.title ?? 'Task'} unchecked` }
          description={`Project dependencies were removed`}
          onUndo={ () => handleUndo(uncheckedTask?.taskId, dependentTasks, parentTasks) }
          errorMessages={new Map([
            [409, "This project has changed, so this action can no longer be undone"],
          ])}
        />
      ),
      autoClose: false,
      color: 'var(--color-status-success)',
      icon: (
        <Check
          size={18}
          color="var(--color-action-on-primary)"
          aria-hidden="true"
        />
      ),
      radius: 'md',
    });
  }

  function handleUndo(uncheckedTaskId: string, dependentTasks: string[], parentTasks: string[]) {
    const latestTaskPlan = getLatestTaskPlan();
    let dependencies = new Map(latestTaskPlan.dependencies);

    parentTasks?.forEach((parentTaskId) => {
      const existingDependencies = dependencies.get(parentTaskId) ?? [];
      dependencies.set(parentTaskId, [...existingDependencies, uncheckedTaskId]);
    });

    dependencies.set(uncheckedTaskId, dependentTasks);

    onChange({
      selectedTaskIds: [...latestTaskPlan.selectedTaskIds, uncheckedTaskId],
      dependencies
    });
  }

  function convertDependenciesToParents() {
    const parentMapping = new Map<string, string[]>();

    value.dependencies.forEach((dependencyTaskIds, taskId) => {
      dependencyTaskIds.forEach((dependentTaskId) => {
        const existingParents = parentMapping.get(dependentTaskId) ?? [];
        parentMapping.set(dependentTaskId, [...existingParents, taskId]);
      })
    });

    return parentMapping;
  }

  function startDependencyEdit(task: TaskModel) {
    projectSearch.current = search;
    setSearch('');
    setDependencyEdit({
      task,
      selectedTaskIds: new Set(value.selectedTaskIds),
      dependencyMapping: new Map(value.dependencies),
      parentMapping: convertDependenciesToParents()
    });
    returnFocusId.current = `${id}-depends-on-${task.taskId}`;
  }

  function applyDependencyEdit() {
    onChange({
      selectedTaskIds: Array.from(dependencyEdit?.selectedTaskIds ?? []),
      dependencies: new Map(dependencyEdit?.dependencyMapping)
    });

    clearDependencyEdit();
  }

  function clearDependencyEdit() {
    setSearch(projectSearch.current);
    setDependencyEdit(null);
  }

  function cancelDependencyEdit() {
    if (!dependencyEdit) return;

    clearDependencyEdit();
  }

  function getPrerequisiteTasks(taskId: string) {
    const dependencies = (dependencyEdit?.dependencyMapping.get(taskId)
      || value.dependencies.get(taskId))
      ?? [];
    
    return dependencies
      .map((dependentTaskId) => tasksById.get(dependentTaskId))
      .filter((task) => !!task);
  }

  function getAncestors(taskId: string, ) {
    const ancestors = [];
    const parentMapping = dependencyEdit?.parentMapping;

    if (parentMapping && parentMapping.has(taskId)) {
      const parents = parentMapping.get(taskId)!;
      ancestors.push(...parents);

      parents.forEach((parentTaskId) => {
        ancestors.push(...getAncestors(parentTaskId));
      });
    }

    return ancestors;
  }

  const prerequisiteCount = editing ? getPrerequisiteTasks(editing.taskId).length : 0;

  return (
    <>
      <fieldset className="m-0 mt-8 min-w-0 self-start border-0 border-t border-(--color-border-default) p-0 pt-6">
        <legend className="sr-only">
          {editing ? `Prerequisites for ${editing.title}` : 'Add existing tasks'}
        </legend>
        {editing ? (
          <>
            <h2 ref={dependencyHeading} id={`${id}-heading`} tabIndex={-1} className="m-0! wrap-anywhere font-(family-name:--sans)! text-xl! font-bold!">
              What must finish before {editing.title}?
            </h2>
            <p className="mt-2 text-sm text-(--color-text-secondary)">Tasks you check here also join the project.</p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="m-0! font-(family-name:--sans)! text-xl! font-bold!">
                Add existing tasks
                <span className="ml-2 text-sm font-normal text-(--color-text-secondary)">Optional</span>
              </h2>
              <span role="status" className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-(--color-border-default) bg-(--color-surface) px-3 py-1 text-sm font-semibold tabular-nums text-(--color-text-secondary)">
                <Check size={14} className="text-(--color-action-primary)" aria-hidden="true" />
                {value.selectedTaskIds.length} selected
              </span>
            </div>
            <p className="mt-2 text-sm text-(--color-text-secondary)">Choose open household tasks that aren't in a project yet.</p>
          </>
        )}
        <div className="mt-4 overflow-hidden rounded-xl border border-(--color-border-default) bg-(--color-surface)">
          <div className="bg-(--color-background-panel) p-3">
            <div className="relative">
              <label className="sr-only" htmlFor={`${id}-search`}>Search unassigned tasks</label>
              <Search size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-(--color-text-muted)" aria-hidden="true" />
              <input
                id={`${id}-search`}
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className={`${inputClassName} min-h-11 pr-3 pl-10 text-base`}
                placeholder="Search tasks"
              />
            </div>
            {editing && (
              <p role="status" className="m-0! mt-2! inline-flex items-center gap-1.5 rounded-full border border-(--color-border-default) bg-(--color-surface) px-2.5 py-1 text-sm font-medium tabular-nums text-(--color-text-secondary)">
                <Check size={14} className="text-(--color-action-primary)" aria-hidden="true" />
                {prerequisiteCount} {prerequisiteCount === 1 ? 'prerequisite' : 'prerequisites'} selected
              </p>
            )}
          </div>
          {tasksQuery.isPending ? (
            <p role="status" className="border-t border-(--color-border-default) px-4 py-3 text-(--color-text-secondary)">Loading tasks...</p>
          ) : tasksQuery.isError && !tasksQuery.data ? (
            <div className="border-t border-(--color-border-default) px-4 py-3">
              <p role="alert" className="mb-3">We couldn't load your tasks.</p>
              <Button type="button" variant="secondary" disabled={tasksQuery.isFetching} onClick={() => void tasksQuery.refetch()}>
                Try again
              </Button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <p role="status" className="border-t border-(--color-border-default) px-4 py-3 text-(--color-text-secondary)">
              {search ? 'No tasks match your search.' : editing ? 'There are no other tasks to choose from.' : 'There are no open tasks without a project.'}
            </p>
          ) : null}
          <ul
            aria-label={editing ? undefined : 'Unassigned tasks'}
            aria-labelledby={editing ? `${id}-heading` : undefined}
            className="m-0 list-none p-0"
          >
            {filteredTasks.map((task) => {
              const isTaskChecked = value.selectedTaskIds.includes(task.taskId);
              const prerequisites = getPrerequisiteTasks(task.taskId);
              const note = prerequisites.length > 0 && !editing &&
                `Depends on ${new Intl.ListFormat('en-US').format(prerequisites.map((task) => task.title))}`;
              const noteId = `${id}-note-${task.taskId}`;

              return (
                <li key={task.taskId} className="border-t border-(--color-border-default)">
                  <div className="relative grid min-w-0 grid-cols-1 items-center gap-x-4 pr-4 transition-colors hover:bg-(--color-surface-hover) focus-within:bg-(--color-surface-hover) has-checked:before:pointer-events-none has-checked:before:absolute has-checked:before:inset-y-2 has-checked:before:left-0 has-checked:before:w-0.5 has-checked:before:rounded-full has-checked:before:bg-(--color-action-primary) sm:grid-cols-[minmax(0,1fr)_auto]">
                    <label className="flex min-h-14 min-w-0 cursor-pointer items-start gap-3 py-4 pl-4 has-checked:font-semibold">
                      <input
                        type="checkbox"
                        className="mt-1 size-4 shrink-0 accent-(--color-action-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)"
                        checked={
                          (!editing && isTaskChecked) ||
                          (editing != null
                            && dependencyEdit != null
                            && dependencyEdit.dependencyMapping.get(editing.taskId)?.includes(task.taskId)
                          )
                        }
                        aria-describedby={note ? noteId : undefined}
                        onChange={(event) => setTaskChecked(task.taskId, event.target.checked)}
                      />
                      <span className="min-w-0 wrap-anywhere">{task.title}</span>
                    </label>
                    {note && (
                      <p id={noteId} className="m-0! -mt-2! flex items-start gap-2 pb-3 pl-11 text-sm wrap-anywhere text-(--color-text-secondary) sm:col-start-1">
                        <CornerDownRight size={14} className="mt-0.5 shrink-0 text-(--color-action-primary)" aria-hidden="true" />
                        <span className="min-w-0">{note}</span>
                      </p>
                    )}
                    {!editing && isTaskChecked && (
                      <button
                        type="button"
                        id={`${id}-depends-on-${task.taskId}`}
                        aria-label={note ? `Edit dependencies for ${task.title}` : `Depends on: set prerequisites for ${task.title}`}
                        className="mb-2 ml-11 inline-flex min-h-11 cursor-pointer items-center gap-2 justify-self-start rounded-lg border border-(--color-border-default) px-3 text-sm font-semibold text-(--color-text-primary) transition-colors hover:border-(--color-border-strong) hover:bg-(--color-background-panel) active:bg-(--color-surface-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring) sm:col-start-2 sm:row-start-1 sm:my-1 sm:ml-0"
                        onClick={() => startDependencyEdit(task)}
                      >
                        {note ? 'Edit dependencies' : 'Depends on'}
                        <ArrowRight size={14} className="text-(--color-text-secondary)" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </fieldset>
      <div className="mt-8 flex flex-col gap-3 border-t border-(--color-border-default) pt-4 sm:flex-row sm:justify-end">
        {editing ? (
          <>
            <Button type="button" variant="secondary" className="min-h-11" onClick={cancelDependencyEdit}>
              Cancel dependency changes
            </Button>
            <Button type="button" className="min-h-11" onClick={applyDependencyEdit}>
              Apply dependencies
            </Button>
          </>
        ) : projectActions}
      </div>
    </>
  );
}
