package com.thornstack.homeops.households.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "household", schema = "homeops")
public class HouseholdEntity {

    @Id
    @Column(name = "household_id", nullable = false, updatable = false)
    private UUID householdId;

    @Column(name = "name", nullable = false, columnDefinition = "text")
    private String name;

    protected HouseholdEntity() {
    }

    public UUID getHouseholdId() {
        return householdId;
    }

    public String getName() {
        return name;
    }
}