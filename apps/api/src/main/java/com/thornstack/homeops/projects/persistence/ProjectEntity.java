package com.thornstack.homeops.projects.persistence;

import jakarta.persistence.*;

import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "project", schema = "homeops")
public class ProjectEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "project_id")
    private UUID projectId;

    @Column(name = "household_id", nullable = false)
    private UUID householdId;

    @Column(name = "title", nullable = false, columnDefinition = "text")
    private String title;

    protected ProjectEntity() {
    }

    public ProjectEntity(
            UUID householdId,
            String title
    ) {
        this.householdId = householdId;
        this.title = title;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public UUID getHouseholdId() {
        return householdId;
    }

    public String getTitle() {
        return title;
    }
}