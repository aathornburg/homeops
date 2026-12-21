import { zodResolver } from '@hookform/resolvers/zod';
import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, FolderCheck } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { useHousehold } from '../../features/household/household-context';
import { createProjectFormSchema, type ProjectFormValues } from '../../features/projects/project-form-schema';
import { Button } from '../../shared/ui/button';
import { LinkButton } from '../../shared/ui/linkButton';
import { ProjectTaskChecklist } from '../../features/projects/project-task-checklist';
import { useState } from 'react';
import type { CreateProjectInput } from '../../features/projects/api/types';
import { useCreateProject } from '../../features/projects/create-project';

export const Route = createFileRoute('/_postAuth/projects_/new')({
  component: NewProjectRoute,
});

const inputClassName = 'w-full rounded-lg border bg-(--color-surface) py-2.5 text-(--color-text-primary) placeholder:text-(--color-text-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus-ring)';

function NewProjectRoute() {
  const { householdId } = useHousehold();

  return <NewProjectForm key={householdId} />;
}

function NewProjectForm() {
  const [saveError, setSaveError] = useState<string | null>(null);

  const navigate = Route.useNavigate();
  const create = useCreateProject();
  const { householdId } = useHousehold();

  async function onSubmit(values: ProjectFormValues) {
    setSaveError(null);

    const input: CreateProjectInput = {
      title: values.title,
      selectedTaskIds: values.taskPlan.selectedTaskIds,
      dependencies: Object.fromEntries(values.taskPlan.dependencies)
    };

    try {
      await create.mutateAsync({
        householdId,
        input
      });

      await navigate({ to: '/projects' });
    } catch (error) {
      setSaveError('There was an error saving the project. Please try again');
    }
  }
  const {
    control,
    register,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(createProjectFormSchema()),
    defaultValues: {
      title: '',
      taskPlan: {
        selectedTaskIds: [],
        dependencies: new Map<string, string[]>()
      }
    },
  });

  return (
    <div className="px-2 py-4 text-left md:px-8 md:py-10">
      <div className="mx-auto w-full min-w-0 max-w-4xl">
        <header>
          <Link to="/projects" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-(--color-text-secondary) hover:text-(--color-text-primary) hover:underline">
            <ArrowLeft size={18} aria-hidden="true" />
            All projects
          </Link>
          <div className="mt-3 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="m-0! text-3xl md:text-5xl">New project</h1>
              <p className="mt-2 text-(--color-text-secondary)">Bring related household tasks together.</p>
            </div>
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-(--color-selected) text-(--color-on-selected) md:size-16" aria-hidden="true">
              <FolderCheck className="size-6 md:size-8" strokeWidth={1.5} />
            </div>
          </div>
        </header>

        <form
          noValidate
          className="mt-8"
          onSubmit={
            handleSubmit((values: ProjectFormValues) => {
              return onSubmit(values);
            })
          }
        >
          <div>
            <label htmlFor="project-name" className="mb-2 block text-xl font-bold text-(--color-text-primary)">Project name</label>
            <input
              id="project-name"
              {...register('title')}
              className={`${inputClassName} min-h-14 border-(--color-border-strong) px-3 text-xl`}
              placeholder="e.g. Bathroom refresh"
              required
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'project-name-error project-name-hint' : 'project-name-hint'}
            />
            <p id="project-name-hint" className="mt-2 text-sm text-(--color-text-secondary)">
              Give the work a name your household will recognize.
            </p>
            {errors.title && (
              <p id="project-name-error" role="alert" className="mt-1 text-sm text-(--color-status-danger)">{errors.title.message}</p>
            )}
          </div>

          {saveError && (
            <p role="alert" className="mt-4 text-sm text-(--color-status-danger)">
              {saveError}
            </p>
          )}

          <Controller
            name="taskPlan"
            control={control}
            render={({ field }) => (
              <ProjectTaskChecklist
                value={ field.value }
                onChange={ field.onChange }
                getLatestTaskPlan={ () => getValues('taskPlan') }
                projectActions={(  
                  <>
                    <LinkButton to="/projects" variant="secondary" className="min-h-11 text-center">Cancel</LinkButton>
                    <Button type="submit" className="min-h-11">Create project</Button>
                  </>
                )}
              />
            )}
          >
          </Controller>
        </form>
      </div>
    </div>
  );
}
