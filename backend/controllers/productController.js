const db = require('../config/database');

// Get all products
exports.getAllProducts = async (req, res) => {
    try {
        const [products] = await db.query('SELECT * FROM products ORDER BY created_at DESC');
        res.json({ products });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get product by ID
exports.getProductById = async (req, res) => {
    try {
        const [products] = await db.query('SELECT * FROM products WHERE product_id = ?', [req.params.id]);
        
        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ product: products[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Create product
exports.createProduct = async (req, res) => {
    try {
        const { product_name, description, category, unit_price, stock_quantity, sku, tax_rate } = req.body;

        const [result] = await db.query(
            'INSERT INTO products (product_name, description, category, unit_price, stock_quantity, sku, tax_rate) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [product_name, description, category, unit_price, stock_quantity, sku, tax_rate]
        );

        res.status(201).json({ 
            message: 'Product created successfully',
            productId: result.insertId 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update product
exports.updateProduct = async (req, res) => {
    try {
        const { product_name, description, category, unit_price, stock_quantity, sku, tax_rate } = req.body;

        const [result] = await db.query(
            'UPDATE products SET product_name = ?, description = ?, category = ?, unit_price = ?, stock_quantity = ?, sku = ?, tax_rate = ? WHERE product_id = ?',
            [product_name, description, category, unit_price, stock_quantity, sku, tax_rate, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM products WHERE product_id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};