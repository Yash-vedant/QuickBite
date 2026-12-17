package com.quickbite.admin.dto;

import com.quickbite.user.entity.UserStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserStatusRequest {

    @NotNull(message = "User status is required")
    private UserStatus status;
}