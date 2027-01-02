package com.thornstack.homeops.tasks.service;

import com.thornstack.homeops.households.persistence.HouseholdMemberRepository;
import com.thornstack.homeops.households.service.HouseholdValidatorService;
import com.thornstack.homeops.projects.persistence.ProjectRepository;
import com.thornstack.homeops.tasks.api.*;
import com.thornstack.homeops.tasks.persistence.TaskEntity;
import com.thornstack.homeops.tasks.persistence.TaskRepository;
import com.thornstack.homeops.tasks.persistence.TaskWithPrerequisiteProjection;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final HouseholdMemberRepository memberRepository;
    private final ProjectRepository projectRepository;
    private final ObjectMapper objectMapper;
    private final TaskValidatorService taskValidator;
    private final HouseholdValidatorService householdValidator;

    public TaskService(
            TaskRepository taskRepository,
            HouseholdMemberRepository memberRepository,
            ProjectRepository projectRepository,
            ObjectMapper objectMapper,
            TaskValidatorService taskValidator,
            HouseholdValidatorService householdValidator
    ) {
        this.taskRepository = taskRepository;
        this.memberRepository = memberRepository;
        this.projectRepository = projectRepository;
        this.objectMapper = objectMapper;
        this.taskValidator = taskValidator;
        this.householdValidator = householdValidator;
    }

    @Transactional(readOnly = true)
    public TaskResponse getTask(
            UUID householdId,
            UUID taskId
    ) {
        TaskWithPrerequisites task = retrieveTask(householdId, taskId);
        return toResponse(task, householdId);
    }

    public TaskWithPrerequisites retrieveTask(UUID householdId, UUID taskId) {
        List<TaskWithPrerequisiteProjection> taskDetails = taskRepository.findTask(householdId, taskId);
        Optional<TaskWithPrerequisites> task = convertTaskProjectionQuery(taskDetails, householdId)
                .stream()
                .findFirst();

        taskValidator.validateTaskExists(task);
        return task.get();
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasks(
            UUID householdId,
            TaskStatus status,
            Boolean archived,
            UUID projectId
    ) {
        List<TaskWithPrerequisiteProjection> tasks = taskRepository.findTasks(householdId, status, archived, projectId);
        List<TaskWithPrerequisites> tasksWithPrerequisites = convertTaskProjectionQuery(tasks, householdId);

        return convertTasksToResponse(tasksWithPrerequisites, householdId);
    }

    private Map<UUID, List<TaskPrerequisiteResponse>> generatePrerequisiteMap(List<TaskWithPrerequisiteProjection> tasks) {
        Map<UUID, List<TaskPrerequisiteResponse>> prerequisiteMap = new HashMap<>();

        for (TaskWithPrerequisiteProjection task : tasks) {
            TaskPrerequisiteResponse taskPrerequisiteResponse = task.getPrerequisite();

            if (!prerequisiteMap.containsKey(task.getTask().getTaskId())) {
                prerequisiteMap.put(task.getTask().getTaskId(), new ArrayList<>());
            }

            if (taskPrerequisiteResponse != null && taskPrerequisiteResponse.taskId() != null) {
                prerequisiteMap.get(task.getTask().getTaskId()).add(taskPrerequisiteResponse);
            }
        }

        return prerequisiteMap;
    }

    @Transactional
    public TaskResponse createTask(
            UUID householdId,
            CreateTaskRequest request
    ) {
        householdValidator.validateHousehold(householdId);
        taskValidator.validateAssignee(request.assigneeId(), householdId);
        taskValidator.validateProject(request.projectId(), householdId);
        taskValidator.validateInstructions(request.instructions());

        TaskEntity task = new TaskEntity(
                householdId,
                request.title().strip(),
                request.assigneeId(),
                request.projectId(),
                request.scheduledDate(),
                request.dueDate(),
                objectMapper.writeValueAsString(request.instructions())
        );

        TaskEntity savedTask = taskRepository.save(task);
        return toResponse(savedTask, householdId);
    }

    @Transactional
    public TaskResponse completeTask(
            UUID householdId,
            UUID taskId,
            CompleteTaskRequest completeTaskRequest
    ) {
        TaskWithPrerequisites task = retrieveTask(householdId, taskId);

        taskValidator.validateVersion(task.task().getVersion(), completeTaskRequest.expectedVersion());
        taskValidator.validateCompletable(task);

        task.task().complete(Instant.now());

        taskRepository.flush();
        return toResponse(task, householdId);
    }

    @Transactional
    public TaskResponse undoCompleteTask(UUID householdId, UUID taskId, UndoCompleteTaskRequest undoCompleteTaskRequest) {
        TaskWithPrerequisites task = retrieveTask(householdId, taskId);

        taskValidator.validateVersion(task.task().getVersion(), undoCompleteTaskRequest.expectedVersion());
        taskValidator.validateNotCompletable(task);

        task.task().undoComplete();
        taskRepository.flush();
        return toResponse(task, householdId);
    }

    @Transactional
    public TaskResponse reopenTask(UUID householdId, UUID taskId, UpdateTaskRequest request) {
        TaskWithPrerequisites task = retrieveTask(householdId, taskId);

        taskValidator.validateVersion(task.task().getVersion(), request.expectedVersion());
        taskValidator.validateCompletable(task);

        task.task().complete(Instant.now());

        taskRepository.flush();
        return toResponse(task, householdId);
    }

    @Transactional
    public TaskResponse updateTask(
            UUID householdId,
            UUID taskId,
            UpdateTaskRequest request
    ) {
        TaskWithPrerequisites task = retrieveTask(householdId, taskId);

        taskValidator.validateVersion(task.task().getVersion(), request.expectedVersion());
        taskValidator.validateAssignee(request.assigneeId(), householdId);
        taskValidator.validateProject(request.projectId(), householdId);
        taskValidator.validateInstructions(request.instructions());

        task.task().updateDetails(
                request.title().strip(),
                request.assigneeId(),
                request.projectId(),
                request.scheduledDate(),
                request.dueDate(),
                objectMapper.writeValueAsString(request.instructions())
        );

        taskRepository.flush();
        return toResponse(task, householdId);
    }

    public void deleteTask(UUID householdId, UUID taskId) {
        householdValidator.validateHousehold(householdId);
        TaskWithPrerequisites task = retrieveTask(householdId, taskId);

        taskRepository.delete(task.task());
    }

    private List<TaskWithPrerequisites> convertTaskProjectionQuery(List<TaskWithPrerequisiteProjection> tasks, UUID householdId) {
        Map<UUID, List<TaskPrerequisiteResponse>> prerequisiteMap = generatePrerequisiteMap(tasks);
        Set<TaskEntity> deduplicatedTasks = tasks.stream()
                .map(TaskWithPrerequisiteProjection::getTask)
                .collect(Collectors.toSet());

        return deduplicatedTasks.stream()
                .map(task ->
                        new TaskWithPrerequisites(task, prerequisiteMap.get(task.getTaskId()))
                )
                .toList();
    }

    private List<TaskResponse> convertTasksToResponse(List<TaskWithPrerequisites> tasksWithPrerequisites, UUID householdId) {
        return tasksWithPrerequisites.stream()
                .map(task -> toResponse(task, householdId))
                .collect(Collectors.toList());
    }

    private TaskResponse toResponse(
            TaskEntity task,
            UUID householdId
    ) {
        TaskWithPrerequisites taskWithPrerequisites = new TaskWithPrerequisites(
                task,
                new ArrayList<>()
        );

        return toResponse(taskWithPrerequisites, householdId);
    }

    private TaskResponse toResponse(
            TaskWithPrerequisites taskWithPrerequisites,
            UUID householdId
    ) {
        TaskEntity task = taskWithPrerequisites.task();
        List<TaskPrerequisiteResponse> prerequisites = taskWithPrerequisites.prerequisites();
        TaskAssigneeResponse assignee = null;

        if (task.getAssigneeId() != null) {
            var member = memberRepository
                    .findByHouseholdMemberIdAndHouseholdId(
                            task.getAssigneeId(),
                            householdId
                    )
                    .orElseThrow(() -> new IllegalStateException(
                            "Task references a missing household member"
                    ));

            assignee = new TaskAssigneeResponse(
                    member.getHouseholdMemberId().toString(),
                    member.getDisplayName()
            );
        }

        TaskProjectResponse project = null;

        if (task.getProjectId() != null) {
            var projectEntity = projectRepository
                    .findByHouseholdIdAndProjectId(
                            householdId,
                            task.getProjectId()
                    )
                    .orElseThrow(() -> new IllegalStateException(
                            "Task references a missing project"
                    ));

            project = new TaskProjectResponse(
                    projectEntity.getProjectId().toString(),
                    projectEntity.getTitle()
            );
        }

        JsonNode instructions = task.getInstructions() == null
                ? null
                : objectMapper.readTree(task.getInstructions());

        return new TaskResponse(
                task.getTaskId().toString(),
                task.getVersion(),
                task.getTitle(),
                task.getStatus(),
                assignee,
                project,
                task.isBlocked(),
                prerequisites,
                task.getBlockedDescription(),
                task.getDueDate(),
                task.getScheduledDate(),
                task.getCompletedAt(),
                task.getArchivedAt(),
                task.getCancelledAt(),
                new TaskCapabilitiesResponse(
                        taskWithPrerequisites.canComplete(),
                        taskWithPrerequisites.canUndoComplete()
                ),
                instructions
        );
    }
}