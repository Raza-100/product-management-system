package com.enterprise.pms.repository;

import com.enterprise.pms.model.Product;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

    List<Product> findByPriceGreaterThanEqual(BigDecimal minPrice);

    List<Product> findByCategoryIgnoreCase(String category);

    @Query("SELECT p FROM Product p ORDER BY p.quantity DESC, p.productId ASC")
    List<Product> findTopNByOrderByQuantityDesc(Pageable pageable);
}
