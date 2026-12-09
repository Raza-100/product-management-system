# Product Management System

Full-stack Product Management System built with Java 25, Spring Boot 3.5, Spring Data JPA, MySQL, Bootstrap 5, and Vanilla JavaScript.

Set-Location "$HOME\\product-management-system"



Set-Content -Path ".\\README.md" -Encoding UTF8 -Value @'

\# 📦 Product Management System



<p align="center">

&#x20; <strong>A Full-Stack Inventory \& Product Management Web Application</strong>

&#x20; <br/>

&#x20; Built with Java 25, Spring Boot, MySQL, HTML, CSS, Bootstrap and JavaScript

</p>



<p align="center">

&#x20; <img src="https://img.shields.io/badge/Java-25-orange?logo=openjdk\&logoColor=white" alt="Java 25"/>

&#x20; <img src="https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F?logo=springboot\&logoColor=white" alt="Spring Boot"/>

&#x20; <img src="https://img.shields.io/badge/MySQL-8%20(Aiven)-4479A1?logo=mysql\&logoColor=white" alt="MySQL"/>

&#x20; <img src="https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap\&logoColor=white" alt="Bootstrap 5"/>

&#x20; <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript\&logoColor=black" alt="JavaScript"/>

&#x20; <img src="https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker\&logoColor=white" alt="Docker"/>

&#x20; <img src="https://img.shields.io/badge/Deployment-Render-46E3B7?logo=render\&logoColor=black" alt="Render"/>

</p>



\---



\## 🌐 Live Demo



\*\*Short Shareable Link:\*\*

https://tinyurl.com/product-system



\*\*Direct Live Application (Render):\*\*

https://product-management-system-hqkk.onrender.com



\*\*GitHub Repository:\*\*

https://github.com/Raza-100/product-management-system



\---



\## 📌 About The Project



The \*\*Product Management System\*\* is a full-stack web application developed to manage product inventory, pricing, and stock levels efficiently.



It provides an interactive interface where users can add, view, update, search, filter, and delete products in real time.



The backend is powered by \*\*Spring Boot 3.5 REST APIs\*\* running on \*\*Java 25\*\*, while \*\*Aiven Cloud MySQL\*\* provides persistent data storage. The frontend communicates seamlessly with the backend via JavaScript Fetch API.



The application is containerized with \*\*Docker\*\* and deployed on \*\*Render\*\* for 24/7 online access.



\---



\## ✨ Features



\### 📦 Product \& Inventory Management

\- Add new products with name, category, price, and stock quantity.

\- View all available products in a structured, responsive table.

\- Update existing product details, pricing, and stock counts.

\- Delete outdated or discontinued products with confirmation.

\- Automatic stock status tracking (In Stock / Low Stock / Out of Stock).



\### 🔍 Search \& Filtering

\- Search products dynamically by product name or ID.

\- Filter inventory items by category.

\- Sort products by price or available stock quantity.



\### 📊 Inventory Overview \& Metrics

\- View total number of registered products.

\- Track overall inventory stock count.

\- Calculate total inventory valuation.

\- Identify low-stock items requiring restocking.



\### ⚙️ Backend Features

\- RESTful API architecture using Spring Boot 3.5.

\- Layered architecture (Controller, Service, Repository, Entity/DTO).

\- Cloud MySQL database integration via Spring Data JPA \& Hibernate.

\- Server-side input validation and exception handling.

\- Environment-based configuration for secure credential management.



\### 🎨 User Interface

\- Clean, responsive Bootstrap 5 design.

\- Interactive modals/forms for adding and editing products.

\- Instant feedback alerts for create, update, and delete actions.

\- Mobile- and desktop-friendly layout.



\---



\## 📸 Project Screenshots



\### 1. Dashboard \& Product Catalog



!\[Dashboard](screenshots/dashboard.png)



\### 2. Add New Product



!\[Add Product](screenshots/add-product.png)



\### 3. Edit \& Manage Inventory



!\[Edit Product](screenshots/edit-product.png)



\---



\## 🛠️ Technology Stack



| Technology | Purpose |

|---|---|

| Java 25 | Backend programming language |

| Spring Boot 3.5 | Backend REST framework |

| Spring Data JPA | Database persistence layer |

| Hibernate | Object-Relational Mapping (ORM) |

| MySQL 8 (Aiven Cloud) | Managed relational database |

| Maven | Dependency management \& build tool |

| HTML5 \& CSS3 | Frontend structure \& styling |

| Bootstrap 5 | Responsive UI components |

| JavaScript (ES6+) | Client-side logic \& Fetch API |

| Docker | Multi-stage application containerization |

| Render | Cloud web service hosting |

| Git \& GitHub | Version control \& CI/CD auto-deploy |



\---



\## 🏗️ Project Architecture



The application follows a clean layered architecture:



```text

&#x20;                FRONTEND

&#x20;                    |

&#x20;         HTML + CSS + Bootstrap 5

&#x20;                    |

&#x20;           JavaScript (Fetch API)

&#x20;                    |

&#x20;                    ▼

&#x20;             SPRING BOOT API

&#x20;                    |

&#x20;               Controller

&#x20;                    |

&#x20;                 Service

&#x20;                    |

&#x20;                Repository

&#x20;                    |

&#x20;                    ▼

&#x20;          Aiven Cloud MySQL 8

