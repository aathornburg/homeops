package com.thornstack.homeops.tasks.persistence;

import com.thornstack.homeops.tasks.api.TaskPrerequisiteResponse;

public interface TaskWithPrerequisiteProjection {
    public TaskEntity getTask();
    public TaskPrerequisiteResponse getPrerequisite();
}
