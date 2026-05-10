package com.salessavvy.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendOtpEmail(String toEmail, String otp) {
        // Always log to console for development/testing
        log.info("========================================");
        log.info("  OTP for {} : {}", toEmail, otp);
        log.info("========================================");

        // Try sending email — if SMTP not configured, just log it
        if (fromEmail == null || fromEmail.contains("your-email")) {
            log.warn("Email SMTP not configured — OTP logged to console only");
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Sales Savvy - Email Verification OTP");
            message.setText(
                "Hello,\n\n" +
                "Your OTP for Sales Savvy registration is:\n\n" +
                "    " + otp + "\n\n" +
                "This code expires in 5 minutes.\n" +
                "If you didn't request this, please ignore this email.\n\n" +
                "— Sales Savvy Team"
            );
            mailSender.send(message);
            log.info("OTP email sent successfully to: {}", toEmail);
        } catch (Exception e) {
            log.warn("Failed to send email (SMTP may not be configured): {}", e.getMessage());
            log.info("OTP is available in the console log above");
        }
    }
}
