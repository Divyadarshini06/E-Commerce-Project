package com.ecommerce.controller;

import com.ecommerce.dto.OrderRequest;
import com.ecommerce.model.Order;
import com.ecommerce.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @PostMapping
    public ResponseEntity<?> placeOrder(@RequestBody OrderRequest orderRequest) {
        Order order = new Order();
        order.setCustomerName(orderRequest.getCustomerName());
        order.setMobileNumber(orderRequest.getMobileNumber());
        
        // Combine address fields
        String fullAddress = orderRequest.getAddress() + ", " + 
                             orderRequest.getLocality() + " - " + 
                             orderRequest.getPincode();
        order.setDeliveryAddress(fullAddress);
        
        order.setTotalAmount(orderRequest.getTotalAmount());
        order.setOrderDate(new Date());
        order.setItems(orderRequest.getItems());
        
        Order savedOrder = orderRepository.save(order);
        
        return ResponseEntity.ok(savedOrder);
    }

    @GetMapping
    public ResponseEntity<?> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }
}
