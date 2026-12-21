package com.thornstack.homeops.tasks.persistence;

import com.thornstack.homeops.tasks.api.TaskStatus;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "task", schema = "homeops")
public class TaskEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "task_id", nullable = false, updatable = false)
    private UUID taskId;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    @Column(name = "household_id", nullable = false)
    private UUID householdId;

    @Column(name = "assignee_id")
    private UUID assigneeId;

    @Column(name = "project_id")
    private UUID projectId;

    @Column(name = "title", nullable = false, columnDefinition = "text")
    private String title;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "instructions", columnDefinition = "jsonb")
    private String instructions;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, columnDefinition = "text")
    private TaskStatus status = TaskStatus.OPEN;

    @Column(name = "is_blocked", nullable = false)
    private boolean blocked;

    @Column(name = "blocked_description", columnDefinition = "text")
    private String blockedDescription;

    @Column(name = "scheduled_date")
    private LocalDate scheduledDate;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Column(name = "archived_at")
    private Instant archivedAt;

    protected TaskEntity() {
    }

    public TaskEntity(
            UUID householdId,
            String title,
            UUID assigneeId,
            UUID projectId,
            LocalDate scheduledDate,
            LocalDate dueDate,
            String instructions
    ) {
        this.householdId = householdId;
        this.title = title;
        this.assigneeId = assigneeId;
        this.projectId = projectId;
        this.scheduledDate = scheduledDate;
        this.dueDate = dueDate;
        this.instructions = instructions;
    }

    public UUID getTaskId() {
        return taskId;
    }

    public long getVersion() {
        return version;
    }

    public UUID getHouseholdId() {
        return householdId;
    }

    public UUID getAssigneeId() {
        return assigneeId;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public String getTitle() {
        return title;
    }

    public String getInstructions() {
        return instructions;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public boolean isBlocked() {
        return blocked;
    }

    public String getBlockedDescription() {
        return blockedDescription;
    }

    public LocalDate getScheduledDate() {
        return scheduledDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public Instant getCancelledAt() {
        return cancelledAt;
    }

    public Instant getArchivedAt() {
        return archivedAt;
    }

    public boolean canComplete() {
        return status == TaskStatus.OPEN
                && !blocked
                && archivedAt == null;
    }

    public void complete(Instant completedAt) {
        this.status = TaskStatus.COMPLETED;
        this.completedAt = completedAt;
    }

    public void updateDetails(
            String title,
            UUID assigneeId,
            UUID projectId,
            LocalDate scheduledDate,
            LocalDate dueDate,
            String instructions
    ) {
        this.title = title;
        this.assigneeId = assigneeId;
        this.projectId = projectId;
        this.scheduledDate = scheduledDate;
        this.dueDate = dueDate;
        this.instructions = instructions;
    }

    public boolean canUndoComplete() {
        return status == TaskStatus.COMPLETED
                && completedAt != null
                && archivedAt == null;
    }

    public void undoComplete() {
        this.status = TaskStatus.OPEN;
        this.completedAt = null;
    }

    public void assignToProject(UUID projectId) {
        this.projectId = projectId;
    }
}