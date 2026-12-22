import { createFileRoute } from '@tanstack/react-router';
import { ProjectDetailsPage } from '../../features/projects/project-details-page';
import { projectDetailsQueryOptions } from '../../features/projects/project-queries';
import { projectTasksQueryOptions } from '../../features/tasks/task-queries';
import { useHousehold } from '../../features/household/household-context';
import { useQuery } from '@tanstack/react-query';
import { Loader } from 'lucide-react';

export const Route = createFileRoute('/_postAuth/projects_/$projectId')({
  component: RouteComponent,
});

function RouteComponent() {
  const { projectId } = Route.useParams();
  const { householdId } = useHousehold();
  const projectDetailsQuery = useQuery(projectDetailsQueryOptions(householdId, projectId));
  const tasksQuery = useQuery(projectTasksQueryOptions(householdId, projectId));
  
  const projectDetails = projectDetailsQuery.data;

  if (projectDetailsQuery.isPending || tasksQuery.isLoading) {
    return <Loader></Loader>
  }

  if (projectDetailsQuery.isError || tasksQuery.isError) {
    return <div>Boo!</div>
  }

  const projectsModel = prepareProjectPresentation(tasksQuery.data);

  return (
    <ProjectDetailsPage
      title={ projectDetails?.title ?? '' }
      readyTasks={projectsModel.readyTasks}
      waitingTasks={projectsModel.waitingTasks}
      featuredTaskId="order-vanity"
    />
  );
}
