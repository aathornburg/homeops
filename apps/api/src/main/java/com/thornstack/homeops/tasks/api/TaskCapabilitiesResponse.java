package com.thornstack.homeops.tasks.api;

public record TaskCapabilitiesResponse(
    boolean canComplete,
    boolean canUndoComplete
) {}
