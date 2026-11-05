package com.thornstack.homeops.projects.service;

import com.thornstack.homeops.projects.api.ProjectResponse;
import com.thornstack.homeops.projects.persistence.ProjectEntity;
import com.thornstack.homeops.projects.persistence.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    public List<ProjectResponse> getProjects(UUID householdId) {
        return this.projectRepository.findByHouseholdId(householdId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ProjectResponse toResponse(ProjectEntity project) {
        return new ProjectResponse(
                project.getProjectId().toString(),
                project.getTitle()
        );
    }
}
