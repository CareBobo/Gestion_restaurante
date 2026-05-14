const db = require('../config/db');
const { printComanda } = require('../services/printerService');
const { sendEmail, sendPushNotification } = require('../services/notificationService');

// Crear un pedido / comanda
exports.create = async (req, res) => {
    try {
        const { table_id, items } = req.body; // items: [{ product_id, quantity }]
        const waiter_id = req.user.role === 'waiter' ? req.user.id : null;
        const user_id = req.user.id;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'El pedido debe tener al menos un producto' });
        }

        // Validar stock y calcular total
        let total = 0;
        const itemsDetails = [];
        for (const item of items) {
            const [products] = await db.execute('SELECT * FROM products WHERE id = ?', [item.product_id]);
            if (products.length === 0) {
                return res.status(404).json({ message: `Producto con ID ${item.product_id} no encontrado` });
            }
            const product = products[0];
            if (product.stock < item.quantity) {
                return res.status(400).json({ message: `Stock insuficiente para "${product.name}". Disponible: ${product.stock}` });
            }
            total += product.price * item.quantity;
            itemsDetails.push({ ...item, unit_price: product.price, name: product.name });
        }

        // Crear el pedido
        const [orderResult] = await db.execute(
            'INSERT INTO orders (user_id, table_id, waiter_id, total) VALUES (?, ?, ?, ?)',
            [user_id, table_id || null, waiter_id, total]
        );
        const orderId = orderResult.insertId;

        // Insertar items del pedido y descontar stock
        for (const item of itemsDetails) {
            await db.execute(
                'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, item.unit_price]
            );
            await db.execute(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        // Actualizar estado de la mesa a ocupada
        if (table_id) {
            await db.execute("UPDATE restaurant_tables SET status = 'occupied' WHERE id = ?", [table_id]);
        }

        // Imprimir comanda en cocina (ESC/POS)
        printComanda({ id: orderId, table_id }, itemsDetails);

        res.status(201).json({ message: 'Pedido creado exitosamente', orderId, total });
    } catch (error) {
        console.error('Error al crear pedido:', error);
        res.status(500).json({ message: 'Error al crear pedido' });
    }
};

// Obtener todos los pedidos (admin/mesero)
exports.getAll = async (req, res) => {
    try {
        const [orders] = await db.execute(
            `SELECT o.*, u.name AS client_name, w.name AS waiter_name, rt.number AS table_number
             FROM orders o
             LEFT JOIN users u ON o.user_id = u.id
             LEFT JOIN users w ON o.waiter_id = w.id
             LEFT JOIN restaurant_tables rt ON o.table_id = rt.id
             ORDER BY o.created_at DESC`
        );
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener pedidos' });
    }
};

// Obtener detalle de un pedido
exports.getById = async (req, res) => {
    try {
        const [orders] = await db.execute(
            `SELECT o.*, u.name AS client_name, w.name AS waiter_name, rt.number AS table_number
             FROM orders o
             LEFT JOIN users u ON o.user_id = u.id
             LEFT JOIN users w ON o.waiter_id = w.id
             LEFT JOIN restaurant_tables rt ON o.table_id = rt.id
             WHERE o.id = ?`,
            [req.params.id]
        );
        if (orders.length === 0) return res.status(404).json({ message: 'Pedido no encontrado' });

        const [items] = await db.execute(
            `SELECT oi.*, p.name AS product_name 
             FROM order_items oi 
             JOIN products p ON oi.product_id = p.id 
             WHERE oi.order_id = ?`,
            [req.params.id]
        );

        res.json({ ...orders[0], items });
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener pedido' });
    }
};

// Actualizar estado del pedido (cocina, listo, servido, pagado)
exports.updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'cooking', 'ready', 'served', 'paid'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Estado inválido' });
        }

        await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);

        // Enviar notificación por email al cliente sobre el cambio de estado
        const [customer] = await db.execute('SELECT u.email, u.name FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?', [req.params.id]);
        if (customer.length > 0) {
            sendEmail(
                customer[0].email, 
                `Actualización de tu pedido #${req.params.id}`, 
                `Hola ${customer[0].name}, tu pedido ahora está en estado: ${status}.`,
                `<p>Hola <strong>${customer[0].name}</strong>, tu pedido <strong>#${req.params.id}</strong> ahora está en estado: <strong>${status}</strong>.</p>`
            );
        }

        // Si se marca como pagado, liberar mesa
        if (status === 'paid') {
            const [orders] = await db.execute('SELECT table_id FROM orders WHERE id = ?', [req.params.id]);
            if (orders.length > 0 && orders[0].table_id) {
                await db.execute("UPDATE restaurant_tables SET status = 'available' WHERE id = ?", [orders[0].table_id]);
            }
        }

        res.json({ message: `Estado del pedido actualizado a "${status}"` });
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar estado del pedido' });
    }
};
