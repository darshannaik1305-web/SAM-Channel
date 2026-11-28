package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.entity.EmailOtp;
import com.samchannel.sam_channel_backend.exception.InvalidOtpException;
import com.samchannel.sam_channel_backend.exception.OtpCooldownException;
import com.samchannel.sam_channel_backend.exception.ResourceAlreadyExistsException;
import com.samchannel.sam_channel_backend.repository.EmailOtpRepository;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);

    private static final int OTP_EXPIRATION_MINUTES = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 60;
    private static final int MAX_VERIFICATION_ATTEMPTS = 5;

    private final EmailOtpRepository emailOtpRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public OtpService(EmailOtpRepository emailOtpRepository,
                      UserRepository userRepository,
                      EmailService emailService,
                      PasswordEncoder passwordEncoder) {
        this.emailOtpRepository = emailOtpRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    public void sendRegistrationOtp(String rawEmail) {
        if (rawEmail == null || rawEmail.trim().isEmpty()) {
            throw new InvalidOtpException("Email is required");
        }
        String email = rawEmail.trim().toLowerCase();

        // 1. Check if email is already registered
        if (userRepository.existsByEmail(email)) {
            throw new ResourceAlreadyExistsException("An account with this email is already registered");
        }

        Instant now = Instant.now();

        // 2. Check resend cooldown
        Optional<EmailOtp> latestOtpOpt = emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email);
        if (latestOtpOpt.isPresent()) {
            EmailOtp latest = latestOtpOpt.get();
            if (latest.getLastSentAt() != null) {
                long secondsSinceLastSent = Duration.between(latest.getLastSentAt(), now).getSeconds();
                if (secondsSinceLastSent < RESEND_COOLDOWN_SECONDS) {
                    long remainingCooldown = RESEND_COOLDOWN_SECONDS - secondsSinceLastSent;
                    throw new OtpCooldownException("Please wait " + remainingCooldown + " seconds before requesting another OTP");
                }
            }
        }

        // 3. Invalidate prior active OTPs
        List<EmailOtp> activeOtps = emailOtpRepository.findAllByEmailAndConsumedFalse(email);
        for (EmailOtp active : activeOtps) {
            active.setConsumed(true);
        }
        if (!activeOtps.isEmpty()) {
            emailOtpRepository.saveAll(activeOtps);
        }

        // 4. Generate cryptographically secure 6-digit OTP
        int otpNumber = secureRandom.nextInt(1_000_000);
        String plainOtp = String.format("%06d", otpNumber);

        // 5. Store BCrypt hash of OTP
        String otpHash = passwordEncoder.encode(plainOtp);
        Instant expiresAt = now.plus(OTP_EXPIRATION_MINUTES, ChronoUnit.MINUTES);

        EmailOtp newOtp = new EmailOtp(email, otpHash, expiresAt, now);
        emailOtpRepository.save(newOtp);

        // 6. Deliver via SMTP
        emailService.sendOtpEmail(email, plainOtp, OTP_EXPIRATION_MINUTES);
    }

    public void verifyAndConsumeOtp(String rawEmail, String plainOtp) {
        if (rawEmail == null || plainOtp == null) {
            throw new InvalidOtpException("Email and OTP are required");
        }
        String email = rawEmail.trim().toLowerCase();
        Instant now = Instant.now();

        Optional<EmailOtp> otpOpt = emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email);
        if (otpOpt.isEmpty()) {
            throw new InvalidOtpException("No active OTP found for this email. Please request a new OTP.");
        }

        EmailOtp otpRecord = otpOpt.get();

        // Check expiration
        if (now.isAfter(otpRecord.getExpiresAt())) {
            otpRecord.setConsumed(true);
            emailOtpRepository.save(otpRecord);
            throw new InvalidOtpException("OTP has expired. Please request a new one.");
        }

        // Check maximum attempts limit
        if (otpRecord.getAttempts() >= MAX_VERIFICATION_ATTEMPTS) {
            otpRecord.setConsumed(true);
            emailOtpRepository.save(otpRecord);
            throw new InvalidOtpException("Maximum OTP verification attempts exceeded. Please request a new OTP.");
        }

        // Verify OTP hash
        boolean matches = passwordEncoder.matches(plainOtp, otpRecord.getOtpHash());
        if (!matches) {
            otpRecord.incrementAttempts();
            int remaining = MAX_VERIFICATION_ATTEMPTS - otpRecord.getAttempts();
            if (remaining <= 0) {
                otpRecord.setConsumed(true);
            }
            emailOtpRepository.save(otpRecord);

            if (remaining <= 0) {
                throw new InvalidOtpException("Invalid OTP. Maximum attempts exceeded. Please request a new OTP.");
            }
            throw new InvalidOtpException("Invalid OTP. " + remaining + " attempt(s) remaining.");
        }

        // Mark OTP consumed atomically
        otpRecord.setConsumed(true);
        emailOtpRepository.save(otpRecord);
    }
}
