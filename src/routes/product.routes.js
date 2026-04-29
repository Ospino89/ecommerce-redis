const { Router } = require('express');
const { getProducts } = require('../controllers/product.controller');

const router = Router();

// GET /products
router.get('/', getProducts);

module.exports = router;