const categoryService = require('../services/category.service');

// ─────────────────────────────────────────────
// GET /categories
// ─────────────────────────────────────────────
const getCategories = async (req, res, next) => {
    try {
        const result = await categoryService.getAllCategories();
        return res.status(200).json({
            success: true,
            source: result.source,
            count: result.data.length,
            data: result.data,
        });
    } catch (err) { next(err); }
};

// ─────────────────────────────────────────────
// GET /categories/:id
// ─────────────────────────────────────────────
const getCategoryById = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ success: false, message: 'Invalid id' });

        const result = await categoryService.getCategoryById(id);
        if (!result)
            return res.status(404).json({ success: false, message: 'Category not found' });

        return res.status(200).json({ success: true, source: result.source, data: result.data });
    } catch (err) { next(err); }
};

// ─────────────────────────────────────────────
// POST /categories
// ─────────────────────────────────────────────
const createCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        if (!name)
            return res.status(400).json({ success: false, message: 'Field "name" is required' });

        const category = await categoryService.createCategory({ name, description });
        return res.status(201).json({ success: true, data: category });
    } catch (err) { next(err); }
};

// ─────────────────────────────────────────────
// PUT /categories/:id
// ─────────────────────────────────────────────
const updateCategory = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ success: false, message: 'Invalid id' });

        const { name, description } = req.body;
        const category = await categoryService.updateCategory(id, { name, description });

        if (!category)
            return res.status(404).json({ success: false, message: 'Category not found' });

        return res.status(200).json({ success: true, data: category });
    } catch (err) { next(err); }
};

// ─────────────────────────────────────────────
// DELETE /categories/:id
// ─────────────────────────────────────────────
const deleteCategory = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ success: false, message: 'Invalid id' });

        const category = await categoryService.deleteCategory(id);
        if (!category)
            return res.status(404).json({ success: false, message: 'Category not found' });

        return res.status(200).json({
            success: true,
            message: 'Category deleted successfully',
            data: category,
        });
    } catch (err) { next(err); }
};

module.exports = {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};