package com.salessavvy.controller;

import com.salessavvy.dto.CartRequest;
import com.salessavvy.model.CartItem;
import com.salessavvy.model.User;
import com.salessavvy.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<List<CartItem>> getCart(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(cartService.getCartByUser(user));
    }

    @PostMapping("/add")
    public ResponseEntity<CartItem> addToCart(@AuthenticationPrincipal User user,
                                               @RequestBody CartRequest request) {
        return ResponseEntity.ok(
            cartService.addToCart(user, request.getProductId(), request.getQuantity()));
    }

    @PutMapping("/update/{cartItemId}")
    public ResponseEntity<?> updateCartItem(@PathVariable Long cartItemId,
                                             @RequestBody Map<String, Integer> body,
                                             @AuthenticationPrincipal User user) {
        CartItem updated = cartService.updateCartItem(cartItemId, body.get("quantity"), user);
        if (updated == null) {
            return ResponseEntity.ok(Map.of("message", "Item removed"));
        }
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/remove/{cartItemId}")
    public ResponseEntity<Void> removeCartItem(@PathVariable Long cartItemId,
                                                @AuthenticationPrincipal User user) {
        cartService.removeCartItem(cartItemId, user);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Void> clearCart(@AuthenticationPrincipal User user) {
        cartService.clearCart(user);
        return ResponseEntity.noContent().build();
    }
}
