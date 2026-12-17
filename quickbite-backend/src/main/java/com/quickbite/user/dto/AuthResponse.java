package com.quickbite.user.dto;

import com.quickbite.user.entity.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class AuthResponse {

    private UUID userId;
    private String firstName;
    private String lastName;
    private String email;
    private UserRole role;
    private String token;
}