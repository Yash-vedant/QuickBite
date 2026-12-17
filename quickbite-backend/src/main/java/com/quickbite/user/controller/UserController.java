package com.quickbite.user.controller;

import com.quickbite.user.dto.UserResponse;
import com.quickbite.user.entity.User;
import com.quickbite.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/me")
    public UserResponse getCurrentUser(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getProfileImageUrl(),
                user.getRole(),
                user.getStatus()
        );
    }

    public record Profile(
            @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=50) String firstName,
            @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=50) String lastName,
            @jakarta.validation.constraints.Pattern(regexp="[0-9]{10}") String phone) {}

    @PutMapping("/me")
    @org.springframework.transaction.annotation.Transactional
    public UserResponse update(Authentication authentication, @jakarta.validation.Valid @RequestBody Profile profile) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        user.setFirstName(profile.firstName().strip());
        user.setLastName(profile.lastName().strip());
        user.setPhone(profile.phone());
        userRepository.saveAndFlush(user);
        return getCurrentUser(authentication);
    }

    @GetMapping("/customer")
    public String customerEndpoint() {
        return "Customer endpoint accessed successfully";
    }

    @GetMapping("/admin")
    public String adminEndpoint() {
        return "Admin endpoint accessed successfully";
    }
}