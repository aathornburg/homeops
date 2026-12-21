package com.thornstack.homeops.projects.service;

import com.thornstack.homeops.households.service.HouseholdValidatorService;
import com.thornstack.homeops.projects.api.CreateProjectRequest;
import com.thornstack.homeops.projects.api.ProjectResponse;
import com.thornstack.homeops.projects.persistence.ProjectEntity;
import com.thornstack.homeops.projects.persistence.ProjectRepository;
import com.thornstack.homeops.tasks.api.TaskResponse;
import com.thornstack.homeops.tasks.dependencies.persistence.TaskDependencyEntity;
import com.thornstack.homeops.tasks.dependencies.persistence.TaskDependencyRepository;
import com.thornstack.homeops.tasks.persistence.TaskDependencyId;
import com.thornstack.homeops.tasks.persistence.TaskEntity;
import com.thornstack.homeops.tasks.persistence.TaskRepository;
import jakarta.transaction.Transactional;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final HouseholdValidatorService householdValidatorService;
    private final ProjectValidatorService projectValidatorService;
    private final TaskDependencyRepository taskDependencyRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            HouseholdValidatorService householdValidatorService,
            ProjectValidatorService projectValidatorService,
            TaskDependencyRepository taskDependencyRepository
    ) {
        this.projectRepository = projectRepository;
        this.householdValidatorService = householdValidatorService;
        this.projectValidatorService = projectValidatorService;
        this.taskDependencyRepository = taskDependencyRepository;
    }

    public List<ProjectResponse> getProjects(UUID householdId) {
        return this.projectRepository.findByHouseholdId(householdId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ProjectResponse createProject(UUID householdId, CreateProjectRequest request) {
        householdValidatorService.validateHousehold(householdId);
        List<TaskEntity> tasks = projectValidatorService.validateSelectedTasks(
                householdId,
                request.selectedTaskIds()
        );
        projectValidatorService.validateDependencies(request.dependencies(), request.selectedTaskIds());

        ProjectEntity project = new ProjectEntity(
                householdId,
                request.title()
        );

        ProjectEntity savedProject = projectRepository.save(project);

        tasks.forEach((task) -> {
            task.assignToProject(savedProject.getProjectId());
        });

        saveProjectDependencies(request.dependencies());
        return toResponse(savedProject);
    }

    private List<TaskDependencyEntity> saveProjectDependencies(Map<UUID, List<UUID>> dependencies) {
        List<TaskDependencyEntity> taskDependencyRows = new ArrayList<>();

        dependencies.forEach((taskId, dependenciesList) -> {
            dependenciesList.forEach(prerequisiteTaskId -> {
                TaskDependencyId taskDependencyId = new TaskDependencyId(
                        prerequisiteTaskId,
                        taskId
                );

                TaskDependencyEntity taskDependency = new TaskDependencyEntity(taskDependencyId);

                taskDependencyRows.add(taskDependency);
            });
        });

        return taskDependencyRepository.saveAll(taskDependencyRows);
    }

    public ProjectResponse getProject(UUID householdId, UUID projectId) {
        ProjectEntity project = projectValidatorService.validateProject(householdId, projectId);
        return toResponse(project);
    }

    private ProjectResponse toResponse(ProjectEntity project) {
        return new ProjectResponse(
                project.getProjectId().toString(),
                project.getTitle()
        );
    }
}
