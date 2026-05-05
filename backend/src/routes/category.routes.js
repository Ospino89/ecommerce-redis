const { Router } = require('express');
const {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
} = require('../controllers/category.controller');

const router = Router();

router.get('/', getCategories);       // GET    /categories
router.get('/:id', getCategoryById);     // GET    /categories/:id
router.post('/', createCategory);      // POST   /categories
router.put('/:id', updateCategory);      // PUT    /categories/:id
router.delete('/:id', deleteCategory);      // DELETE /categories/:id

module.exports = router;