package com.samchannel.sam_channel_backend.config;

import com.samchannel.sam_channel_backend.entity.User;
import com.samchannel.sam_channel_backend.enums.Role;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class SuperAdminBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SuperAdminBootstrap.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.super-admin.name:}")
    private String adminName;

    @Value("${app.bootstrap.super-admin.email:}")
    private String adminEmail;

    @Value("${app.bootstrap.super-admin.password:}")
    private String adminPassword;

    public SuperAdminBootstrap(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (adminEmail == null || adminEmail.trim().isEmpty() ||
            adminPassword == null || adminPassword.trim().isEmpty()) {
            log.info("Super Admin bootstrap skipped: SUPER_ADMIN_EMAIL or SUPER_ADMIN_PASSWORD environment variables not provided");
            return;
        }

        String normalizedEmail = adminEmail.trim().toLowerCase();
        String displayName = (adminName != null && !adminName.trim().isEmpty()) ? adminName.trim() : "Super Administrator";

        try {
            boolean superAdminExists = userRepository.existsByRole(Role.SUPER_ADMIN);
            if (superAdminExists) {
                log.info("Super Admin account already exists. Skipping bootstrap initialization.");
                return;
            }

            if (userRepository.existsByEmail(normalizedEmail)) {
                log.warn("User with email '{}' already exists with a different role. Skipping Super Admin creation to prevent conflict.", normalizedEmail);
                return;
            }

            User superAdmin = new User(
                    displayName,
                    normalizedEmail,
                    passwordEncoder.encode(adminPassword),
                    Role.SUPER_ADMIN,
                    true
            );

            userRepository.save(superAdmin);
            log.info("Initial Super Admin successfully initialized for email: {}", normalizedEmail);
        } catch (Exception e) {
            log.error("Failed to bootstrap Super Admin account (database may be offline or uninitialized): {}", e.getMessage());
        }
    }
}
