// src/routes/products.js
const express = require('express');
const router = express.Router();
const client = require('../config/redis');

// Contador simple para IDs. En producción real usaríamos INCR atómico de Redis.
let productIdCounter = 1;

// POST /api/products - Crear un nuevo producto
router.post('/', async (req, res) => {
    try {
        const { name, price, category, description } = req.body;

        // Validación básica
        if (!name || !price || !category) {
            return res.status(400).json({ 
                error: "Nombre, precio y categoría son requeridos",
                details: ["Faltan campos obligatorios"] 
            });
        }

        const id = `id_${productIdCounter++}`;
        const key = `product:${id}`;

        // 1. Guardar producto como HASH (Estructura nativa de Redis para objetos)
        await client.hSet(key, {
            id,
            name,
            price: parseFloat(price),
            category,
            description: description || ''
        });

        // 2. Añadir ID al índice global (LIST) para paginación eficiente
        await client.lPush('products:index', id);

        // 3. Añadir ID al Set de su categoría (SET) para filtrado rápido sin duplicados
        await client.sAdd(`products:category:${category}`, id);

        // Obtener el producto creado para devolverlo
        const newProduct = await client.hGetAll(key);

        res.status(201).json({ 
            message: "Producto creado exitosamente", 
            product: newProduct 
        });

    } catch (error) {
        console.error("Error creando producto:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

// GET /api/products - Obtener lista de productos (Paginado)
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const start = (page - 1) * limit;
        const end = start + limit - 1;

        // Usamos LRANGE en la LIST 'products:index' para obtener solo los IDs de esta página
        const ids = await client.lRange('products:index', start, end);

        // Si no hay IDs, devolvemos array vacío
        if (ids.length === 0) {
            return res.json({ 
                page, 
                limit, 
                total: 0, 
                products: [] 
            });
        }

        // Obtenemos los detalles de cada producto usando HGETALL en paralelo
        const products = [];
        for (const id of ids) {
            const product = await client.hGetAll(`product:${id}`);
            if (Object.keys(product).length > 0) {
                products.push(product);
            }
        }

        res.json({ 
            page, 
            limit, 
            total: ids.length, // Nota: Para el total real de todos los productos usaríamos LLEN
            products 
        });

    } catch (error) {
        console.error("Error obteniendo productos:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

// GET /api/products/:id - Obtener un producto específico
router.get('/:id', async (req, res) => {
    try {
        const key = `product:${req.params.id}`;
        const product = await client.hGetAll(key);

        if (Object.keys(product).length === 0) {
            return res.status(404).json({ 
                error: "Producto no encontrado",
                details: [`No existe producto con ID: ${req.params.id}`] 
            });
        }

        res.json(product);

    } catch (error) {
        console.error("Error obteniendo producto:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

// PUT /api/products/:id - Actualizar un producto
router.put('/:id', async (req, res) => {
    try {
        const { name, price, category, description } = req.body;
        const key = `product:${req.params.id}`;

        // Verificar si existe
        const exists = await client.exists(key);
        if (!exists) {
            return res.status(404).json({ 
                error: "Producto no encontrado",
                details: [`No existe producto con ID: ${req.params.id}`] 
            });
        }

        // Actualizar campos individuales en el HASH
        if (name) await client.hSet(key, 'name', name);
        if (price) await client.hSet(key, 'price', parseFloat(price));
        if (category) {
            // Si cambia la categoría, debemos moverlo del Set antiguo al nuevo
            const oldCategory = await client.hGet(key, 'category');
            if (oldCategory && oldCategory !== category) {
                await client.sRem(`products:category:${oldCategory}`, req.params.id);
                await client.sAdd(`products:category:${category}`, req.params.id);
            }
            await client.hSet(key, 'category', category);
        }
        if (description !== undefined) await client.hSet(key, 'description', description);

        const updatedProduct = await client.hGetAll(key);
        res.json({ 
            message: "Producto actualizado", 
            product: updatedProduct 
        });

    } catch (error) {
        console.error("Error actualizando producto:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

// DELETE /api/products/:id - Eliminar un producto
router.delete('/:id', async (req, res) => {
    try {
        const key = `product:${req.params.id}`;
        
        // Verificar si existe
        const exists = await client.exists(key);
        if (!exists) {
            return res.status(404).json({ 
                error: "Producto no encontrado",
                details: [`No existe producto con ID: ${req.params.id}`] 
            });
        }

        // 1. Obtener categoría para quitarlo del Set correspondiente
        const category = await client.hGet(key, 'category');
        if (category) {
            await client.sRem(`products:category:${category}`, req.params.id);
        }

        // 2. Quitarlo de la lista global de índices
        await client.lRem('products:index', 0, req.params.id);

        // 3. Borrar el Hash del producto
        await client.del(key);

        res.json({ 
            message: "Producto eliminado exitosamente" 
        });

    } catch (error) {
        console.error("Error eliminando producto:", error);
        res.status(500).json({ 
            error: "Error interno del servidor",
            details: [error.message] 
        });
    }
});

module.exports = router;