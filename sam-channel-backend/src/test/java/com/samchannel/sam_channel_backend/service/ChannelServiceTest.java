package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.dto.request.AssignChannelAdminRequest;
import com.samchannel.sam_channel_backend.dto.request.CreateChannelRequest;
import com.samchannel.sam_channel_backend.dto.response.ChannelAdminResponse;
import com.samchannel.sam_channel_backend.dto.response.ChannelResponse;
import com.samchannel.sam_channel_backend.entity.Channel;
import com.samchannel.sam_channel_backend.entity.ChannelAdminAssignment;
import com.samchannel.sam_channel_backend.entity.User;
import com.samchannel.sam_channel_backend.enums.ChannelType;
import com.samchannel.sam_channel_backend.enums.Role;
import com.samchannel.sam_channel_backend.exception.BadRequestException;
import com.samchannel.sam_channel_backend.exception.ResourceAlreadyExistsException;
import com.samchannel.sam_channel_backend.exception.ResourceNotFoundException;
import com.samchannel.sam_channel_backend.repository.ChannelAdminAssignmentRepository;
import com.samchannel.sam_channel_backend.repository.ChannelRepository;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ChannelServiceTest {

    @Mock
    private ChannelRepository channelRepository;

    @Mock
    private ChannelAdminAssignmentRepository assignmentRepository;

    @Mock
    private UserRepository userRepository;

    private ChannelService channelService;

    @BeforeEach
    void setUp() {
        channelService = new ChannelService(channelRepository, assignmentRepository, userRepository);
    }

    @Test
    @DisplayName("Create channel: successfully creates a PUBLIC channel")
    void testCreateChannel_Public_Success() {
        CreateChannelRequest request = new CreateChannelRequest("General Announcements", "Public announcements", ChannelType.PUBLIC);
        when(channelRepository.existsByNameIgnoreCase("General Announcements")).thenReturn(false);

        Channel savedChannel = new Channel("General Announcements", "Public announcements", ChannelType.PUBLIC, "admin-123");
        savedChannel.setId("ch-1");
        when(channelRepository.save(any(Channel.class))).thenReturn(savedChannel);

        ChannelResponse response = channelService.createChannel(request, "admin-123");

        assertNotNull(response);
        assertEquals("ch-1", response.getId());
        assertEquals("General Announcements", response.getName());
        assertEquals("Public announcements", response.getDescription());
        assertEquals(ChannelType.PUBLIC, response.getChannelType());
        assertEquals("admin-123", response.getCreatedBy());
        assertTrue(response.isActive());

        verify(channelRepository).save(any(Channel.class));
    }

    @Test
    @DisplayName("Create channel: successfully creates a PRIVATE channel")
    void testCreateChannel_Private_Success() {
        CreateChannelRequest request = new CreateChannelRequest("Executive Board", "Confidential updates", ChannelType.PRIVATE);
        when(channelRepository.existsByNameIgnoreCase("Executive Board")).thenReturn(false);

        Channel savedChannel = new Channel("Executive Board", "Confidential updates", ChannelType.PRIVATE, "admin-123");
        savedChannel.setId("ch-2");
        when(channelRepository.save(any(Channel.class))).thenReturn(savedChannel);

        ChannelResponse response = channelService.createChannel(request, "admin-123");

        assertNotNull(response);
        assertEquals("ch-2", response.getId());
        assertEquals(ChannelType.PRIVATE, response.getChannelType());
    }

    @Test
    @DisplayName("Create channel: rejects duplicate channel name (case-insensitive)")
    void testCreateChannel_DuplicateName_ThrowsException() {
        CreateChannelRequest request = new CreateChannelRequest("general announcements", "Another description", ChannelType.PUBLIC);
        when(channelRepository.existsByNameIgnoreCase("general announcements")).thenReturn(true);

        assertThrows(ResourceAlreadyExistsException.class, () ->
                channelService.createChannel(request, "admin-123")
        );

        verify(channelRepository, never()).save(any());
    }

    @Test
    @DisplayName("List channels: retrieves all channels ordered by creation date")
    void testGetAllChannels_Success() {
        Channel c1 = new Channel("Channel 1", "Desc 1", ChannelType.PUBLIC, "admin-1");
        c1.setId("c1");
        Channel c2 = new Channel("Channel 2", "Desc 2", ChannelType.PRIVATE, "admin-1");
        c2.setId("c2");

        when(channelRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(c1, c2));

        List<ChannelResponse> list = channelService.getAllChannels();

        assertEquals(2, list.size());
        assertEquals("Channel 1", list.get(0).getName());
        assertEquals("Channel 2", list.get(1).getName());
    }

    @Test
    @DisplayName("List channels: handles empty channel list gracefully")
    void testGetAllChannels_EmptyList() {
        when(channelRepository.findAllByOrderByCreatedAtDesc()).thenReturn(Collections.emptyList());

        List<ChannelResponse> list = channelService.getAllChannels();

        assertNotNull(list);
        assertTrue(list.isEmpty());
    }

    @Test
    @DisplayName("Get channel by ID: returns channel details when found")
    void testGetChannelById_Found() {
        Channel c = new Channel("Tech News", "Tech announcements", ChannelType.PUBLIC, "admin-1");
        c.setId("tech-101");
        when(channelRepository.findById("tech-101")).thenReturn(Optional.of(c));

        ChannelResponse response = channelService.getChannelById("tech-101");

        assertNotNull(response);
        assertEquals("tech-101", response.getId());
        assertEquals("Tech News", response.getName());
    }

    @Test
    @DisplayName("Get channel by ID: throws ResourceNotFoundException when channel does not exist")
    void testGetChannelById_NotFound() {
        when(channelRepository.findById("non-existent")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                channelService.getChannelById("non-existent")
        );
    }

    @Test
    @DisplayName("Assign Channel Admin: successfully assigns an existing USER")
    void testAssignChannelAdmin_Success() {
        Channel channel = new Channel("Marketing", "Marketing updates", ChannelType.PUBLIC, "super-admin");
        channel.setId("ch-market");
        when(channelRepository.findById("ch-market")).thenReturn(Optional.of(channel));

        User user = new User("Alice Walker", "alice@example.com", "hashed", Role.USER, true);
        user.setId("user-alice");
        when(userRepository.findById("user-alice")).thenReturn(Optional.of(user));

        when(assignmentRepository.existsByChannelIdAndUserId("ch-market", "user-alice")).thenReturn(false);

        ChannelAdminAssignment savedAssignment = new ChannelAdminAssignment("ch-market", "user-alice", "super-admin");
        savedAssignment.setId("assign-1");
        when(assignmentRepository.save(any(ChannelAdminAssignment.class))).thenReturn(savedAssignment);

        AssignChannelAdminRequest request = new AssignChannelAdminRequest("user-alice");
        ChannelAdminResponse response = channelService.assignChannelAdmin("ch-market", request, "super-admin");

        assertNotNull(response);
        assertEquals("user-alice", response.getUserId());
        assertEquals("Alice Walker", response.getName());
        assertEquals("alice@example.com", response.getEmail());
        assertEquals(Role.USER, response.getRole()); // User's global role is preserved

        ArgumentCaptor<ChannelAdminAssignment> captor = ArgumentCaptor.forClass(ChannelAdminAssignment.class);
        verify(assignmentRepository).save(captor.capture());
        assertEquals("ch-market", captor.getValue().getChannelId());
        assertEquals("user-alice", captor.getValue().getUserId());
        assertEquals("super-admin", captor.getValue().getAssignedBy());
    }

    @Test
    @DisplayName("Assign Channel Admin: rejects assigning SUPER_ADMIN")
    void testAssignChannelAdmin_RejectSuperAdmin() {
        Channel channel = new Channel("Devs", "Devs", ChannelType.PUBLIC, "super-admin");
        channel.setId("ch-dev");
        when(channelRepository.findById("ch-dev")).thenReturn(Optional.of(channel));

        User superAdmin = new User("Admin", "admin@samchannel.com", "hashed", Role.SUPER_ADMIN, true);
        superAdmin.setId("user-admin");
        when(userRepository.findById("user-admin")).thenReturn(Optional.of(superAdmin));

        AssignChannelAdminRequest request = new AssignChannelAdminRequest("user-admin");

        BadRequestException ex = assertThrows(BadRequestException.class, () ->
                channelService.assignChannelAdmin("ch-dev", request, "super-admin")
        );
        assertTrue(ex.getMessage().contains("Super Admin accounts cannot be assigned"));
        verify(assignmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Assign Channel Admin: throws ResourceNotFoundException if channel not found")
    void testAssignChannelAdmin_ChannelNotFound() {
        when(channelRepository.findById("missing-ch")).thenReturn(Optional.empty());

        AssignChannelAdminRequest request = new AssignChannelAdminRequest("user-1");

        assertThrows(ResourceNotFoundException.class, () ->
                channelService.assignChannelAdmin("missing-ch", request, "super-admin")
        );
    }

    @Test
    @DisplayName("Assign Channel Admin: throws ResourceNotFoundException if user not found")
    void testAssignChannelAdmin_UserNotFound() {
        Channel channel = new Channel("Sales", "Sales", ChannelType.PUBLIC, "super-admin");
        channel.setId("ch-sales");
        when(channelRepository.findById("ch-sales")).thenReturn(Optional.of(channel));

        when(userRepository.findById("missing-user")).thenReturn(Optional.empty());

        AssignChannelAdminRequest request = new AssignChannelAdminRequest("missing-user");

        assertThrows(ResourceNotFoundException.class, () ->
                channelService.assignChannelAdmin("ch-sales", request, "super-admin")
        );
    }

    @Test
    @DisplayName("Assign Channel Admin: prevents duplicate admin assignment to same channel")
    void testAssignChannelAdmin_DuplicateAssignment() {
        Channel channel = new Channel("HR", "HR updates", ChannelType.PRIVATE, "super-admin");
        channel.setId("ch-hr");
        when(channelRepository.findById("ch-hr")).thenReturn(Optional.of(channel));

        User user = new User("Bob", "bob@example.com", "hashed", Role.USER, true);
        user.setId("user-bob");
        when(userRepository.findById("user-bob")).thenReturn(Optional.of(user));

        when(assignmentRepository.existsByChannelIdAndUserId("ch-hr", "user-bob")).thenReturn(true);

        AssignChannelAdminRequest request = new AssignChannelAdminRequest("user-bob");

        assertThrows(ResourceAlreadyExistsException.class, () ->
                channelService.assignChannelAdmin("ch-hr", request, "super-admin")
        );
        verify(assignmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("List assigned admins: retrieves all admins for a specific channel")
    void testGetChannelAdmins_Success() {
        when(channelRepository.existsById("ch-hr")).thenReturn(true);

        ChannelAdminAssignment a1 = new ChannelAdminAssignment("ch-hr", "user-1", "super-admin");
        ChannelAdminAssignment a2 = new ChannelAdminAssignment("ch-hr", "user-2", "super-admin");
        when(assignmentRepository.findAllByChannelId("ch-hr")).thenReturn(List.of(a1, a2));

        User u1 = new User("User One", "one@example.com", "hashedPass", Role.USER, true);
        u1.setId("user-1");
        User u2 = new User("User Two", "two@example.com", "hashedPass", Role.USER, true);
        u2.setId("user-2");

        when(userRepository.findById("user-1")).thenReturn(Optional.of(u1));
        when(userRepository.findById("user-2")).thenReturn(Optional.of(u2));

        List<ChannelAdminResponse> admins = channelService.getChannelAdmins("ch-hr");

        assertEquals(2, admins.size());
        assertEquals("user-1", admins.get(0).getUserId());
        assertEquals("one@example.com", admins.get(0).getEmail());
        assertEquals("user-2", admins.get(1).getUserId());
        assertEquals("two@example.com", admins.get(1).getEmail());
    }

    @Test
    @DisplayName("List assigned admins: handles channel with no admins")
    void testGetChannelAdmins_Empty() {
        when(channelRepository.existsById("ch-empty")).thenReturn(true);
        when(assignmentRepository.findAllByChannelId("ch-empty")).thenReturn(Collections.emptyList());

        List<ChannelAdminResponse> admins = channelService.getChannelAdmins("ch-empty");

        assertNotNull(admins);
        assertTrue(admins.isEmpty());
    }

    @Test
    @DisplayName("List assigned admins: throws ResourceNotFoundException if channel does not exist")
    void testGetChannelAdmins_ChannelNotFound() {
        when(channelRepository.existsById("ch-missing")).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () ->
                channelService.getChannelAdmins("ch-missing")
        );
    }
}
