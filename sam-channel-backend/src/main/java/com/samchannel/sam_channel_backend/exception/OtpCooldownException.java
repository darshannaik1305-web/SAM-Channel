package com.samchannel.sam_channel_backend.exception;

public class OtpCooldownException extends ApiException {
    public OtpCooldownException(String message) {
        super(message);
    }
}
