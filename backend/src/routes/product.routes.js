const { Router } = require('express');
const {
    getProducts,
    getProductById,
    getProductsByCategory,
    createProduct,
    updateProduct,
    deleteProduct,
} = require('../controllers/product.controller');

const router = Router();

router.get('/', getProducts);           // GET    /products
router.get('/category/:categoryId', getProductsByCategory); // GET    /products/category/:categoryId
router.get('/:id', getProductById);        // GET    /products/:id
router.post('/', createProduct);         // POST   /products
router.put('/:id', updateProduct);         // PUT    /products/:id
router.delete('/:id', deleteProduct);         // DELETE /products/:id

module.exports = router;

