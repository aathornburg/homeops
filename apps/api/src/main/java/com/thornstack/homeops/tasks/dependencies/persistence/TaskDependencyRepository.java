package com.thornstack.homeops.tasks.dependencies.persistence;

import com.thornstack.homeops.tasks.persistence.TaskDependencyId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskDependencyRepository extends JpaRepository<TaskDependencyEntity, TaskDependencyId> {
}
