package com.sms.studentmanagement.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record StudentRequest(

    @NotBlank(message = "Student code is required")
    String studentCode,

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    String firstName,

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    String lastName,

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email")
    String email,

    @Pattern(
        regexp = "^$|^[0-9+()\\- ]{7,15}$",
        message = "Enter a valid phone number"
    )
    String phone,

    String gender,

    @Past(message = "Date of birth must be in the past")
    LocalDate dateOfBirth,

    String department,

    String course,

    LocalDate admissionDate,

    @Size(max = 500)
    String address,

    String status

) {}
