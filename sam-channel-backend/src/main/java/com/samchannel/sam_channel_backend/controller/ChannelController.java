package com.samchannel.sam_channel_backend.controller;

import com.samchannel.sam_channel_backend.dto.request.AssignChannelAdminRequest;
import com.samchannel.sam_channel_backend.dto.request.CreateChannelRequest;
import com.samchannel.sam_channel_backend.dto.response.ApiResponse;
import com.samchannel.sam_channel_backend.dto.response.ChannelAdminResponse;
import com.samchannel.sam_channel_backend.dto.response.ChannelResponse;
import com.samchannel.sam_channel_backend.exception.BadRequestException;
import com.samchannel.sam_channel_backend.security.CustomUserDetails;
import com.samchannel.sam_channel_backend.service.ChannelService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/channels")
public class ChannelController {

    private final ChannelService channelService;

    public ChannelController(ChannelService channelService) {
        this.channelService = channelService;
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ChannelResponse>> createChannel(
            @Valid @RequestBody CreateChannelRequest request,
            Authentication authentication) {
        String superAdminUserId = extractUserId(authentication);
        ChannelResponse response = channelService.createChannel(request, superAdminUserId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Channel created successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ChannelResponse>>> getAllChannels() {
        List<ChannelResponse> channels = channelService.getAllChannels();
        return ResponseEntity.ok(ApiResponse.success("Channels retrieved successfully", channels));
    }

    @GetMapping("/{channelId}")
    public ResponseEntity<ApiResponse<ChannelResponse>> getChannelById(@PathVariable String channelId) {
        ChannelResponse channel = channelService.getChannelById(channelId);
        return ResponseEntity.ok(ApiResponse.success("Channel details retrieved successfully", channel));
    }

    @PostMapping("/{channelId}/admins")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ChannelAdminResponse>> assignChannelAdmin(
            @PathVariable String channelId,
            @Valid @RequestBody AssignChannelAdminRequest request,
            Authentication authentication) {
        String superAdminUserId = extractUserId(authentication);
        ChannelAdminResponse response = channelService.assignChannelAdmin(channelId, request, superAdminUserId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Channel admin assigned successfully", response));
    }

    @GetMapping("/{channelId}/admins")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<ChannelAdminResponse>>> getChannelAdmins(
            @PathVariable String channelId) {
        List<ChannelAdminResponse> admins = channelService.getChannelAdmins(channelId);
        return ResponseEntity.ok(ApiResponse.success("Assigned channel admins retrieved successfully", admins));
    }

    private String extractUserId(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userDetails.getId();
        }
        throw new BadRequestException("Unable to resolve authenticated user identity.");
    }
}
