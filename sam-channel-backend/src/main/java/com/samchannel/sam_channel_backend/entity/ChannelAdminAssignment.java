package com.samchannel.sam_channel_backend.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "channel_admin_assignments")
@CompoundIndexes({
    @CompoundIndex(name = "channel_user_unique_idx", def = "{'channelId': 1, 'userId': 1}", unique = true)
})
public class ChannelAdminAssignment {

    @Id
    private String id;

    @Indexed
    private String channelId;

    @Indexed
    private String userId;

    private String assignedBy;

    @CreatedDate
    private Instant assignedAt = Instant.now();

    public ChannelAdminAssignment() {
    }

    public ChannelAdminAssignment(String channelId, String userId, String assignedBy) {
        this.channelId = channelId;
        this.userId = userId;
        this.assignedBy = assignedBy;
        this.assignedAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getChannelId() {
        return channelId;
    }

    public void setChannelId(String channelId) {
        this.channelId = channelId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getAssignedBy() {
        return assignedBy;
    }

    public void setAssignedBy(String assignedBy) {
        this.assignedBy = assignedBy;
    }

    public Instant getAssignedAt() {
        return assignedAt;
    }

    public void setAssignedAt(Instant assignedAt) {
        this.assignedAt = assignedAt;
    }
}
