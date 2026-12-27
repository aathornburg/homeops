import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Folder, Plus } from 'lucide-react';
import { useHousehold } from '../../features/household/household-context';
import { projectQueryOptions } from '../../features/projects/project-queries';
import { Button } from '../../shared/ui/button';
import { LinkButton } from '../../shared/ui/linkButton';

export const Route = createFileRoute('/_postAuth/projects')({
  component: RouteComponent,
});

function RouteComponent() {
  const { householdId } = useHousehold();
  const projects = useQuery(projectQueryOptions(householdId));

  return (
    <main className="p-2 md:p-10">
      <div className="@container mx-auto max-w-[1600px]">
        <header className="flex flex-col items-start gap-4 border-b border-(--color-border-default) pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-left">
            <h1 className="m-0! text-3xl md:text-5xl">Projects</h1>
            <p className="mt-2 text-(--color-text-secondary)">Plan work that belongs together.</p>
          </div>
          <LinkButton to="/projects/new" className="w-full shrink-0 whitespace-nowrap text-center sm:w-auto">
            <span className="flex items-center justify-center gap-2">
              <Plus size={20} className="shrink-0" aria-hidden="true" />
              New project
            </span>
          </LinkButton>
        </header>

        <div className="mt-6">
          {projects.isPending ? (
            <p role="status" className="text-(--color-text-muted)">Loading projects…</p>
          ) : projects.isError ? (
            <div className="rounded-xl border border-(--color-border-default) bg-(--color-background-panel) p-5">
              <p role="alert" className="mb-3">We couldn’t load your projects.</p>
              <Button type="button" variant="secondary" onClick={() => void projects.refetch()} disabled={projects.isFetching}>
                {projects.isFetching ? 'Trying again…' : 'Try again'}
              </Button>
            </div>
          ) : projects.data.length === 0 ? (
            <section className="rounded-xl border border-(--color-border-default) bg-(--color-background-panel) p-5 sm:p-7">
              <Folder size={24} aria-hidden="true" className="mb-3 text-(--color-text-muted)" />
              <h2 className="m-0! text-xl">No projects yet</h2>
              <p className="mt-2 text-(--color-text-secondary)">Start a project for work you want to keep together, like a bathroom refresh.</p>
            </section>
          ) : (
            <ul aria-label="Household projects" className="m-0 grid list-none grid-cols-1 gap-4 p-0 @min-[32rem]:grid-cols-2 @min-[49rem]:grid-cols-3">
              {projects.data.map((project) => (
                <Link to={`/projects/$projectId`} params={{ "projectId": project.projectId }} key={project.projectId} className="min-h-32 min-w-0 rounded-xl border border-(--color-border-default) bg-(--color-background-panel) p-5">
                  <li>
                      <span className="mb-4 inline-flex size-10 items-center justify-center rounded-lg bg-(--color-surface-raised) text-(--color-text-secondary)">
                        <Folder size={20} aria-hidden="true" />
                      </span>
                      <h2 className="m-0! font-(family-name:--sans)! text-lg! font-bold! wrap-anywhere">{project.title}</h2>
                  </li>
                </Link>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
