
package com.sms.studentmanagement.service;

import com.sms.studentmanagement.dto.LoginRequest;
import com.sms.studentmanagement.dto.LoginResponse;
import com.sms.studentmanagement.dto.RegisterRequest;

import com.sms.studentmanagement.entity.Admin;
import com.sms.studentmanagement.repository.AdminRepository;
import com.sms.studentmanagement.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Register a new administrator
    @Transactional
    public LoginResponse register(RegisterRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Registration details are required");
        }

        String name = request.getName() == null
                ? ""
                : request.getName().trim();

        String email = request.getEmail() == null
                ? ""
                : request.getEmail().trim().toLowerCase(Locale.ROOT);

        String password = request.getPassword();
        String confirmPassword = request.getConfirmPassword();

        if (name.isEmpty() || email.isEmpty()) {
            throw new IllegalArgumentException(
                    "Name and email are required");
        }

        if (name.length() > 100) {
            throw new IllegalArgumentException(
                    "Name cannot exceed 100 characters");
        }

        if (email.length() > 150) {
            throw new IllegalArgumentException(
                    "Email cannot exceed 150 characters");
        }

        if (password == null
                || password.length() < 8
                || password.length() > 72) {

            throw new IllegalArgumentException(
                    "Password must contain 8 to 72 characters");
        }

        if (confirmPassword == null
                || !password.equals(confirmPassword)) {

            throw new IllegalArgumentException(
                    "Passwords do not match");
        }

        if (adminRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException(
                    "This email address is already registered");
        }

        Admin admin = new Admin();

        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));

        // Every registered account receives its own ADMIN role
        admin.setRole("ADMIN");
        admin.setTokenVersion(0);

        Admin savedAdmin = adminRepository.save(admin);

        String token = jwtService.generateToken(
                savedAdmin.getEmail(),
                savedAdmin.getTokenVersion()
        );

        return new LoginResponse(
                token,
                "Bearer",
                savedAdmin.getId(),
                savedAdmin.getName(),
                savedAdmin.getEmail(),
                savedAdmin.getRole()
        );
    }

    // Admin Login
    public LoginResponse login(LoginRequest request) {

        if (request == null
                || request.getEmail() == null
                || request.getPassword() == null) {

            throw new IllegalArgumentException(
                    "Email and password are required");
        }

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (email.isEmpty() || request.getPassword().isEmpty()) {
            throw new IllegalArgumentException(
                    "Email and password are required");
        }

        Admin admin = adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(),
                admin.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid email or password");
        }

        String token = jwtService.generateToken(
                admin.getEmail(),
                admin.getTokenVersion()
        );

        return new LoginResponse(
                token,
                "Bearer",
                admin.getId(),
                admin.getName(),
                admin.getEmail(),
                admin.getRole()
        );
    }

    // Get Admin Profile
    public Admin getAdminProfile(String email) {

        return adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Admin not found"));
    }

    // Update Admin Profile
    @Transactional
    public Admin updateAdminProfile(
            String currentEmail,
            String name,
            String email) {

        Admin admin = adminRepository.findByEmailIgnoreCase(currentEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException("Admin not found"));

        String newName = name == null ? "" : name.trim();

        String newEmail = email == null
                ? ""
                : email.trim().toLowerCase(Locale.ROOT);

        if (newName.isEmpty() || newEmail.isEmpty()) {
            throw new IllegalArgumentException(
                    "Name and email cannot be empty");
        }

        if (newName.length() > 100) {
            throw new IllegalArgumentException(
                    "Name cannot exceed 100 characters");
        }

        if (newEmail.length() > 150) {
            throw new IllegalArgumentException(
                    "Email cannot exceed 150 characters");
        }

        if (!admin.getEmail().equalsIgnoreCase(newEmail)
                && adminRepository.existsByEmailIgnoreCase(newEmail)) {

            throw new IllegalArgumentException(
                    "This email address is already registered");
        }

        boolean emailChanged =
                !admin.getEmail().equalsIgnoreCase(newEmail);

        admin.setName(newName);
        admin.setEmail(newEmail);

        // Invalidate previously issued tokens when email changes
        if (emailChanged) {
            admin.setTokenVersion(admin.getTokenVersion() + 1);
        }

        return adminRepository.save(admin);
    }

    // Change Admin Password
    @Transactional
    public void changePassword(
            String email,
            String currentPassword,
            String newPassword,
            String confirmPassword) {

        Admin admin = adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Admin not found"));

        if (currentPassword == null
                || currentPassword.isBlank()
                || newPassword == null
                || newPassword.isBlank()
                || confirmPassword == null
                || confirmPassword.isBlank()) {

            throw new IllegalArgumentException(
                    "All password fields are required");
        }

        if (!passwordEncoder.matches(
                currentPassword,
                admin.getPassword())) {

            throw new IllegalArgumentException(
                    "Current password is incorrect");
        }

        if (newPassword.length() < 8 || newPassword.length() > 72) {
            throw new IllegalArgumentException(
                    "New password must contain 8 to 72 characters");
        }

        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException(
                    "New passwords do not match");
        }

        if (passwordEncoder.matches(
                newPassword,
                admin.getPassword())) {

            throw new IllegalArgumentException(
                    "New password must be different from current password");
        }

        admin.setPassword(passwordEncoder.encode(newPassword));

        // Invalidate all previously issued JWT tokens
        admin.setTokenVersion(admin.getTokenVersion() + 1);

        adminRepository.save(admin);
    }
}
