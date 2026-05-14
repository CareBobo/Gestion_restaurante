const db = require('../config/db');

// Reportes de ventas del día
exports.dailySales = async (req, res) => {
    try {
        const [sales] = await db.execute(
            `SELECT DATE(o.created_at) AS fecha, COUNT(o.id) AS total_pedidos, SUM(o.total) AS total_ventas
             FROM orders o WHERE o.status = 'paid'
             GROUP BY DATE(o.created_at) ORDER BY fecha DESC LIMIT 30`
        );
        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener reporte de ventas' });
    }
};

// Platos más vendidos
exports.topProducts = async (req, res) => {
    try {
        const [top] = await db.execute(
            `SELECT p.name, p.category, SUM(oi.quantity) AS total_vendido, SUM(oi.quantity * oi.unit_price) AS ingresos
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             GROUP BY oi.product_id ORDER BY total_vendido DESC LIMIT 10`
        );
        res.json(top);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener productos más vendidos' });
    }
};

// Alertas de stock bajo
exports.lowStock = async (req, res) => {
    try {
        const [products] = await db.execute(
            'SELECT id, name, stock, category FROM products WHERE stock <= 5 ORDER BY stock ASC'
        );
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener alertas de stock' });
    }
};

// Resumen general para el dashboard del admin
exports.summary = async (req, res) => {
    try {
        const [[{ totalOrders }]] = await db.execute("SELECT COUNT(*) AS totalOrders FROM orders");
        const [[{ totalRevenue }]] = await db.execute("SELECT COALESCE(SUM(total), 0) AS totalRevenue FROM orders WHERE status = 'paid'");
        const [[{ totalClients }]] = await db.execute("SELECT COUNT(*) AS totalClients FROM users WHERE role = 'client'");
        const [[{ totalProducts }]] = await db.execute("SELECT COUNT(*) AS totalProducts FROM products");
        const [[{ lowStockCount }]] = await db.execute("SELECT COUNT(*) AS lowStockCount FROM products WHERE stock <= 5");
        const [[{ activeReservations }]] = await db.execute("SELECT COUNT(*) AS activeReservations FROM reservations WHERE status = 'pending' OR status = 'confirmed'");

        res.json({ totalOrders, totalRevenue, totalClients, totalProducts, lowStockCount, activeReservations });
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener resumen' });
    }
};
