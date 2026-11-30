package com.samchannel.sam_channel_backend.dto.request;

import com.samchannel.sam_channel_backend.enums.ChannelType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CreateChannelRequest {

    @NotBlank(message = "Channel name is required")
    @Size(min = 3, max = 100, message = "Channel name must be between 3 and 100 characters")
    private String name;

    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    @NotNull(message = "Channel type is required (PUBLIC or PRIVATE)")
    private ChannelType channelType;

    public CreateChannelRequest() {
    }

    public CreateChannelRequest(String name, String description, ChannelType channelType) {
        this.name = name;
        this.description = description;
        this.channelType = channelType;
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
}
