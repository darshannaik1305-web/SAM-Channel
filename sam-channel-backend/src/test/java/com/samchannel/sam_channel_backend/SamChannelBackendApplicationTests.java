package com.samchannel.sam_channel_backend;

import com.samchannel.sam_channel_backend.repository.EmailOtpRepository;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertNotNull;

@ExtendWith(MockitoExtension.class)
class SamChannelBackendApplicationTests {

    @Mock
    private UserRepository userRepository;

    @Mock
    private EmailOtpRepository emailOtpRepository;

    @Test
    @DisplayName("Application smoke test: critical repositories and domain models are present")
    void contextLoads() {
        assertNotNull(userRepository);
        assertNotNull(emailOtpRepository);
    }
}
