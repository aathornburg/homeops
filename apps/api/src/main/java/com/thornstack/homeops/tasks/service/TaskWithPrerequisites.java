package com.thornstack.homeops.tasks.service;

import com.thornstack.homeops.tasks.api.TaskPrerequisiteResponse;
import com.thornstack.homeops.tasks.api.TaskStatus;
import com.thornstack.homeops.tasks.persistence.TaskEntity;

import java.util.List;

public record TaskWithPrerequisites(
        TaskEntity task,
        List<TaskPrerequisiteResponse> prerequisites
) {
    public boolean canComplete() {
        return task.canComplete()
                && prerequisites.stream().allMatch(TaskPrerequisiteResponse::isCompleted);
    }

    public boolean canUndoComplete() {
        return task.getStatus() == TaskStatus.COMPLETED
                && task.getCompletedAt() != null
                && task.getArchivedAt() == null
                && prerequisites.stream().allMatch(TaskPrerequisiteResponse::isCompleted);
    }
}
