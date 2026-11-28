package com.samchannel.sam_channel_backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.samchannel.sam_channel_backend.dto.request.LoginRequest;
import com.samchannel.sam_channel_backend.dto.request.RegisterRequest;
import com.samchannel.sam_channel_backend.dto.request.SendOtpRequest;
import com.samchannel.sam_channel_backend.dto.response.ApiResponse;
import com.samchannel.sam_channel_backend.dto.response.AuthResponse;
import com.samchannel.sam_channel_backend.dto.response.UserResponse;
import com.samchannel.sam_channel_backend.enums.Role;
import com.samchannel.sam_channel_backend.exception.GlobalExceptionHandler;
import com.samchannel.sam_channel_backend.exception.InvalidCredentialsException;
import com.samchannel.sam_channel_backend.exception.ResourceAlreadyExistsException;
import com.samchannel.sam_channel_backend.service.AuthService;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private AuthService authService;

    @InjectMocks
    private AuthController authController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("POST /api/auth/send-otp: 200 OK and does not return OTP in body")
    void testSendOtp_Success() throws Exception {
        SendOtpRequest request = new SendOtpRequest("test@example.com");
        when(authService.sendOtp(any(SendOtpRequest.class)))
                .thenReturn(ApiResponse.success("If the address is eligible, an OTP has been sent."));

        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("If the address is eligible, an OTP has been sent."))
                .andExpect(jsonPath("$.data").doesNotExist())
                .andExpect(jsonPath("$.otp").doesNotExist());
    }

    @Test
    @DisplayName("POST /api/auth/send-otp: 400 Bad Request on invalid email")
    void testSendOtp_InvalidEmail() throws Exception {
        SendOtpRequest request = new SendOtpRequest("invalid-email");

        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("POST /api/auth/register: 201 Created returns user details without password hash")
    void testRegister_Success() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Jane Doe",
                "jane@example.com",
                "123456",
                "Pass@12345",
                "Pass@12345"
        );
        UserResponse userResponse = new UserResponse("user-1", "Jane Doe", "jane@example.com", Role.USER);
        when(authService.register(any(RegisterRequest.class)))
                .thenReturn(ApiResponse.success("Registration successful", userResponse));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Registration successful"))
                .andExpect(jsonPath("$.data.id").value("user-1"))
                .andExpect(jsonPath("$.data.name").value("Jane Doe"))
                .andExpect(jsonPath("$.data.email").value("jane@example.com"))
                .andExpect(jsonPath("$.data.role").value("USER"))
                .andExpect(jsonPath("$.data.password").doesNotExist())
                .andExpect(jsonPath("$.data.otp").doesNotExist());
    }

    @Test
    @DisplayName("POST /api/auth/register: 400 Bad Request on weak password")
    void testRegister_WeakPassword() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Jane Doe",
                "jane@example.com",
                "123456",
                "weak", // violates min length and complexity
                "weak"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("POST /api/auth/register: 409 Conflict on duplicate email")
    void testRegister_DuplicateEmail() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Jane Doe",
                "existing@example.com",
                "123456",
                "Pass@12345",
                "Pass@12345"
        );
        when(authService.register(any(RegisterRequest.class)))
                .thenThrow(new ResourceAlreadyExistsException("An account with this email is already registered"));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("An account with this email is already registered"));
    }

    @Test
    @DisplayName("POST /api/auth/login: 200 OK returns JWT accessToken and user profile")
    void testLogin_Success() throws Exception {
        LoginRequest request = new LoginRequest("user@example.com", "Pass@12345");
        UserResponse user = new UserResponse("u-123", "User", "user@example.com", Role.USER);
        AuthResponse authResponse = new AuthResponse("mock.jwt.token", user);

        when(authService.login(any(LoginRequest.class)))
                .thenReturn(ApiResponse.success("Login successful", authResponse));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Login successful"))
                .andExpect(jsonPath("$.data.accessToken").value("mock.jwt.token"))
                .andExpect(jsonPath("$.data.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.data.user.email").value("user@example.com"))
                .andExpect(jsonPath("$.data.user.password").doesNotExist());
    }

    @Test
    @DisplayName("POST /api/auth/login: 401 Unauthorized on invalid credentials")
    void testLogin_InvalidCredentials() throws Exception {
        LoginRequest request = new LoginRequest("user@example.com", "WrongPassword");

        when(authService.login(any(LoginRequest.class)))
                .thenThrow(new InvalidCredentialsException("Invalid email or password"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    @DisplayName("GET /api/auth/me: 200 OK with authenticated user details")
    void testGetCurrentUser_Authenticated() throws Exception {
        UserResponse userResponse = new UserResponse("u-456", "Current User", "me@example.com", Role.USER);
        when(authService.getCurrentUser(any()))
                .thenReturn(ApiResponse.success("User details fetched successfully", userResponse));

        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken("me@example.com", null, null);

        mockMvc.perform(get("/api/auth/me").principal(authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value("u-456"))
                .andExpect(jsonPath("$.data.email").value("me@example.com"))
                .andExpect(jsonPath("$.data.name").value("Current User"))
                .andExpect(jsonPath("$.data.role").value("USER"));
    }
}
