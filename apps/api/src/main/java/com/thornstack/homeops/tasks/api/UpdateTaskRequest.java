package com.thornstack.homeops.tasks.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import tools.jackson.databind.JsonNode;

import java.time.LocalDate;
import java.util.UUID;

public record UpdateTaskRequest(
        @NotBlank(message = "Enter a task name.")
        String title,

        @NotNull(message = "Provide the expected version.")
        @PositiveOrZero
        Long expectedVersion,

        UUID assigneeId,
        UUID projectId,
        LocalDate scheduledDate,
        LocalDate dueDate,
        JsonNode instructions
) {}