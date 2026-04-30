// src/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 3000;

// 👇 ESTOS MIDDLEWARES SON OBLIGATORIOS Y DEBEN IR ANTES DE LAS RUTAS
app.use(cors()); // Permite conexiones desde el frontend
app.use(express.json()); // ← ¡ESTO HACE QUE req.body funcione con JSON!

// Rutas (Integrante 1)
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.send(' API E-Commerce Redis - Integrante 1 Backend Core Activo');
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});