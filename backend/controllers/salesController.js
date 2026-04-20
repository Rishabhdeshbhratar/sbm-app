const db = require('../config/database');

// Generate invoice number
const generateInvoiceNumber = async () => {
    const prefix = 'INV';
    const year = new Date().getFullYear();
    
    const [result] = await db.query(
        'SELECT MAX(CAST(SUBSTRING(invoice_number, 9) AS UNSIGNED)) as max_num FROM sales WHERE invoice_number LIKE ?',
        [`${prefix}${year}%`]
    );
    
    const nextNum = (result[0].max_num || 0) + 1;
    return `${prefix}${year}${String(nextNum).padStart(4, '0')}`;
};

// Create sale/invoice
exports.createSale = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();

        const { customer_id, sale_date, items, discount_amount, payment_method, payment_status, notes } = req.body;

        // Calculate totals
        let subtotal = 0;
        let tax_amount = 0;

        for (const item of items) {
            const itemTotal = item.quantity * item.unit_price;
            const itemTax = (itemTotal * item.tax_rate) / 100;
            
            subtotal += itemTotal;
            tax_amount += itemTax;
        }

        const total_amount = subtotal + tax_amount - (discount_amount || 0);

        // Generate invoice number
        const invoice_number = await generateInvoiceNumber();

        // Insert sale
        const [saleResult] = await connection.query(
            'INSERT INTO sales (invoice_number, customer_id, user_id, sale_date, subtotal, tax_amount, discount_amount, total_amount, payment_status, payment_method, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [invoice_number, customer_id, req.user.userId, sale_date, subtotal, tax_amount, discount_amount || 0, total_amount, payment_status, payment_method, notes]
        );

        const sale_id = saleResult.insertId;

        // Insert sale items and update stock
        for (const item of items) {
            const itemTotal = item.quantity * item.unit_price;
            const itemTax = (itemTotal * item.tax_rate) / 100;
            const totalPrice = itemTotal + itemTax;

            await connection.query(
                'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, tax_rate, tax_amount, total_price) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [sale_id, item.product_id, item.quantity, item.unit_price, item.tax_rate, itemTax, totalPrice]
            );

            // Update product stock
            await connection.query(
                'UPDATE products SET stock_quantity = stock_quantity - ? WHERE product_id = ?',
                [item.quantity, item.product_id]
            );
        }

        // If paid, insert payment record
        if (payment_status === 'paid') {
            await connection.query(
                'INSERT INTO payments (sale_id, payment_date, amount, payment_method) VALUES (?, ?, ?, ?)',
                [sale_id, sale_date, total_amount, payment_method]
            );
        }

        await connection.commit();

        res.status(201).json({ 
            message: 'Sale created successfully',
            saleId: sale_id,
            invoiceNumber: invoice_number
        });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    } finally {
        connection.release();
    }
};

// Get all sales
exports.getAllSales = async (req, res) => {
    try {
        const [sales] = await db.query(`
            SELECT s.*, c.customer_name, u.full_name as sales_person
            FROM sales s
            LEFT JOIN customers c ON s.customer_id = c.customer_id
            LEFT JOIN users u ON s.user_id = u.user_id
            ORDER BY s.created_at DESC
        `);

        res.json({ sales });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get sale by ID with items
exports.getSaleById = async (req, res) => {
    try {
        const [sales] = await db.query(`
            SELECT s.*, c.customer_name, c.email, c.phone, c.address, c.city, c.state, c.pincode, c.gst_number,
                   u.full_name as sales_person
            FROM sales s
            LEFT JOIN customers c ON s.customer_id = c.customer_id
            LEFT JOIN users u ON s.user_id = u.user_id
            WHERE s.sale_id = ?
        `, [req.params.id]);

        if (sales.length === 0) {
            return res.status(404).json({ message: 'Sale not found' });
        }

        const [items] = await db.query(`
            SELECT si.*, p.product_name, p.sku
            FROM sale_items si
            LEFT JOIN products p ON si.product_id = p.product_id
            WHERE si.sale_id = ?
        `, [req.params.id]);

        const [payments] = await db.query(`
            SELECT * FROM payments WHERE sale_id = ?
        `, [req.params.id]);

        res.json({ 
            sale: sales[0],
            items,
            payments
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get dashboard stats
exports.getDashboardStats = async (req, res) => {
    try {
        // Total sales today
        const [todaySales] = await db.query(`
            SELECT COALESCE(SUM(total_amount), 0) as total
            FROM sales
            WHERE DATE(sale_date) = CURDATE()
        `);

        // Total sales this month
        const [monthSales] = await db.query(`
            SELECT COALESCE(SUM(total_amount), 0) as total
            FROM sales
            WHERE MONTH(sale_date) = MONTH(CURDATE()) AND YEAR(sale_date) = YEAR(CURDATE())
        `);

        // Total customers
        const [customerCount] = await db.query('SELECT COUNT(*) as count FROM customers');

        // Total products
        const [productCount] = await db.query('SELECT COUNT(*) as count FROM products');

        // Pending payments
        const [pendingPayments] = await db.query(`
            SELECT COALESCE(SUM(total_amount), 0) as total
            FROM sales
            WHERE payment_status IN ('pending', 'partial')
        `);

        // Recent sales
        const [recentSales] = await db.query(`
            SELECT s.*, c.customer_name
            FROM sales s
            LEFT JOIN customers c ON s.customer_id = c.customer_id
            ORDER BY s.created_at DESC
            LIMIT 5
        `);

        res.json({
            todaySales: todaySales[0].total,
            monthSales: monthSales[0].total,
            totalCustomers: customerCount[0].count,
            totalProducts: productCount[0].count,
            pendingPayments: pendingPayments[0].total,
            recentSales
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};