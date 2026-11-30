package com.samchannel.sam_channel_backend.repository;

import com.samchannel.sam_channel_backend.entity.Channel;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChannelRepository extends MongoRepository<Channel, String> {
    boolean existsByNameIgnoreCase(String name);
    Optional<Channel> findByNameIgnoreCase(String name);
    List<Channel> findAllByOrderByCreatedAtDesc();
    List<Channel> findAllByActiveTrueOrderByCreatedAtDesc();
}
