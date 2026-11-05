package com.thornstack.homeops.tasks.api;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record CompleteTaskRequest(
        @NotNull
        @PositiveOrZero
        Long expectedVersion
) {}
