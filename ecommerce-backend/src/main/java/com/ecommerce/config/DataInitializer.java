package com.ecommerce.config;

import com.ecommerce.model.Role;
import com.ecommerce.model.User;
import com.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (!userRepository.existsByUsername("admin")) {
            User superUser = new User();
            superUser.setUsername("admin");
            superUser.setEmail("admin@flipcart-clone.com");
            superUser.setPassword(passwordEncoder.encode("admin123"));
            superUser.setRole(Role.SUPER_USER);
            userRepository.save(superUser);
            System.out.println("Super User initialized: admin / admin123");
        }
    }
}
