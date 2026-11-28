package com.samchannel.sam_channel_backend.exception;

public class AccountDisabledException extends ApiException {
    public AccountDisabledException(String message) {
        super(message);
    }
}
