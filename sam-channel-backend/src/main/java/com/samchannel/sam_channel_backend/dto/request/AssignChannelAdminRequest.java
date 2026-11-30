package com.samchannel.sam_channel_backend.dto.request;

import jakarta.validation.constraints.NotBlank;

public class AssignChannelAdminRequest {

    @NotBlank(message = "User ID is required")
    private String userId;

    public AssignChannelAdminRequest() {
    }

    public AssignChannelAdminRequest(String userId) {
        this.userId = userId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }
}
