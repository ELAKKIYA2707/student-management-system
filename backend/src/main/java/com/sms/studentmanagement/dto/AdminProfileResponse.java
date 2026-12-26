
package com.sms.studentmanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AdminProfileResponse {

    private Long id;
    private String name;
    private String email;
    private String role;

    // New JWT token after profile update
    private String token;
    private String tokenType;
}
