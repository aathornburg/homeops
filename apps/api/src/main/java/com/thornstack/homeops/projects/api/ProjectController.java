package com.thornstack.homeops.projects.api;

import com.thornstack.homeops.projects.service.ProjectService;
import com.thornstack.homeops.tasks.api.TaskResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/households/{householdId}/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping()
    public List<ProjectResponse> getProjects(
            @PathVariable UUID householdId
    ) {
        return projectService.getProjects(householdId);
    }

    @PostMapping()
    public ProjectResponse createProject(
            @PathVariable UUID householdId,
            @Valid @RequestBody CreateProjectRequest createProjectRequest
    ) {
        return projectService.createProject(householdId, createProjectRequest);
    }

    @GetMapping("/{projectId}")
    public ProjectResponse getProject(
            @PathVariable UUID householdId,
            @PathVariable UUID projectId
    ) {
        return projectService.getProject(householdId, projectId);
    }
}
