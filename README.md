# Product Management System

Full-stack Product Management System built with Java 25, Spring Boot 3.5, Spring Data JPA, MySQL, Bootstrap 5, and Vanilla JavaScript.
# 📦 Product Management System

<p align="center">
  <strong>A Full-Stack Product & Inventory Management Application</strong>
  <br/>
  Built with Java 25, Spring Boot, MySQL, HTML, CSS, Bootstrap and JavaScript
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-25-orange?logo=openjdk&logoColor=white" alt="Java 25"/>
  <img src="https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F?logo=springboot&logoColor=white" alt="Spring Boot"/>
  <img src="https://img.shields.io/badge/MySQL-8%20(Aiven)-4479A1?logo=mysql&logoColor=white" alt="MySQL"/>
  <img src="https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white" alt="Bootstrap 5"/>
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Deployment-Render-46E3B7?logo=render&logoColor=black" alt="Render"/>
</p>

---

## 🌐 Live Demo

**Short Shareable Link:**
https://tinyurl.com/product-system

**Live Application (Render):**
https://product-management-system-hqkk.onrender.com

**GitHub Repository:**
https://github.com/Raza-100/product-management-system

---

## 📌 About The Project

The **Product Management System** is a full-stack web application developed to manage product catalogs, pricing, and warehouse inventory efficiently.

It provides an interactive dashboard where users can add, view, update, search, filter, and delete products in real time.

The application includes automatic stock status classification, total inventory valuation calculation, category-wise organization, and instant CRUD operations.

The backend is powered by **Spring Boot 3.5 REST APIs** running on **Java 25**, while **Aiven Cloud MySQL** provides persistent data storage. The frontend communicates seamlessly with the backend using JavaScript Fetch API.

The project is containerized with **Docker**, deployed on **Render**, and is accessible online 24/7.

---

## ✨ Features

### 📦 Product & Inventory Management
- Add new products with product name, category, unit price, and stock quantity.
- View all existing products in a clean, structured catalog table.
- Update product information, pricing, and stock levels in real time.
- Delete discontinued or unwanted products with confirmation prompts.
- Automatically calculate total stock value per product and across the entire inventory.
- Track real-time stock status badges based on available quantity.

### 📊 Stock Status & Thresholds

| Stock Status | Quantity Range | Badge Indicator |
|---|---|---|
| In Stock | > 10 units | Green (Available) |
| Low Stock | 1 – 10 units | Yellow (Restock Soon) |
| Out of Stock | 0 units | Red (Unavailable) |

### 🔍 Search & Filtering
- Search products dynamically by product name or ID.
- Filter inventory items by product category.
- Filter products by stock availability status.
- Sort products by price or stock quantity.

### 📈 Dashboard & Inventory Summary
- View total registered products count.
- View total available units across all categories.
- Calculate overall inventory valuation in ₹ (INR).
- Monitor low-stock and out-of-stock alerts.

### ⚙️ Backend Features
- RESTful API architecture built with Spring Boot 3.5.
- Layered architecture (Controller, Service, Repository, Model, Exception).
- Aiven Cloud MySQL 8 integration with SSL encryption.
- Spring Data JPA & Hibernate ORM for database persistence.
- Server-side input validation and structured exception handling.
- Environment-based configuration for secure credential management.

### 🎨 User Interface
- Responsive Bootstrap 5 design optimized for desktop and mobile.
- Clean product catalog and interactive add/edit forms.
- Instant success and error notifications.
- Confirmation dialogs before deleting records.

---

## 📸 Project Screenshots

### 1. Dashboard & Product Catalog

![Dashboard](screenshots/dashboard.png)

### 2. Add New Product

![Add Product](screenshots/add-product.png)

### 3. Edit Product Details

![Edit Product](screenshots/edit-product.png)

### 4. Search & Category Filtering

![Search and Filter](screenshots/search-filter.png)

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Java 25 | Backend programming |
| Spring Boot 3.5 | Backend framework |
| Spring Data JPA | Database operations |
| Hibernate | Object-Relational Mapping (ORM) |
| MySQL 8 (Aiven Cloud) | Managed relational database |
| Maven | Dependency management |
| HTML5 | Frontend structure |
| CSS3 | Styling & layout |
| Bootstrap 5 | Responsive UI |
| JavaScript | Frontend functionality |
| Fetch API | Backend communication |
| Docker | Multi-stage application containerization |
| Render | Cloud deployment |
| Git & GitHub | Version control & auto-deploy |

---

## 🏗️ Project Architecture

The application follows a layered architecture.

```text
                 FRONTEND
                     |
          HTML + CSS + Bootstrap 5
                     |
            JavaScript (Fetch API)
                     |
                     ▼
              SPRING BOOT API
                     |
                Controller
                     |
                  Service
                     |
                 Repository
                     |
                     ▼
           Aiven Cloud MySQL 8

