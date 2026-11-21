package com.thornstack.homeops.projects.api;

import jakarta.validation.constraints.NotBlank;

public record CreateProjectRequest (
    @NotBlank(message = "Enter a project name.")
    String title
) {}
