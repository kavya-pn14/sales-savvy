package com.salessavvy.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String username;
    private String email;
    private String password;
    private String role; // "USER" or "ADMIN" — defaults to USER if not provided
    private String otp;  // Required — email must be verified before registration
}
