package com.ecommerce.controller;

import com.ecommerce.dto.LoginRequest;
import com.ecommerce.model.User;
import com.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        Optional<User> userOpt = userRepository.findByUsername(loginRequest.getUsername());

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
                // Simplified token for MVP (In production, use actual JWT logic)
                String fakeToken = "jwt-token-for-" + user.getUsername() + "-role-" + user.getRole().name();
                
                Map<String, Object> response = new HashMap<>();
                response.put("token", fakeToken);
                response.put("username", user.getUsername());
                response.put("role", user.getRole().name());
                return ResponseEntity.ok(response);
            }
        }
        
        return ResponseEntity.status(401).body("Invalid credentials");
    }
}
