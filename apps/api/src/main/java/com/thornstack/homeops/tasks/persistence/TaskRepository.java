package com.thornstack.homeops.tasks.persistence;

import com.thornstack.homeops.tasks.api.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TaskRepository extends JpaRepository<TaskEntity, UUID> {

    Optional<TaskEntity> findByTaskIdAndHouseholdId(
        UUID taskId,
        UUID householdId
    );

    List<TaskEntity> findByHouseholdIdAndStatusAndArchivedAtIsNull(
        UUID householdId,
        TaskStatus status
    );

    @Query("""
    select
        t as task,
        new com.thornstack.homeops.tasks.api.TaskPrerequisiteResponse(
            p.taskId,
            p.title,
            case
                when p.status = com.thornstack.homeops.tasks.api.TaskStatus.COMPLETED then true
                else false
            end
        ) as prerequisite
    from TaskEntity t
        left join TaskDependencyEntity td
            on td.id.dependentTaskId = t.taskId
        left join TaskEntity p
            on p.taskId = td.id.prerequisiteTaskId
    where t.householdId = :householdId
        and t.taskId = :taskId
    """)
    List<TaskWithPrerequisiteProjection> findTask(
            @Param("householdId") UUID householdId,
            @Param("taskId") UUID taskId
    );

    @Query("""
    select
        t as task,
        new com.thornstack.homeops.tasks.api.TaskPrerequisiteResponse(
            p.taskId,
            p.title,
            case
                when p.status = com.thornstack.homeops.tasks.api.TaskStatus.COMPLETED then true
                else false
            end
        ) as prerequisite
    from TaskEntity t
        left join TaskDependencyEntity td
            on td.id.dependentTaskId = t.taskId
        left join TaskEntity p
            on p.taskId = td.id.prerequisiteTaskId
    where t.householdId = :householdId
      and (:status is null or t.status = :status)
      and (
          :archived is null
          or (:archived = true and t.archivedAt is not null)
          or (:archived = false and t.archivedAt is null)
      )
      and (
          :projectId is null
          or (:projectId = t.projectId)
      )
    """)
    List<TaskWithPrerequisiteProjection> findTasks(
            @Param("householdId") UUID householdId,
            @Param("status") TaskStatus status,
            @Param("archived") Boolean archived,
            @Param("projectId") UUID projectId
    );
}