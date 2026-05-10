package com.salessavvy.controller;

import com.salessavvy.dto.AuthResponse;
import com.salessavvy.dto.LoginRequest;
import com.salessavvy.dto.RegisterRequest;
import com.salessavvy.model.User;
import com.salessavvy.service.AuthService;
import com.salessavvy.service.EmailService;
import com.salessavvy.service.OtpService;
import com.salessavvy.repository.UserRepository;
import com.salessavvy.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final OtpService otpService;
    private final EmailService emailService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    // Step 1: Send OTP to the user's email for registration verification
    @PostMapping("/register/send-otp")
    public ResponseEntity<?> sendRegistrationOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }

        // Check if email is already taken
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already in use"));
        }

        String otp = otpService.generateOtp("register:" + email);
        // Send OTP via email
        emailService.sendOtpEmail(email, otp);

        return ResponseEntity.ok(Map.of(
            "message", "Verification code sent to " + email
        ));
    }

    // Step 2: Verify OTP (for customers) and register the user
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        // Admin accounts skip OTP — only need @salessavvy.com email + password
        boolean isAdmin = request.getRole() != null && request.getRole().equalsIgnoreCase("ADMIN");

        if (!isAdmin) {
            // Customers must verify email via OTP
            if (request.getOtp() == null || request.getOtp().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "OTP is required for registration"));
            }
            if (!otpService.verifyOtp("register:" + request.getEmail(), request.getOtp())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Invalid or expired OTP. Please request a new one."));
            }
        }

        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "No account found with this email"));
        }

        String otp = otpService.generateOtp(email);
        // Send OTP via email
        emailService.sendOtpEmail(email, otp);

        return ResponseEntity.ok(Map.of(
            "message", "OTP sent to " + email
        ));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String otp = body.get("otp");

        if (email == null || otp == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and OTP are required"));
        }

        if (!otpService.verifyOtp(email, otp)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid or expired OTP"));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        String token = jwtUtil.generateToken(user.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, user.getUsername(), user.getEmail(), user.getRole().name(), user.getId()));
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of(
            "id", user.getId(),
            "username", user.getUsername(),
            "email", user.getEmail(),
            "role", user.getRole()
        ));
    }
}
