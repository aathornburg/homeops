package com.thornstack.homeops.projects.persistence;

import com.thornstack.homeops.households.persistence.HouseholdMemberEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjectRepository
        extends JpaRepository<ProjectEntity, UUID> {

    Optional<ProjectEntity> findByProjectIdAndHouseholdId(
            UUID projectId,
            UUID householdId
    );

    List<ProjectEntity> findByHouseholdId(UUID householdId);
}