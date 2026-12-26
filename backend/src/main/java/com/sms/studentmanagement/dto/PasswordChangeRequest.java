
package com.sms.studentmanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PasswordChangeRequest {

    @NotBlank(message = "Current password is required")
    private String currentPassword;

    @NotBlank(message = "New password is required")
    @Size(
        min = 8,
        max = 72,
        message = "New password must contain 8 to 72 characters"
    )
    private String newPassword;

    @NotBlank(message = "Please confirm your new password")
    @Size(max = 72, message = "Password cannot exceed 72 characters")
    private String confirmPassword;
}
