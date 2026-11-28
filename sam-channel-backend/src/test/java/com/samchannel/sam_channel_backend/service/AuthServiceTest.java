package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.dto.request.LoginRequest;
import com.samchannel.sam_channel_backend.dto.request.RegisterRequest;
import com.samchannel.sam_channel_backend.dto.response.ApiResponse;
import com.samchannel.sam_channel_backend.dto.response.AuthResponse;
import com.samchannel.sam_channel_backend.dto.response.UserResponse;
import com.samchannel.sam_channel_backend.entity.User;
import com.samchannel.sam_channel_backend.enums.Role;
import com.samchannel.sam_channel_backend.exception.AccountDisabledException;
import com.samchannel.sam_channel_backend.exception.InvalidCredentialsException;
import com.samchannel.sam_channel_backend.exception.InvalidOtpException;
import com.samchannel.sam_channel_backend.exception.ResourceAlreadyExistsException;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private OtpService otpService;

    @Mock
    private JwtService jwtService;

    @Mock
    private PasswordEncoder passwordEncoder;

    private UserService userService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        userService = new UserService(userRepository);
        authService = new AuthService(userRepository, otpService, userService, jwtService, passwordEncoder);
    }

    @Test
    @DisplayName("Registration: successfully registers user with USER role and BCrypt hashed password")
    void testRegister_Success() {
        RegisterRequest request = new RegisterRequest(
                "Jane Doe",
                "jane@example.com",
                "123456",
                "Secure@Pass123",
                "Secure@Pass123"
        );

        when(userRepository.existsByEmail("jane@example.com")).thenReturn(false);
        doNothing().when(otpService).verifyAndConsumeOtp("jane@example.com", "123456");
        when(passwordEncoder.encode("Secure@Pass123")).thenReturn("$2a$12$hashedPassword");

        User savedUser = new User("Jane Doe", "jane@example.com", "$2a$12$hashedPassword", Role.USER, true);
        savedUser.setId("generated-user-id");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        ApiResponse<UserResponse> response = authService.register(request);

        assertTrue(response.isSuccess());
        assertEquals("Registration successful", response.getMessage());
        assertNotNull(response.getData());
        assertEquals("generated-user-id", response.getData().getId());
        assertEquals("Jane Doe", response.getData().getName());
        assertEquals("jane@example.com", response.getData().getEmail());
        assertEquals(Role.USER, response.getData().getRole()); // Mandatory USER role

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User created = userCaptor.getValue();
        assertEquals(Role.USER, created.getRole());
        assertEquals("$2a$12$hashedPassword", created.getPassword());
    }

    @Test
    @DisplayName("Registration: fails when password and confirmPassword do not match")
    void testRegister_PasswordMismatch() {
        RegisterRequest request = new RegisterRequest(
                "Jane Doe",
                "jane@example.com",
                "123456",
                "Secure@Pass123",
                "Different@Pass123"
        );

        InvalidCredentialsException ex = assertThrows(InvalidCredentialsException.class, () ->
                authService.register(request)
        );
        assertEquals("Passwords do not match", ex.getMessage());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Registration: fails when email is already registered")
    void testRegister_DuplicateEmail() {
        RegisterRequest request = new RegisterRequest(
                "Jane Doe",
                "duplicate@example.com",
                "123456",
                "Secure@Pass123",
                "Secure@Pass123"
        );

        when(userRepository.existsByEmail("duplicate@example.com")).thenReturn(true);

        assertThrows(ResourceAlreadyExistsException.class, () -> authService.register(request));
        verify(otpService, never()).verifyAndConsumeOtp(any(), any());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Registration: no account created if OTP verification fails")
    void testRegister_OtpVerificationFails() {
        RegisterRequest request = new RegisterRequest(
                "Jane Doe",
                "user@example.com",
                "999999",
                "Secure@Pass123",
                "Secure@Pass123"
        );

        when(userRepository.existsByEmail("user@example.com")).thenReturn(false);
        doThrow(new InvalidOtpException("Invalid OTP"))
                .when(otpService).verifyAndConsumeOtp("user@example.com", "999999");

        assertThrows(InvalidOtpException.class, () -> authService.register(request));
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Login: successful login returns JWT token and user details")
    void testLogin_Success() {
        LoginRequest request = new LoginRequest("user@example.com", "Secure@Pass123");
        User user = new User("User Name", "user@example.com", "$2a$12$hashedPassword", Role.USER, true);
        user.setId("user-id-123");

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Secure@Pass123", "$2a$12$hashedPassword")).thenReturn(true);
        when(jwtService.generateToken("user-id-123", "user@example.com", Role.USER)).thenReturn("mocked.jwt.token");

        ApiResponse<AuthResponse> response = authService.login(request);

        assertTrue(response.isSuccess());
        assertEquals("Login successful", response.getMessage());
        assertEquals("mocked.jwt.token", response.getData().getAccessToken());
        assertEquals("Bearer", response.getData().getTokenType());
        assertEquals("user@example.com", response.getData().getUser().getEmail());
        assertEquals("user-id-123", response.getData().getUser().getId());
    }

    @Test
    @DisplayName("Login: incorrect password throws InvalidCredentialsException")
    void testLogin_IncorrectPassword() {
        LoginRequest request = new LoginRequest("user@example.com", "WrongPassword");
        User user = new User("User", "user@example.com", "$2a$12$hash", Role.USER, true);

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("WrongPassword", "$2a$12$hash")).thenReturn(false);

        assertThrows(InvalidCredentialsException.class, () -> authService.login(request));
        verify(jwtService, never()).generateToken(any(), any(), any());
    }

    @Test
    @DisplayName("Login: unknown email throws InvalidCredentialsException")
    void testLogin_UnknownEmail() {
        LoginRequest request = new LoginRequest("unknown@example.com", "Password123");
        when(userRepository.findByEmail("unknown@example.com")).thenReturn(Optional.empty());

        assertThrows(InvalidCredentialsException.class, () -> authService.login(request));
    }

    @Test
    @DisplayName("Login: disabled account throws AccountDisabledException")
    void testLogin_DisabledAccount() {
        LoginRequest request = new LoginRequest("disabled@example.com", "Pass123");
        User disabledUser = new User("Disabled", "disabled@example.com", "$2a$12$hash", Role.USER, false);

        when(userRepository.findByEmail("disabled@example.com")).thenReturn(Optional.of(disabledUser));
        when(passwordEncoder.matches("Pass123", "$2a$12$hash")).thenReturn(true);

        assertThrows(AccountDisabledException.class, () -> authService.login(request));
        verify(jwtService, never()).generateToken(any(), any(), any());
    }

    @Test
    @DisplayName("Current user: successfully returns details of authenticated user")
    void testGetCurrentUser_Success() {
        Authentication auth = mock(Authentication.class);
        when(auth.isAuthenticated()).thenReturn(true);
        when(auth.getName()).thenReturn("active@example.com");

        User user = new User("Active User", "active@example.com", "hashed", Role.USER, true);
        user.setId("active-id");
        when(userRepository.findByEmail("active@example.com")).thenReturn(Optional.of(user));

        ApiResponse<UserResponse> response = authService.getCurrentUser(auth);

        assertTrue(response.isSuccess());
        assertEquals("active-id", response.getData().getId());
        assertEquals("active@example.com", response.getData().getEmail());
        assertEquals("Active User", response.getData().getName());
        assertEquals(Role.USER, response.getData().getRole());
    }
}
