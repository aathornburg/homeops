package com.thornstack.homeops.projects.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjectRepository
        extends JpaRepository<ProjectEntity, UUID> {

    Optional<ProjectEntity> findByHouseholdIdAndProjectId(
            UUID householdId,
            UUID projectId
    );

    List<ProjectEntity> findByHouseholdId(UUID householdId);
}