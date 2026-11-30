package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.exception.EmailDeliveryException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String fromEmail;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    public EmailService(
            JavaMailSender mailSender,
            @Value("${app.mail.from:noreply@samchannel.com}") String fromEmail) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
    }

    public void sendOtpEmail(String toEmail, String otp, int validityMinutes) {
        if (mailUsername == null || mailUsername.trim().isEmpty() ||
            mailPassword == null || mailPassword.trim().isEmpty()) {
            log.error("SMTP credentials not configured. Please set spring.mail.username and spring.mail.password.");
            throw new EmailDeliveryException("Email service is not configured. Please provide spring.mail.username and spring.mail.password in application.properties.");
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(
                    message,
                    MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED,
                    StandardCharsets.UTF_8.name()
            );

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("SAM Channel - Verification Code");

            String htmlContent = buildOtpHtmlContent(otp, validityMinutes);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("OTP verification email successfully dispatched to recipient");
        } catch (MessagingException | MailException e) {
            log.error("Failed to send OTP verification email: {}", e.getMessage());
            throw new EmailDeliveryException("Failed to send verification email: " + e.getMessage(), e);
        }
    }

    private String buildOtpHtmlContent(String otp, int validityMinutes) {
        return "<!DOCTYPE html>"
                + "<html>"
                + "<head><meta charset='UTF-8'></head>"
                + "<body style='font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;'>"
                + "<div style='max-width: 500px; margin: auto; background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);'>"
                + "<h2 style='color: #1a73e8; margin-bottom: 10px;'>SAM Channel Verification</h2>"
                + "<p style='color: #555555; font-size: 15px;'>Use the one-time verification code below to complete your registration:</p>"
                + "<div style='text-align: center; margin: 30px 0;'>"
                + "<span style='font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #202124; background: #e8f0fe; padding: 12px 24px; border-radius: 6px; display: inline-block;'>"
                + otp
                + "</span>"
                + "</div>"
                + "<p style='color: #777777; font-size: 13px;'>This code is valid for <strong>" + validityMinutes + " minutes</strong>. Do not share this code with anyone.</p>"
                + "<hr style='border: none; border-top: 1px solid #eeeeee; margin: 20px 0;'/>"
                + "<p style='color: #999999; font-size: 12px;'>If you did not request this verification, please ignore this email.</p>"
                + "</div>"
                + "</body>"
                + "</html>";
    }
}
