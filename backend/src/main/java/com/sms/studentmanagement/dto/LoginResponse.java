
package com.sms.studentmanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginResponse {

    private String token;
    private String tokenType;
    private Long adminId;
    private String name;
    private String email;
    private String role;
}
