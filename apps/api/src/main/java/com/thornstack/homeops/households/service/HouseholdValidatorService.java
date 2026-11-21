package com.thornstack.homeops.households.service;

import com.thornstack.homeops.households.persistence.HouseholdRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class HouseholdValidatorService {

    private HouseholdRepository householdRepository;

    public HouseholdValidatorService(
            HouseholdRepository householdRepository
    ) {
        this.householdRepository = householdRepository;
    }

    public void validateHousehold(UUID householdId) {
        if (householdId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Household ID is required");
        }

        householdRepository
                .findById(householdId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Household ID not found"));
    }
}
