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
    select t
    from TaskEntity t
    where t.householdId = :householdId
      and (:status is null or t.status = :status)
      and (
          :archived is null
          or (:archived = true and t.archivedAt is not null)
          or (:archived = false and t.archivedAt is null)
      )
    """)
    List<TaskEntity> findTasks(
            @Param("householdId") UUID householdId,
            @Param("status") TaskStatus status,
            @Param("archived") Boolean archived
    );
}