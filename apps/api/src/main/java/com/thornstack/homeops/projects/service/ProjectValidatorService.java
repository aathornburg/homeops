package com.thornstack.homeops.projects.service;

import com.thornstack.homeops.projects.persistence.ProjectEntity;
import com.thornstack.homeops.projects.persistence.ProjectRepository;
import com.thornstack.homeops.tasks.api.TaskResponse;
import com.thornstack.homeops.tasks.api.TaskStatus;
import com.thornstack.homeops.tasks.persistence.TaskEntity;
import com.thornstack.homeops.tasks.persistence.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.function.Predicate;
import java.util.stream.Collectors;

@Service
public class ProjectValidatorService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    public ProjectValidatorService(
            ProjectRepository projectRepository,
            TaskRepository taskRepository
    ) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
    }

    public ProjectEntity validateProject(UUID householdId, UUID projectId) {
        if (householdId == null || projectId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Household and Project IDs are required");
        }

        return projectRepository
                .findByHouseholdIdAndProjectId(householdId, projectId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));
    }

    public List<TaskEntity> validateSelectedTasks(UUID householdId, List<UUID> selectedTasks) {
        Set<UUID> requestedIds = new HashSet<>(selectedTasks);
        List<TaskEntity> tasks = taskRepository.findAllById(requestedIds);

        if (tasks.size() != requestedIds.size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Task must exist to be assigned to a project."
            );
        }

        tasks.forEach(task -> {
            if (task.getStatus() != TaskStatus.OPEN) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Tasks assigned to projects must be open."
                );
            }

            if (task.getProjectId() != null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Tasks must be unassigned to be assigned to a project."
                );
            }

            if (!householdId.equals(task.getHouseholdId())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Tasks must be a part of the project's household."
                );
            }
        });

        return tasks;
    }

    public void validateDependencies(Map<UUID, List<UUID>> dependencies, List<UUID> projectTasks) {
        dependencies.entrySet().forEach(dependencyEntry -> {
            if (dependencyEntry.getValue() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Task dependencies must be part of the provided project"
                );
            }

            if (!projectTasks.contains(dependencyEntry.getKey())
            || !projectTasks.containsAll(dependencyEntry.getValue())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Task dependencies must be part of the provided project"
                );
            }
        });

        // Using Kahn's Algorithm
        validateNoDependencyCycles(dependencies);
    }

    private void validateNoDependencyCycles(Map<UUID, List<UUID>> dependencies) {
        Map<UUID, List<UUID>> prerequisites = getPrerequisites(dependencies);
        Map<UUID, Integer> prerequisiteCounts = generatePrerequisiteCounts(prerequisites);
        Deque<UUID> readyTasks = dependencies.keySet().stream()
                .filter(Predicate.not(prerequisites::containsKey))
                .collect(Collectors.toCollection(ArrayDeque::new));

        while (!readyTasks.isEmpty()) {
            UUID readyTask = readyTasks.removeFirst();
            List<UUID> dependentTasks = dependencies.getOrDefault(readyTask, List.of());

            dependentTasks.forEach(dependentTask -> {
                int prerequisiteCount = prerequisiteCounts.get(dependentTask) - 1;
                prerequisiteCounts.put(dependentTask, prerequisiteCount);

                if (prerequisiteCount == 0) {
                    readyTasks.add(dependentTask);
                }
            });
        }

        if (prerequisiteCounts.values().stream().anyMatch(count -> count > 0)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Task dependencies must not include a cycle"
            );
        }
    }

    private Map<UUID, List<UUID>> getPrerequisites(Map<UUID, List<UUID>> dependenciesMap) {
        Map<UUID, List<UUID>> prerequisitesMap = new HashMap<>();
        dependenciesMap.entrySet().forEach(dependencyEntry -> {
            if (dependencyEntry.getValue() != null) {
                List<UUID> dependencies = dependencyEntry.getValue();

                dependencies.forEach(dependency -> {
                    List<UUID> prerequisites = prerequisitesMap.get(dependency);

                    if (prerequisites == null) {
                        prerequisites = new ArrayList<>();
                    }

                    prerequisites.add(dependencyEntry.getKey());
                    prerequisitesMap.put(dependency, prerequisites);
                });
            }
        });

        return prerequisitesMap;
    }

    private Map<UUID, Integer> generatePrerequisiteCounts(Map<UUID, List<UUID>> prerequisitesMap) {
        Map<UUID, Integer> prerequisiteCounts = new HashMap<>();
        prerequisitesMap.entrySet().forEach(prerequisiteEntry -> {
            prerequisiteCounts.put(prerequisiteEntry.getKey(), prerequisiteEntry.getValue().size());
        });

        return prerequisiteCounts;
    }
}
