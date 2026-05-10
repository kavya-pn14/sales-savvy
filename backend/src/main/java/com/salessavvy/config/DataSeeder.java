package com.salessavvy.config;

import com.salessavvy.model.Product;
import com.salessavvy.model.User;
import com.salessavvy.repository.ProductRepository;
import com.salessavvy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedAdmin();
        seedProducts();
    }

    private void seedAdmin() {
        if (!userRepository.existsByEmail("admin@salessavvy.com")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@salessavvy.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
            log.info("Admin user created: admin@salessavvy.com / admin123");
        }
    }

    private void seedProducts() {
        if (productRepository.count() == 0) {
            List<Product> products = List.of(
                createProduct("Wireless Noise-Cancelling Headphones",
                    "Premium over-ear headphones with active noise cancellation, 30-hour battery life, and Hi-Res audio support.",
                    89.99, 50, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400", "Electronics"),
                createProduct("Smart Fitness Watch",
                    "Track your health and fitness with heart rate monitoring, GPS, sleep tracking, and 7-day battery life.",
                    149.99, 30, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400", "Electronics"),
                createProduct("Mechanical Gaming Keyboard",
                    "RGB mechanical keyboard with Cherry MX switches, programmable keys and anti-ghosting technology.",
                    79.99, 40, "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400", "Electronics"),
                createProduct("4K Ultra HD Webcam",
                    "Professional-grade webcam with 4K resolution, built-in ring light, auto-focus and noise-cancelling mic.",
                    119.99, 25, "https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400", "Electronics"),
                createProduct("Ergonomic Office Chair",
                    "Fully adjustable ergonomic chair with lumbar support, breathable mesh back and memory foam seat.",
                    299.99, 15, "https://images.unsplash.com/photo-1596079890744-c1a0462d0975?w=400", "Furniture"),
                createProduct("Minimalist Standing Desk",
                    "Electric height-adjustable standing desk with memory presets, cable management and spacious surface.",
                    499.99, 10, "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400", "Furniture"),
                createProduct("Organic Bamboo Cutting Board",
                    "Eco-friendly, antibacterial bamboo cutting board with juice groove and non-slip feet.",
                    34.99, 80, "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400", "Kitchen"),
                createProduct("Stainless Steel Water Bottle",
                    "Triple-insulated stainless steel water bottle that keeps drinks cold 24hrs and hot 12hrs.",
                    24.99, 100, "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400", "Kitchen"),
                createProduct("Premium Yoga Mat",
                    "Non-slip, eco-friendly yoga mat with alignment guides, carrying strap and sweat resistance.",
                    49.99, 60, "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400", "Sports"),
                createProduct("Adjustable Dumbbell Set",
                    "Space-saving adjustable dumbbells from 5 to 52.5 lbs with quick-adjust dial system.",
                    179.99, 20, "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400", "Sports"),
                createProduct("Running Shoes Pro",
                    "Lightweight, breathable running shoes with responsive cushioning and durable rubber outsole.",
                    89.99, 45, "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400", "Sports"),
                createProduct("Leather Minimalist Wallet",
                    "Slim genuine leather wallet with RFID blocking, 8 card slots and billfold compartment.",
                    39.99, 70, "https://images.unsplash.com/photo-1627123424574-724758594e93?w=400", "Fashion"),
                createProduct("Polarized Sunglasses",
                    "UV400 protection polarized sunglasses with lightweight frame and scratch-resistant lens.",
                    59.99, 55, "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400", "Fashion"),
                createProduct("Ceramic Pour-Over Coffee Set",
                    "Complete pour-over coffee set including ceramic dripper, glass server, filters, and measuring spoon.",
                    64.99, 35, "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400", "Kitchen"),
                createProduct("Portable Bluetooth Speaker",
                    "360-degree sound portable speaker with 20-hour battery, waterproof IPX7 rating and built-in mic.",
                    69.99, 40, "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400", "Electronics")
            );

            productRepository.saveAll(products);
            log.info("Seeded {} products successfully", products.size());
        }
    }

    private Product createProduct(String name, String desc, double price,
                                   int stock, String imageUrl, String category) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(desc);
        p.setPrice(BigDecimal.valueOf(price));
        p.setStockQuantity(stock);
        p.setImageUrl(imageUrl);
        p.setCategory(category);
        return p;
    }
}
