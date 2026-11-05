package com.thornstack.homeops.households.persistence;

import com.thornstack.homeops.tasks.persistence.TaskEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface HouseholdMemberRepository
        extends JpaRepository<HouseholdMemberEntity, UUID> {

    Optional<HouseholdMemberEntity> findByHouseholdMemberIdAndHouseholdId(
            UUID householdMemberId,
            UUID householdId
    );

    List<HouseholdMemberEntity> findByHouseholdId(UUID householdId);
}