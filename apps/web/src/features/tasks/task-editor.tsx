import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../../shared/ui/button";
import { RichTextEditor } from "@mantine/tiptap";
import { useQuery } from "@tanstack/react-query";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Loader, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useUnsavedChanges } from "../../shared/unsaved-changes/unsaved-changes-context";
import { useHousehold } from "../household/household-context";
import { householdMembersQueryOptions } from "../household/household-queries";
import { projectQueryOptions } from "../projects/project-queries";
import { TaskEditorOptionsState } from "./task-editor-options-state";
import { createTaskFormSchema, type TaskEditorValues, type TaskFormValues } from "./task-form-schema";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";

export type TaskEditorProps = {
  mode: "add" | "edit";
  initialValues: TaskEditorValues;
  onSubmit: (values: TaskEditorValues) => Promise<void>;
  onCancel: () => void;
  onClose: () => void;
  errorMessage: string | null;
};

export function TaskEditor({
  mode,
  initialValues,
  onSubmit,
  onCancel,
  onClose,
  errorMessage
}: TaskEditorProps) {
  const [isRetryingOptions, setIsRetryingOptions] = useState(false);

  const { householdId } = useHousehold();
  const { reportEditingState } = useUnsavedChanges();
  const householdMembersQuery = useQuery(householdMembersQueryOptions(householdId));
  const projectsQuery = useQuery(projectQueryOptions(householdId));

  const initialInstructionsDoc = useRef<ProseMirrorNode | null>(null);
  const [instructionsDirty, setInstructionsDirty] = useState(false);

  const householdMemberOptions = householdMembersQuery.data;
  const projectOptions = projectsQuery.data;
  const { instructions, ...formDefaults } = initialValues;

  const taskFormSchema = createTaskFormSchema(
    householdMemberOptions?.map((member) => member.householdMemberId) || [],
    projectOptions?.map((project) => project.projectId) || []
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: formDefaults,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  useEffect(() => {
    reportEditingState({
      hasUnsavedChanges: isDirty || instructionsDirty,
      isSaving: isSubmitting,
    });
  }, [isDirty, instructionsDirty, isSubmitting, reportEditingState]);

  // For when the component unmounts; reset the state of the unsaved changes provider
  useEffect(() => {
    return () => {
      reportEditingState({
        hasUnsavedChanges: false,
        isSaving: false,
      });
    };
  }, [reportEditingState]);

  const editor = useEditor({
    extensions: [StarterKit],
    content: instructions ?? '',
    shouldRerenderOnTransaction: true,
    onUpdate({ editor }) {
      const initialDoc = initialInstructionsDoc.current;
      if (initialDoc === null) return;

      setInstructionsDirty(!editor.state.doc.eq(initialDoc));
    },
  });

  useEffect(() => {
    initialInstructionsDoc.current = editor.state.doc;
  }, [ editor ])

  // Any time editor or isSubmitting changes, update if the editor is editable
  useEffect(() => {
    editor?.setEditable(!isSubmitting, false);
  }, [editor, isSubmitting]);

  // Cached options keep the form visible, even if a background refetch fails.
  const optionsMissing =
    householdMemberOptions === undefined || projectOptions === undefined;
  const optionsFailed =
    (householdMemberOptions === undefined && householdMembersQuery.isError) ||
    (projectOptions === undefined && projectsQuery.isError);

  async function retryOptions() {
    if (isRetryingOptions) return;

    setIsRetryingOptions(true);
    try {
      // Retry only missing lists; an already loaded list is still usable.
      await Promise.all([
        householdMemberOptions === undefined ? householdMembersQuery.refetch() : undefined,
        projectOptions === undefined ? projectsQuery.refetch() : undefined,
      ]);
    } finally {
      setIsRetryingOptions(false);
    }
  }

  // Keep this return below every hook so hook order is the same on every render.
  if (optionsMissing) {
    return (
      <TaskEditorOptionsState
        hasError={optionsFailed || isRetryingOptions}
        isRetrying={isRetryingOptions}
        onRetry={() => { void retryOptions(); }}
        onCancel={onCancel}
        onClose={onClose}
      />
    );
  }
  
  return (
    <form
      noValidate
      onSubmit={
        handleSubmit((values: TaskFormValues) => {
          return onSubmit({
            ...values,
            instructions: editor.isEmpty ? null : editor.getJSON()
          });
        })
      }
      aria-labelledby="edit-task-heading"
      aria-busy={isSubmitting}
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-(--color-surface) text-left text-(--color-text-secondary) relative isolate"
    >
      {isSubmitting && (
        <div className="absolute inset-0 z-10 flex items-center justify-center backdrop-blur-xs">
          <div role="status" className="flex flex-col items-center gap-2">
            <Loader aria-hidden="true" type="dots" />
            <span className="text-sm">
              { mode === 'add' ? 'Creating task…' : 'Saving changes…' }
            </span>
          </div>
        </div>
      )}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-(--color-border-default) px-6 py-2">
        <span className="text-xs text-(--color-text-muted)">Task details</span>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onClose}
          aria-label="Close task details"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-(--color-text-secondary) hover:bg-(--color-surface-hover) hover:text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)"
        >
          <X size={20} strokeWidth={1.7} aria-hidden="true" />
        </button>

      </div>

      <header className="shrink-0 border-b border-(--color-border-default) bg-(--color-selected) px-6 py-5">
        <h2 id="edit-task-heading" className="m-0! font-(family-name:--sans)! text-2xl! leading-snug! font-bold! tracking-[-0.01em] text-(--color-text-primary)">
          { mode === 'add' ? 'Add task' : 'Edit task' }
        </h2>
        <p className="mb-0 mt-2 text-sm leading-relaxed">Keep the details clear for whoever takes this on.</p>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6">
        {/* Presentation scaffold: enable fields when draft state is connected. */}
        <fieldset disabled={isSubmitting} className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">Task details</legend>
          <label htmlFor="edit-task-title" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Task name</label>
          <input
            id="edit-task-title"
            type="text"
            {...register('title')}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'edit-task-title-error' : undefined}
            className="min-h-11 w-full rounded-lg border border-(--color-border-default) bg-(--color-surface) px-3 py-2.5 text-base text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
          />
          {errors.title && (
            <p
              id="edit-task-title-error"
              role="alert"
              className="mt-1 text-sm text-(--color-status-danger)"
            >
              {errors.title.message}
            </p>
          )}

          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
            <div className="min-w-0">
              <label htmlFor="edit-task-assignee" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Assigned to</label>
              <select
                id="edit-task-assignee"
                {...register('assigneeId')}
                aria-invalid={Boolean(errors.assigneeId)}
                aria-describedby={errors.assigneeId ? 'edit-task-assignee-error' : undefined}
                className="min-h-11 w-full min-w-0 rounded-lg border border-(--color-border-default) bg-(--color-surface) px-3 py-2.5 text-sm text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
              >
                {
                  householdMemberOptions?.map((member) => (
                    <option key={member.householdMemberId} value={member.householdMemberId}>{member.displayName}</option>
                  ))
                }
                <option value="">Unassigned</option>
              </select>
              {errors.assigneeId && (
                <p
                  id="edit-task-assignee-error"
                  role="alert"
                  className="mt-1 text-sm text-(--color-status-danger)"
                >
                  {errors.assigneeId.message}
                </p>
              )}
            </div>
            <div className="min-w-0">
              <label htmlFor="edit-task-project" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Project</label>
              <select
                id="edit-task-project"
                {...register('projectId')}
                aria-invalid={Boolean(errors.projectId)}
                aria-describedby={errors.projectId ? 'edit-task-project-error' : undefined}
                className="min-h-11 w-full min-w-0 rounded-lg border border-(--color-border-default) bg-(--color-surface) px-3 py-2.5 text-sm text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
              >
                {
                  projectOptions?.map((project) => (
                    <option key={project.projectId} value={project.projectId}>{project.title}</option>
                  ))
                }
                <option value="">No project</option>
              </select>
              {errors.projectId && (
                <p
                  id="edit-task-project-error"
                  role="alert"
                  className="mt-1 text-sm text-(--color-status-danger)"
                >
                  {errors.projectId.message}
                </p>
              )}
            </div>
            <div className="min-w-0">
              <label htmlFor="edit-task-planned" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Planned for</label>
              <input
                id="edit-task-planned"
                type="date"
                {...register('scheduledDate')}
                aria-invalid={Boolean(errors.scheduledDate)}
                aria-describedby={errors.scheduledDate ? 'edit-task-scheduled-date-error' : undefined}
                className="min-h-11 w-full min-w-0 rounded-lg border border-(--color-border-default) bg-(--color-surface) px-2 py-2.5 text-sm text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
              />
              {errors.scheduledDate && (
                <p
                  id="edit-task-scheduled-date-error"
                  role="alert"
                  className="mt-1 text-sm text-(--color-status-danger)"
                >
                  {errors.scheduledDate.message}
                </p>
              )}
            </div>
            <div className="min-w-0">
              <label htmlFor="edit-task-due" className="mb-2 block text-sm font-bold text-(--color-text-primary)">Due by</label>
              <input
                id="edit-task-due"
                type="date"
                {...register('dueDate')}
                aria-invalid={Boolean(errors.dueDate)}
                aria-describedby={errors.dueDate ? 'edit-task-due-date-error' : undefined}
                className="min-h-11 w-full min-w-0 rounded-lg border border-(--color-border-default) bg-(--color-surface) px-2 py-2.5 text-sm text-(--color-text-primary) disabled:cursor-not-allowed disabled:opacity-100"
              />
              {errors.dueDate && (
                <p
                  id="edit-task-due-date-error"
                  role="alert"
                  className="mt-1 text-sm text-(--color-status-danger)"
                >
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        <section aria-labelledby="edit-task-instructions" className="mt-7 border-t border-(--color-border-default) pt-6">
          <h3 id="edit-task-instructions" className="m-0! font-(family-name:--sans)! text-base! font-bold! text-(--color-text-primary)">What needs doing</h3>
          <p className="mb-3 mt-1.5 text-sm leading-relaxed">Add helpful details or a short list of steps.</p>
          {/* Replace this preview and toolbar with RichTextEditor when wiring the draft. */}
          <RichTextEditor editor={editor}>
            <fieldset
              disabled={isSubmitting}
              className="m-0 min-w-0 border-0 p-0"
            >
              <RichTextEditor.Toolbar>
                <RichTextEditor.ControlsGroup>
                  <RichTextEditor.Bold />
                  <RichTextEditor.BulletList />
                  <RichTextEditor.OrderedList />
                </RichTextEditor.ControlsGroup>

                <RichTextEditor.ControlsGroup>
                  <RichTextEditor.Undo />
                  <RichTextEditor.Redo />
                </RichTextEditor.ControlsGroup>
              </RichTextEditor.Toolbar>
            </fieldset>

            <RichTextEditor.Content className="rich-text" />
          </RichTextEditor>
        </section>
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-(--color-border-default) bg-(--color-surface) px-6 py-4">
        <Button type="button" disabled={isSubmitting} variant="secondary" onClick={onCancel} className="min-h-11 text-sm!">Cancel</Button>
        {/* Save stays disabled until the update operation is implemented. */}
        <Button type="submit" disabled={isSubmitting} className="min-h-11 text-sm!">
          { mode === 'add' ? 'Create task' : 'Save changes' }
        </Button>
        {errorMessage && <p role="alert">{errorMessage}</p>}
      </footer>
    </form>
  )
}
