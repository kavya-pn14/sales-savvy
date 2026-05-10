package com.salessavvy.controller;

import com.salessavvy.model.Order;
import com.salessavvy.model.User;
import com.salessavvy.repository.UserRepository;
import com.salessavvy.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long id,
                                                    @RequestBody Map<String, String> body) {
        Order.OrderStatus status = Order.OrderStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        List<Order> orders = orderService.getAllOrders();
        List<User> users = userRepository.findAll();

        double totalRevenue = orders.stream()
            .filter(o -> o.getStatus() != Order.OrderStatus.CANCELLED)
            .mapToDouble(o -> o.getTotalPrice().doubleValue())
            .sum();

        return ResponseEntity.ok(Map.of(
            "totalOrders", orders.size(),
            "totalUsers", users.size(),
            "totalRevenue", totalRevenue,
            "pendingOrders", orders.stream()
                .filter(o -> o.getStatus() == Order.OrderStatus.PENDING).count()
        ));
    }
}
