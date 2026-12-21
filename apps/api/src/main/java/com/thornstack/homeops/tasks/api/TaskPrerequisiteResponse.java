package com.thornstack.homeops.tasks.api;

import java.util.UUID;

public record TaskPrerequisiteResponse(
    UUID taskId,
    String title,
    boolean isCompleted
) {
    public TaskPrerequisiteResponse(UUID taskId, String title, boolean isCompleted) {
        this.taskId = taskId;
        this.title = title;
        this.isCompleted = isCompleted;
    }
}
