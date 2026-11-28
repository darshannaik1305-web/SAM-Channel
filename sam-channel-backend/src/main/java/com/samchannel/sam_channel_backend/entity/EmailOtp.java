package com.samchannel.sam_channel_backend.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "email_otps")
@CompoundIndexes({
    @CompoundIndex(name = "email_created_idx", def = "{'email': 1, 'createdAt': -1}")
})
public class EmailOtp {

    @Id
    private String id;

    @Indexed
    private String email;

    private String otpHash;

    private Instant expiresAt;

    private int attempts = 0;

    private Instant lastSentAt;

    private boolean consumed = false;

    @Indexed(expireAfter = "10m")
    @CreatedDate
    private Instant createdAt = Instant.now();

    public EmailOtp() {
    }

    public EmailOtp(String email, String otpHash, Instant expiresAt, Instant lastSentAt) {
        this.email = email != null ? email.trim().toLowerCase() : null;
        this.otpHash = otpHash;
        this.expiresAt = expiresAt;
        this.lastSentAt = lastSentAt;
        this.attempts = 0;
        this.consumed = false;
        this.createdAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email != null ? email.trim().toLowerCase() : null;
    }

    public String getOtpHash() {
        return otpHash;
    }

    public void setOtpHash(String otpHash) {
        this.otpHash = otpHash;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(Instant expiresAt) {
        this.expiresAt = expiresAt;
    }

    public int getAttempts() {
        return attempts;
    }

    public void setAttempts(int attempts) {
        this.attempts = attempts;
    }

    public void incrementAttempts() {
        this.attempts++;
    }

    public Instant getLastSentAt() {
        return lastSentAt;
    }

    public void setLastSentAt(Instant lastSentAt) {
        this.lastSentAt = lastSentAt;
    }

    public boolean isConsumed() {
        return consumed;
    }

    public void setConsumed(boolean consumed) {
        this.consumed = consumed;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
