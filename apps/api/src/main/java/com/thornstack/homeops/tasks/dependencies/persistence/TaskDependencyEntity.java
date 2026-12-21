package com.thornstack.homeops.tasks.dependencies.persistence;

import com.thornstack.homeops.tasks.persistence.TaskDependencyId;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "task_dependency", schema = "homeops")
public class TaskDependencyEntity {

    @EmbeddedId
    private TaskDependencyId id;

    protected TaskDependencyEntity() {
    }

    public TaskDependencyEntity(TaskDependencyId id) {
        this.id = id;
    }

    public TaskDependencyId getId() {
        return id;
    }
}
