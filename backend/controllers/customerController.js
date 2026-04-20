const db = require('../config/database');

// Get all customers
exports.getAllCustomers = async (req, res) => {
    try {
        const [customers] = await db.query('SELECT * FROM customers ORDER BY created_at DESC');
        res.json({ customers });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get customer by ID
exports.getCustomerById = async (req, res) => {
    try {
        const [customers] = await db.query('SELECT * FROM customers WHERE customer_id = ?', [req.params.id]);
        
        if (customers.length === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.json({ customer: customers[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Create customer
exports.createCustomer = async (req, res) => {
    try {
        const { customer_name, email, phone, address, city, state, pincode, gst_number } = req.body;

        const [result] = await db.query(
            'INSERT INTO customers (customer_name, email, phone, address, city, state, pincode, gst_number) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [customer_name, email, phone, address, city, state, pincode, gst_number]
        );

        res.status(201).json({ 
            message: 'Customer created successfully',
            customerId: result.insertId 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update customer
exports.updateCustomer = async (req, res) => {
    try {
        const { customer_name, email, phone, address, city, state, pincode, gst_number } = req.body;

        const [result] = await db.query(
            'UPDATE customers SET customer_name = ?, email = ?, phone = ?, address = ?, city = ?, state = ?, pincode = ?, gst_number = ? WHERE customer_id = ?',
            [customer_name, email, phone, address, city, state, pincode, gst_number, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.json({ message: 'Customer updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Delete customer
exports.deleteCustomer = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM customers WHERE customer_id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};