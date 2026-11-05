package com.thornstack.homeops.households.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "household_member", schema = "homeops")
public class HouseholdMemberEntity {

    @Id
    @Column(name = "household_member_id")
    private UUID householdMemberId;

    @Column(name = "household_id", nullable = false)
    private UUID householdId;

    @Column(name = "display_name", nullable = false, columnDefinition = "text")
    private String displayName;

    protected HouseholdMemberEntity() {
    }

    public UUID getHouseholdMemberId() {
        return householdMemberId;
    }

    public UUID getHouseholdId() {
        return householdId;
    }

    public String getDisplayName() {
        return displayName;
    }
}