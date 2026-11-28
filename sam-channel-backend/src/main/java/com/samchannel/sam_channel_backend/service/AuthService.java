package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.dto.request.LoginRequest;
import com.samchannel.sam_channel_backend.dto.request.RegisterRequest;
import com.samchannel.sam_channel_backend.dto.request.SendOtpRequest;
import com.samchannel.sam_channel_backend.dto.response.ApiResponse;
import com.samchannel.sam_channel_backend.dto.response.AuthResponse;
import com.samchannel.sam_channel_backend.dto.response.UserResponse;
import com.samchannel.sam_channel_backend.entity.User;
import com.samchannel.sam_channel_backend.enums.Role;
import com.samchannel.sam_channel_backend.exception.AccountDisabledException;
import com.samchannel.sam_channel_backend.exception.InvalidCredentialsException;
import com.samchannel.sam_channel_backend.exception.ResourceAlreadyExistsException;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final OtpService otpService;
    private final UserService userService;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository,
                       OtpService otpService,
                       UserService userService,
                       JwtService jwtService,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.otpService = otpService;
        this.userService = userService;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    public ApiResponse<Void> sendOtp(SendOtpRequest request) {
        otpService.sendRegistrationOtp(request.getEmail());
        return ApiResponse.success("If the address is eligible, an OTP has been sent.");
    }

    public ApiResponse<UserResponse> register(RegisterRequest request) {
        // 1. Password confirmation check
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new InvalidCredentialsException("Passwords do not match");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();

        // 2. Email uniqueness check
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResourceAlreadyExistsException("An account with this email is already registered");
        }

        // 3. Verify and consume OTP
        otpService.verifyAndConsumeOtp(normalizedEmail, request.getOtp());

        // 4. BCrypt hash password
        String hashedPassword = passwordEncoder.encode(request.getPassword());

        // 5. Create user with USER role automatically (strictly never allow public registration of admin roles)
        User user = new User(
                request.getName().trim(),
                normalizedEmail,
                hashedPassword,
                Role.USER,
                true
        );

        User savedUser = userRepository.save(user);

        return ApiResponse.success("Registration successful", userService.toUserResponse(savedUser));
    }

    public ApiResponse<AuthResponse> login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        if (!user.isEnabled()) {
            throw new AccountDisabledException("Account is disabled. Please contact administrator.");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        UserResponse userResponse = userService.toUserResponse(user);
        AuthResponse authResponse = new AuthResponse(token, userResponse);

        return ApiResponse.success("Login successful", authResponse);
    }

    public ApiResponse<UserResponse> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new InvalidCredentialsException("Unauthorized access");
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new InvalidCredentialsException("User not found"));

        return ApiResponse.success("User details fetched successfully", userService.toUserResponse(user));
    }
}
