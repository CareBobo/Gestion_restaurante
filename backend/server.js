const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Capturar errores globales para que el servidor no se cierre
process.on('uncaughtException', (err) => {
  console.error('❌ Error no capturado:', err.message);
  console.error(err.stack);
});
process.on('unhandledRejection', (reason) => {
  console.error('❌ Promesa rechazada:', reason);
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Importar rutas
const authRoutes = require('./src/routes/authRoutes');
const productRoutes = require('./src/routes/productRoutes');
const tableRoutes = require('./src/routes/tableRoutes');
const reservationRoutes = require('./src/routes/reservationRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const invoiceRoutes = require('./src/routes/invoiceRoutes');
const reportRoutes = require('./src/routes/reportRoutes');

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'SGPR Backend funcionando correctamente.' });
});

// Registrar rutas
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/reports', reportRoutes);

// Iniciar servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Servidor SGPR escuchando en el puerto ${PORT}`);
});
