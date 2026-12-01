CREATE DATABASE IF NOT EXISTS product_management_db;
USE product_management_db;

CREATE TABLE IF NOT EXISTS Products (
    ProductID INT PRIMARY KEY AUTO_INCREMENT,
    ProductName VARCHAR(100) NOT NULL,
    Category VARCHAR(50) NOT NULL,
    Price DECIMAL(10, 2) NOT NULL,
    Quantity INT NOT NULL,
    CONSTRAINT chk_price_positive CHECK (Price > 0.00),
    CONSTRAINT chk_quantity_non_negative CHECK (Quantity >= 0)
);

INSERT INTO Products (ProductName, Category, Price, Quantity) VALUES
('UltraSharp 27" 4K Monitor', 'Electronics', 449.99, 18),
('Ergonomic Mesh Office Chair', 'Furniture', 289.00, 7),
('Mechanical Wireless Keyboard', 'Electronics', 119.50, 42),
('USB-C Docking Station', 'Accessories', 159.99, 4),
('Standing Desk Converter', 'Furniture', 199.00, 12),
('Noise-Cancelling Headphones', 'Audio', 249.95, 31),
('HD Webcam 1080p', 'Accessories', 64.99, 3),
('Laptop Riser Aluminum Stand', 'Accessories', 39.99, 55),
('Studio Condenser Microphone', 'Audio', 135.00, 9),
('NVMe External SSD 1TB', 'Storage', 109.99, 27);
