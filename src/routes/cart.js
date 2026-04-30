// src/routes/cart.js
const express = require('express');
const router = express.Router();
const client = require('../config/redis');

// TTL del carrito: 24 horas en segundos
const CART_TTL = 86400;

// POST /api/cart/:userId/add - Añadir producto al carrito
router.post('/:userId/add', async (req, res) => {
    try {
        const { userId } = req.params;
        const { productId, quantity } = req.body;

        // Validación básica
        if (!productId || !quantity || quantity < 1) {
            return res.status(400).json({ 
                error: "Producto y cantidad válida son requeridos",
                details: ["quantity debe ser mayor a 0"] 
            });
        }

        const key = `cart:${userId}`;
        
        // Verificar si el producto existe en nuestra BD de productos
        const productExists = await client.exists(`product:${productId}`);
        if (!productExists) {
            return res.status(404).json({ 
                error: "El producto no existe",
                details: [`No se encontró producto con ID: ${productId}`] 
            });
        }

        // HINCRBY incrementa el valor de un campo en un Hash. 
        // Si el campo no existe, lo crea e inicializa en 0 antes de sumar.
        await client.hIncrBy(key, productId, parseInt(quantity));
        
        // EXPIRE establece o renueva el TTL de 24h cada vez que se modifica el carrito
        await client.expire(key, CART_TTL);

        // Obtener el estado actual del carrito para devolverlo
        const cart = await client.hGetAll(key);
        
        res.json({ 
            message: "Producto añadido al carrito", 
            ttl_remaining: await client.ttl(key),
            cart 
        });

    } catch (error) {
        console.error("Error añadiendo al carrito:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

// GET /api/cart/:userId - Ver contenido del carrito
router.get('/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const key = `cart:${userId}`;
        
        const cartItems = await client.hGetAll(key);
        
        // Si el carrito está vacío o no existe
        if (Object.keys(cartItems).length === 0) {
            return res.json({ 
                message: "Carrito vacío", 
                cart: {} 
            });
        }

        // Opcional pero recomendado: Enriquecer el carrito con detalles del producto
        const cartWithDetails = [];
        for (const [productId, quantity] of Object.entries(cartItems)) {
            const product = await client.hGetAll(`product:${productId}`);
            
            // Solo añadimos si el producto aún existe en la BD
            if (Object.keys(product).length > 0) {
                cartWithDetails.push({
                    ...product,
                    quantity: parseInt(quantity),
                    subtotal: parseFloat(product.price) * parseInt(quantity)
                });
            }
        }

        res.json({ 
            userId,
            ttl_remaining: await client.ttl(key),
            cart: cartWithDetails 
        });

    } catch (error) {
        console.error("Error obteniendo carrito:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

// DELETE /api/cart/:userId/remove/:productId - Quitar un producto específico
router.delete('/:userId/remove/:productId', async (req, res) => {
    try {
        const { userId, productId } = req.params;
        const key = `cart:${userId}`;
        
        // HDEL borra el campo del Hash
        await client.hDel(key, productId);
        
        const cart = await client.hGetAll(key);
        
        res.json({ 
            message: "Producto eliminado del carrito", 
            cart 
        });

    } catch (error) {
        console.error("Error eliminando del carrito:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

// DELETE /api/cart/:userId - Vaciar todo el carrito
router.delete('/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const key = `cart:${userId}`;
        
        // DEL borra la key completa (el Hash entero)
        await client.del(key);
        
        res.json({ 
            message: "Carrito vaciado completamente" 
        });

    } catch (error) {
        console.error("Error vaciando carrito:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

module.exports = router;