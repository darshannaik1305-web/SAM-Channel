package com.samchannel.sam_channel_backend.exception;

public class EmailDeliveryException extends ApiException {
    public EmailDeliveryException(String message) {
        super(message);
    }

    public EmailDeliveryException(String message, Throwable cause) {
        super(message, cause);
    }
}
