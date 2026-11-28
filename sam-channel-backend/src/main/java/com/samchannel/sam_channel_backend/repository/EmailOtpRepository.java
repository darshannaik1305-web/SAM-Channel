package com.samchannel.sam_channel_backend.repository;

import com.samchannel.sam_channel_backend.entity.EmailOtp;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmailOtpRepository extends MongoRepository<EmailOtp, String> {
    Optional<EmailOtp> findTopByEmailAndConsumedFalseOrderByCreatedAtDesc(String email);
    List<EmailOtp> findAllByEmailAndConsumedFalse(String email);
    void deleteByEmail(String email);
}
