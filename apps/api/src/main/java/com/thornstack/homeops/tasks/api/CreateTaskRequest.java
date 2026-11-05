package com.thornstack.homeops.tasks.api;

import jakarta.validation.constraints.NotBlank;
import tools.jackson.databind.JsonNode;

import java.time.LocalDate;
import java.util.UUID;

public record CreateTaskRequest (
    @NotBlank(message = "Enter a task name.")
    String title,

    UUID assigneeId,
    UUID projectId,
    LocalDate scheduledDate,
    LocalDate dueDate,
    JsonNode instructions
) {}
