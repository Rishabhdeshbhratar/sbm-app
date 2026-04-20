--
-- MySQL 5.5.5
-- Mon, 20 Apr 2026 09:47:03 +0000
--

CREATE DATABASE `sales_billing_db` DEFAULT CHARSET utf8mb4;

USE `sales_billing_db`;

CREATE TABLE `customers` (
   `customer_id` int(11) not null auto_increment,
   `customer_name` varchar(100) not null,
   `email` varchar(100),
   `phone` varchar(20) not null,
   `address` text,
   `city` varchar(50),
   `state` varchar(50),
   `pincode` varchar(10),
   `gst_number` varchar(15),
   `created_at` timestamp not null default CURRENT_TIMESTAMP,
   `updated_at` timestamp not null default CURRENT_TIMESTAMP on update CURRENT_TIMESTAMP,
   PRIMARY KEY (`customer_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=1;

-- [Table `customers` is empty]

CREATE TABLE `payments` (
   `payment_id` int(11) not null auto_increment,
   `sale_id` int(11) not null,
   `payment_date` date not null,
   `amount` decimal(10,2) not null,
   `payment_method` enum('cash','card','upi','bank_transfer') not null,
   `reference_number` varchar(100),
   `notes` text,
   `created_at` timestamp not null default CURRENT_TIMESTAMP,
   PRIMARY KEY (`payment_id`),
   KEY `sale_id` (`sale_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=1;

-- [Table `payments` is empty]

CREATE TABLE `products` (
   `product_id` int(11) not null auto_increment,
   `product_name` varchar(100) not null,
   `description` text,
   `category` varchar(50),
   `unit_price` decimal(10,2) not null,
   `stock_quantity` int(11) default '0',
   `sku` varchar(50),
   `tax_rate` decimal(5,2) default '0.00',
   `created_at` timestamp not null default CURRENT_TIMESTAMP,
   `updated_at` timestamp not null default CURRENT_TIMESTAMP on update CURRENT_TIMESTAMP,
   PRIMARY KEY (`product_id`),
   UNIQUE KEY (`sku`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=2;

INSERT INTO `products` (`product_id`, `product_name`, `description`, `category`, `unit_price`, `stock_quantity`, `sku`, `tax_rate`, `created_at`, `updated_at`) VALUES 
('1', 'MSI Thin Light 15', '', '', '56000.00', '10', '', '18.00', '2026-04-20 14:47:38', '2026-04-20 14:47:38');

CREATE TABLE `sale_items` (
   `sale_item_id` int(11) not null auto_increment,
   `sale_id` int(11) not null,
   `product_id` int(11) not null,
   `quantity` int(11) not null,
   `unit_price` decimal(10,2) not null,
   `tax_rate` decimal(5,2) default '0.00',
   `tax_amount` decimal(10,2) default '0.00',
   `total_price` decimal(10,2) not null,
   PRIMARY KEY (`sale_item_id`),
   KEY `sale_id` (`sale_id`),
   KEY `product_id` (`product_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=1;

-- [Table `sale_items` is empty]

CREATE TABLE `sales` (
   `sale_id` int(11) not null auto_increment,
   `invoice_number` varchar(50) not null,
   `customer_id` int(11) not null,
   `user_id` int(11) not null,
   `sale_date` date not null,
   `subtotal` decimal(10,2) not null,
   `tax_amount` decimal(10,2) default '0.00',
   `discount_amount` decimal(10,2) default '0.00',
   `total_amount` decimal(10,2) not null,
   `payment_status` enum('paid','pending','partial') default 'pending',
   `payment_method` enum('cash','card','upi','bank_transfer') default 'cash',
   `notes` text,
   `created_at` timestamp not null default CURRENT_TIMESTAMP,
   `updated_at` timestamp not null default CURRENT_TIMESTAMP on update CURRENT_TIMESTAMP,
   PRIMARY KEY (`sale_id`),
   UNIQUE KEY (`invoice_number`),
   KEY `customer_id` (`customer_id`),
   KEY `user_id` (`user_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=1;

-- [Table `sales` is empty]

CREATE TABLE `users` (
   `user_id` int(11) not null auto_increment,
   `username` varchar(50) not null,
   `email` varchar(100) not null,
   `password` varchar(255) not null,
   `full_name` varchar(100) not null,
   `role` enum('admin','sales','manager') default 'sales',
   `phone` varchar(20),
   `created_at` timestamp not null default CURRENT_TIMESTAMP,
   `updated_at` timestamp not null default CURRENT_TIMESTAMP on update CURRENT_TIMESTAMP,
   PRIMARY KEY (`user_id`),
   UNIQUE KEY (`username`),
   UNIQUE KEY (`email`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 AUTO_INCREMENT=2;

INSERT INTO `users` (`user_id`, `username`, `email`, `password`, `full_name`, `role`, `phone`, `created_at`, `updated_at`) VALUES 
('1', 'admin', 'admin@example.com', '$2a$10$7AcCCEpPx2kH5C2ZUpzTFuyAIeOTKv3bOfEU46ectnGzo8mf9KxlS', 'System Admin', 'admin', '1234567890', '2026-03-29 18:56:12', '2026-03-29 18:56:12');