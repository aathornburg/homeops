package com.thornstack.homeops.tasks.service;

import com.thornstack.homeops.households.persistence.HouseholdMemberRepository;
import com.thornstack.homeops.households.persistence.HouseholdRepository;
import com.thornstack.homeops.projects.persistence.ProjectRepository;
import com.thornstack.homeops.tasks.persistence.TaskEntity;
import com.thornstack.homeops.tasks.persistence.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;

import java.util.UUID;

@Service
public class TaskValidatorService {

    private HouseholdMemberRepository memberRepository;
    private ProjectRepository projectRepository;
    private HouseholdRepository householdRepository;
    private TaskRepository taskRepository;

    public TaskValidatorService(
            HouseholdMemberRepository memberRepository,
            ProjectRepository projectRepository,
            HouseholdRepository householdRepository,
            TaskRepository taskRepository
    ) {
        this.memberRepository = memberRepository;
        this.projectRepository = projectRepository;
        this.householdRepository = householdRepository;
        this.taskRepository = taskRepository;
    }

    public TaskEntity validateTask(UUID householdId, UUID taskId) {
        if (householdId == null || taskId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Household and Task IDs are required");
        }

        return taskRepository
                .findByTaskIdAndHouseholdId(taskId, householdId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Task not found"
                ));
    }

    public void validateHousehold(UUID householdId) {
        if (householdId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Household ID is required");
        }

        householdRepository
                .findById(householdId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Household ID not found"));
    }

    public void validateAssignee(UUID assigneeId, UUID householdId) {
        if (assigneeId != null) {
            memberRepository
                    .findByHouseholdMemberIdAndHouseholdId(
                            assigneeId,
                            householdId
                    )
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Choose a member of this household."
                    ));
        }
    }

    public void validateProject(UUID projectId, UUID householdId) {
        if (projectId != null) {
            projectRepository
                    .findByProjectIdAndHouseholdId(
                            projectId,
                            householdId
                    )
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Choose a project in this household."
                    ));
        }
    }

    public void validateInstructions(JsonNode instructions) {
        if (instructions != null && !instructions.isNull()) {
            JsonNode type = instructions.get("type");
            JsonNode content = instructions.get("content");

            if (!instructions.isObject()
                    || type == null
                    || !type.isTextual()
                    || !"doc".equals(type.asText())
                    || (content != null && !content.isArray())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Instructions must be a document object."
                );
            }
        }
    }
}
