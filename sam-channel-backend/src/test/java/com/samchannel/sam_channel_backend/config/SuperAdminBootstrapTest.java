package com.samchannel.sam_channel_backend.config;

import com.samchannel.sam_channel_backend.entity.User;
import com.samchannel.sam_channel_backend.enums.Role;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SuperAdminBootstrapTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    @DisplayName("Bootstrap: creates initial Super Admin when none exists")
    void testBootstrap_CreatesSuperAdmin() {
        SuperAdminBootstrap bootstrap = new SuperAdminBootstrap(userRepository, passwordEncoder);
        ReflectionTestUtils.setField(bootstrap, "adminName", "Global Admin");
        ReflectionTestUtils.setField(bootstrap, "adminEmail", "admin@samchannel.com");
        ReflectionTestUtils.setField(bootstrap, "adminPassword", "Admin@Secure2026");

        when(userRepository.existsByRole(Role.SUPER_ADMIN)).thenReturn(false);
        when(userRepository.existsByEmail("admin@samchannel.com")).thenReturn(false);
        when(passwordEncoder.encode("Admin@Secure2026")).thenReturn("$2a$12$hashedAdminPass");

        bootstrap.run();

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User created = captor.getValue();

        assertEquals("Global Admin", created.getName());
        assertEquals("admin@samchannel.com", created.getEmail());
        assertEquals(Role.SUPER_ADMIN, created.getRole());
        assertEquals("$2a$12$hashedAdminPass", created.getPassword());
        assertTrue(created.isEnabled());
    }

    @Test
    @DisplayName("Bootstrap: skips creation and does not overwrite password if Super Admin already exists")
    void testBootstrap_AlreadyExists() {
        SuperAdminBootstrap bootstrap = new SuperAdminBootstrap(userRepository, passwordEncoder);
        ReflectionTestUtils.setField(bootstrap, "adminName", "Admin");
        ReflectionTestUtils.setField(bootstrap, "adminEmail", "admin@samchannel.com");
        ReflectionTestUtils.setField(bootstrap, "adminPassword", "NewPassword123");

        when(userRepository.existsByRole(Role.SUPER_ADMIN)).thenReturn(true);

        bootstrap.run();

        verify(userRepository, never()).save(any());
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    @DisplayName("Bootstrap: skips gracefully when environment variables are not provided")
    void testBootstrap_CredentialsMissing() {
        SuperAdminBootstrap bootstrap = new SuperAdminBootstrap(userRepository, passwordEncoder);
        ReflectionTestUtils.setField(bootstrap, "adminEmail", "");
        ReflectionTestUtils.setField(bootstrap, "adminPassword", "");

        bootstrap.run();

        verify(userRepository, never()).existsByRole(any());
        verify(userRepository, never()).save(any());
    }
}
