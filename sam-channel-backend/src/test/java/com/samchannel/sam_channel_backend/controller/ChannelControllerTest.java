package com.samchannel.sam_channel_backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.samchannel.sam_channel_backend.dto.request.AssignChannelAdminRequest;
import com.samchannel.sam_channel_backend.dto.request.CreateChannelRequest;
import com.samchannel.sam_channel_backend.dto.response.ChannelAdminResponse;
import com.samchannel.sam_channel_backend.dto.response.ChannelResponse;
import com.samchannel.sam_channel_backend.entity.User;
import com.samchannel.sam_channel_backend.enums.ChannelType;
import com.samchannel.sam_channel_backend.enums.Role;
import com.samchannel.sam_channel_backend.exception.BadRequestException;
import com.samchannel.sam_channel_backend.exception.GlobalExceptionHandler;
import com.samchannel.sam_channel_backend.exception.ResourceAlreadyExistsException;
import com.samchannel.sam_channel_backend.exception.ResourceNotFoundException;
import com.samchannel.sam_channel_backend.security.CustomUserDetails;
import com.samchannel.sam_channel_backend.service.ChannelService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class ChannelControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private ChannelService channelService;

    @InjectMocks
    private ChannelController channelController;

    private UsernamePasswordAuthenticationToken superAdminAuth;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(channelController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        User superAdmin = new User("Super Admin", "admin@samchannel.com", "pass", Role.SUPER_ADMIN, true);
        superAdmin.setId("admin-user-id");
        CustomUserDetails userDetails = new CustomUserDetails(superAdmin);
        superAdminAuth = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
    }

    @Test
    @DisplayName("POST /api/channels: 201 Created for valid channel creation")
    void testCreateChannel_Success() throws Exception {
        CreateChannelRequest request = new CreateChannelRequest("Engineering", "Tech discussions", ChannelType.PUBLIC);
        ChannelResponse response = new ChannelResponse("ch-eng", "Engineering", "Tech discussions",
                ChannelType.PUBLIC, "admin-user-id", Instant.now(), Instant.now(), true);

        when(channelService.createChannel(any(CreateChannelRequest.class), eq("admin-user-id")))
                .thenReturn(response);

        mockMvc.perform(post("/api/channels")
                        .principal(superAdminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Channel created successfully"))
                .andExpect(jsonPath("$.data.id").value("ch-eng"))
                .andExpect(jsonPath("$.data.name").value("Engineering"))
                .andExpect(jsonPath("$.data.channelType").value("PUBLIC"))
                .andExpect(jsonPath("$.data.createdBy").value("admin-user-id"));
    }

    @Test
    @DisplayName("POST /api/channels: 400 Bad Request when channel name is missing")
    void testCreateChannel_MissingName() throws Exception {
        CreateChannelRequest request = new CreateChannelRequest("", "Desc", ChannelType.PUBLIC);

        mockMvc.perform(post("/api/channels")
                        .principal(superAdminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("POST /api/channels: 409 Conflict when channel name already exists")
    void testCreateChannel_DuplicateName() throws Exception {
        CreateChannelRequest request = new CreateChannelRequest("Engineering", "Desc", ChannelType.PUBLIC);

        when(channelService.createChannel(any(CreateChannelRequest.class), eq("admin-user-id")))
                .thenThrow(new ResourceAlreadyExistsException("A channel with name 'Engineering' already exists."));

        mockMvc.perform(post("/api/channels")
                        .principal(superAdminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("A channel with name 'Engineering' already exists."));
    }

    @Test
    @DisplayName("GET /api/channels: 200 OK returns list of channels")
    void testGetAllChannels_Success() throws Exception {
        ChannelResponse c1 = new ChannelResponse("c1", "News", "Desc", ChannelType.PUBLIC, "admin", Instant.now(), Instant.now(), true);
        when(channelService.getAllChannels()).thenReturn(List.of(c1));

        mockMvc.perform(get("/api/channels"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].id").value("c1"))
                .andExpect(jsonPath("$.data[0].name").value("News"));
    }

    @Test
    @DisplayName("GET /api/channels/{channelId}: 200 OK when found")
    void testGetChannelById_Success() throws Exception {
        ChannelResponse c = new ChannelResponse("c1", "Announcements", "Desc", ChannelType.PUBLIC, "admin", Instant.now(), Instant.now(), true);
        when(channelService.getChannelById("c1")).thenReturn(c);

        mockMvc.perform(get("/api/channels/c1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value("c1"))
                .andExpect(jsonPath("$.data.name").value("Announcements"));
    }

    @Test
    @DisplayName("GET /api/channels/{channelId}: 404 Not Found when channel does not exist")
    void testGetChannelById_NotFound() throws Exception {
        when(channelService.getChannelById("missing-id"))
                .thenThrow(new ResourceNotFoundException("Channel not found with ID: missing-id"));

        mockMvc.perform(get("/api/channels/missing-id"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Channel not found with ID: missing-id"));
    }

    @Test
    @DisplayName("POST /api/channels/{channelId}/admins: 201 Created when admin assigned")
    void testAssignChannelAdmin_Success() throws Exception {
        AssignChannelAdminRequest request = new AssignChannelAdminRequest("user-100");
        ChannelAdminResponse response = new ChannelAdminResponse("user-100", "Charlie", "charlie@example.com", Role.USER, Instant.now());

        when(channelService.assignChannelAdmin(eq("ch-1"), any(AssignChannelAdminRequest.class), eq("admin-user-id")))
                .thenReturn(response);

        mockMvc.perform(post("/api/channels/ch-1/admins")
                        .principal(superAdminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Channel admin assigned successfully"))
                .andExpect(jsonPath("$.data.userId").value("user-100"))
                .andExpect(jsonPath("$.data.email").value("charlie@example.com"));
    }

    @Test
    @DisplayName("POST /api/channels/{channelId}/admins: 400 Bad Request when attempting to assign SUPER_ADMIN")
    void testAssignChannelAdmin_SuperAdminRejected() throws Exception {
        AssignChannelAdminRequest request = new AssignChannelAdminRequest("super-admin-id");

        when(channelService.assignChannelAdmin(eq("ch-1"), any(AssignChannelAdminRequest.class), eq("admin-user-id")))
                .thenThrow(new BadRequestException("Super Admin accounts cannot be assigned as Channel Admins."));

        mockMvc.perform(post("/api/channels/ch-1/admins")
                        .principal(superAdminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Super Admin accounts cannot be assigned as Channel Admins."));
    }

    @Test
    @DisplayName("POST /api/channels/{channelId}/admins: 409 Conflict on duplicate assignment")
    void testAssignChannelAdmin_Duplicate() throws Exception {
        AssignChannelAdminRequest request = new AssignChannelAdminRequest("user-100");

        when(channelService.assignChannelAdmin(eq("ch-1"), any(AssignChannelAdminRequest.class), eq("admin-user-id")))
                .thenThrow(new ResourceAlreadyExistsException("User is already an assigned admin for this channel."));

        mockMvc.perform(post("/api/channels/ch-1/admins")
                        .principal(superAdminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("User is already an assigned admin for this channel."));
    }

    @Test
    @DisplayName("GET /api/channels/{channelId}/admins: 200 OK returns assigned admins")
    void testGetChannelAdmins_Success() throws Exception {
        ChannelAdminResponse admin = new ChannelAdminResponse("user-100", "Charlie", "charlie@example.com", Role.USER, Instant.now());
        when(channelService.getChannelAdmins("ch-1")).thenReturn(List.of(admin));

        mockMvc.perform(get("/api/channels/ch-1/admins")
                        .principal(superAdminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].userId").value("user-100"))
                .andExpect(jsonPath("$.data[0].name").value("Charlie"));
    }

    @Test
    @DisplayName("GET /api/channels/{channelId}/admins: 200 OK with empty list when no admins assigned")
    void testGetChannelAdmins_Empty() throws Exception {
        when(channelService.getChannelAdmins("ch-1")).thenReturn(Collections.emptyList());

        mockMvc.perform(get("/api/channels/ch-1/admins")
                        .principal(superAdminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isEmpty());
    }
}
