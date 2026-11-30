package com.samchannel.sam_channel_backend.repository;

import com.samchannel.sam_channel_backend.entity.ChannelAdminAssignment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChannelAdminAssignmentRepository extends MongoRepository<ChannelAdminAssignment, String> {
    boolean existsByChannelIdAndUserId(String channelId, String userId);
    List<ChannelAdminAssignment> findAllByChannelId(String channelId);
    List<ChannelAdminAssignment> findAllByUserId(String userId);
    Optional<ChannelAdminAssignment> findByChannelIdAndUserId(String channelId, String userId);
    void deleteByChannelIdAndUserId(String channelId, String userId);
}
