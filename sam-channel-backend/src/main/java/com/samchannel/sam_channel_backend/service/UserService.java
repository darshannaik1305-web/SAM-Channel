package com.samchannel.sam_channel_backend.service;

import com.samchannel.sam_channel_backend.dto.response.UserResponse;
import com.samchannel.sam_channel_backend.entity.User;
import com.samchannel.sam_channel_backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Optional<User> findByEmail(String email) {
        if (email == null) return Optional.empty();
        return userRepository.findByEmail(email.trim().toLowerCase());
    }

    public Optional<User> findById(String id) {
        if (id == null) return Optional.empty();
        return userRepository.findById(id);
    }

    public boolean existsByEmail(String email) {
        if (email == null) return false;
        return userRepository.existsByEmail(email.trim().toLowerCase());
    }

    public User save(User user) {
        return userRepository.save(user);
    }

    public UserResponse toUserResponse(User user) {
        if (user == null) return null;
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
