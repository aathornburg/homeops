import { createFileRoute } from '@tanstack/react-router';
import { ProjectDetailsPage } from '../../features/projects/project-details-page';
import { projectDetailsQueryOptions } from '../../features/projects/project-queries';
import { projectTasksQueryOptions } from '../../features/tasks/task-queries';
import { useHousehold } from '../../features/household/household-context';
import { useQuery } from '@tanstack/react-query';
import { Loader } from 'lucide-react';
import type { CalendarDate } from '../../shared/types';
import dayjs from 'dayjs';
import { prepareProjectPresentation } from '../../features/projects/project-presenter';
import { parseCalendarDate } from '../../shared/calendar-date';
import { useAside } from '../../shared/aside/aside-context';

export const Route = createFileRoute('/_postAuth/projects_/$projectId')({
  beforeLoad: () => ({
    referenceDate: getReferenceDate(),
  }),
  component: ProjectDetailComponent,
});

function getReferenceDate(): CalendarDate {
  return parseCalendarDate(dayjs().format('YYYY-MM-DD'));
}
function ProjectDetailComponent() {
  const { referenceDate } = Route.useRouteContext();
  const { projectId } = Route.useParams();
  const { householdId } = useHousehold();
  const { asideState, viewTask } = useAside();
  const projectDetailsQuery = useQuery(projectDetailsQueryOptions(householdId, projectId));
  const tasksQuery = useQuery(projectTasksQueryOptions(householdId, projectId));
  
  const projectDetails = projectDetailsQuery.data;

  if (projectDetailsQuery.isPending || tasksQuery.isLoading) {
    return <Loader></Loader>
  }

  if (projectDetailsQuery.isError || tasksQuery.isError) {
    return <div>Boo!</div>
  }

  const projectTaskModel = prepareProjectPresentation(tasksQuery.data || [], referenceDate);

  return (
    <ProjectDetailsPage
      title={ projectDetails?.title ?? '' }
      readyTasks={ projectTaskModel.readyTasks }
      waitingTasks={ projectTaskModel.waitingTasks }
      completedTasks={ projectTaskModel.completedTasks }
      onOpenTask={ viewTask }
    />
  );
}
