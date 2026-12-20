-- Database for Fragrance Co. Run once:  mysql -u root -p < schema.sql
CREATE DATABASE IF NOT EXISTS fragrance_store;
USE fragrance_store;

CREATE TABLE IF NOT EXISTS cart (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    product_id   INT NULL,
    product_name VARCHAR(255) NOT NULL,
    price        DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS wishlist (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    product_id   INT NULL,
    product_name VARCHAR(255) NOT NULL,
    price        DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_perfumes (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(255) NOT NULL,
    size       VARCHAR(50),
    top_note   VARCHAR(100),
    heart_note VARCHAR(100),
    base_note  VARCHAR(100),
    price      DECIMAL(10, 2) NOT NULL
);
