package com.salessavvy.service;

import com.salessavvy.dto.AuthResponse;
import com.salessavvy.dto.LoginRequest;
import com.salessavvy.dto.RegisterRequest;
import com.salessavvy.model.User;
import com.salessavvy.repository.UserRepository;
import com.salessavvy.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already in use");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already taken");
        }

        // Determine role
        User.Role role = User.Role.USER;
        if (request.getRole() != null && request.getRole().equalsIgnoreCase("ADMIN")) {
            role = User.Role.ADMIN;
        }

        // Validate email domain based on role
        String email = request.getEmail().toLowerCase();
        if (role == User.Role.ADMIN && !email.endsWith("@salessavvy.com")) {
            throw new RuntimeException("Admin accounts must use an @salessavvy.com email");
        }
        if (role == User.Role.USER && !email.endsWith("@gmail.com")) {
            throw new RuntimeException("Customer accounts must use a @gmail.com email");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getUsername(), user.getEmail(),
                user.getRole().name(), user.getId());
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        // Validate email domain matches the user's role
        String email = request.getEmail().toLowerCase();
        if (user.getRole() == User.Role.ADMIN && !email.endsWith("@salessavvy.com")) {
            throw new RuntimeException("Admin accounts must use an @salessavvy.com email");
        }
        if (user.getRole() == User.Role.USER && !email.endsWith("@gmail.com")) {
            throw new RuntimeException("Customer accounts must use a @gmail.com email");
        }

        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getUsername(), user.getEmail(),
                user.getRole().name(), user.getId());
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
