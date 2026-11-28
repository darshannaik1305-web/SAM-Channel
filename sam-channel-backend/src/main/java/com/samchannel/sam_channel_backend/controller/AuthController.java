package com.samchannel.sam_channel_backend.controller;

import com.samchannel.sam_channel_backend.dto.request.LoginRequest;
import com.samchannel.sam_channel_backend.dto.request.RegisterRequest;
import com.samchannel.sam_channel_backend.dto.request.SendOtpRequest;
import com.samchannel.sam_channel_backend.dto.response.ApiResponse;
import com.samchannel.sam_channel_backend.dto.response.AuthResponse;
import com.samchannel.sam_channel_backend.dto.response.UserResponse;
import com.samchannel.sam_channel_backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/send-otp")
    public ResponseEntity<ApiResponse<Void>> sendOtp(@Valid @RequestBody SendOtpRequest request) {
        ApiResponse<Void> response = authService.sendOtp(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserResponse>> register(@Valid @RequestBody RegisterRequest request) {
        ApiResponse<UserResponse> response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        ApiResponse<AuthResponse> response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(Authentication authentication) {
        ApiResponse<UserResponse> response = authService.getCurrentUser(authentication);
        return ResponseEntity.ok(response);
    }
}
