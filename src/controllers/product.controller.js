const productService = require('../services/product.service');

/**
 * GET /products
 * Returns all products. Response includes the data source (redis | postgresql).
 */
const getProducts = async (req, res, next) => {
    try {
        const result = await productService.getAllProducts();

        return res.status(200).json({
            success: true,
            source: result.source,       // Useful for debugging / Postman testing
            count: result.data.length,
            data: result.data,
        });
    } catch (error) {
        // Delegate to the centralized error middleware
        next(error);
    }
};

module.exports = { getProducts };