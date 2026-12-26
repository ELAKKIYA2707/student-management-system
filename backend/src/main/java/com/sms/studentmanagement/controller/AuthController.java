
package com.sms.studentmanagement.controller;

import com.sms.studentmanagement.dto.LoginRequest;
import com.sms.studentmanagement.dto.LoginResponse;
import com.sms.studentmanagement.dto.RegisterRequest;
import com.sms.studentmanagement.dto.ProfileUpdateRequest;
import com.sms.studentmanagement.dto.AdminProfileResponse;
import com.sms.studentmanagement.dto.PasswordChangeRequest;

import com.sms.studentmanagement.entity.Admin;
import com.sms.studentmanagement.service.AuthService;
import com.sms.studentmanagement.security.JwtService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(
            AuthService authService,
            JwtService jwtService) {

        this.authService = authService;
        this.jwtService = jwtService;
    }

    // Register new administrator
    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        return ResponseEntity.ok(
                authService.register(request)
        );
    }

    // Admin Login
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                authService.login(request)
        );
    }

    // Get Admin Profile
    @GetMapping("/profile")
    public ResponseEntity<AdminProfileResponse> getProfile(
            Authentication authentication) {

        Admin admin = authService.getAdminProfile(
                authentication.getName()
        );

        AdminProfileResponse response =
                new AdminProfileResponse(
                        admin.getId(),
                        admin.getName(),
                        admin.getEmail(),
                        admin.getRole(),
                        null,
                        null
                );

        return ResponseEntity.ok(response);
    }

    // Update Admin Profile
    @PutMapping("/profile")
    public ResponseEntity<AdminProfileResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody ProfileUpdateRequest request) {

        Admin admin = authService.updateAdminProfile(
                authentication.getName(),
                request.getName(),
                request.getEmail()
        );

        // Generate fresh JWT after profile update
        String newToken = jwtService.generateToken(
                admin.getEmail(),
                admin.getTokenVersion()
        );

        AdminProfileResponse response =
                new AdminProfileResponse(
                        admin.getId(),
                        admin.getName(),
                        admin.getEmail(),
                        admin.getRole(),
                        newToken,
                        "Bearer"
                );

        return ResponseEntity.ok(response);
    }

    // Change Admin Password
    @PutMapping("/password")
    public ResponseEntity<String> changePassword(
            Authentication authentication,
            @Valid @RequestBody PasswordChangeRequest request) {

        authService.changePassword(
                authentication.getName(),
                request.getCurrentPassword(),
                request.getNewPassword(),
                request.getConfirmPassword()
        );

        return ResponseEntity.ok(
                "Password changed successfully"
        );
    }
}
