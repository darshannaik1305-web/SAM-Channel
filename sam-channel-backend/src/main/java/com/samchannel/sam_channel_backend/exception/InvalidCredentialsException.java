package com.samchannel.sam_channel_backend.exception;

public class InvalidCredentialsException extends ApiException {
    public InvalidCredentialsException(String message) {
        super(message);
    }
}
