package com.samchannel.sam_channel_backend.dto.response;

import com.samchannel.sam_channel_backend.enums.ChannelType;

import java.time.Instant;

public class ChannelResponse {

    private String id;
    private String name;
    private String description;
    private ChannelType channelType;
    private String createdBy;
    private Instant createdAt;
    private Instant updatedAt;
    private boolean active;

    public ChannelResponse() {
    }

    public ChannelResponse(String id, String name, String description, ChannelType channelType,
                           String createdBy, Instant createdAt, Instant updatedAt, boolean active) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.channelType = channelType;
        this.createdBy = createdBy;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.active = active;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ChannelType getChannelType() {
        return channelType;
    }

    public void setChannelType(ChannelType channelType) {
        this.channelType = channelType;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
