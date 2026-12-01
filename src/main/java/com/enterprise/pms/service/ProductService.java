package com.enterprise.pms.service;

import com.enterprise.pms.model.Product;
import java.math.BigDecimal;
import java.util.List;

public interface ProductService {
    Product createProduct(Product product);
    List<Product> getAllProducts();
    Product getProductById(Integer productId);
    Product updateProduct(Integer productId, Product productDetails);
    void deleteProduct(Integer productId);
    List<Product> getProductsByMinPrice(BigDecimal minPrice);
    List<Product> getProductsByCategory(String category);
    List<Product> getTopStockProducts(int limit);
    boolean isLowStock(Product product);
}
