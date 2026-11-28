package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.entity.EmailOtp;
import com.samchannel.sam_channel_backend.exception.InvalidOtpException;
import com.samchannel.sam_channel_backend.exception.OtpCooldownException;
import com.samchannel.sam_channel_backend.exception.ResourceAlreadyExistsException;
import com.samchannel.sam_channel_backend.repository.EmailOtpRepository;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.MailSendException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OtpServiceTest {

    @Mock
    private EmailOtpRepository emailOtpRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private EmailService emailService;

    @Mock
    private PasswordEncoder passwordEncoder;

    private OtpService otpService;

    @BeforeEach
    void setUp() {
        otpService = new OtpService(emailOtpRepository, userRepository, emailService, passwordEncoder);
    }

    @Test
    @DisplayName("Send OTP: successfully generates, hashes, saves OTP and dispatches email")
    void testSendRegistrationOtp_Success() {
        String email = "NewUser@Example.com";
        when(userRepository.existsByEmail("newuser@example.com")).thenReturn(false);
        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc("newuser@example.com"))
                .thenReturn(Optional.empty());
        when(emailOtpRepository.findAllByEmailAndConsumedFalse("newuser@example.com"))
                .thenReturn(Collections.emptyList());
        when(passwordEncoder.encode(anyString())).thenReturn("$2a$12$hashedOtp");

        otpService.sendRegistrationOtp(email);

        ArgumentCaptor<EmailOtp> otpCaptor = ArgumentCaptor.forClass(EmailOtp.class);
        verify(emailOtpRepository).save(otpCaptor.capture());
        EmailOtp saved = otpCaptor.getValue();

        assertEquals("newuser@example.com", saved.getEmail());
        assertEquals("$2a$12$hashedOtp", saved.getOtpHash());
        assertFalse(saved.isConsumed());
        assertEquals(0, saved.getAttempts());
        assertNotNull(saved.getExpiresAt());
        assertTrue(saved.getExpiresAt().isAfter(Instant.now()));

        verify(emailService).sendOtpEmail(eq("newuser@example.com"), anyString(), eq(5));
    }

    @Test
    @DisplayName("Send OTP: throws ResourceAlreadyExistsException if email is already registered")
    void testSendRegistrationOtp_AlreadyRegistered() {
        when(userRepository.existsByEmail("existing@example.com")).thenReturn(true);

        assertThrows(ResourceAlreadyExistsException.class, () ->
                otpService.sendRegistrationOtp("existing@example.com")
        );
        verify(emailOtpRepository, never()).save(any());
        verify(emailService, never()).sendOtpEmail(any(), any(), anyInt());
    }

    @Test
    @DisplayName("Send OTP: enforces 60-second cooldown on repeated requests")
    void testSendRegistrationOtp_CooldownActive() {
        String email = "cooldown@example.com";
        EmailOtp recentOtp = new EmailOtp(email, "hash", Instant.now().plus(5, ChronoUnit.MINUTES), Instant.now().minusSeconds(20));

        when(userRepository.existsByEmail(email)).thenReturn(false);
        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(recentOtp));

        assertThrows(OtpCooldownException.class, () -> otpService.sendRegistrationOtp(email));
        verify(emailService, never()).sendOtpEmail(any(), any(), anyInt());
    }

    @Test
    @DisplayName("Send OTP: invalidates prior unconsumed OTPs when issuing new OTP")
    void testSendRegistrationOtp_InvalidatesPriorOtps() {
        String email = "user@example.com";
        EmailOtp oldOtp = new EmailOtp(email, "oldHash", Instant.now().plus(5, ChronoUnit.MINUTES), Instant.now().minusSeconds(70));

        when(userRepository.existsByEmail(email)).thenReturn(false);
        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(oldOtp));
        when(emailOtpRepository.findAllByEmailAndConsumedFalse(email))
                .thenReturn(List.of(oldOtp));
        when(passwordEncoder.encode(anyString())).thenReturn("newHash");

        otpService.sendRegistrationOtp(email);

        assertTrue(oldOtp.isConsumed());
        verify(emailOtpRepository).saveAll(List.of(oldOtp));
        verify(emailOtpRepository).save(any(EmailOtp.class));
    }

    @Test
    @DisplayName("Send OTP: propagates exception if email delivery fails")
    void testSendRegistrationOtp_EmailDeliveryFailure() {
        String email = "deliverfail@example.com";
        when(userRepository.existsByEmail(email)).thenReturn(false);
        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString())).thenReturn("hash");
        doThrow(new MailSendException("SMTP server down"))
                .when(emailService).sendOtpEmail(eq(email), anyString(), eq(5));

        assertThrows(MailSendException.class, () -> otpService.sendRegistrationOtp(email));
    }

    @Test
    @DisplayName("Verify OTP: successfully verifies correct OTP and marks it consumed")
    void testVerifyAndConsumeOtp_Success() {
        String email = "verify@example.com";
        String plainOtp = "123456";
        EmailOtp otp = new EmailOtp(email, "validHash", Instant.now().plus(5, ChronoUnit.MINUTES), Instant.now());

        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(otp));
        when(passwordEncoder.matches(plainOtp, "validHash")).thenReturn(true);

        otpService.verifyAndConsumeOtp(email, plainOtp);

        assertTrue(otp.isConsumed());
        verify(emailOtpRepository).save(otp);
    }

    @Test
    @DisplayName("Verify OTP: rejects expired OTP")
    void testVerifyAndConsumeOtp_Expired() {
        String email = "expired@example.com";
        EmailOtp expiredOtp = new EmailOtp(email, "hash", Instant.now().minusSeconds(10), Instant.now().minus(6, ChronoUnit.MINUTES));

        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(expiredOtp));

        InvalidOtpException ex = assertThrows(InvalidOtpException.class, () ->
                otpService.verifyAndConsumeOtp(email, "123456")
        );
        assertTrue(ex.getMessage().contains("expired"));
        assertTrue(expiredOtp.isConsumed());
        verify(emailOtpRepository).save(expiredOtp);
    }

    @Test
    @DisplayName("Verify OTP: increments attempt count on incorrect OTP")
    void testVerifyAndConsumeOtp_Incorrect() {
        String email = "wrong@example.com";
        EmailOtp otp = new EmailOtp(email, "hash", Instant.now().plus(5, ChronoUnit.MINUTES), Instant.now());
        otp.setAttempts(1);

        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(otp));
        when(passwordEncoder.matches("000000", "hash")).thenReturn(false);

        InvalidOtpException ex = assertThrows(InvalidOtpException.class, () ->
                otpService.verifyAndConsumeOtp(email, "000000")
        );
        assertTrue(ex.getMessage().contains("attempt(s) remaining"));
        assertEquals(2, otp.getAttempts());
        assertFalse(otp.isConsumed());
        verify(emailOtpRepository).save(otp);
    }

    @Test
    @DisplayName("Verify OTP: locks and consumes OTP after 5 failed attempts")
    void testVerifyAndConsumeOtp_MaxAttemptsExceeded() {
        String email = "max@example.com";
        EmailOtp otp = new EmailOtp(email, "hash", Instant.now().plus(5, ChronoUnit.MINUTES), Instant.now());
        otp.setAttempts(4); // 4th attempt already used; this 5th one fails

        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(email))
                .thenReturn(Optional.of(otp));
        when(passwordEncoder.matches("wrong", "hash")).thenReturn(false);

        InvalidOtpException ex = assertThrows(InvalidOtpException.class, () ->
                otpService.verifyAndConsumeOtp(email, "wrong")
        );
        assertTrue(ex.getMessage().contains("Maximum attempts exceeded"));
        assertEquals(5, otp.getAttempts());
        assertTrue(otp.isConsumed());
        verify(emailOtpRepository).save(otp);
    }

    @Test
    @DisplayName("Verify OTP: throws InvalidOtpException when no unconsumed OTP exists")
    void testVerifyAndConsumeOtp_NoActiveOtp() {
        when(emailOtpRepository.findTopByEmailAndConsumedFalseOrderByCreatedAtDesc("none@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(InvalidOtpException.class, () ->
                otpService.verifyAndConsumeOtp("none@example.com", "123456")
        );
    }
}
