package com.samchannel.sam_channel_backend.dto.response;

import com.samchannel.sam_channel_backend.enums.Role;

import java.time.Instant;

public class ChannelAdminResponse {

    private String userId;
    private String name;
    private String email;
    private Role role;
    private Instant assignedAt;

    public ChannelAdminResponse() {
    }

    public ChannelAdminResponse(String userId, String name, String email, Role role, Instant assignedAt) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.role = role;
        this.assignedAt = assignedAt;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public Instant getAssignedAt() {
        return assignedAt;
    }

    public void setAssignedAt(Instant assignedAt) {
        this.assignedAt = assignedAt;
    }
}
