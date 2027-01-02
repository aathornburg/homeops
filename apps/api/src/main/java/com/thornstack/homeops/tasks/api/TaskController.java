package com.thornstack.homeops.tasks.api;

import com.thornstack.homeops.tasks.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/households/{householdId}/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping()
    public List<TaskResponse> getTasks(
            @PathVariable UUID householdId,
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) Boolean archived,
            @RequestParam(required = false) UUID projectId
    ) {
        return taskService.getTasks(householdId, status, archived, projectId);
    }

    @PostMapping()
    public TaskResponse createTask(
            @PathVariable UUID householdId,
            @Valid @RequestBody CreateTaskRequest request
    ) {
        return taskService.createTask(householdId, request);
    }

    @GetMapping("/{taskId}")
    public TaskResponse getTask(
            @PathVariable UUID householdId,
            @PathVariable UUID taskId
    ) {
        return taskService.getTask(householdId, taskId);
    }

    @PutMapping("/{taskId}/details")
    public TaskResponse updateTask(
            @PathVariable UUID householdId,
            @PathVariable UUID taskId,
            @Valid @RequestBody UpdateTaskRequest request
    ) {
        return taskService.updateTask(householdId, taskId, request);
    }

    @PostMapping("/{taskId}/complete")
    public TaskResponse completeTask(
            @PathVariable UUID householdId,
            @PathVariable UUID taskId,
            @Valid @RequestBody CompleteTaskRequest request
    ) {
        return taskService.completeTask(householdId, taskId, request);
    }

    @PostMapping("/{taskId}/undo-complete")
    public TaskResponse undoCompleteTask(
            @PathVariable UUID householdId,
            @PathVariable UUID taskId,
            @Valid @RequestBody UndoCompleteTaskRequest request
    ) {
        return taskService.undoCompleteTask(householdId, taskId, request);
    }

    @PostMapping("/{taskId}/reopen")
    public TaskResponse reopenTask(
            @PathVariable UUID householdId,
            @PathVariable UUID taskId,
            @Valid @RequestBody CompleteTaskRequest request
    ) {
        return taskService.reopenTask(householdId, taskId, request);
    }

    @PostMapping("/{taskId}/undo-reopen")
    public TaskResponse undoReopenTask(
            @PathVariable UUID householdId,
            @PathVariable UUID taskId,
            @Valid @RequestBody UndoCompleteTaskRequest request
    ) {
        return taskService.undoReopenTask(householdId, taskId, request);
    }

    @DeleteMapping("/{taskId}")
    public void deleteTask(
            @PathVariable UUID householdId,
            @PathVariable UUID taskId
    ) {
        taskService.deleteTask(householdId, taskId);
    }
}