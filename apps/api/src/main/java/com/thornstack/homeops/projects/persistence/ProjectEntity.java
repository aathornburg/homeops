package com.thornstack.homeops.projects.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "project", schema = "homeops")
public class ProjectEntity {

    @Id
    @Column(name = "project_id")
    private UUID projectId;

    @Column(name = "household_id", nullable = false)
    private UUID householdId;

    @Column(name = "title", nullable = false, columnDefinition = "text")
    private String title;

    protected ProjectEntity() {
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