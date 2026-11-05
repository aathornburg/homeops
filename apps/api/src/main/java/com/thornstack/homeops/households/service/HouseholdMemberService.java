package com.thornstack.homeops.households.service;

import com.thornstack.homeops.households.api.HouseholdMemberResponse;
import com.thornstack.homeops.households.persistence.HouseholdMemberEntity;
import com.thornstack.homeops.households.persistence.HouseholdMemberRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class HouseholdMemberService {

    private final HouseholdMemberRepository householdMemberRepository;

    public HouseholdMemberService(
            HouseholdMemberRepository householdMemberRepository
    ) {
        this.householdMemberRepository = householdMemberRepository;
    }

    public List<HouseholdMemberResponse> getHouseholdMembers(
            UUID householdId
    ) {
        return this.householdMemberRepository.findByHouseholdId(householdId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private HouseholdMemberResponse toResponse(HouseholdMemberEntity householdMemberEntity) {
        return new HouseholdMemberResponse(
                householdMemberEntity.getHouseholdMemberId().toString(),
                householdMemberEntity.getDisplayName()
        );
    }
}
