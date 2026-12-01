package com.enterprise.pms.service;

import com.enterprise.pms.exception.InvalidProductException;
import com.enterprise.pms.exception.ResourceNotFoundException;
import com.enterprise.pms.model.Product;
import com.enterprise.pms.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;

    @Value("${app.inventory.low-stock-threshold:10}")
    private int lowStockThreshold;

    public ProductServiceImpl(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public Product createProduct(Product product) {
        validateProductBusinessRules(product);
        product.setProductId(null);
        product.setProductName(product.getProductName().trim());
        product.setCategory(product.getCategory().trim());
        return productRepository.save(product);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Product> getAllProducts() {
        return productRepository.findAll(Sort.by(Sort.Direction.ASC, "productId"));
    }

    @Override
    @Transactional(readOnly = true)
    public Product getProductById(Integer productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + productId));
    }

    @Override
    public Product updateProduct(Integer productId, Product productDetails) {
        validateProductBusinessRules(productDetails);
        Product existingProduct = getProductById(productId);
        existingProduct.setProductName(productDetails.getProductName().trim());
        existingProduct.setCategory(productDetails.getCategory().trim());
        existingProduct.setPrice(productDetails.getPrice());
        existingProduct.setQuantity(productDetails.getQuantity());
        return productRepository.save(existingProduct);
    }

    @Override
    public void deleteProduct(Integer productId) {
        Product existingProduct = getProductById(productId);
        productRepository.delete(existingProduct);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Product> getProductsByMinPrice(BigDecimal minPrice) {
        if (minPrice == null || minPrice.compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidProductException("Minimum price filter must be 0.00 or greater.");
        }
        List<Product> results = productRepository.findByPriceGreaterThanEqual(minPrice);
        results.sort(Comparator.comparing(Product::getPrice).reversed());
        return results;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Product> getProductsByCategory(String category) {
        if (category == null || category.trim().isEmpty()) {
            throw new InvalidProductException("Category filter must not be empty.");
        }
        List<Product> results = productRepository.findByCategoryIgnoreCase(category.trim());
        results.sort(Comparator.comparing(Product::getProductName, String.CASE_INSENSITIVE_ORDER));
        return results;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Product> getTopStockProducts(int limit) {
        if (limit <= 0 || limit > 100) {
            throw new InvalidProductException("Limit must be between 1 and 100.");
        }
        return productRepository.findTopNByOrderByQuantityDesc(PageRequest.of(0, limit));
    }

    @Override
    public boolean isLowStock(Product product) {
        return product != null && product.getQuantity() != null && product.getQuantity() < lowStockThreshold;
    }

    private void validateProductBusinessRules(Product product) {
        if (product == null) throw new InvalidProductException("Product payload cannot be null.");
        if (product.getProductName() == null || product.getProductName().trim().isEmpty())
            throw new InvalidProductException("Product name is required.");
        if (product.getCategory() == null || product.getCategory().trim().isEmpty())
            throw new InvalidProductException("Category is required.");
        if (product.getPrice() == null || product.getPrice().compareTo(BigDecimal.ZERO) <= 0)
            throw new InvalidProductException("Price must be strictly greater than 0.00.");
        if (product.getQuantity() == null || product.getQuantity() < 0)
            throw new InvalidProductException("Quantity must be 0 or greater.");
    }
}
