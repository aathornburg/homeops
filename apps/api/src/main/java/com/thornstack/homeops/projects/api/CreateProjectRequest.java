package com.thornstack.homeops.projects.api;

import jakarta.validation.constraints.NotBlank;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public record CreateProjectRequest (
    @NotBlank(message = "Enter a project name.")
    String title,
    List<UUID> selectedTaskIds,
    Map<UUID, List<UUID>> dependencies
) {
    public CreateProjectRequest {
        if (selectedTaskIds == null) {
            selectedTaskIds = List.of();
        }

        if (dependencies == null) {
            dependencies = Map.of();
        }
    }
}
