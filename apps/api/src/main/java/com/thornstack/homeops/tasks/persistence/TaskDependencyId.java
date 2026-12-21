package com.thornstack.homeops.tasks.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.util.UUID;

@Embeddable
public record TaskDependencyId(
        @Column(name = "prerequisite_task_id") UUID prerequisiteTaskId,
        @Column(name = "dependent_task_id") UUID dependentTaskId
) {}