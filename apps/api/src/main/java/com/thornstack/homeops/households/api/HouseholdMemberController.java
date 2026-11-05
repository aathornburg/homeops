package com.thornstack.homeops.households.api;

import com.thornstack.homeops.households.service.HouseholdMemberService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/households/{householdId}/members")
public class HouseholdMemberController {

    private final HouseholdMemberService memberService;

    @Autowired
    public HouseholdMemberController(HouseholdMemberService memberService) {
        this.memberService = memberService;
    }

    @GetMapping()
    public List<HouseholdMemberResponse> getMembers(
            @PathVariable UUID householdId
    ) {
        return memberService.getHouseholdMembers(householdId);
    }
}
