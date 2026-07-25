package com.ecommerce.dto;

import com.ecommerce.model.OrderItem;
import lombok.Data;
import java.util.List;

@Data
public class OrderRequest {
    private String customerName;
    private String mobileNumber;
    private String address;
    private String pincode;
    private String locality;
    private Double totalAmount;
    private List<OrderItem> items;
}
