package com.salessavvy.dto;

import lombok.Data;

@Data
public class OrderRequest {
    private String shippingAddress;
    private String paymentMethod; // "CARD" or "COD"
    private String cardNumber;
    private String cardExpiry;
    private String cardCvv;
    private String cardName;
}
