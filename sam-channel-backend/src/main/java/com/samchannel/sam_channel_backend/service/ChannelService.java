package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.dto.request.AssignChannelAdminRequest;
import com.samchannel.sam_channel_backend.dto.request.CreateChannelRequest;
import com.samchannel.sam_channel_backend.dto.response.ChannelAdminResponse;
import com.samchannel.sam_channel_backend.dto.response.ChannelResponse;
import com.samchannel.sam_channel_backend.entity.Channel;
import com.samchannel.sam_channel_backend.entity.ChannelAdminAssignment;
import com.samchannel.sam_channel_backend.entity.User;
import com.samchannel.sam_channel_backend.enums.Role;
import com.samchannel.sam_channel_backend.exception.BadRequestException;
import com.samchannel.sam_channel_backend.exception.ResourceAlreadyExistsException;
import com.samchannel.sam_channel_backend.exception.ResourceNotFoundException;
import com.samchannel.sam_channel_backend.repository.ChannelAdminAssignmentRepository;
import com.samchannel.sam_channel_backend.repository.ChannelRepository;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class ChannelService {

    private static final Logger log = LoggerFactory.getLogger(ChannelService.class);

    private final ChannelRepository channelRepository;
    private final ChannelAdminAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;

    public ChannelService(ChannelRepository channelRepository,
                          ChannelAdminAssignmentRepository assignmentRepository,
                          UserRepository userRepository) {
        this.channelRepository = channelRepository;
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
    }

    public ChannelResponse createChannel(CreateChannelRequest request, String superAdminUserId) {
        if (superAdminUserId == null || superAdminUserId.trim().isEmpty()) {
            throw new BadRequestException("Creator identity cannot be resolved from authentication context.");
        }

        String normalizedName = request.getName().trim();

        // Enforce case-insensitive channel name uniqueness
        if (channelRepository.existsByNameIgnoreCase(normalizedName)) {
            throw new ResourceAlreadyExistsException("A channel with name '" + normalizedName + "' already exists.");
        }

        Channel channel = new Channel(
                normalizedName,
                request.getDescription() != null ? request.getDescription().trim() : null,
                request.getChannelType(),
                superAdminUserId
        );

        Channel saved = channelRepository.save(channel);
        log.info("Channel '{}' ({}) successfully created by Super Admin ID '{}'", saved.getName(), saved.getId(), superAdminUserId);
        return mapToChannelResponse(saved);
    }

    public List<ChannelResponse> getAllChannels() {
        return channelRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToChannelResponse)
                .toList();
    }

    public ChannelResponse getChannelById(String channelId) {
        if (channelId == null || channelId.trim().isEmpty()) {
            throw new BadRequestException("Channel ID must be provided.");
        }

        Channel channel = channelRepository.findById(channelId.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Channel not found with ID: " + channelId));

        return mapToChannelResponse(channel);
    }

    public ChannelAdminResponse assignChannelAdmin(String channelId, AssignChannelAdminRequest request, String superAdminUserId) {
        if (channelId == null || channelId.trim().isEmpty()) {
            throw new BadRequestException("Channel ID must be provided.");
        }
        if (request.getUserId() == null || request.getUserId().trim().isEmpty()) {
            throw new BadRequestException("User ID must be provided.");
        }

        // 1. Verify channel exists
        Channel channel = channelRepository.findById(channelId.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Channel not found with ID: " + channelId));

        // 2. Verify user exists
        String targetUserId = request.getUserId().trim();
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + targetUserId));

        // 3. Reject SUPER_ADMIN assignment
        if (user.getRole() == Role.SUPER_ADMIN) {
            throw new BadRequestException("Super Admin accounts cannot be assigned as Channel Admins.");
        }

        // 4. Ensure only accounts with USER role can be assigned
        if (user.getRole() != Role.USER) {
            throw new BadRequestException("Only registered users with USER role can be assigned as Channel Admins.");
        }

        // 5. Prevent duplicate assignments
        if (assignmentRepository.existsByChannelIdAndUserId(channel.getId(), user.getId())) {
            throw new ResourceAlreadyExistsException("User '" + user.getEmail() + "' is already an assigned admin for channel '" + channel.getName() + "'.");
        }

        // 6. Record channel-scoped assignment without altering user's global USER role
        ChannelAdminAssignment assignment = new ChannelAdminAssignment(
                channel.getId(),
                user.getId(),
                superAdminUserId
        );

        ChannelAdminAssignment saved = assignmentRepository.save(assignment);
        log.info("User '{}' ({}) assigned as Channel Admin to channel '{}' ({}) by Super Admin '{}'",
                user.getEmail(), user.getId(), channel.getName(), channel.getId(), superAdminUserId);

        return new ChannelAdminResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                saved.getAssignedAt()
        );
    }

    public List<ChannelAdminResponse> getChannelAdmins(String channelId) {
        if (channelId == null || channelId.trim().isEmpty()) {
            throw new BadRequestException("Channel ID must be provided.");
        }

        // Verify channel exists
        if (!channelRepository.existsById(channelId.trim())) {
            throw new ResourceNotFoundException("Channel not found with ID: " + channelId);
        }

        List<ChannelAdminAssignment> assignments = assignmentRepository.findAllByChannelId(channelId.trim());
        List<ChannelAdminResponse> responseList = new ArrayList<>();

        for (ChannelAdminAssignment assignment : assignments) {
            userRepository.findById(assignment.getUserId()).ifPresent(user ->
                    responseList.add(new ChannelAdminResponse(
                            user.getId(),
                            user.getName(),
                            user.getEmail(),
                            user.getRole(),
                            assignment.getAssignedAt()
                    ))
            );
        }

        return responseList;
    }

    private ChannelResponse mapToChannelResponse(Channel channel) {
        return new ChannelResponse(
                channel.getId(),
                channel.getName(),
                channel.getDescription(),
                channel.getChannelType(),
                channel.getCreatedBy(),
                channel.getCreatedAt(),
                channel.getUpdatedAt(),
                channel.isActive()
        );
    }
}
