CREATE DATABASE IF NOT EXISTS sgpr_db;
USE sgpr_db;

-- 1. Tabla de Usuarios (Clientes, Meseros, Administradores)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('client', 'waiter', 'admin') DEFAULT 'client',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Productos (Platos del menú)
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(255),
    category VARCHAR(50),
    stock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Mesas del Restaurante
CREATE TABLE restaurant_tables (
    id INT AUTO_INCREMENT PRIMARY KEY,
    number INT NOT NULL UNIQUE,
    capacity INT NOT NULL,
    status ENUM('available', 'reserved', 'occupied') DEFAULT 'available'
);

-- 4. Tabla de Reservas
CREATE TABLE reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    table_id INT NOT NULL,
    reservation_date DATE NOT NULL,
    reservation_time TIME NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE CASCADE
);

-- 5. Tabla de Pedidos / Comandas
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,  -- Cliente que hizo el pedido
    table_id INT, -- Mesa asignada
    waiter_id INT, -- Mesero que atiende
    status ENUM('pending', 'cooking', 'ready', 'served', 'paid') DEFAULT 'pending',
    total DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE SET NULL,
    FOREIGN KEY (waiter_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. Tabla de Detalles del Pedido (Items)
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 7. Tabla de Facturación Electrónica / Recibos
CREATE TABLE invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    taxes DECIMAL(10, 2) NOT NULL,
    tip DECIMAL(10, 2) DEFAULT 0.00,
    total DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Datos iniciales para pruebas (Opcional)
INSERT INTO users (name, email, password_hash, role) VALUES 
('Admin Prueba', 'admin@sgpr.com', '$2b$10$C8u6P64H5qE21uXh9JzYnOW55z.XZp9yZJt0HlVj45gKkx2IOWTDi', 'admin'),
('Mesero Juan', 'juan@sgpr.com', '$2b$10$C8u6P64H5qE21uXh9JzYnOW55z.XZp9yZJt0HlVj45gKkx2IOWTDi', 'waiter'),
('Cliente Maria', 'maria@cliente.com', '$2b$10$C8u6P64H5qE21uXh9JzYnOW55z.XZp9yZJt0HlVj45gKkx2IOWTDi', 'client'); 
-- Contraseña de todos por defecto: 123456

INSERT INTO restaurant_tables (number, capacity, status) VALUES 
(1, 4, 'available'),
(2, 2, 'available'),
(3, 6, 'available');
