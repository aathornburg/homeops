package com.thornstack.homeops.tasks.service;

import com.thornstack.homeops.households.persistence.HouseholdMemberRepository;
import com.thornstack.homeops.households.persistence.HouseholdRepository;
import com.thornstack.homeops.projects.persistence.ProjectRepository;
import com.thornstack.homeops.tasks.api.TaskPrerequisiteResponse;
import com.thornstack.homeops.tasks.persistence.TaskEntity;
import com.thornstack.homeops.tasks.persistence.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class TaskValidatorService {

    private final HouseholdMemberRepository memberRepository;
    private final ProjectRepository projectRepository;

    public TaskValidatorService(
            HouseholdMemberRepository memberRepository,
            ProjectRepository projectRepository
    ) {
        this.memberRepository = memberRepository;
        this.projectRepository = projectRepository;
    }

    public void validateTaskExists(Optional<TaskWithPrerequisites> task) {
        if (!task.isPresent()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task Not Found");
        }
    }

    public void validateVersion(long taskVersion, long expectedVersion) {
        if ((taskVersion != expectedVersion)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Task has changed. Refresh and try again."
            );
        }
    }

    public void validateCompletable(TaskWithPrerequisites taskWithPrerequisites) {
        if (!taskWithPrerequisites.canComplete()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This task cannot be completed in its current state."
            );
        }
    }

    public void validateNotCompletable(TaskWithPrerequisites taskWithPrerequisites) {
        if (!taskWithPrerequisites.canUndoComplete()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This task cannot have its completion undone in its current state."
            );
        }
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
                    .findByHouseholdIdAndProjectId(
                            householdId,
                            projectId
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
