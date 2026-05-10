package com.salessavvy.service;

import org.springframework.stereotype.Service;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private final Map<String, OtpData> otpStore = new ConcurrentHashMap<>();
    private final Random random = new Random();

    public String generateOtp(String identifier) {
        String otp = String.format("%06d", random.nextInt(999999));
        otpStore.put(identifier, new OtpData(otp, System.currentTimeMillis()));
        System.out.println("=== OTP for " + identifier + ": " + otp + " ===");
        return otp;
    }

    public boolean verifyOtp(String identifier, String otp) {
        OtpData data = otpStore.get(identifier);
        if (data == null) return false;

        // OTP expires after 5 minutes
        if (System.currentTimeMillis() - data.timestamp > 300000) {
            otpStore.remove(identifier);
            return false;
        }

        if (data.otp.equals(otp)) {
            otpStore.remove(identifier);
            return true;
        }
        return false;
    }

    private record OtpData(String otp, long timestamp) {}
}
