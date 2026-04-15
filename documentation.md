# Daymoon Server Documentation

## Introduction

This document provides a comprehensive overview of the Daymoon Server application. This server is a robust, scalable, and maintainable backend built with the NestJS framework. It serves as the backbone for the Daymoon e-commerce platform, providing a wide range of features from user authentication to order processing.

## Features

*   **User Authentication & Authorization:** Secure user registration and login using JWT and role-based access control.
*   **Product Management:** Complete CRUD functionality for products, including variants, categories, and sub-categories.
*   **Shopping Cart:** Persistent shopping cart functionality for authenticated users.
*   **Order Management:** A comprehensive order processing system, including order creation, status updates, and history.
*   **Payment Integration:** Seamless payment processing through Stripe.
*   **Shipment Tracking:** Integration with shipping providers for real-time shipment tracking.
*   **Shop Management:** Functionality for sellers to manage their own shops and products.
*   **Review and Rating System:** Users can provide feedback on products.
*   **Dispute and Refund Management:** A system for handling customer disputes and processing refunds.
*   **Real-time Notifications:** WebSocket integration for real-time updates and notifications.
*   **Admin Dashboard:** A dedicated dashboard for administrators to manage the platform.
*   **Seller Dashboard:** A dashboard for sellers to manage their products, orders, and analytics.

## Technologies Used

*   **Framework:** [NestJS](https://nestjs.com/)
*   **Language:** [TypeScript](https://www.typescriptlang.org/)
*   **Database:** [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
*   **Authentication:** [Passport.js](http.://www.passportjs.org/) with JWT Strategy
*   **API Specification:** [Swagger (OpenAPI)](https://swagger.io/)
*   **File Storage:** [Cloudinary](https://cloudinary.com/)
*   **Payment Gateway:** [Stripe](https://stripe.com/)
*   **Real-time Communication:** [Socket.IO](https://socket.io/)
*   **Containerization:** [Docker](https://www.docker.com/)

## Project Structure

The project follows the standard NestJS project structure. The core application logic is located in the `src` directory.

```
src/
├── common/         # Shared modules, decorators, filters, guards, etc.
├── config/         # Application configuration
├── modules/        # Feature modules (e.g., users, products, orders)
├── seeder/         # Database seeders
├── types/          # TypeScript type definitions
├── utils/          # Utility functions and helpers
├── app.controller.ts # Root controller
├── app.module.ts   # Root module
├── app.service.ts  # Root service
└── main.ts         # Application entry point
```

## Getting Started

### Prerequisites

*   [Node.js](https://nodejs.org/en/) (v16 or higher)
*   [NPM](https://www.npmjs.com/) or [Yarn](https://yarnpkg.com/)
*   [Docker](https://www.docker.com/) (optional, for containerized development)
*   [MongoDB](https://www.mongodb.com/) instance (local or cloud)

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    ```
2.  Navigate to the project directory:
    ```bash
    cd daymoon-nest-server
    ```
3.  Install the dependencies:
    ```bash
    npm install
    ```

### Configuration

1.  Create a `.env` file in the root of the project by copying the `.env.example` file:
    ```bash
    cp .env.example .env
    ```
2.  Update the `.env` file with your configuration, including:
    *   Database connection string
    *   JWT secret key
    *   Stripe API keys
    *   Cloudinary credentials
    *   Email configuration

### Running the Application

*   **Development mode:**
    ```bash
    npm run start:dev
    ```
*   **Production mode:**
    ```bash
    npm run start:prod
    ```

### Running Tests

*   **Unit tests:**
    ```bash
    npm run test
    ```
*   **End-to-end tests:**
    ```bash
    npm run test:e2e
    ```

## API Endpoints

The API endpoints are organized by feature modules. When the application is running in development mode, you can access the Swagger UI at `/api` to view the detailed API documentation and test the endpoints.

## Modules Overview

The `src/modules` directory contains the core features of the application, with each sub-directory representing a module. Each module is self-contained and follows the NestJS module architecture.

*   **`admin`**: Admin-related functionalities.
*   **`auth`**: Handles user authentication and JWT generation.
*   **`cart`**: Manages the shopping cart.
*   **`category`**: Manages product categories.
*   **`custom-invoice`**: Handles custom invoice generation.
*   **`dashboard`**: Provides data for user dashboards.
*   **`dispute`**: Manages user disputes.
*   **`mail`**: Handles sending emails.
*   **`order`**: Manages customer orders.
*   **`payment`**: Processes payments via Stripe.
*   **`policy`**: Manages policies.
*   **`product`**: Manages products and product variants.
*   **`product-dashboard`**: Provides data for the product dashboard.
*   **`refund`**: Manages refunds.
*   **`review`**: Manages product reviews.
*   **`rfq`**: Manages Request for Quotations.
*   **`shipment`**: Manages shipments.
*   **`shop`**: Manages seller shops.
*   **`sub-category`**: Manages product sub-categories.
*   **`user`**: Manages user accounts.
*   **`variant`**: Manages product variants.
*   **`view`**: Manages view counts.
*   **`websocket`**: Handles real-time communication.
*   **`wishlist`**: Manages user wishlists.

## Deployment

The application is containerized using Docker and can be deployed using the provided `Dockerfile` and `compose.yaml`. The `.github/workflows/deploy.yml` file contains a GitHub Actions workflow for continuous integration and deployment.
