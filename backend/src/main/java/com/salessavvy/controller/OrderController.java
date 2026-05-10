package com.salessavvy.controller;

import com.salessavvy.dto.OrderRequest;
import com.salessavvy.model.Order;
import com.salessavvy.model.User;
import com.salessavvy.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/place")
    public ResponseEntity<Order> placeOrder(@AuthenticationPrincipal User user,
                                             @RequestBody OrderRequest request) {
        return ResponseEntity.ok(orderService.placeOrder(user, request));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Order>> getMyOrders(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(orderService.getOrdersByUser(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Order> cancelOrder(@AuthenticationPrincipal User user,
                                              @PathVariable Long id) {
        return ResponseEntity.ok(orderService.cancelOrder(user, id));
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<Order> returnOrder(@AuthenticationPrincipal User user,
                                              @PathVariable Long id) {
        return ResponseEntity.ok(orderService.returnOrder(user, id));
    }

    @PutMapping("/{id}/exchange")
    public ResponseEntity<Order> exchangeOrder(@AuthenticationPrincipal User user,
                                                @PathVariable Long id) {
        return ResponseEntity.ok(orderService.exchangeOrder(user, id));
    }
}
