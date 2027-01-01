import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { taskQueryOptions } from "./task-queries";
import { ClipboardList, UserRound, X } from "lucide-react";
import { formatFullReadableDate } from "../../shared/calendar-date";
import { Button } from "../../shared/ui/button";
import { useCompleteTask, useIsCompletingTask } from "./complete-task";
import { Loader } from "@mantine/core";
import { renderToReactElement } from '@tiptap/static-renderer/pm/react';
import StarterKit from '@tiptap/starter-kit';
import type { TaskModel } from "./types";
import { type TaskEditorValues } from "./task-form-schema";
import type { UpdateTaskInput } from "./api/types";
import { useHousehold } from "../household/household-context";
import { useUpdateTask } from "./update-task";
import { ApiError } from "../../shared/types";
import { useAside } from "../../shared/aside/aside-context";
import { TaskEditor } from "./task-editor";
import { TaskStatusRow } from "./task-status-row";
import { useIsReopening } from "./reopen-task";

export function TaskDetails() {
  const { asideState } = useAside();

  if (asideState.mode !== 'view-task' && asideState.mode !== 'edit-task') return null;

  return (
    <SelectedTaskDetails
      key={asideState.taskId}
      selectedTaskId={asideState.taskId}
    />
  );
}

type TaskEditSession = {
  householdId: string;
  originalTask: TaskModel;
};

type TaskPrimaryAction = {
  action: 'complete' | 'reopen',
  label: string,
  disabled: boolean,
  isPending: boolean,
  onClick: () => void,
  errorMessage: string | null
}

function SelectedTaskDetails({
  selectedTaskId
  }: { selectedTaskId: string }) {
  
  // Hooks
  const { householdId } = useHousehold();
  const taskQuery = useQuery(taskQueryOptions(householdId, selectedTaskId));
  const completion = useCompleteTask(householdId, selectedTaskId);
  const reopen = useCompleteTask(householdId, selectedTaskId);
  const { closeTask } = useAside();
  const isCompleting = useIsCompletingTask(householdId, selectedTaskId);
  const isReopening = useIsReopening(householdId, selectedTaskId);
  const selectedTask = taskQuery.data;
  const taskPrimaryAction = determineTaskPrimaryAction(isCompleting, isReopening);
  const [editSession, setEditSession] = useState<TaskEditSession | null>(null);

  const { asideState, editTask } = useAside();
  
  if (selectedTaskId === null) return null;

  function determineTaskPrimaryAction(isCompleting: boolean, isReopening: boolean): TaskPrimaryAction | null {
    if (!['open', 'completed'].includes(selectedTask?.status || '')) return null;

    return {
      action: selectedTask?.status === 'open' ? 'complete' : 'reopen',
      label: selectedTask?.status === 'open' ? 'Mark complete' : 'Reopen',
      disabled: selectedTask?.status === 'open'
        ? !selectedTask?.capabilities.canComplete
        : !selectedTask?.capabilities.canUndoComplete,
      isPending: selectedTask?.status === 'open' ? isCompleting : isReopening,
      onClick: selectedTask?.status === 'open' ? handleCompleteTask : handleReopenTask,
      errorMessage: completion.isError
        ? 'Error completing the task. Please try again.'
        : reopen.isError
          ? 'Error reopening the task. Please try again.'
          : null
    }
  }

  function handleCompleteTask() {
    if (!selectedTask) return;

    completion.mutate({
      taskTitle: selectedTask.title,
      expectedVersion: selectedTask.version
    });
  }

  function handleReopenTask() {
    if (!selectedTask) return;

    reopen.mutate({
      taskTitle: selectedTask.title,
      expectedVersion: selectedTask.version
    })
  }

  function handleBeginEdit() {
    if (!selectedTask) return;

    setEditSession({
      householdId,
      originalTask: structuredClone(selectedTask),
    });

    editTask(selectedTask.taskId);
  }

  return (
    asideState.mode === 'edit-task' && editSession !== null
    ? <EditTaskDetailsComponent
        selectedTask={ editSession.originalTask }
      />
    : <ViewTaskDetailsComponent
        selectedTask={ selectedTask }
        taskPrimaryAction={ taskPrimaryAction }
        onClose={ () => { closeTask(); } }
        onComplete={ handleCompleteTask }
        onEdit={ handleBeginEdit }
     />
  );
}

type ViewTaskDetailsComponentProps = {
  selectedTask: TaskModel | undefined,
  taskPrimaryAction: TaskPrimaryAction | null,
  onClose: () => void,
  onComplete: () => void,
  onEdit: () => void
}

function ViewTaskDetailsComponent({
  selectedTask,
  taskPrimaryAction,
  onClose,
  onEdit
}: ViewTaskDetailsComponentProps) {
  return (
    <section aria-label="Selected task" className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-(--color-surface) text-left text-(--color-text-secondary)">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-(--color-border-default) px-6 py-2">
        <span className="text-xs text-(--color-text-muted)">Task details</span>
        <button
          type="button"
          onClick={ onClose }
          aria-label="Close task details"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-(--color-text-secondary) hover:bg-(--color-surface-hover) hover:text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)"
        >
          <X size={20} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>

      <header className="max-h-[40%] shrink-0 overflow-y-auto border-b border-(--color-border-default) bg-(--color-selected) px-6 py-5">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold text-(--color-action-primary)">
          <ClipboardList size={15} aria-hidden="true" />
          <span>Viewing task</span>
        </div>
        <h2 className="m-0! font-(family-name:--sans)! text-2xl! leading-snug! font-bold! tracking-[-0.01em] text-(--color-text-primary) wrap-anywhere">
          {selectedTask?.title ?? 'Task details'}
        </h2>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6">
        <div className="pb-4 border-b border-(color:--color-border-default)">
          { taskPrimaryAction && (
            <>
              <Button
                className="text-sm!"
                disabled={ taskPrimaryAction.disabled }
                onClick={ taskPrimaryAction.onClick }
                aria-busy={ taskPrimaryAction.isPending }
              >
                <span className="relative inline-flex items-center justify-center">
                  <span className={taskPrimaryAction.isPending ? "opacity-0" : ""}>
                    Mark complete
                  </span>

                  {taskPrimaryAction.isPending && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <Loader
                        aria-hidden="true"
                        color="currentColor"
                        type="dots"
                        size={24}
                        h={12}
                      />
                    </span>
                  )}
                </span>
              </Button>
              <Button className="text-sm! ml-3" variant="secondary" onClick={ onEdit }>Edit task</Button>
              {
                taskPrimaryAction.errorMessage && (
                  <p
                    role="alert"
                    className="mt-3 mb-0 text-sm text-(--color-status-danger)"
                  >
                    { taskPrimaryAction.errorMessage }
                  </p>
                )
              }
            </>
          )}
        </div>
        {selectedTask && <TaskStatusRow task={selectedTask} />}
        <dl className="mt-4 m-0 pb-4 grid grid-cols-2 gap-x-5 gap-y-5 text-sm">
          <div className="min-w-0">
            <dt className="mb-1.5 text-xs text-(--color-text-muted)">Assigned to</dt>
            <dd className="m-0 flex min-h-7 items-center gap-2 text-(--color-text-primary)">
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-(--color-selected) text-(--color-action-primary)">
                <UserRound size={15} aria-hidden="true" />
              </span>
              <span className="wrap-anywhere">{ selectedTask?.assignee?.displayName || 'Unassigned' }</span>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="mb-1.5 text-xs text-(--color-text-muted)">Project</dt>
            <dd className="m-0 flex min-h-7 items-center text-(--color-text-primary) wrap-anywhere">{ selectedTask?.project?.title || '—' }</dd>
          </div>
          <div className="min-w-0">
            <dt className="mb-1.5 text-xs text-(--color-text-muted)">Planned for</dt>
            <dd className="m-0 text-(--color-text-primary)">{ selectedTask?.scheduledDate ? formatFullReadableDate(selectedTask?.scheduledDate) : '—' }</dd>
          </div>
          <div className="min-w-0">
            <dt className="mb-1.5 text-xs text-(--color-text-muted)">Due by</dt>
            <dd className="m-0 text-(--color-text-primary)">{ selectedTask?.dueDate ? formatFullReadableDate(selectedTask?.dueDate) : '—' }</dd>
          </div>
        </dl>
        {
          selectedTask?.instructions
          ? (
              <div className="pt-4 text-sm border-t border-(color:--color-border-default)">
                <h3 className="m-0! font-(family-name:--sans)! text-xl! leading-snug! font-bold! tracking-[-0.01em] text-(--color-text-primary) wrap-anywhere">What needs doing</h3>
                <div className="mt-3">
                  {
                    renderToReactElement({
                      extensions: [StarterKit],
                      content: structuredClone(selectedTask?.instructions),
                    })
                  }
                </div>
              </div>
            )
          : null
        }
      </div>
    </section>
  );
}

// Temporary
// const memberOptions = [
//   { householdMemberId: 'member-alex', displayName: 'Alex' },
//   { householdMemberId: 'member-jordan', displayName: 'Jordan' },
// ];

// const projectOptions = [
//   {
//     projectId: 'project-update-kitchen-lighting',
//     title: 'Update kitchen lighting',
//   },
//   {
//     projectId: 'project-finish-home-office',
//     title: 'Finish home office',
//   },
// ];

function EditTaskDetailsComponent({ selectedTask }: { selectedTask: TaskModel }) {
  const [saveError, setSaveError] = useState<string | null>(null);
  const { householdId } = useHousehold();
  // const [editSession, setEditSession] = useState<TaskEditSession | null>(null);
  const update = useUpdateTask();
  const { viewTask, closeTask, completeEdit } = useAside();
  const initialValues = {
    title: selectedTask?.title ?? '',
    assigneeId: selectedTask?.assignee?.householdMemberId ?? '',
    projectId: selectedTask?.project?.projectId ?? '',
    scheduledDate: selectedTask?.scheduledDate ?? '',
    dueDate: selectedTask?.dueDate ?? '',
    instructions: selectedTask?.instructions ?? null
  };

  async function onSubmit(values: TaskEditorValues) {
    if (!selectedTask) return;
    setSaveError(null);

    const input: UpdateTaskInput = {
      taskId: selectedTask.taskId,
      expectedVersion: selectedTask.version,
      title: values.title,
      assigneeId: values.assigneeId === '' ? null : values.assigneeId,
      projectId: values.projectId === '' ? null : values.projectId,
      scheduledDate:
        values.scheduledDate === '' ? null : values.scheduledDate,
      dueDate: values.dueDate === '' ? null : values.dueDate,
      instructions: values.instructions,
    };

    try {
      await update.mutateAsync({
        householdId,
        input,
        originalTask: selectedTask
      });

      completeEdit(selectedTask.taskId);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setSaveError("This task changed while you were editing. Your changes haven't been saved. Copy anything you want to keep, then refresh to load the latest version.");
      } else {
        setSaveError("Couldn't save your changes. Try again.");
      }
    }
  }

  return (
    <TaskEditor
      mode="edit"
      initialValues={initialValues}
      onCancel={ () => viewTask(selectedTask.taskId) }
      onClose={ () => closeTask() }
      onSubmit={onSubmit}
      errorMessage={saveError}
    />
        // <form
        //   noValidate
        //   onSubmit={handleSubmit(onValidSubmit)}
        //   aria-labelledby="edit-task-heading"
        //   aria-busy={isSubmitting}
        //   className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-(--color-surface) text-left text-(--color-text-secondary) relative isolate"
        // >
        //   {isSubmitting && (
        //     <div className="absolute inset-0 z-10 flex items-center justify-center backdrop-blur-xs">
        //       <div role="status" className="flex flex-col items-center gap-2">
        //         <Loader aria-hidden="true" type="dots" />
        //         <span className="text-sm">Saving changes…</span>
        //       </div>
        //     </div>
        //   )}
        //   <div className="flex shrink-0 items-center justify-between gap-3 border-b border-(--color-border-default) px-6 py-2">
        //     <span className="text-xs text-(--color-text-muted)">Task details</span>
        //     <button
        //       type="button"
        //       disabled={isSubmitting}
        //       onClick={onClose}
        //       aria-label="Close task details"
        //       className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-(--color-text-secondary) hover:bg-(--color-surface-hover) hover:text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)"
        //     >
        //       <X size={20} strokeWidth={1.7} aria-hidden="true" />
        //     </button>

        //   </div>

        //   <header className="shrink-0 border-b border-(--color-border-default) bg-(--color-selected) px-6 py-5">
        //     <h2 id="edit-task-heading" className="m-0! font-(family-name:--sans)! text-2xl! leading-snug! font-bold! tracking-[-0.01em] text-(--color-text-primary)">
        //       Edit task
        //     </h2>
        //     <p className="mb-0 mt-2 text-sm leading-relaxed">Keep the details clear for whoever takes this on.</p>
        //   </header>

        //   <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6">
        //     {/* Presentation scaffold: enable fields when draft state is connected. */}
        //     <fieldset disabled={isSubmitting} className="m-0 min-w-0 border-0 p-0">
        //       <legend className="sr-only">Task details</legend>
        //       <label htmlFor="edit-task-title" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Task name</label>
        //       <input
        //         id="edit-task-title"
        //         type="text"
        //         {...register('title')}
        //         aria-invalid={Boolean(errors.title)}
        //         aria-describedby={errors.title ? 'edit-task-title-error' : undefined}
        //         className="min-h-11 w-full rounded-lg border border-(--color-border-default) bg-(--color-surface) px-3 py-2.5 text-base text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
        //       />
        //       {errors.title && (
        //         <p
        //           id="edit-task-title-error"
        //           role="alert"
        //           className="mt-1 text-sm text-(--color-status-danger)"
        //         >
        //           {errors.title.message}
        //         </p>
        //       )}

        //       <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
        //         <div className="min-w-0">
        //           <label htmlFor="edit-task-assignee" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Assigned to</label>
        //           <select
        //             id="edit-task-assignee"
        //             {...register('assigneeId')}
        //             aria-invalid={Boolean(errors.assigneeId)}
        //             aria-describedby={errors.assigneeId ? 'edit-task-assignee-error' : undefined}
        //             className="min-h-11 w-full min-w-0 rounded-lg border border-(--color-border-default) bg-(--color-surface) px-3 py-2.5 text-sm text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
        //           >
        //             {
        //               householdMemberOptions?.map((member) => (
        //                 <option key={member.householdMemberId} value={member.householdMemberId}>{member.displayName}</option>
        //               ))
        //             }
        //             <option value="">Unassigned</option>
        //           </select>
        //           {errors.assigneeId && (
        //             <p
        //               id="edit-task-assignee-error"
        //               role="alert"
        //               className="mt-1 text-sm text-(--color-status-danger)"
        //             >
        //               {errors.assigneeId.message}
        //             </p>
        //           )}
        //         </div>
        //         <div className="min-w-0">
        //           <label htmlFor="edit-task-project" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Project</label>
        //           <select
        //             id="edit-task-project"
        //             {...register('projectId')}
        //             aria-invalid={Boolean(errors.projectId)}
        //             aria-describedby={errors.projectId ? 'edit-task-project-error' : undefined}
        //             className="min-h-11 w-full min-w-0 rounded-lg border border-(--color-border-default) bg-(--color-surface) px-3 py-2.5 text-sm text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
        //           >
        //             {
        //               projectOptions?.map((project) => (
        //                 <option key={project.projectId} value={project.projectId}>{project.title}</option>
        //               ))
        //             }
        //             <option value="">No project</option>
        //           </select>
        //           {errors.projectId && (
        //             <p
        //               id="edit-task-project-error"
        //               role="alert"
        //               className="mt-1 text-sm text-(--color-status-danger)"
        //             >
        //               {errors.projectId.message}
        //             </p>
        //           )}
        //         </div>
        //         <div className="min-w-0">
        //           <label htmlFor="edit-task-planned" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Planned for</label>
        //           <input
        //             id="edit-task-planned"
        //             type="date"
        //             {...register('scheduledDate')}
        //             aria-invalid={Boolean(errors.scheduledDate)}
        //             aria-describedby={errors.scheduledDate ? 'edit-task-scheduled-date-error' : undefined}
        //             className="min-h-11 w-full min-w-0 rounded-lg border border-(--color-border-default) bg-(--color-surface) px-2 py-2.5 text-sm text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
        //           />
        //           {errors.scheduledDate && (
        //             <p
        //               id="edit-task-scheduled-date-error"
        //               role="alert"
        //               className="mt-1 text-sm text-(--color-status-danger)"
        //             >
        //               {errors.scheduledDate.message}
        //             </p>
        //           )}
        //         </div>
        //         <div className="min-w-0">
        //           <label htmlFor="edit-task-due" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Due by</label>
        //           <input
        //             id="edit-task-due"
        //             type="date"
        //             {...register('dueDate')}
        //             aria-invalid={Boolean(errors.dueDate)}
        //             aria-describedby={errors.dueDate ? 'edit-task-due-date-error' : undefined}
        //             className="min-h-11 w-full min-w-0 rounded-lg border border-(--color-border-default) bg-(--color-surface) px-2 py-2.5 text-sm text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
        //           />
        //           {errors.dueDate && (
        //             <p
        //               id="edit-task-due-date-error"
        //               role="alert"
        //               className="mt-1 text-sm text-(--color-status-danger)"
        //             >
        //               {errors.dueDate.message}
        //             </p>
        //           )}
        //         </div>
        //       </div>
        //     </fieldset>

        //     <section aria-labelledby="edit-task-instructions" className="mt-7 border-t border-(--color-border-default) pt-6">
        //       <h3 id="edit-task-instructions" className="m-0! font-(family-name:--sans)! text-base! font-bold! text-(--color-text-primary)">What needs doing</h3>
        //       <p className="mb-3 mt-1.5 text-sm leading-relaxed">Add helpful details or a short list of steps.</p>
        //       {/* Replace this preview and toolbar with RichTextEditor when wiring the draft. */}
        //       <RichTextEditor editor={editor}>
        //         <fieldset
        //           disabled={isSubmitting}
        //           className="m-0 min-w-0 border-0 p-0"
        //         >
        //           <RichTextEditor.Toolbar>
        //             <RichTextEditor.ControlsGroup>
        //               <RichTextEditor.Bold />
        //               <RichTextEditor.BulletList />
        //               <RichTextEditor.OrderedList />
        //             </RichTextEditor.ControlsGroup>

        //             <RichTextEditor.ControlsGroup>
        //               <RichTextEditor.Undo />
        //               <RichTextEditor.Redo />
        //             </RichTextEditor.ControlsGroup>
        //           </RichTextEditor.Toolbar>
        //         </fieldset>

        //         <RichTextEditor.Content className="rich-text" />
        //       </RichTextEditor>
        //     </section>
        //   </div>

        //   <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-(--color-border-default) bg-(--color-surface) px-6 py-4">
        //     <Button type="button" disabled={isSubmitting} variant="secondary" onClick={onView} className="min-h-11 text-sm!">Cancel</Button>
        //     {/* Save stays disabled until the update operation is implemented. */}
        //     <Button type="submit" disabled={isSubmitting} className="min-h-11 text-sm!">Save changes</Button>
        //     {saveError && <p role="alert">{saveError}</p>}
        //   </footer>
        // </form>
  );
}
