package com.thornstack.homeops.projects.service;

import com.thornstack.homeops.households.service.HouseholdValidatorService;
import com.thornstack.homeops.projects.api.CreateProjectRequest;
import com.thornstack.homeops.projects.api.ProjectResponse;
import com.thornstack.homeops.projects.persistence.ProjectEntity;
import com.thornstack.homeops.projects.persistence.ProjectRepository;
import jakarta.validation.constraints.NotBlank;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final HouseholdValidatorService householdValidatorService;

    public ProjectService(
            ProjectRepository projectRepository,
            HouseholdValidatorService householdValidatorService
    ) {
        this.projectRepository = projectRepository;
        this.householdValidatorService = householdValidatorService;
    }

    public List<ProjectResponse> getProjects(UUID householdId) {
        return this.projectRepository.findByHouseholdId(householdId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProjectResponse createProject(UUID householdId, CreateProjectRequest request) {
        householdValidatorService.validateHousehold(householdId);

        ProjectEntity project = new ProjectEntity(
                householdId,
                request.title()
        );

        ProjectEntity savedProject = projectRepository.save(project);
        return toResponse(savedProject);
    }

    private ProjectResponse toResponse(ProjectEntity project) {
        return new ProjectResponse(
                project.getProjectId().toString(),
                project.getTitle()
        );
    }
}
